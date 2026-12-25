"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";
import { STOPS } from "@/src/journey/stops.js";

// The ride itself is src/journey/ride.js. This file holds the words, so they work without 3D too.
const stops = STOPS.filter((s) => s.id !== "all");
const LAST = stops.length + 1;

export default function Ride() {
  const root = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const line = useRef<HTMLDivElement>(null);
  const train = useRef<HTMLSpanElement>(null);
  const jump = useRef<(i: number) => void>(() => {});
  const [state, setState] = useState<"wait" | "on" | "off">("wait");
  const [leg, setLeg] = useState(0);
  const [then, setThen] = useState(false);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return setState("off");
    let stop: (() => void) | undefined;
    let gone = false;
    import("@/src/journey/ride.js")
      .then(async ({ startRide, seat }) => {
        jump.current = (i) => {
          const el = root.current!;
          scrollTo({ top: el.offsetTop + seat(i) * (el.offsetHeight - innerHeight), behavior: "smooth" });
        };
        stop = await startRide({
          canvas: canvas.current!,
          section: root.current!,
          onTick: ({ i, done, line: at }: { i: number; done: number; line: [number, number] | null }) => {
            setLeg(i);
            setThen(done > 0.5);
            const tag = line.current;
            if (tag) {
              tag.style.opacity = at && i > 0 && i < LAST ? "1" : "0";
              if (at) tag.style.translate = `calc(${at[0].toFixed(1)}px - 50%) ${at[1].toFixed(1)}px`;
            }
            const k = Math.max(0, Math.min(1, (i - 1 + (i < LAST ? done * 0.98 : 0)) / (LAST - 1)));
            train.current?.style.setProperty("left", `${(7.14 + k * 85.72).toFixed(2)}%`);
          },
        });
        if (gone) stop();
        else setState("on");
      })
      .catch(() => setState("off"));
    return () => {
      gone = true;
      stop?.();
    };
  }, []);

  return (
    <section ref={root} aria-labelledby="slogan" className="ride" data-state={state}>
      <div className="ride-stage">
        <picture>
          <source media="(orientation: portrait)" srcSet="/img/ride-tall.webp" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/img/ride-wide.webp" alt="3D map of one trip: a home street, a hypermarket car park, a main road, a station, a Kuala Lumpur street and a power plant" fetchPriority="high" />
        </picture>
        <canvas ref={canvas} aria-hidden="true" />
        <div ref={line} className="ride-tag" aria-hidden="true">
          <span>2036</span>
          <span>2026</span>
        </div>

        <div className={cn("ride-title", leg > 0 && "is-away")}>
          <h1 id="slogan" lang="ms">
            Lintas dengan selamat dan tak harapkan nasib.
          </h1>
          <p>Cross safely, and don’t count on luck. I’m Alif. Ride with me from home to KL and watch the streets I want by 2036.</p>
          <p className="ride-hint" aria-hidden="true">
            Scroll to ride ↓
          </p>
        </div>

        <ol className="ride-signs">
          {stops.map((s, i) => (
            <li key={s.id} className={cn(leg === i + 1 && "is-on")}>
              <h2>{s.title}</h2>
              <p className={cn("ride-now", then && "is-past")}>
                <b>2026</b> {s.now}
              </p>
              <div className={cn("ride-then", then && "is-here")}>
                <p>
                  <b>2036</b> {s.then}
                </p>
              </div>
              <Link href={s.link[0]}>{s.link[1]}</Link>
            </li>
          ))}
          <li className={cn("ride-end", leg === LAST && "is-on")}>
            <h2>That’s the whole trip</h2>
            <p>
              Nothing was torn down. <span className="ride-drag">Drag the map to look around, or pick</span> <span className="ride-pick">Pick</span> where to go next.
            </p>
            <div>
              <Link href="/jalan-kita" className={"ride-go"}>
                Read the plan
              </Link>
              {/* A static 3D page outside the Next router, so it needs a full page load. */}
              <a href="/3d/map?year=2036" className={"ride-go is-second"}>
                Explore the map
              </a>
            </div>
          </li>
        </ol>

        <nav aria-label="Stops on the ride" className="ride-line">
          <div>
            <span ref={train} className="ride-train" aria-hidden="true" />
            {[...stops.map((s) => s.name), "Whole map"].map((name, i) => (
              <button key={name} type="button" aria-current={leg === i + 1 ? "step" : undefined} onClick={() => jump.current(i + 1)}>
                {name}
              </button>
            ))}
          </div>
        </nav>
      </div>
    </section>
  );
}
