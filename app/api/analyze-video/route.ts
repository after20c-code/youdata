import { NextRequest, NextResponse } from "next/server";
import { resolveVideoId, getVideoInfo, getComments } from "@/lib/youtube";
import { analyzeComments } from "@/lib/openai";
import { AnalyzeVideoResult } from "@/lib/types";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { videoInput, maxComments = 100 } = body as {
      videoInput: string;
      maxComments?: number;
    };

    if (!videoInput?.trim()) {
      return NextResponse.json(
        { error: "동영상 URL 또는 ID를 입력해주세요." },
        { status: 400 }
      );
    }

    const videoId = resolveVideoId(videoInput);
    const max = Math.min(Math.max(parseInt(String(maxComments), 10) || 100, 10), 200);

    const [video, comments] = await Promise.all([
      getVideoInfo(videoId),
      getComments(videoId, max),
    ]);

    const commentAnalysis = await analyzeComments(comments);

    const result: AnalyzeVideoResult = { video, commentAnalysis };
    return NextResponse.json(result);
  } catch (err) {
    const message = err instanceof Error ? err.message : "알 수 없는 오류가 발생했습니다.";
    console.error("[analyze-video]", err);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
