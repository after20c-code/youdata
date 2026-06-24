"use client";

import Image from "next/image";
import { AnalyzeVideoResult } from "@/lib/types";

interface Props {
  video: AnalyzeVideoResult["video"];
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
    month: "long",
    day: "numeric",
  });
}

export default function VideoInfoCard({ video }: Props) {
  return (
    <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5 mb-6">
      <div className="flex flex-col md:flex-row gap-5">
        {video.thumbnailUrl && (
          <a
            href={`https://www.youtube.com/watch?v=${video.id}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-shrink-0 group relative"
          >
            <Image
              src={video.thumbnailUrl}
              alt={video.title}
              width={280}
              height={157}
              className="rounded-xl object-cover w-full md:w-[280px] group-hover:opacity-80 transition-opacity"
            />
            <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
              <div className="w-12 h-12 bg-red-600 rounded-full flex items-center justify-center shadow-lg">
                <svg className="w-5 h-5 text-white ml-1" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M8 5v14l11-7z" />
                </svg>
              </div>
            </div>
          </a>
        )}

        <div className="flex-1 min-w-0">
          <a
            href={`https://www.youtube.com/watch?v=${video.id}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xl font-bold text-white hover:text-indigo-400 transition-colors leading-tight block mb-2"
          >
            {video.title}
          </a>
          <p className="text-sm text-gray-400 mb-4">
            {video.channelTitle} · {fmtDate(video.publishedAt)}
          </p>

          <div className="grid grid-cols-3 gap-3">
            <div className="bg-indigo-900/20 border border-indigo-800 rounded-xl p-3 text-center">
              <p className="text-xl font-bold text-indigo-400">{fmt(video.viewCount)}</p>
              <p className="text-xs text-gray-500 mt-0.5">조회수</p>
            </div>
            <div className="bg-pink-900/20 border border-pink-800 rounded-xl p-3 text-center">
              <p className="text-xl font-bold text-pink-400">{fmt(video.likeCount)}</p>
              <p className="text-xs text-gray-500 mt-0.5">좋아요</p>
            </div>
            <div className="bg-emerald-900/20 border border-emerald-800 rounded-xl p-3 text-center">
              <p className="text-xl font-bold text-emerald-400">{fmt(video.commentCount)}</p>
              <p className="text-xs text-gray-500 mt-0.5">댓글수</p>
            </div>
          </div>

          {video.description && (
            <p className="mt-4 text-sm text-gray-500 line-clamp-2 leading-relaxed">
              {video.description}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
