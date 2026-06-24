import { ChannelInfo, Comment, VideoStats } from "./types";

/**
 * Extracts video ID from a YouTube URL or returns the input if it already looks like an ID.
 * Supports: youtu.be/<id>, youtube.com/watch?v=<id>, youtube.com/shorts/<id>, bare 11-char IDs.
 */
export function resolveVideoId(input: string): string {
  const trimmed = input.trim();

  // youtu.be short URL
  const short = trimmed.match(/youtu\.be\/([\w-]{11})/);
  if (short) return short[1];

  // Full URL with v= param or /shorts/
  const full = trimmed.match(
    /youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/)([\w-]{11})/
  );
  if (full) return full[1];

  // Bare 11-character video ID
  if (/^[\w-]{11}$/.test(trimmed)) return trimmed;

  throw new Error(
    "유효한 YouTube 동영상 URL 또는 ID를 입력해주세요.\n예: https://www.youtube.com/watch?v=dQw4w9WgXcQ"
  );
}

const YT_BASE = "https://www.googleapis.com/youtube/v3";

function apiKey(): string {
  const key = process.env.YOUTUBE_API_KEY;
  if (!key) throw new Error("YOUTUBE_API_KEY is not set");
  return key;
}

async function ytFetch(path: string, params: Record<string, string>) {
  const url = new URL(`${YT_BASE}${path}`);
  url.searchParams.set("key", apiKey());
  for (const [k, v] of Object.entries(params)) {
    url.searchParams.set(k, v);
  }
  const res = await fetch(url.toString(), { next: { revalidate: 0 } });
  if (!res.ok) {
    const body = await res.text();
    throw new Error(`YouTube API error ${res.status}: ${body}`);
  }
  return res.json();
}

/**
 * Accepts: channel URL, @handle, channel ID (UCxxx), or search keyword.
 * Returns the resolved channel ID.
 */
export async function resolveChannelId(input: string): Promise<string> {
  const trimmed = input.trim();

  // Extract handle or channel ID from URL
  const urlMatch = trimmed.match(
    /youtube\.com\/(?:channel\/(UC[\w-]+)|@([\w.-]+)|c\/([\w.-]+)|user\/([\w.-]+))/
  );
  if (urlMatch) {
    if (urlMatch[1]) return resolveChannelId(urlMatch[1]);
    const handle = urlMatch[2] || urlMatch[3] || urlMatch[4];
    if (handle) return resolveChannelId(`@${handle}`);
  }

  // Already a channel ID
  if (/^UC[\w-]{22}$/.test(trimmed)) {
    return trimmed;
  }

  // Handle (@name)
  const handleStr = trimmed.startsWith("@") ? trimmed : null;
  if (handleStr) {
    const data = await ytFetch("/channels", {
      part: "id",
      forHandle: handleStr,
    });
    const id = data.items?.[0]?.id;
    if (!id) throw new Error(`채널을 찾을 수 없습니다: ${handleStr}`);
    return id;
  }

  // Search by keyword
  const data = await ytFetch("/search", {
    part: "snippet",
    type: "channel",
    q: trimmed,
    maxResults: "1",
  });
  const id = data.items?.[0]?.snippet?.channelId;
  if (!id) throw new Error(`채널 검색 결과가 없습니다: ${trimmed}`);
  return id;
}

export async function getChannelInfo(channelId: string): Promise<ChannelInfo> {
  const data = await ytFetch("/channels", {
    part: "snippet,statistics",
    id: channelId,
  });
  const item = data.items?.[0];
  if (!item) throw new Error("채널 정보를 가져올 수 없습니다.");
  return {
    id: channelId,
    title: item.snippet.title,
    description: item.snippet.description,
    thumbnailUrl:
      item.snippet.thumbnails?.high?.url ||
      item.snippet.thumbnails?.default?.url ||
      "",
    subscriberCount: parseInt(item.statistics.subscriberCount || "0", 10),
    videoCount: parseInt(item.statistics.videoCount || "0", 10),
  };
}

export async function getRecentVideos(
  channelId: string,
  count: number = 10
): Promise<VideoStats[]> {
  // Step 1: get uploads playlist ID
  const channelData = await ytFetch("/channels", {
    part: "contentDetails",
    id: channelId,
  });
  const uploadsPlaylistId =
    channelData.items?.[0]?.contentDetails?.relatedPlaylists?.uploads;
  if (!uploadsPlaylistId)
    throw new Error("업로드 재생목록을 가져올 수 없습니다.");

  // Step 2: get video IDs from playlist
  const playlistData = await ytFetch("/playlistItems", {
    part: "contentDetails",
    playlistId: uploadsPlaylistId,
    maxResults: String(Math.min(count, 50)),
  });

  const videoIds: string[] = (playlistData.items || []).map(
    (item: { contentDetails: { videoId: string } }) =>
      item.contentDetails.videoId
  );

  if (videoIds.length === 0) return [];

  // Step 3: get video statistics
  const videosData = await ytFetch("/videos", {
    part: "snippet,statistics",
    id: videoIds.join(","),
  });

  return (videosData.items || []).map(
    (item: {
      id: string;
      snippet: {
        title: string;
        publishedAt: string;
        thumbnails: { medium?: { url: string }; default?: { url: string } };
      };
      statistics: {
        viewCount?: string;
        likeCount?: string;
        commentCount?: string;
      };
    }): VideoStats => ({
      id: item.id,
      title: item.snippet.title,
      publishedAt: item.snippet.publishedAt,
      viewCount: parseInt(item.statistics.viewCount || "0", 10),
      likeCount: parseInt(item.statistics.likeCount || "0", 10),
      commentCount: parseInt(item.statistics.commentCount || "0", 10),
      thumbnailUrl:
        item.snippet.thumbnails?.medium?.url ||
        item.snippet.thumbnails?.default?.url ||
        "",
    })
  );
}

export async function getComments(
  videoId: string,
  maxResults: number = 50
): Promise<Comment[]> {
  try {
    const data = await ytFetch("/commentThreads", {
      part: "snippet",
      videoId,
      order: "relevance",
      maxResults: String(Math.min(maxResults, 100)),
      textFormat: "plainText",
    });

    return (data.items || []).map(
      (item: {
        snippet: {
          topLevelComment: {
            snippet: {
              textDisplay: string;
              likeCount: number;
              authorDisplayName: string;
            };
          };
        };
      }): Comment => ({
        text: item.snippet.topLevelComment.snippet.textDisplay,
        likeCount: item.snippet.topLevelComment.snippet.likeCount,
        authorName: item.snippet.topLevelComment.snippet.authorDisplayName,
      })
    );
  } catch {
    // Comments may be disabled for some videos
    return [];
  }
}

export async function getVideoInfo(
  videoId: string
): Promise<VideoStats & { channelTitle: string; description: string }> {
  const data = await ytFetch("/videos", {
    part: "snippet,statistics",
    id: videoId,
  });
  const item = data.items?.[0];
  if (!item) throw new Error("동영상을 찾을 수 없습니다. URL 또는 ID를 확인해주세요.");

  return {
    id: item.id,
    title: item.snippet.title,
    publishedAt: item.snippet.publishedAt,
    viewCount: parseInt(item.statistics.viewCount || "0", 10),
    likeCount: parseInt(item.statistics.likeCount || "0", 10),
    commentCount: parseInt(item.statistics.commentCount || "0", 10),
    thumbnailUrl:
      item.snippet.thumbnails?.maxres?.url ||
      item.snippet.thumbnails?.high?.url ||
      item.snippet.thumbnails?.medium?.url ||
      "",
    channelTitle: item.snippet.channelTitle,
    description: item.snippet.description,
  };
}

export async function getCommentsForVideos(
  videoIds: string[],
  maxPerVideo: number = 50
): Promise<Comment[]> {
  const allComments: Comment[] = [];
  for (const videoId of videoIds) {
    const comments = await getComments(videoId, maxPerVideo);
    allComments.push(...comments);
  }
  return allComments;
}
