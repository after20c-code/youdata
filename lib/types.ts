export interface VideoStats {
  id: string;
  title: string;
  publishedAt: string;
  viewCount: number;
  likeCount: number;
  commentCount: number;
  thumbnailUrl: string;
  duration?: string;
}

export interface ChannelInfo {
  id: string;
  title: string;
  description: string;
  thumbnailUrl: string;
  subscriberCount: number;
  videoCount: number;
}

export interface AnalyzeChannelResult {
  channel: ChannelInfo;
  videos: VideoStats[];
}

export interface SentimentResult {
  positive: number;
  neutral: number;
  negative: number;
}

export interface RepresentativeComment {
  text: string;
  authorName: string;
  likeCount: number;
  sentiment: "positive" | "neutral" | "negative";
}

export interface CommentAnalysisResult {
  sentiment: SentimentResult;
  summary: string;
  topKeywords: string[];
  notableOpinions: string[];
  representativeComments: RepresentativeComment[];
  totalCommentsAnalyzed: number;
}

export interface Comment {
  text: string;
  likeCount: number;
  authorName: string;
}

export interface AnalyzeVideoResult {
  video: VideoStats & { channelTitle: string; description: string };
  commentAnalysis: CommentAnalysisResult;
}
