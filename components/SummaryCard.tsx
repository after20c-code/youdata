"use client";

import { CommentAnalysisResult, RepresentativeComment } from "@/lib/types";

interface Props {
  result: CommentAnalysisResult;
}

const sentimentConfig = {
  positive: {
    label: "긍정",
    bg: "bg-emerald-900/30",
    border: "border-emerald-700",
    badge: "bg-emerald-800 text-emerald-200",
    dot: "bg-emerald-400",
  },
  neutral: {
    label: "중립",
    bg: "bg-gray-800/40",
    border: "border-gray-600",
    badge: "bg-gray-700 text-gray-300",
    dot: "bg-gray-400",
  },
  negative: {
    label: "부정",
    bg: "bg-red-900/20",
    border: "border-red-800",
    badge: "bg-red-900 text-red-300",
    dot: "bg-red-400",
  },
};

function CommentCard({ comment }: { comment: RepresentativeComment }) {
  const cfg = sentimentConfig[comment.sentiment];
  return (
    <div className={`rounded-xl border p-3.5 ${cfg.bg} ${cfg.border}`}>
      <div className="flex items-start justify-between gap-2 mb-2">
        <div className="flex items-center gap-2 min-w-0">
          <div className={`w-2 h-2 rounded-full flex-shrink-0 ${cfg.dot}`} />
          <span className="text-xs text-gray-400 truncate">{comment.authorName}</span>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          {comment.likeCount > 0 && (
            <span className="flex items-center gap-1 text-xs text-gray-500">
              <svg className="w-3 h-3" viewBox="0 0 20 20" fill="currentColor">
                <path d="M2 10.5a1.5 1.5 0 113 0v6a1.5 1.5 0 01-3 0v-6zM6 10.333v5.43a2 2 0 001.106 1.79l.05.025A4 4 0 008.943 18h5.416a2 2 0 001.962-1.608l1.2-6A2 2 0 0015.56 8H12V4a2 2 0 00-2-2 1 1 0 00-1 1v.667a4 4 0 01-.8 2.4L6.8 7.933a4 4 0 00-.8 2.4z" />
              </svg>
              {comment.likeCount.toLocaleString()}
            </span>
          )}
          <span className={`text-xs px-1.5 py-0.5 rounded-full font-medium ${cfg.badge}`}>
            {cfg.label}
          </span>
        </div>
      </div>
      <p className="text-sm text-gray-200 leading-relaxed">{comment.text}</p>
    </div>
  );
}

export default function SummaryCard({ result }: Props) {
  return (
    <div className="space-y-5">
      {/* AI Summary */}
      <div className="bg-gray-800/50 rounded-xl p-4 border border-gray-700">
        <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">
          AI 종합 요약
        </h4>
        <p className="text-gray-200 text-sm leading-relaxed">{result.summary}</p>
      </div>

      {/* Keywords */}
      {result.topKeywords.length > 0 && (
        <div>
          <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">
            주요 키워드
          </h4>
          <div className="flex flex-wrap gap-2">
            {result.topKeywords.map((kw, i) => (
              <span
                key={i}
                className="px-3 py-1 bg-indigo-900/60 border border-indigo-700 rounded-full text-indigo-300 text-xs font-medium"
              >
                #{kw}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Notable opinions */}
      {result.notableOpinions.length > 0 && (
        <div>
          <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">
            주목할 의견
          </h4>
          <ul className="space-y-2">
            {result.notableOpinions.map((op, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-gray-300">
                <span className="text-indigo-400 mt-0.5 flex-shrink-0">›</span>
                {op}
              </li>
            ))}
          </ul>
        </div>
      )}

      <p className="text-xs text-gray-600">
        분석된 댓글 수: {result.totalCommentsAnalyzed.toLocaleString()}개
      </p>
    </div>
  );
}

// Exported separately so it can be used outside SummaryCard (e.g. full-width section)
export function RepresentativeComments({ comments }: { comments: RepresentativeComment[] }) {
  if (comments.length === 0) return null;
  return (
    <div className="space-y-3">
      {comments.map((c, i) => (
        <CommentCard key={i} comment={c} />
      ))}
    </div>
  );
}
