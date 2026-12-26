"use client";

import { BusFront } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { PlayWithSound } from "@/components/Sound";
import { cn } from "@/lib/cn";
import { sound } from "@/src/sound.js";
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
  const [away, setAway] = useState(false);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return setState("off");
    let stop: (() => void) | undefined;
    let gone = false;
    import("@/src/journey/ride.js")
      .then(async ({ startRide, seat }) => {
        jump.current = (i) => {
          const el = root.current!;
          scrollTo({ top: el.offsetTop + seat(i) * (el.offsetHeight - canvas.current!.clientHeight), behavior: "smooth" });
        };
        stop = await startRide({
          canvas: canvas.current!,
          section: root.current!,
          onTick: ({ i, p, done, away, line: at }: { i: number; p: number; done: number; away: boolean; line: [number, number] | null }) => {
            // The jam fades and the band joins in as the yellow line passes. After dark, the crickets take over.
            const night = Math.max(0, Math.min(1, (p - 0.76) / 0.12));
            if (p < 1) sound.mood({ band: Math.min(1, done + i * 0.06), jam: 0.9 * (1 - done) * (1 - night), day: done * (1 - night), night });
            setLeg(i);
            setThen(done > 0.5);
            setAway(away);
            const tag = line.current;
            if (tag) {
              tag.style.opacity = at && i < LAST ? "1" : "0";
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

        <div className={cn("ride-title", away && "is-away")}>
          <h1 id="slogan" lang="ms">
            Lintas dengan selamat dan tak harapkan nasib.
          </h1>
          <p className="ride-ask">what if i were to have power to change my country in 10 years? what would i do?</p>
          <p>I’m Alif. Catch my bus and I’ll show you, one street at a time.</p>
          <PlayWithSound className="ride-sound" />
          <a href="/3d/drive" className="ride-sound ride-drive">
            <BusFront className="size-5" aria-hidden="true" /> Drive it yourself
          </a>
        </div>
        <p className={cn("ride-hint", away && "is-away")} aria-hidden="true">
          Scroll to ride ↓
        </p>

        <a href="#after-ride" className={cn("ride-skip", away && "is-away")}>
          Skip <span className="max-sm:sr-only">the ride</span> <span aria-hidden="true">↓</span>
        </a>

        <ol className="ride-signs">
          <li className={cn(leg === 0 && away && "is-on")}>
            <h2>This is a kaki lima</h2>
            <p>The covered walk in front of old shophouses. The name means “five feet”, about how wide it was.</p>
            <p className={cn("ride-now", then && "is-past")}>
              <b>2026</b> Cars and boxes sit on it, so you walk on the road.
            </p>
            <div className={cn("ride-then", then && "is-here")}>
              <p>
                <b>2036</b> It’s clear and level, so everyone gets the shade.
              </p>
            </div>
            <Link href="/oku-safety">Why level matters <span aria-hidden="true">→</span></Link>
          </li>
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
              <Link href={s.link[0]}>{s.link[1]} <span aria-hidden="true">→</span></Link>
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
              {/* Static 3D pages outside the Next router, so they need a full page load. */}
              <a href="/3d/drive" className={"ride-go is-second"}>
                Drive my bus
              </a>
              <a href="/3d/map?year=2036" className={"ride-go is-second"}>
                Explore the map
              </a>
            </div>
          </li>
        </ol>

        <nav aria-label="Stops on the ride" className="ride-line">
          <div>
            <span ref={train} className="ride-train" aria-hidden="true" />
            {[...stops.map((s) => s.name), "Map"].map((name, i) => (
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
