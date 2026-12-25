"use client";

import { useRef, type CSSProperties } from "react";
import { cn } from "@/lib/cn";
import { frameSrc, useFrames } from "./useFrames";

export type FilmSteps = { from: number; to: number; title: string; body: string }[];

// A 3D model that builds itself as you scroll, with one caption at a time.
export const fit: Parameters<typeof useFrames>[2]["place"] = (im, cv, set) => {
  const k = set === "wide" ? Math.max(cv.width / im.width, cv.height / im.height) : cv.width / im.width;
  return { k, x: (cv.width - im.width * k) / 2, y: set === "wide" ? (cv.height - im.height * k) / 2 : (cv.height - im.height * k) * 0.35 };
};

/** Pass a module-level `film`. `still` is shown with reduced motion, `dusk` is when the sky starts to darken. */
export default function Film({ film, steps, still, alt, dusk }: { film: Parameters<typeof useFrames>[2]; steps: FilmSteps; still: string; alt: string; dusk: number }) {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const at = useFrames(root, canvas, film);
  const night = Math.max(0, Math.min(1, (at - dusk) / 0.14));
  return (
    <div ref={root} className="carpark" style={{ "--night": `${Math.round(night * 100)}%`, "--steps": steps.length } as CSSProperties}>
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
