"use client";

import { useRef, type CSSProperties } from "react";
import { cn } from "@/lib/cn";
import { frameSrc, useFrames } from "./useFrames";

// Frames come from blender/scripts/integration/gather.py. A hypermarket car park turns into a place to hang out.
const film: Parameters<typeof useFrames>[2] = {
  dir: "carpark",
  counts: { wide: 72, tall: 54 },
  lazy: true,
  place: (im, cv, set) => {
    const k = set === "wide" ? Math.max(cv.width / im.width, cv.height / im.height) : cv.width / im.width;
    return { k, x: (cv.width - im.width * k) / 2, y: set === "wide" ? (cv.height - im.height * k) / 2 : (cv.height - im.height * k) * 0.35 };
  },
};

const steps = [
  { from: 0, to: 0.13, title: "Today: musty, hot and mostly empty", body: "You park, you shop, you leave. Nobody stays a minute longer than they have to." },
  { from: 0.13, to: 0.29, title: "The cars stack up", body: "They move into one shaded building, with food stalls along the ground floor." },
  { from: 0.29, to: 0.4, title: "The tarmac opens up", body: "A garden and a fountain take the middle. The hypermarket stays exactly as it is." },
  { from: 0.4, to: 0.57, title: "A curved row of cafés goes in", body: "Low cafés with roof terraces and shade along the whole front, and a wide path to the hypermarket doors. The shape comes from the crescent in Bukit Tunku." },
  { from: 0.57, to: 0.82, title: "And people turn up", body: "By bus as well. There’s futsal, a playground, a pasar malam and a wall to recycle at." },
  { from: 0.82, to: 2, title: "They stay after dark", body: "A film on the big screen, lights over the garden, and kopi until late." },
];

export default function CarPark() {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const at = useFrames(root, canvas, film);
  const night = Math.max(0, Math.min(1, (at - 0.8) / 0.16));
  return (
    <div ref={root} className="carpark" style={{ "--night": `${Math.round(night * 100)}%` } as CSSProperties}>
      <div className="carpark-stage">
        <picture>
          <source media="(prefers-reduced-motion: reduce)" srcSet="/img/carpark-2036.webp" />
          <source media="(orientation: portrait)" srcSet={frameSrc(film.dir, "tall", 0)} />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={frameSrc(film.dir, "wide", 0)}
            alt="3D model of a hypermarket car park that becomes a curved row of cafés around a garden, with a playground, futsal court, night market and outdoor cinema"
            loading="lazy"
          />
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
