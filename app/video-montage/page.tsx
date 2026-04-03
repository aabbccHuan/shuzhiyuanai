"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";

import styles from "./video-montage.module.css";

/** 素材列表 */
const MEDIA_SOURCES = [
  { id: "a", name: "视频 A", src: "/videos/a.mp4" },
  { id: "b", name: "视频 B", src: "/videos/b.mp4" },
];

/** 时间线片段类型 */
export interface TimelineClip {
  /** 唯一标识（用于 key 和排序） */
  id: string;
  /** 素材名称 */
  name: string;
  /** 视频文件路径 */
  src: string;
  /** 截取起始时间（秒） */
  startTime: number;
  /** 截取结束时间（秒） */
  endTime: number;
}

export default function VideoMontagePage() {
  const [clips, setClips] = useState<TimelineClip[]>([]);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const playSessionIdRef = useRef(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [activeClipIndex, setActiveClipIndex] = useState<number | null>(null);
  const [currentProgress, setCurrentProgress] = useState(0);

  const totalDuration = useMemo(() => {
    return clips.reduce((sum, c) => sum + Math.max(0, c.endTime - c.startTime), 0);
  }, [clips]);

  const cumulativeOffsets = useMemo(() => {
    const offsets: number[] = [];
    let acc = 0;
    for (const c of clips) {
      offsets.push(acc);
      acc += Math.max(0, c.endTime - c.startTime);
    }
    return offsets;
  }, [clips]);

  const handleAddToTimeline = (source: (typeof MEDIA_SOURCES)[number]) => {
    const id =
      typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID()
        : `${Date.now()}-${Math.random().toString(16).slice(2)}`;

    setClips((prev) => [
      ...prev,
      {
        id,
        name: source.name,
        src: source.src,
        startTime: 0,
        endTime: 3,
      },
    ]);
  };

  const handleUpdateClip = (clipId: string, field: "startTime" | "endTime", value: number) => {
    setClips((prev) =>
      prev.map((c) => {
        if (c.id !== clipId) return c;
        const next = { ...c, [field]: value };
        if (Number.isNaN(next.startTime)) next.startTime = 0;
        if (Number.isNaN(next.endTime)) next.endTime = next.startTime + 0.1;
        if (next.endTime <= next.startTime) {
          next.endTime = next.startTime + 0.1;
        }
        if (next.startTime < 0) next.startTime = 0;
        if (next.endTime < 0) next.endTime = 0.1;
        return next;
      }),
    );
  };

  const handleRemoveClip = (clipId: string) => {
    setClips((prev) => prev.filter((c) => c.id !== clipId));
  };

  const handlePlay = () => {
    if (clips.length === 0) return;
    playSessionIdRef.current += 1;
    setIsPlaying(true);
    setCurrentProgress(0);
    setActiveClipIndex(0);
  };

  const handleStop = () => {
    playSessionIdRef.current += 1;
    setIsPlaying(false);
    setActiveClipIndex(null);
    setCurrentProgress(0);
    const v = videoRef.current;
    if (v) {
      v.pause();
      v.removeAttribute("src");
      v.load();
    }
  };

  const gotoNextClip = () => {
    setActiveClipIndex((idx) => {
      if (idx === null) return null;
      const next = idx + 1;
      if (next >= clips.length) {
        setIsPlaying(false);
        return null;
      }
      return next;
    });
  };

  useEffect(() => {
    if (!isPlaying) return;
    if (activeClipIndex === null) return;
    const clip = clips[activeClipIndex];
    if (!clip) return;

    const v = videoRef.current;
    if (!v) return;
    const sessionId = playSessionIdRef.current;

    const ensureStartAndPlay = async () => {
      if (v.src !== new URL(clip.src, window.location.href).href) {
        v.src = clip.src;
      }
      v.preload = "auto";
      v.playsInline = true;
      v.muted = false;

      const onLoadedMetadata = () => {
        if (playSessionIdRef.current !== sessionId) return;
        const safeStart = Math.max(0, clip.startTime);
        const safeEnd = Math.max(safeStart + 0.05, clip.endTime);
        const duration = Number.isFinite(v.duration) ? v.duration : undefined;

        const start = duration ? Math.min(safeStart, Math.max(0, duration - 0.05)) : safeStart;
        const end = duration ? Math.min(safeEnd, Math.max(start + 0.05, duration)) : safeEnd;

        if (end !== clip.endTime || start !== clip.startTime) {
          handleUpdateClip(clip.id, "startTime", start);
          handleUpdateClip(clip.id, "endTime", end);
        }

        try {
          v.currentTime = start;
        } catch {
          // ignore
        }
        void v.play().catch(() => {
          // ignore
        });
      };

      v.addEventListener("loadedmetadata", onLoadedMetadata, { once: true });
      v.load();
    };

    void ensureStartAndPlay();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeClipIndex, isPlaying]);

  useEffect(() => {
    if (activeClipIndex === null) return;
    if (activeClipIndex >= clips.length) {
      setActiveClipIndex(clips.length === 0 ? null : clips.length - 1);
    }
  }, [clips.length, activeClipIndex]);

  const handleTimeUpdate = () => {
    if (!isPlaying) return;
    if (activeClipIndex === null) return;
    const clip = clips[activeClipIndex];
    const v = videoRef.current;
    if (!clip || !v) return;

    const base = cumulativeOffsets[activeClipIndex] ?? 0;
    const elapsedInClip = Math.max(0, v.currentTime - clip.startTime);
    const nextProgress = base + elapsedInClip;
    setCurrentProgress(Math.min(totalDuration, Math.max(0, nextProgress)));

    const epsilon = 0.04;
    if (v.currentTime >= clip.endTime - epsilon) {
      gotoNextClip();
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-zinc-50 font-sans dark:bg-zinc-950">
      {/* 顶部导航 */}
      <header className="border-b border-zinc-200 bg-white px-4 py-3 dark:border-zinc-800 dark:bg-zinc-900">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <Link
            href="/"
            className="text-sm font-medium text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-50"
          >
            ← 返回首页
          </Link>
          <h1 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">
            题目二：视频剪辑台
          </h1>
          <span className="w-16" aria-hidden />
        </div>
      </header>

      {/* 主体区域：左侧素材面板 + 右侧预览 */}
      <div className="mx-auto flex w-full max-w-7xl flex-1 gap-4 p-4">
        {/* ===== 左侧素材面板 ===== */}
        <aside className="w-60 shrink-0 rounded-lg border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
          <h2 className="mb-3 text-sm font-semibold text-zinc-900 dark:text-zinc-50">
            素材库
          </h2>
          <ul className="space-y-3">
            {MEDIA_SOURCES.map((source) => (
              <li
                key={source.id}
                className="overflow-hidden rounded-lg border border-zinc-200 dark:border-zinc-700"
              >
                <video
                  src={source.src}
                  muted
                  preload="metadata"
                  className="aspect-video w-full bg-black object-cover"
                />
                <div className="flex items-center justify-between px-3 py-2">
                  <span className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
                    {source.name}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleAddToTimeline(source)}
                    className="rounded bg-blue-600 px-2 py-1 text-xs font-medium text-white transition hover:bg-blue-700"
                  >
                    添加
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </aside>

        {/* ===== 右侧预览区 ===== */}
        <section className="flex flex-1 flex-col items-center justify-center rounded-lg border border-zinc-200 bg-black dark:border-zinc-800">
          <video
            ref={videoRef}
            className="aspect-video w-full max-w-2xl"
            controls={false}
            playsInline
            onTimeUpdate={handleTimeUpdate}
            onEnded={() => {
              if (isPlaying) gotoNextClip();
            }}
          />
          <p className="mt-4 text-sm text-zinc-500">
            {clips.length === 0
              ? "请从左侧素材库添加片段到时间线"
              : isPlaying
                ? "正在按时间线顺序播放…"
                : "点击下方播放按钮开始预览"}
          </p>
        </section>
      </div>

      {/* ===== 底部时间线 ===== */}
      <footer className="border-t border-zinc-200 bg-white px-4 py-4 dark:border-zinc-800 dark:bg-zinc-900">
        <div className="mx-auto max-w-7xl">
          {/* 控制栏 */}
          <div className="mb-3 flex items-center gap-4">
            <button
              type="button"
              onClick={handlePlay}
              disabled={clips.length === 0 || isPlaying}
              className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              ▶ 播放
            </button>
            <button
              type="button"
              onClick={handleStop}
              disabled={!isPlaying}
              className={styles.stopBtn}
            >
              ■ 停止
            </button>
            <span className="text-xs text-zinc-500 dark:text-zinc-400">
              总时长：{totalDuration.toFixed(1)}s
            </span>
            {activeClipIndex !== null ? (
              <span className={styles.meta}>
                当前片段：{activeClipIndex + 1}/{clips.length}
              </span>
            ) : null}
          </div>

          {/* 进度条 */}
          <div className="mb-3 h-2 w-full overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-700">
            <div
              className="h-full rounded-full bg-blue-600 transition-all"
              style={{
                width: totalDuration > 0 ? `${(currentProgress / totalDuration) * 100}%` : "0%",
              }}
            />
          </div>

          {/* 时间线轨道 */}
          <div className="flex min-h-[64px] items-center gap-2 rounded-lg border-2 border-dashed border-zinc-300 p-3 dark:border-zinc-600">
            {clips.length === 0 ? (
              <p className="w-full text-center text-sm text-zinc-400">
                时间线为空 — 从左侧添加素材片段
              </p>
            ) : (
              <div className={`${styles.timelineScroll} w-full min-w-0 flex-1`}>
                <ul className={styles.clipList}>
                  {clips.map((clip) => (
                    <li key={clip.id} className={styles.clipCard}>
                      <div className={styles.clipHead}>
                        <span className={styles.clipTitle}>{clip.name}</span>
                        <button
                          type="button"
                          onClick={() => handleRemoveClip(clip.id)}
                          disabled={isPlaying}
                          className={styles.clipRemove}
                          aria-label={`删除 ${clip.name}`}
                        >
                          ✕
                        </button>
                      </div>
                      <div className={styles.clipFields}>
                        <label className={styles.fieldLabel}>
                          <span className={styles.fieldPrefix}>起</span>
                          <input
                            type="number"
                            step={0.1}
                            min={0}
                            value={Number.isFinite(clip.startTime) ? clip.startTime : 0}
                            onChange={(e) =>
                              handleUpdateClip(clip.id, "startTime", Number.parseFloat(e.target.value))
                            }
                            disabled={isPlaying}
                            className={styles.input}
                          />
                          <span className={styles.fieldSuffix}>s</span>
                        </label>
                        <label className={styles.fieldLabel}>
                          <span className={styles.fieldPrefix}>止</span>
                          <input
                            type="number"
                            step={0.1}
                            min={0.1}
                            value={Number.isFinite(clip.endTime) ? clip.endTime : clip.startTime + 0.1}
                            onChange={(e) =>
                              handleUpdateClip(clip.id, "endTime", Number.parseFloat(e.target.value))
                            }
                            disabled={isPlaying}
                            className={styles.input}
                          />
                          <span className={styles.fieldSuffix}>s</span>
                        </label>
                        <span className={styles.clipDur}>
                          时长 {Math.max(0, clip.endTime - clip.startTime).toFixed(1)}s
                        </span>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      </footer>
    </div>
  );
}
