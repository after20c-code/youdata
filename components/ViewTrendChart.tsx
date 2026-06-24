"use client";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
} from "recharts";
import { VideoStats } from "@/lib/types";

interface Props {
  videos: VideoStats[];
}

function formatViews(value: number): string {
  if (value >= 100_000_000) return `${(value / 100_000_000).toFixed(1)}억`;
  if (value >= 10_000) return `${(value / 10_000).toFixed(1)}만`;
  if (value >= 1000) return `${(value / 1000).toFixed(1)}천`;
  return String(value);
}

function formatDate(dateStr: string): string {
  const d = new Date(dateStr);
  return `${d.getMonth() + 1}/${d.getDate()}`;
}

interface TooltipPayload {
  value: number;
  name: string;
}

const CustomTooltip = ({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: TooltipPayload[];
  label?: string;
}) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-gray-900 border border-gray-700 rounded-lg p-3 text-sm shadow-xl">
        <p className="text-gray-400 mb-1">{label}</p>
        {payload.map((p, i) => (
          <p key={i} className="font-semibold text-white">
            {p.name === "viewCount" ? "조회수" : p.name}:{" "}
            <span className="text-indigo-400">{p.value.toLocaleString()}</span>
          </p>
        ))}
      </div>
    );
  }
  return null;
};

export default function ViewTrendChart({ videos }: Props) {
  const sorted = [...videos].sort(
    (a, b) => new Date(a.publishedAt).getTime() - new Date(b.publishedAt).getTime()
  );

  const data = sorted.map((v) => ({
    name: formatDate(v.publishedAt),
    title: v.title.length > 20 ? v.title.slice(0, 20) + "…" : v.title,
    viewCount: v.viewCount,
  }));

  const avgViews = Math.round(
    videos.reduce((s, v) => s + v.viewCount, 0) / (videos.length || 1)
  );

  return (
    <div className="w-full">
      <ResponsiveContainer width="100%" height={320}>
        <LineChart data={data} margin={{ top: 10, right: 20, left: 10, bottom: 10 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
          <XAxis
            dataKey="name"
            tick={{ fill: "#9CA3AF", fontSize: 12 }}
            tickLine={false}
          />
          <YAxis
            tickFormatter={formatViews}
            tick={{ fill: "#9CA3AF", fontSize: 12 }}
            tickLine={false}
            axisLine={false}
            width={55}
          />
          <Tooltip content={<CustomTooltip />} />
          <ReferenceLine
            y={avgViews}
            stroke="#F59E0B"
            strokeDasharray="6 3"
            label={{ value: "평균", fill: "#F59E0B", fontSize: 11, position: "right" }}
          />
          <Line
            type="monotone"
            dataKey="viewCount"
            stroke="#6366F1"
            strokeWidth={2.5}
            dot={{ fill: "#6366F1", r: 4, strokeWidth: 0 }}
            activeDot={{ r: 6, fill: "#818CF8" }}
          />
        </LineChart>
      </ResponsiveContainer>
      <p className="text-center text-sm text-gray-500 mt-1">
        평균 조회수: <span className="text-yellow-400 font-medium">{formatViews(avgViews)}</span>회
      </p>
    </div>
  );
}
