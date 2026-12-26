"use client";

import { ArrowUpRight } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { MY_SITES } from "@/lib/site";

// The way out of the site, as a split-flap station board. Names stay under COLS letters.
const COLS = 14;
const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

function Flaps({ text, run, delay }: { text: string; run: boolean; delay: number }) {
  const target = text.toUpperCase().padEnd(COLS, " ");
  const [shown, setShown] = useState(target);

  useEffect(() => {
    if (!run) return;
    let step = 0;
    let timer: ReturnType<typeof setInterval>;
    const wait = setTimeout(() => {
      timer = setInterval(() => {
        step += 1;
        setShown([...target].map((c, i) => (c === " " || i < step - 6 ? c : LETTERS[(c.charCodeAt(0) * 7 + step * 5 + i) % 26])).join(""));
        if (step > COLS + 6) clearInterval(timer);
      }, 45);
    }, delay);
    return () => {
      clearTimeout(wait);
      clearInterval(timer);
      setShown(target);
    };
  }, [run, delay, target]);

  return (
    <span aria-hidden="true" className="flaps">
      {[...shown].map((c, i) => (
        <span key={i}>{c}</span>
      ))}
    </span>
  );
}

export default function Departures() {
  const board = useRef<HTMLDivElement>(null);
  const [run, setRun] = useState(false);

  useEffect(() => {
    if (!board.current || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const seen = new IntersectionObserver(([e]) => e.isIntersecting && (setRun(true), seen.disconnect()), { threshold: 0.25 });
    seen.observe(board.current);
    return () => seen.disconnect();
  }, []);

  return (
    <div ref={board}>
      <ul className="grid gap-6 lg:grid-cols-2">
        {MY_SITES.map((s, i) => (
          <li key={s.name}>
            <a href={s.href} target="_blank" rel="noopener noreferrer" className="departure">
              <span className="sr-only">{s.name}: </span>
              <Flaps text={s.name} run={run} delay={i * 200} />
              <span className="mt-4 block text-lead">{s.note}</span>
              <span className="departure-go">
                {s.name === "Alif Najmi" ? "Visit my portfolio" : `Visit ${s.name}`} <ArrowUpRight className="size-5 shrink-0" aria-hidden="true" />
              </span>
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
