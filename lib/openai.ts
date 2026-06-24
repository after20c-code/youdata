import OpenAI from "openai";
import { Comment, CommentAnalysisResult, RepresentativeComment } from "./types";

function getClient(): OpenAI {
  const key = process.env.OPENAI_API_KEY;
  if (!key) throw new Error("OPENAI_API_KEY is not set");
  return new OpenAI({ apiKey: key });
}

const SYSTEM_PROMPT = `당신은 YouTube 댓글 분석 전문가입니다.
주어진 댓글 목록을 분석하여 다음 JSON 형식으로 정확히 응답하세요:

{
  "sentiment": {
    "positive": <긍정 댓글 비율 0-100, 정수>,
    "neutral": <중립 댓글 비율 0-100, 정수>,
    "negative": <부정 댓글 비율 0-100, 정수>
  },
  "summary": "<댓글 전반적 분위기와 주요 반응을 3-5문장으로 한국어로 요약>",
  "topKeywords": ["<키워드1>", "<키워드2>", "<키워드3>", "<키워드4>", "<키워드5>"],
  "notableOpinions": [
    "<주목할 만한 의견 1>",
    "<주목할 만한 의견 2>",
    "<주목할 만한 의견 3>"
  ],
  "representativeIndices": [
    { "index": <댓글 번호(1-based)>, "sentiment": "<positive|neutral|negative>" },
    ...
  ]
}

주의:
- sentiment의 세 값의 합은 반드시 100이어야 합니다
- 키워드는 가장 많이 언급된 주제/단어를 추출하세요
- notableOpinions는 실제 댓글 내용을 바탕으로 대표적인 의견을 한국어로 작성하세요
- representativeIndices: 전체 댓글을 대표하는 댓글 8개를 선정하세요.
  긍정·중립·부정 감성이 골고루 포함되도록 하되, 비율에 맞게 조정하세요.
  index는 입력에서 [N] 앞에 붙은 번호(1-based)를 그대로 사용하세요.
- 반드시 유효한 JSON만 출력하세요`;

export async function analyzeComments(
  comments: Comment[]
): Promise<CommentAnalysisResult> {
  const client = getClient();

  if (comments.length === 0) {
    return {
      sentiment: { positive: 33, neutral: 34, negative: 33 },
      summary: "분석할 댓글이 없습니다.",
      topKeywords: [],
      notableOpinions: [],
      representativeComments: [],
      totalCommentsAnalyzed: 0,
    };
  }

  // Top 200 comments by like count
  const sorted = [...comments].sort((a, b) => b.likeCount - a.likeCount);
  const sample = sorted.slice(0, 200);

  const commentText = sample
    .map((c, i) => `[${i + 1}] ${c.text} (좋아요: ${c.likeCount})`)
    .join("\n");

  const response = await client.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [
      { role: "system", content: SYSTEM_PROMPT },
      {
        role: "user",
        content: `다음 YouTube 댓글 ${sample.length}개를 분석해주세요:\n\n${commentText}`,
      },
    ],
    response_format: { type: "json_object" },
    temperature: 0.3,
    max_tokens: 1200,
  });

  const content = response.choices[0]?.message?.content;
  if (!content) throw new Error("OpenAI 응답이 비어있습니다.");

  const parsed = JSON.parse(content);

  // Normalize sentiment to sum 100
  const { positive = 0, neutral = 0, negative = 0 } = parsed.sentiment ?? {};
  const total = positive + neutral + negative || 100;
  const normalized = {
    positive: Math.round((positive / total) * 100),
    neutral: Math.round((neutral / total) * 100),
    negative: 0,
  };
  normalized.negative = 100 - normalized.positive - normalized.neutral;

  // Build representative comments from GPT-selected indices
  const indices: { index: number; sentiment: string }[] =
    parsed.representativeIndices ?? [];

  const representativeComments: RepresentativeComment[] = indices
    .filter((r) => r.index >= 1 && r.index <= sample.length)
    .map((r) => {
      const c = sample[r.index - 1];
      const s = r.sentiment;
      return {
        text: c.text,
        authorName: c.authorName,
        likeCount: c.likeCount,
        sentiment:
          s === "positive" || s === "negative" || s === "neutral"
            ? s
            : "neutral",
      } satisfies RepresentativeComment;
    });

  return {
    sentiment: normalized,
    summary: parsed.summary ?? "",
    topKeywords: parsed.topKeywords ?? [],
    notableOpinions: parsed.notableOpinions ?? [],
    representativeComments,
    totalCommentsAnalyzed: sample.length,
  };
}
