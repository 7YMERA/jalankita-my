"use client";

import { Pause, Play, RotateCcw } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";
import { sound } from "@/src/sound.js";

/** `from` and `to` are parts of the film, 0 to 1. */
export type FilmSteps = { from: number; to: number; title: string; body: string }[];

type Props = {
  /** Folder under /video holding wide.mp4, tall.mp4 and a poster of each */
  dir: string;
  steps: FilmSteps;
  /** Where the sky starts to darken. The renderer paints the same sky into the film. */
  dusk: number;
  /** Shown instead when someone asks their device for less motion. */
  still: string;
  alt: string;
};

const TALL = "(orientation: portrait)";
const button = "inline-flex size-12 shrink-0 cursor-pointer items-center justify-center rounded-md bg-asphalt text-paint hover:bg-black";

/** A 3D film that plays by itself while it is on screen, with one caption at a time and a bar for each part. */
export default function Film({ dir, steps, dusk, still, alt }: Props) {
  const stage = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const bars = useRef<(HTMLSpanElement | null)[]>([]);
  const held = useRef(false); // paused by hand, so scrolling back does not start it again
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [ended, setEnded] = useState(false);

  const play = () => {
    video.current!.play().catch(() => {}); // a phone in low power mode says no: the play button stays
  };

  useEffect(() => {
    const el = stage.current!;
    const v = video.current!;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    held.current = calm;
    const tall = matchMedia(TALL);
    let near = false;
    let raf = 0;
    let shown = -1;
    let night = -1;

    const paint = () => {
      const p = v.duration ? v.currentTime / v.duration : 0;
      const i = Math.max(0, steps.findIndex((s) => p < s.to));
      if (i !== shown) setStep((shown = i));
      steps.forEach((s, k) => {
        const bar = bars.current[k];
        if (bar) bar.style.scale = `${Math.max(0, Math.min(1, (p - s.from) / (Math.min(1, s.to) - s.from)))} 1`;
      });
      const n = Math.round(Math.max(0, Math.min(1, (p - dusk) / 0.14)) * 100);
      if (n !== night) el.style.setProperty("--night", `${(night = n)}%`);
      if (!v.paused) sound.mood({ band: Math.min(1, p * 1.6), jam: Math.max(0, 0.7 - p * 2.4), day: Math.min(1, p * 2) * (1 - n / 100), night: n / 100 });
    };
    const tick = () => {
      paint();
      raf = v.paused ? 0 : requestAnimationFrame(tick);
    };
    const source = () => {
      if (!near) return;
      const src = `/video/${dir}-${tall.matches ? "tall" : "wide"}.mp4`;
      if (v.getAttribute("src") === src) return;
      const at = v.currentTime;
      const going = !v.paused;
      v.src = src;
      v.currentTime = at;
      if (going) play();
    };
    const onPlay = () => {
      setPlaying(true);
      setEnded(false);
      raf ||= requestAnimationFrame(tick);
    };
    const onPause = () => setPlaying(false);
    const onEnd = () => {
      held.current = true;
      setEnded(true);
    };
    // Fetch it a little early, then play only while it fills most of the screen.
    const fetchSoon = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        near = true;
        source();
        fetchSoon.disconnect();
      },
      { rootMargin: "120% 0px" },
    );
    const watch = new IntersectionObserver(
      ([e]) => {
        if (e.intersectionRatio >= 0.55) {
          if (!held.current) play();
        } else if (e.intersectionRatio < 0.3) v.pause();
      },
      { threshold: [0, 0.3, 0.55, 0.8] },
    );
    fetchSoon.observe(el);
    watch.observe(el);
    v.addEventListener("play", onPlay);
    v.addEventListener("pause", onPause);
    v.addEventListener("ended", onEnd);
    v.addEventListener("seeked", paint);
    tall.addEventListener("change", source);
    return () => {
      fetchSoon.disconnect();
      watch.disconnect();
      cancelAnimationFrame(raf);
      v.removeEventListener("play", onPlay);
      v.removeEventListener("pause", onPause);
      v.removeEventListener("ended", onEnd);
      v.removeEventListener("seeked", paint);
      tall.removeEventListener("change", source);
    };
  }, [dir, steps, dusk]);

  const toggle = () => {
    const v = video.current!;
    held.current = !v.paused;
    if (v.paused) play();
    else v.pause();
  };
  const jump = (i: number) => {
    const v = video.current!;
    if (v.duration) v.currentTime = steps[i].from * v.duration + 0.01;
    held.current = false;
    play();
  };
  const Icon = ended ? RotateCcw : playing ? Pause : Play;

  return (
    <div ref={stage} className="film">
      <div className="film-picture">
        <picture>
          <source media="(prefers-reduced-motion: reduce)" srcSet={still} />
          <source media={TALL} srcSet={`/video/${dir}-tall.webp`} />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`/video/${dir}-wide.webp`} alt={alt} loading="lazy" />
        </picture>
        <video ref={video} muted playsInline preload="auto" tabIndex={-1} aria-hidden="true" />
      </div>
      <div className="film-words">
        <ol>
          {steps.map((s, i) => (
            <li key={s.title} className={cn(i === step && "is-on")}>
              <h3>{s.title}</h3>
              <p>{s.body}</p>
            </li>
          ))}
        </ol>
        <div className="flex items-center gap-3">
          <button type="button" className={button} onClick={toggle} aria-label={ended ? "Play again" : playing ? "Pause" : "Play"}>
            <Icon className="size-6" aria-hidden="true" />
          </button>
          <div role="group" aria-label="Jump to a part" className="flex grow gap-1.5">
            {steps.map((s, i) => (
              <button key={s.title} type="button" onClick={() => jump(i)} aria-label={s.title} aria-current={i === step ? "step" : undefined} className="film-bar">
                <span>
                  <span ref={(b) => void (bars.current[i] = b)} />
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
