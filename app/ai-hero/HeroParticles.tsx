"use client";

import Particles from "@tsparticles/react";
import { tsParticles } from "@tsparticles/engine";
import { loadSlim } from "@tsparticles/slim";
import { useEffect, useMemo, useState } from "react";
import type { ISourceOptions } from "@tsparticles/engine";

import styles from "./ai-hero.module.css";

export function HeroParticles() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      await loadSlim(tsParticles);
      if (!cancelled) setReady(true);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const options = useMemo<ISourceOptions>(
    () => ({
      fullScreen: { enable: false },
      background: { color: { value: "transparent" } },
      fpsLimit: 50,
      detectRetina: true,
      particles: {
        number: { value: 36, density: { enable: true, width: 900, height: 700 } },
        color: { value: ["#22d3ee", "#38bdf8", "#a78bfa"] },
        opacity: { value: { min: 0.12, max: 0.38 } },
        size: { value: { min: 1, max: 2.2 } },
        links: {
          enable: true,
          distance: 110,
          color: "#38bdf8",
          opacity: 0.18,
          width: 1,
        },
        move: {
          enable: true,
          speed: 0.35,
          direction: "none",
          random: true,
          straight: false,
          outModes: { default: "bounce" },
        },
      },
      interactivity: {
        events: {
          onHover: { enable: false },
          onClick: { enable: false },
          resize: { enable: true },
        },
      },
    }),
    []
  );

  if (!ready) return null;

  return (
    <Particles
      id="ai-hero-tsparticles"
      className={styles.particles}
      options={options}
    />
  );
}
