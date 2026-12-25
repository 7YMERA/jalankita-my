"use client";

import { useRef } from "react";
import { cn } from "@/lib/cn";
import { frameSrc, useFrames, type FilmOptions } from "./useFrames";

// Frames come from blender/scripts/integration/crossing.py. The street fixes itself as you scroll across it.
const film: FilmOptions = {
  dir: "crossing",
  counts: { wide: 84, tall: 60 },
  lazy: true,
  marks: [0.06, 0.09, 0.25, 0.27, 0.47, 0.52, 0.83, 0.9],
  place: (im, cv) => {
    const k = Math.max(cv.width / im.width, cv.height / im.height);
    return { k, x: 0, y: (cv.height - im.height * k) / 2 };
  },
};

const signs = [
  { from: 0.09, to: 0.25, title: "The road comes up to meet you", body: "No kerb to climb down. A raised crossing is a hump, so cars slow down whether they want to or not." },
  { from: 0.27, to: 0.47, title: "The street gets narrower", body: "Trees stand where cars used to park, and there’s an island halfway. A tight street makes people drive slowly." },
  { from: 0.52, to: 0.83, title: "The sidewalk doesn’t stop for a driveway", body: "It runs straight over. Cars going into the office climb up onto your path, so they wait for you." },
  { from: 0.9, to: 2, title: "And you’re across", body: "No running, no waving your hand, no luck." },
];

export default function Crossing() {
  const root = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const at = useFrames(root, canvas, film);
  const away = at >= 0.06;
  return (
    <section ref={root} id="cross-scene" aria-labelledby="cross" className="crossing bg-lane-moto text-[#14191f]">
      <div className="crossing-stage">
        <picture>
          <source media="(orientation: portrait)" srcSet={frameSrc(film.dir, "tall", 0)} />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={frameSrc(film.dir, "wide", 0)} loading="lazy" alt="A wheelchair user, a child, a grandmother, a student and a parent with a stroller stuck at the kerb of a road full of cars, with a car parked across the sidewalk" />
        </picture>
        <canvas ref={canvas} aria-hidden="true" />
        <div className="shell crossing-words">
          <div className={cn("crossing-title", away && "is-away")}>
            <h2 id="cross">Cross the road with them</h2>
            <p className="mt-4 max-w-[26rem] text-lead font-bold max-sm:text-body">A wheelchair user, a child, a nenek, a student and a stroller. Scroll, and the street fixes itself.</p>
            <p className="crossing-hint mt-5 font-bold">Scroll to cross<span className="max-sm:hidden"> the road</span> ↓</p>
          </div>
          <ol className="crossing-signs">
            {signs.map((s) => (
              <li key={s.title} className={cn(at >= s.from && at < s.to && "is-on")}>
                <h3>{s.title}</h3>
                <p>{s.body}</p>
              </li>
            ))}
          </ol>
        </div>
        <a href="#sidewalk" className={cn("crossing-skip", !away && "max-sm:hidden")}>
          Skip the walk
        </a>
      </div>
    </section>
  );
}
