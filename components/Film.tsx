"use client";

import { useRef, type CSSProperties } from "react";
import { cn } from "@/lib/cn";
import { sound } from "@/src/sound.js";
import { frameSrc, useFrames, type FilmOptions } from "./useFrames";

export type FilmSteps = { from: number; to: number; title: string; body: string }[];

/** Settings for a scroll scene. Call it once per file, outside the component. The sky darkens and the street quietens from `dusk` on. */
export function makeFilm(dir: string, counts: FilmOptions["counts"], steps: FilmSteps, dusk: number): FilmOptions {
  let night = -1;
  let inside = false;
  return {
    dir,
    counts,
    lazy: true,
    marks: [...new Set(steps.flatMap((s) => [s.from, s.to]))],
    place: (im, cv, set) => {
      const k = set === "wide" ? Math.max(cv.width / im.width, cv.height / im.height) : cv.width / im.width;
      return { k, x: (cv.width - im.width * k) / 2, y: (cv.height - im.height * k) * (set === "wide" ? 0.5 : 0.35) };
    },
    onMove: (p, cv) => {
      const n = Math.round(Math.max(0, Math.min(1, (p - dusk) / 0.14)) * 100);
      if (n !== night) cv.parentElement!.style.setProperty("--night", `${(night = n)}%`);
      // Leaves the sound alone until the scene is really on screen.
      const here = p > 0 && p < 1;
      if (here || inside) sound.mood({ band: Math.min(1, p * 1.6), jam: Math.max(0, 0.7 - p * 2.4), day: Math.min(1, p * 2) * (1 - n / 100), night: n / 100 });
      inside = here;
    },
  };
}

/** A 3D model that builds itself as you scroll, with one caption at a time. `still` is shown with reduced motion. */
export default function Film({ film, steps, still, alt }: { film: FilmOptions; steps: FilmSteps; still: string; alt: string }) {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const at = useFrames(root, canvas, film);
  return (
    <div ref={root} className="carpark" style={{ "--steps": steps.length } as CSSProperties}>
      <div className="carpark-stage">
        <picture>
          <source media="(prefers-reduced-motion: reduce)" srcSet={still} />
          <source media="(orientation: portrait)" srcSet={frameSrc(film.dir, "tall", 0)} />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={frameSrc(film.dir, "wide", 0)} alt={alt} loading="lazy" />
        </picture>
        <canvas ref={canvas} aria-hidden="true" />
        <ol className="carpark-steps">
          {steps.map((s) => (
            <li key={s.title} className={cn(at >= s.from && at < s.to && "is-on")}>
              <h3>{s.title}</h3>
              <p>{s.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
