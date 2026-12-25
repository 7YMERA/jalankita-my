"use client";

import { useEffect, useRef, useState } from "react";

// The way out of the site, as a split-flap station board. Names stay under COLS letters.
const COLS = 21;
const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

const groups = [
  {
    title: "My other lines",
    sites: [
      { name: "Mind the Train", note: "The west coast by rail, and stations you can roll into", href: "https://mindthetrain-my.vercel.app" },
      { name: "LRT Laluan Ipoh", note: "A concept light rail from Ipoh to Seri Iskandar", href: "https://lrtlaluanipoh-my.vercel.app" },
    ],
  },
  {
    title: "Run by people I look up to",
    sites: [
      { name: "Commute Initiatives", note: "Safer streets for children", href: "https://www.commute.works/" },
      { name: "Bike Commute Malaysia", note: "Everyday cycling, workshops and maps", href: "https://bikecommute.my/" },
      { name: "Transit Malaysia", note: "A voice for bus and train passengers", href: "https://transitmalaysia.com/" },
      { name: "OKU Rights Matter", note: "Disability and transit rights, in plain words", href: "https://okurightsmatter.com/public-transport/" },
    ],
  },
];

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

  let row = 0;
  return (
    <div ref={board} className="grid gap-x-14 gap-y-12 lg:grid-cols-2">
      {groups.map((g) => (
        <section key={g.title} aria-label={g.title}>
          <h3 className="text-h3 text-lane-moto">{g.title}</h3>
          <ul className="mt-4 grid gap-6">
            {g.sites.map((s) => (
              <li key={s.name}>
                <a href={s.href} target="_blank" rel="noopener noreferrer" className="group block rounded-md text-paint no-underline">
                  <span className="sr-only">{s.name}: </span>
                  <Flaps text={s.name} run={run} delay={row++ * 140} />
                  <span className="mt-2 block underline decoration-transparent underline-offset-4 group-hover:decoration-current">{s.note}</span>
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
