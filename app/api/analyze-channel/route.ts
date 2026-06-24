import { NextRequest, NextResponse } from "next/server";
import {
  resolveChannelId,
  getChannelInfo,
  getRecentVideos,
} from "@/lib/youtube";
import { AnalyzeChannelResult } from "@/lib/types";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { channelInput, videoCount = 10 } = body as {
      channelInput: string;
      videoCount?: number;
    };

    if (!channelInput?.trim()) {
      return NextResponse.json(
        { error: "채널 URL 또는 이름을 입력해주세요." },
        { status: 400 }
      );
    }

    const count = Math.min(Math.max(parseInt(String(videoCount), 10) || 10, 1), 30);

    const channelId = await resolveChannelId(channelInput);
    const [channel, videos] = await Promise.all([
      getChannelInfo(channelId),
      getRecentVideos(channelId, count),
    ]);

    const result: AnalyzeChannelResult = { channel, videos };
    return NextResponse.json(result);
  } catch (err) {
    const message = err instanceof Error ? err.message : "알 수 없는 오류가 발생했습니다.";
    console.error("[analyze-channel]", err);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
