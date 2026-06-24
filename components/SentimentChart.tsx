"use client";

import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from "recharts";
import { SentimentResult } from "@/lib/types";

interface Props {
  sentiment: SentimentResult;
}

const COLORS = {
  긍정: "#10B981",
  중립: "#6B7280",
  부정: "#EF4444",
};

interface TooltipPayload {
  value: number;
  name: string;
}

const CustomTooltip = ({
  active,
  payload,
}: {
  active?: boolean;
  payload?: TooltipPayload[];
}) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-gray-900 border border-gray-700 rounded-lg px-3 py-2 text-sm shadow-xl">
        <span className="text-white font-medium">
          {payload[0].name}: {payload[0].value}%
        </span>
      </div>
    );
  }
  return null;
};

export default function SentimentChart({ sentiment }: Props) {
  const data = [
    { name: "긍정", value: sentiment.positive },
    { name: "중립", value: sentiment.neutral },
    { name: "부정", value: sentiment.negative },
  ].filter((d) => d.value > 0);

  return (
    <div className="flex flex-col items-center gap-4">
      <ResponsiveContainer width="100%" height={240}>
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={60}
            outerRadius={100}
            paddingAngle={3}
            dataKey="value"
          >
            {data.map((entry, index) => (
              <Cell
                key={`cell-${index}`}
                fill={COLORS[entry.name as keyof typeof COLORS]}
                stroke="transparent"
              />
            ))}
          </Pie>
          <Tooltip content={<CustomTooltip />} />
          <Legend
            formatter={(value) => (
              <span className="text-sm text-gray-300">{value}</span>
            )}
          />
        </PieChart>
      </ResponsiveContainer>

      <div className="flex gap-6 text-center">
        <div>
          <p className="text-2xl font-bold text-emerald-400">{sentiment.positive}%</p>
          <p className="text-xs text-gray-500 mt-0.5">긍정</p>
        </div>
        <div className="border-l border-gray-700" />
        <div>
          <p className="text-2xl font-bold text-gray-400">{sentiment.neutral}%</p>
          <p className="text-xs text-gray-500 mt-0.5">중립</p>
        </div>
        <div className="border-l border-gray-700" />
        <div>
          <p className="text-2xl font-bold text-red-400">{sentiment.negative}%</p>
          <p className="text-xs text-gray-500 mt-0.5">부정</p>
        </div>
      </div>
    </div>
  );
}
