import { NextRequest, NextResponse } from "next/server";
import { getCommentsForVideos } from "@/lib/youtube";
import { analyzeComments } from "@/lib/openai";
import { CommentAnalysisResult } from "@/lib/types";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { videoIds, maxPerVideo = 50 } = body as {
      videoIds: string[];
      maxPerVideo?: number;
    };

    if (!videoIds || videoIds.length === 0) {
      return NextResponse.json(
        { error: "분석할 영상 ID가 없습니다." },
        { status: 400 }
      );
    }

    const perVideo = Math.min(Math.max(parseInt(String(maxPerVideo), 10) || 50, 10), 100);

    const comments = await getCommentsForVideos(videoIds, perVideo);
    const result: CommentAnalysisResult = await analyzeComments(comments);

    return NextResponse.json(result);
  } catch (err) {
    const message = err instanceof Error ? err.message : "알 수 없는 오류가 발생했습니다.";
    console.error("[analyze-comments]", err);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
