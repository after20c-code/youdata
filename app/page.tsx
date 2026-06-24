"use client";

import { useState } from "react";
import Image from "next/image";
import { AnalyzeChannelResult, AnalyzeVideoResult, CommentAnalysisResult } from "@/lib/types";
import ViewTrendChart from "@/components/ViewTrendChart";
import VideoStatsTable from "@/components/VideoStatsTable";
import SentimentChart from "@/components/SentimentChart";
import SummaryCard, { RepresentativeComments } from "@/components/SummaryCard";
import VideoInfoCard from "@/components/VideoInfoCard";

type Mode = "channel" | "video";
type ChannelStep = "idle" | "channel-loading" | "channel-done" | "comments-loading" | "done";
type VideoStep = "idle" | "loading" | "done";

function formatNum(n: number): string {
  if (n >= 100_000_000) return `${(n / 100_000_000).toFixed(1)}억`;
  if (n >= 10_000) return `${(n / 10_000).toFixed(1)}만`;
  if (n >= 1000) return `${(n / 1000).toFixed(1)}천`;
  return n.toLocaleString();
}

// ─── Channel mode hook ──────────────────────────────────────────────────────

function useChannelMode() {
  const [input, setInput] = useState("");
  const [videoCount, setVideoCount] = useState(10);
  const [step, setStep] = useState<ChannelStep>("idle");
  const [result, setResult] = useState<AnalyzeChannelResult | null>(null);
  const [commentResult, setCommentResult] = useState<CommentAnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const reset = () => {
    setResult(null);
    setCommentResult(null);
    setError(null);
    setStep("idle");
  };

  const analyze = async () => {
    if (!input.trim()) return;
    reset();
    setStep("channel-loading");
    try {
      const res = await fetch("/api/analyze-channel", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ channelInput: input, videoCount }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "채널 분석 실패");
      setResult(data);
      setStep("comments-loading");

      const videoIds = data.videos.map((v: { id: string }) => v.id);
      const cRes = await fetch("/api/analyze-comments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ videoIds, maxPerVideo: 50 }),
      });
      const cData = await cRes.json();
      if (!cRes.ok) throw new Error(cData.error || "댓글 분석 실패");
      setCommentResult(cData);
      setStep("done");
    } catch (err) {
      setError(err instanceof Error ? err.message : "오류가 발생했습니다.");
      setStep(result ? "channel-done" : "idle");
    }
  };

  return { input, setInput, videoCount, setVideoCount, step, result, commentResult, error, analyze };
}

// ─── Video mode hook ────────────────────────────────────────────────────────

function useVideoMode() {
  const [input, setInput] = useState("");
  const [step, setStep] = useState<VideoStep>("idle");
  const [result, setResult] = useState<AnalyzeVideoResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const reset = () => {
    setResult(null);
    setError(null);
    setStep("idle");
  };

  const analyze = async () => {
    if (!input.trim()) return;
    reset();
    setStep("loading");
    try {
      const res = await fetch("/api/analyze-video", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ videoInput: input, maxComments: 100 }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "동영상 분석 실패");
      setResult(data);
      setStep("done");
    } catch (err) {
      setError(err instanceof Error ? err.message : "오류가 발생했습니다.");
      setStep("idle");
    }
  };

  return { input, setInput, step, result, error, analyze };
}

// ─── Main page ──────────────────────────────────────────────────────────────

export default function HomePage() {
  const [mode, setMode] = useState<Mode>("channel");
  const channel = useChannelMode();
  const video = useVideoMode();

  const channelLoading = channel.step === "channel-loading" || channel.step === "comments-loading";
  const videoLoading = video.step === "loading";

  return (
    <main className="min-h-screen bg-gray-950 text-white">
      {/* Header */}
      <header className="border-b border-gray-800 bg-gray-900/80 backdrop-blur sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center gap-3">
          <div className="w-8 h-8 bg-red-600 rounded-lg flex items-center justify-center flex-shrink-0">
            <svg className="w-5 h-5 text-white" viewBox="0 0 24 24" fill="currentColor">
              <path d="M21.8 8s-.2-1.4-.8-2c-.8-.8-1.7-.8-2-.9C16.8 5 12 5 12 5s-4.8 0-7 .1c-.4.1-1.3.1-2 .9-.6.6-.8 2-.8 2S2 9.6 2 11.2v1.5c0 1.6.2 3.2.2 3.2s.2 1.4.8 2c.8.8 1.8.8 2.3.9C6.8 19 12 19 12 19s4.8 0 7-.2c.4 0 1.3-.1 2-.9.6-.6.8-2 .8-2S22 14.4 22 12.8v-1.5C22 9.6 21.8 8 21.8 8zM10 15V9l5.5 3-5.5 3z" />
            </svg>
          </div>
          <span className="font-bold text-lg tracking-tight">YouData</span>
          <span className="text-gray-500 text-sm hidden sm:inline">YouTube 분석 서비스</span>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-4 py-10">
        {/* Hero */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-extrabold mb-3 bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
            YouTube 분석
          </h1>
          <p className="text-gray-400 text-lg">
            채널 또는 동영상의 조회수 동향과 댓글 감성분석을 AI로 제공합니다
          </p>
        </div>

        {/* Mode tabs */}
        <div className="flex gap-1 bg-gray-900 border border-gray-800 rounded-xl p-1 w-fit mx-auto mb-6">
          {(["channel", "video"] as const).map((m) => (
            <button
              key={m}
              onClick={() => setMode(m)}
              className={`px-5 py-2 rounded-lg text-sm font-medium transition-all ${
                mode === m
                  ? "bg-indigo-600 text-white shadow"
                  : "text-gray-400 hover:text-gray-200"
              }`}
            >
              {m === "channel" ? "📺 채널 분석" : "🎬 동영상 분석"}
            </button>
          ))}
        </div>

        {/* ── Channel mode ── */}
        {mode === "channel" && (
          <>
            {/* Search form */}
            <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 mb-8 shadow-xl">
              <div className="flex flex-col md:flex-row gap-3">
                <input
                  type="text"
                  value={channel.input}
                  onChange={(e) => channel.setInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && !channelLoading && channel.analyze()}
                  placeholder="@채널핸들, 채널 URL, 또는 채널명 입력..."
                  className="flex-1 bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all"
                  disabled={channelLoading}
                />
                <select
                  value={channel.videoCount}
                  onChange={(e) => channel.setVideoCount(Number(e.target.value))}
                  className="bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-gray-300 focus:outline-none focus:border-indigo-500 cursor-pointer"
                  disabled={channelLoading}
                >
                  {[5, 10, 15, 20, 30].map((n) => (
                    <option key={n} value={n}>최근 {n}개 영상</option>
                  ))}
                </select>
                <AnalyzeButton onClick={channel.analyze} loading={channelLoading} disabled={!channel.input.trim()} />
              </div>

              {channel.step !== "idle" && (
                <div className="mt-4 flex items-center gap-3 text-sm">
                  <StepIndicator
                    label="채널 & 영상 정보"
                    active={channel.step === "channel-loading"}
                    done={channel.step !== "channel-loading"}
                  />
                  <div className="flex-1 h-px bg-gray-700" />
                  <StepIndicator
                    label="댓글 AI 분석"
                    active={channel.step === "comments-loading"}
                    done={channel.step === "done"}
                  />
                </div>
              )}
            </div>

            {channel.error && <ErrorBox message={channel.error} />}

            {channel.result && (
              <>
                <ChannelHeader channel={channel.result.channel} />
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                  <StatCard label="분석 영상" value={`${channel.result.videos.length}개`} color="indigo" />
                  <StatCard
                    label="총 조회수"
                    value={formatNum(channel.result.videos.reduce((s, v) => s + v.viewCount, 0))}
                    color="purple"
                  />
                  <StatCard
                    label="평균 조회수"
                    value={formatNum(Math.round(
                      channel.result.videos.reduce((s, v) => s + v.viewCount, 0) /
                      (channel.result.videos.length || 1)
                    ))}
                    color="pink"
                  />
                  <StatCard
                    label="총 댓글수"
                    value={formatNum(channel.result.videos.reduce((s, v) => s + v.commentCount, 0))}
                    color="emerald"
                  />
                </div>
                <Section title="📈 조회수 동향">
                  <ViewTrendChart videos={channel.result.videos} />
                </Section>
                <Section title="🎬 영상 목록 (조회수 순)">
                  <VideoStatsTable videos={channel.result.videos} />
                </Section>
              </>
            )}

            {(channel.step === "comments-loading" || channel.commentResult) && (
              <CommentSection loading={channel.step === "comments-loading" && !channel.commentResult} result={channel.commentResult} />
            )}

            {channel.step === "idle" && (
              <EmptyState
                icon="📺"
                title="분석하고 싶은 YouTube 채널을 입력하세요"
                subtitle="예: @Google, https://youtube.com/@MrBeast, MrBeast"
              />
            )}
          </>
        )}

        {/* ── Video mode ── */}
        {mode === "video" && (
          <>
            <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 mb-8 shadow-xl">
              <div className="flex flex-col md:flex-row gap-3">
                <input
                  type="text"
                  value={video.input}
                  onChange={(e) => video.setInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && !videoLoading && video.analyze()}
                  placeholder="YouTube 동영상 URL 또는 영상 ID 입력..."
                  className="flex-1 bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all"
                  disabled={videoLoading}
                />
                <AnalyzeButton onClick={video.analyze} loading={videoLoading} disabled={!video.input.trim()} />
              </div>

              {video.step === "loading" && (
                <div className="mt-4 flex items-center gap-3 text-sm">
                  <StepIndicator label="영상 정보 & 댓글 수집" active={true} done={false} />
                  <div className="flex-1 h-px bg-gray-700" />
                  <StepIndicator label="댓글 AI 분석" active={false} done={false} />
                </div>
              )}
              {video.step === "done" && (
                <div className="mt-4 flex items-center gap-3 text-sm">
                  <StepIndicator label="영상 정보 & 댓글 수집" active={false} done={true} />
                  <div className="flex-1 h-px bg-gray-700" />
                  <StepIndicator label="댓글 AI 분석" active={false} done={true} />
                </div>
              )}

              <p className="mt-3 text-xs text-gray-600">
                지원 형식: youtu.be/ID · youtube.com/watch?v=ID · youtube.com/shorts/ID · 영상 ID(11자)
              </p>
            </div>

            {video.error && <ErrorBox message={video.error} />}

            {video.result && (
              <>
                <VideoInfoCard video={video.result.video} />
                <CommentSection loading={false} result={video.result.commentAnalysis} />
              </>
            )}

            {video.step === "idle" && (
              <EmptyState
                icon="🎬"
                title="분석하고 싶은 YouTube 동영상을 입력하세요"
                subtitle="예: https://www.youtube.com/watch?v=dQw4w9WgXcQ"
              />
            )}
          </>
        )}
      </div>
    </main>
  );
}

// ─── Shared sub-components ──────────────────────────────────────────────────

function AnalyzeButton({
  onClick,
  loading,
  disabled,
}: {
  onClick: () => void;
  loading: boolean;
  disabled: boolean;
}) {
  return (
    <button
      onClick={onClick}
      disabled={loading || disabled}
      className="px-8 py-3 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed rounded-xl font-semibold transition-all shadow-lg shadow-indigo-900/40 whitespace-nowrap"
    >
      {loading ? (
        <span className="flex items-center gap-2">
          <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
          </svg>
          분석 중...
        </span>
      ) : "분석하기"}
    </button>
  );
}

function CommentSection({
  loading,
  result,
}: {
  loading: boolean;
  result: import("@/lib/types").CommentAnalysisResult | null;
}) {
  return (
    <>
      <Section title="💬 댓글 AI 분석">
        {loading ? (
          <div className="flex items-center justify-center py-16 gap-3 text-gray-400">
            <svg className="animate-spin h-6 w-6 text-indigo-400" viewBox="0 0 24 24" fill="none">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
            </svg>
            GPT가 댓글을 분석하는 중...
          </div>
        ) : result ? (
          <div className="grid md:grid-cols-2 gap-8">
            <div>
              <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4">감성 분포</h3>
              <SentimentChart sentiment={result.sentiment} />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4">분석 결과</h3>
              <SummaryCard result={result} />
            </div>
          </div>
        ) : null}
      </Section>

      {result && result.representativeComments.length > 0 && (
        <Section title="🗣 대표 댓글">
          <RepresentativeComments comments={result.representativeComments} />
        </Section>
      )}
    </>
  );
}

function StepIndicator({ label, active, done }: { label: string; active: boolean; done: boolean }) {
  return (
    <span className={`flex items-center gap-1.5 text-xs ${done ? "text-emerald-400" : active ? "text-indigo-400" : "text-gray-600"}`}>
      {done ? (
        <svg className="w-4 h-4" viewBox="0 0 20 20" fill="currentColor">
          <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
        </svg>
      ) : active ? (
        <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
        </svg>
      ) : (
        <div className="w-4 h-4 rounded-full border border-gray-600" />
      )}
      {label}
    </span>
  );
}

function ErrorBox({ message }: { message: string }) {
  return (
    <div className="bg-red-950/50 border border-red-800 rounded-xl p-4 mb-6 text-red-300 text-sm whitespace-pre-line">
      ⚠ {message}
    </div>
  );
}

function ChannelHeader({ channel }: { channel: AnalyzeChannelResult["channel"] }) {
  return (
    <div className="flex items-center gap-4 mb-6 bg-gray-900 border border-gray-800 rounded-2xl p-5">
      {channel.thumbnailUrl ? (
        <Image src={channel.thumbnailUrl} alt={channel.title} width={64} height={64} className="rounded-full ring-2 ring-indigo-600" />
      ) : (
        <div className="w-16 h-16 rounded-full bg-gray-700" />
      )}
      <div className="flex-1 min-w-0">
        <h2 className="text-xl font-bold text-white truncate">{channel.title}</h2>
        <p className="text-gray-400 text-sm mt-0.5 line-clamp-1">{channel.description}</p>
        <div className="flex gap-4 mt-2 text-sm text-gray-500">
          <span>구독자 <span className="text-gray-300">{formatNum(channel.subscriberCount)}</span>명</span>
          <span>영상 <span className="text-gray-300">{formatNum(channel.videoCount)}</span>개</span>
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, value, color }: { label: string; value: string; color: "indigo" | "purple" | "pink" | "emerald" }) {
  const colorMap = {
    indigo: "text-indigo-400 bg-indigo-900/20 border-indigo-800",
    purple: "text-purple-400 bg-purple-900/20 border-purple-800",
    pink: "text-pink-400 bg-pink-900/20 border-pink-800",
    emerald: "text-emerald-400 bg-emerald-900/20 border-emerald-800",
  };
  return (
    <div className={`rounded-xl border p-4 ${colorMap[color]}`}>
      <p className="text-xs text-gray-500 mb-1">{label}</p>
      <p className={`text-2xl font-bold ${colorMap[color].split(" ")[0]}`}>{value}</p>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 mb-6 shadow-lg">
      <h3 className="text-lg font-semibold mb-5">{title}</h3>
      {children}
    </div>
  );
}

function EmptyState({ icon, title, subtitle }: { icon: string; title: string; subtitle: string }) {
  return (
    <div className="text-center py-20 text-gray-600">
      <div className="text-6xl mb-4">{icon}</div>
      <p className="text-lg">{title}</p>
      <p className="text-sm mt-2">{subtitle}</p>
    </div>
  );
}
