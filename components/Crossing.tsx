"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";
import { buttonVariants } from "./ui/button";

// Frames come from blender/scripts/integration/crossing.py. The street fixes itself as you scroll across it.
const SETS = { wide: 84, tall: 60 };
const src = (set: keyof typeof SETS, i: number) => `/img/crossing/${set}-${String(i).padStart(3, "0")}.webp`;

const signs = [
  { from: 0.09, to: 0.25, title: "The road comes up to meet you", body: "No kerb to climb down. A raised crossing is a hump, so cars slow down whether they want to or not." },
  { from: 0.27, to: 0.47, title: "The street gets narrower", body: "Trees stand where cars used to park, and there’s an island halfway. A tight street makes people drive slowly." },
  { from: 0.52, to: 0.83, title: "The sidewalk doesn’t stop for a driveway", body: "It runs straight over. Cars going into the office climb up onto your path, so they wait for you." },
  { from: 0.9, to: 2, title: "And you’re across", body: "No running, no waving your hand, no luck." },
];

export default function Crossing() {
  const root = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [at, setAt] = useState(0);

  useEffect(() => {
    const el = root.current!;
    const cv = canvas.current!;
    const cx = cv.getContext("2d")!;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let set: keyof typeof SETS = "wide";
    let frames: (HTMLImageElement | undefined)[] = [];
    let run = 0;
    let drawn = -1;
    let raf = 0;

    const progress = () => {
      const r = el.getBoundingClientRect();
      return Math.max(0, Math.min(1, -r.top / (r.height - innerHeight)));
    };
    const draw = (force = false) => {
      raf = 0;
      const p = progress();
      setAt(Math.round(p * 200) / 200);
      const want = Math.round(p * (SETS[set] - 1));
      let best = -1;
      for (let d = 0; d < SETS[set] && best < 0; d++) best = frames[want - d] ? want - d : frames[want + d] ? want + d : -1;
      if (best < 0 || (best === drawn && !force)) return;
      const im = frames[best]!;
      const k = Math.max(cv.width / im.width, cv.height / im.height);
      cx.clearRect(0, 0, cv.width, cv.height);
      cx.drawImage(im, 0, (cv.height - im.height * k) / 2, im.width * k, im.height * k);
      cv.dataset.ready = "";
      drawn = best;
    };
    const ask = () => (raf ||= requestAnimationFrame(() => draw()));

    // Coarse frames first, so a fast scroll always has something close to show.
    const load = async () => {
      const mine = ++run;
      const n = SETS[set];
      const saver = (navigator as { connection?: { saveData?: boolean } }).connection?.saveData;
      const order = [...new Set([12, 6, 3, ...(saver ? [] : [1])].flatMap((s) => Array.from({ length: n }, (_, i) => i).filter((i) => i % s === 0 || i === n - 1)))];
      const worker = async () => {
        for (let i = order.shift(); i !== undefined && mine === run; i = order.shift()) {
          const im = new Image();
          im.src = src(set, i);
          try {
            await im.decode();
          } catch {
            continue;
          }
          if (mine !== run) return;
          frames[i] = im;
          if (Math.abs(i - progress() * (n - 1)) < 13) ask();
        }
      };
      await Promise.all(Array.from({ length: 5 }, worker));
    };
    const size = () => {
      const w = cv.clientWidth, h = cv.clientHeight, dpr = Math.min(devicePixelRatio, 2);
      cv.width = w * dpr;
      cv.height = h * dpr;
      const next = w > h ? "wide" : "tall";
      if (next !== set || !run) {
        set = next;
        frames = [];
        load();
      }
      draw(true);
    };
    const ro = new ResizeObserver(size);
    ro.observe(cv);
    addEventListener("scroll", ask, { passive: true });
    return () => {
      run = -1;
      ro.disconnect();
      removeEventListener("scroll", ask);
      cancelAnimationFrame(raf);
    };
  }, []);

  const away = at > 0.06;
  return (
    <section ref={root} aria-labelledby="slogan" className="crossing bg-lane-moto text-[#14191f]">
      <div className="crossing-stage">
        <picture>
          <source media="(orientation: portrait)" srcSet={src("tall", 0)} />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={src("wide", 0)} alt="A wheelchair user, a child, a grandmother, a student and a parent with a stroller stuck at the kerb of a road full of cars, with a car parked across the sidewalk" fetchPriority="high" />
        </picture>
        <canvas ref={canvas} aria-hidden="true" />
        <div className="shell crossing-words">
          <div className={cn("crossing-title", away && "is-away")}>
            <h1 id="slogan" lang="ms">
              Lintas dengan selamat dan tak harapkan nasib.
            </h1>
            <p className="mt-4 max-w-[26rem] text-lead font-bold max-sm:text-body">Cross safely, and don’t count on luck. I’m Alif, and this is how I’d fix our streets.</p>
            <div className="mt-5 flex flex-wrap gap-3 max-sm:hidden">
              <Link href="/jalan-kita" className={buttonVariants({ className: "border-[#14191f] bg-[#14191f] text-paint hover:bg-black hover:text-paint" })}>
                Read Jalan Kita
              </Link>
            </div>
            <p className="crossing-hint mt-5 font-bold">Scroll to cross<span className="max-sm:hidden"> the road</span> ↓</p>
          </div>
          <ol className="crossing-signs">
            {signs.map((s) => (
              <li key={s.title} className={cn(at >= s.from && at < s.to && "is-on")}>
                <h2>{s.title}</h2>
                <p>{s.body}</p>
              </li>
            ))}
          </ol>
        </div>
        <a href="#ways" className={cn("crossing-skip", !away && "max-sm:hidden")}>
          Skip the walk
        </a>
      </div>
    </section>
  );
}
