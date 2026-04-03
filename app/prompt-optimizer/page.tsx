"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";

import styles from "./prompt-optimizer.module.css";

export default function PromptOptimizerPage() {
  type Phase = "idle" | "thinking" | "outputting" | "done" | "error";

  const [userInput, setUserInput] = useState("");
  const [optimizedPrompt, setOptimizedPrompt] = useState("");
  const [phase, setPhase] = useState<Phase>("idle");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const runIdRef = useRef(0);
  const abortRef = useRef<AbortController | null>(null);
  const isBusy = phase === "thinking" || phase === "outputting";

  const canSubmit = useMemo(() => userInput.trim().length > 0, [userInput]);

  const cancelCurrentRun = () => {
    abortRef.current?.abort();
    abortRef.current = null;
  };

  useEffect(() => {
    return () => {
      cancelCurrentRun();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleGenerate = async () => {
    const input = userInput.trim();
    if (!input) return;

    cancelCurrentRun();
    const runId = ++runIdRef.current;
    const controller = new AbortController();
    abortRef.current = controller;

    setErrorMsg(null);
    setOptimizedPrompt("");
    setPhase("thinking");

    try {
      const res = await fetch("/api/optimize-prompt", {
        method: "POST",
        headers: { "Content-Type": "application/json; charset=utf-8" },
        body: JSON.stringify({ prompt: input }),
        signal: controller.signal,
      });

      if (!res.ok) {
        throw new Error(`请求失败（HTTP ${res.status}）`);
      }
      if (!res.body) {
        throw new Error("响应不支持流式读取");
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder("utf-8");
      let startedOutput = false;

      while (true) {
        const { value, done } = await reader.read();
        if (runIdRef.current !== runId) {
          try {
            await reader.cancel();
          } catch {
            // ignore
          }
          return;
        }
        if (done) break;
        if (!value) continue;

        const text = decoder.decode(value, { stream: true });
        if (!startedOutput && text.length > 0) {
          startedOutput = true;
          setPhase("outputting");
        }

        if (text.length > 0) {
          setOptimizedPrompt((prev) => prev + text);
        }
      }

      if (runIdRef.current === runId) {
        setPhase("done");
        abortRef.current = null;
      }
    } catch (e) {
      if (controller.signal.aborted) {
        return;
      }
      const msg = e instanceof Error ? e.message : "未知错误";
      setErrorMsg(msg);
      setPhase("error");
      abortRef.current = null;
    }
  };

  const statusText =
    phase === "thinking"
      ? "正在思考…"
      : phase === "outputting"
        ? "正在输出…"
        : phase === "done"
          ? "已完成"
          : phase === "error"
            ? "出错了"
            : "等待输入";

  return (
    <div className="min-h-screen bg-zinc-50 font-sans dark:bg-zinc-950">
      <header className="border-b border-zinc-200 bg-white px-4 py-3 dark:border-zinc-800 dark:bg-zinc-900">
        <div className="mx-auto flex max-w-3xl items-center justify-between">
          <Link
            href="/"
            className="text-sm font-medium text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-50"
          >
            ← 返回首页
          </Link>
          <h1 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">
            题目一：AI 提示词优化器
          </h1>
          <span className="w-16" aria-hidden />
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-8">
        <div className={styles.answer}>
          <div className={styles.block}>
            <h2 className={styles.h2}>输入简单描述</h2>
            <p className={styles.desc}>
              点击「生成」后会先进入思考阶段，再以打字机效果逐字输出优化后的 Prompt。
              如果未输出完再次点击，会自动中断上一轮，避免文字重叠。
            </p>
            <textarea
              value={userInput}
              onChange={(e) => setUserInput(e.target.value)}
              placeholder="例如：帮我写一个更专业的提示词，让 AI 生成一份适合应届生的前端简历。"
              rows={5}
              className={styles.textarea}
            />
            <div className={styles.toolbar}>
              <div className={styles.status}>
                状态：<span className={styles.statusStrong}>{statusText}</span>
              </div>
              <div className={styles.actions}>
                <button
                  type="button"
                  onClick={() => {
                    cancelCurrentRun();
                    setPhase("idle");
                  }}
                  disabled={!isBusy}
                  className={styles.btnGhost}
                >
                  取消
                </button>
                <button
                  type="button"
                  onClick={handleGenerate}
                  disabled={!canSubmit}
                  className={styles.btnPrimary}
                >
                  {isBusy ? "重新生成" : "生成"}
                </button>
              </div>
            </div>
          </div>

          <section className={styles.output}>
            <div className={styles.outputHead}>
              <h3 className={styles.outputTitle}>优化后的 Prompt（流式输出）</h3>
              <button
                type="button"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(optimizedPrompt);
                  } catch {
                    // ignore
                  }
                }}
                disabled={optimizedPrompt.trim().length === 0}
                className={styles.btnCopy}
              >
                复制
              </button>
            </div>

            <div className={styles.outputBody}>
              {errorMsg ? (
                <div className={styles.error}>{errorMsg}</div>
              ) : (
                <pre className={styles.pre}>
                  {optimizedPrompt.length > 0 ? (
                    optimizedPrompt
                  ) : (
                    <span className={styles.placeholder}>
                      {phase === "thinking"
                        ? "AI 正在思考中…"
                        : "这里会显示 AI 优化后的 Prompt"}
                    </span>
                  )}
                  {phase === "outputting" ? <span className={styles.caret}>▍</span> : null}
                </pre>
              )}
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
