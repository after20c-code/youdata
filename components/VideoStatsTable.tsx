"use client";

import { VideoStats } from "@/lib/types";
import Image from "next/image";

interface Props {
  videos: VideoStats[];
}

function fmt(n: number): string {
  if (n >= 100_000_000) return `${(n / 100_000_000).toFixed(1)}억`;
  if (n >= 10_000) return `${(n / 10_000).toFixed(1)}만`;
  if (n >= 1000) return `${(n / 1000).toFixed(1)}천`;
  return n.toLocaleString();
}

function fmtDate(d: string): string {
  return new Date(d).toLocaleDateString("ko-KR", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export default function VideoStatsTable({ videos }: Props) {
  const sorted = [...videos].sort((a, b) => b.viewCount - a.viewCount);

  return (
    <div className="overflow-x-auto rounded-xl border border-gray-800">
      <table className="w-full text-sm">
        <thead>
          <tr className="bg-gray-800/60 text-gray-400 text-left">
            <th className="px-4 py-3 font-medium">영상</th>
            <th className="px-4 py-3 font-medium text-right">조회수</th>
            <th className="px-4 py-3 font-medium text-right">좋아요</th>
            <th className="px-4 py-3 font-medium text-right">댓글</th>
            <th className="px-4 py-3 font-medium text-right">업로드</th>
          </tr>
        </thead>
        <tbody>
          {sorted.map((v, idx) => (
            <tr
              key={v.id}
              className={`border-t border-gray-800 hover:bg-gray-800/30 transition-colors ${
                idx === 0 ? "bg-indigo-950/20" : ""
              }`}
            >
              <td className="px-4 py-3">
                <div className="flex items-center gap-3">
                  {v.thumbnailUrl ? (
                    <Image
                      src={v.thumbnailUrl}
                      alt={v.title}
                      width={72}
                      height={40}
                      className="rounded object-cover flex-shrink-0"
                    />
                  ) : (
                    <div className="w-[72px] h-[40px] bg-gray-700 rounded flex-shrink-0" />
                  )}
                  <a
                    href={`https://www.youtube.com/watch?v=${v.id}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-gray-200 hover:text-indigo-400 transition-colors line-clamp-2 leading-tight max-w-[260px]"
                  >
                    {idx === 0 && (
                      <span className="text-xs bg-indigo-600 text-white px-1.5 py-0.5 rounded mr-1.5 font-medium">
                        1위
                      </span>
                    )}
                    {v.title}
                  </a>
                </div>
              </td>
              <td className="px-4 py-3 text-right font-mono text-indigo-300 font-medium">
                {fmt(v.viewCount)}
              </td>
              <td className="px-4 py-3 text-right font-mono text-pink-300">
                {fmt(v.likeCount)}
              </td>
              <td className="px-4 py-3 text-right font-mono text-emerald-300">
                {fmt(v.commentCount)}
              </td>
              <td className="px-4 py-3 text-right text-gray-400 text-xs whitespace-nowrap">
                {fmtDate(v.publishedAt)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
