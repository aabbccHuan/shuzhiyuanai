import Link from "next/link";

import { HeroParticles } from "./HeroParticles";
import styles from "./ai-hero.module.css";

export default function AIHeroPage() {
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
            题目三：AI 产品首页 Hero 区
          </h1>
          <span className="w-16" aria-hidden />
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-8">
        <div className={styles.mainBleed}>
          <div className={styles.root}>
            <div aria-hidden className={styles.bg}>
              <HeroParticles />
              <div className={styles.glowTop} />
              <div className={styles.glowBottom} />
              <div className={styles.grid} />
              <div className={styles.noise} />
              <div className={styles.vignette} />
            </div>

            <section className={styles.section}>
              <div className={styles.entranceL}>
                <div className={styles.badgeRow}>
                  <span className={styles.badgeDot} />
                  <span>MU · 下一代 AI 工作台</span>
                  <span className={styles.badgePill}>极速 · 可控 · 可解释</span>
                </div>

                <h1 className={styles.headline}>
                  把复杂任务
                  <span className={styles.gradientLine}>变成一次对话</span>
                </h1>

                <p className={styles.lead}>
                  面向内容、研发与运营的 AI Copilot：用结构化指令驱动产出，用可视化轨迹掌控结果。
                  从“想法”到“可交付”，只要几秒。
                </p>

                <div className={styles.ctaRow}>
                  <button type="button" className={styles.ctaPrimary}>
                    <span className={styles.ctaGlow} />
                    <span className={styles.ctaInner}>
                      立即体验
                      <span className={styles.ctaArrow}>→</span>
                    </span>
                  </button>

                  <button type="button" className={styles.ctaSecondary}>
                    查看 Demo
                  </button>

                  <div className={styles.ctaNote}>
                    <div>无需信用卡 · 30 秒上手</div>
                    <div className={styles.ctaNoteMuted}>合规审计 · 可导出 · 可复用</div>
                  </div>
                </div>

                <div className={styles.stats}>
                  {[
                    { k: "2.6x", v: "交付提速" },
                    { k: "98%", v: "结构化一致性" },
                    { k: "<40ms", v: "响应延迟" },
                  ].map((item) => (
                    <div key={item.v} className={styles.statCard}>
                      <div className={styles.statK}>{item.k}</div>
                      <div className={styles.statV}>{item.v}</div>
                    </div>
                  ))}
                </div>
              </div>

              <div className={`${styles.previewCol} ${styles.entranceR}`}>
                <div className={styles.previewGlow} />

                <div className={styles.card}>
                  <div className={styles.winChrome}>
                    <div className={styles.dots}>
                      <div className={styles.dotR} />
                      <div className={styles.dotA} />
                      <div className={styles.dotG} />
                    </div>
                    <div className={styles.winTitle}>Prompt Studio</div>
                  </div>

                  <div className={styles.panel}>
                    <div className={styles.panelLabel}>你的输入</div>
                    <div className={styles.mockInput}>
                      “把这句话优化成更专业、可执行的 AI 指令…”
                    </div>

                    <div className={styles.streamRow}>
                      <div className={styles.panelLabel}>模型输出（流式）</div>
                      <div className={styles.streamMeta}>
                        <span className={styles.pulseDot} />
                        正在生成
                      </div>
                    </div>

                    <div className={styles.monoBox}>
                      你将扮演一名资深产品经理。请输出：
                      <br />
                      1）目标用户画像
                      <br />
                      2）约束条件与边界
                      <br />
                      3）可直接执行的步骤清单
                      <span className={styles.monoCaret}>▍</span>
                    </div>
                  </div>

                  <div className={styles.miniGrid}>
                    {[
                      { t: "结构化", d: "可复用模板" },
                      { t: "可控性", d: "约束可配置" },
                      { t: "可追溯", d: "生成轨迹" },
                    ].map((x) => (
                      <div key={x.t} className={styles.miniCell}>
                        <div className={styles.miniT}>{x.t}</div>
                        <div className={styles.miniD}>{x.d}</div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className={styles.floatL}>
                  <div className={styles.floatTitle}>安全护栏</div>
                  <div className={styles.floatSub}>敏感词过滤 · 合规审计</div>
                </div>
                <div className={styles.floatR}>
                  <div className={styles.floatTitle}>提示词库</div>
                  <div className={styles.floatSub}>行业模板一键套用</div>
                </div>
              </div>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}
