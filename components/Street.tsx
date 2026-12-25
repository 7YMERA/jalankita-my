"use client";

import { Pause, Play } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { cn } from "@/lib/cn";

type Kind = "car" | "bus" | "moto" | "bike" | "person";
type Vehicle = { kind: Kind; at: number; v: number; y?: number; tone?: string };
type Lane = {
  id: string;
  style: string;
  w26: number;
  w36: number;
  tag?: string;
  paint?: string;
  dash?: boolean;
  vehicles?: Vehicle[];
};

// Real sizes in metres: length, width.
const SIZE: Record<Kind, [number, number]> = {
  car: [4.3, 1.8],
  bus: [12, 2.5],
  moto: [2, 0.9],
  bike: [1.8, 0.8],
  person: [0.6, 0.8],
};

// Speeds in metres a second. 7.5 is the measured bus trip (18 km in 40 min, 27 km/h);
// 13.6 is the projected bus lane (49 km/h); 13.9 is the motorbike lane's 50 km/h cap.
const JAM = 7.5;
const BUS_LANE = 13.6;
const MOTO_LANE = 13.9;

const TONES = ["#e9edf0", "#b9c2ca", "#d92332", "#8fa3b5", "#f7f8f8", "#5d6b78"];
const cars = (ats: number[], shift = 0): Vehicle[] =>
  ats.map((at, i) => ({ kind: "car", at, v: JAM, tone: TONES[(i + shift) % TONES.length] }));

// One half of the street, kerb to median. Widths match the presets in src/play.js and src/play3d.js.
const half = (s: number): Lane[] => [
  {
    id: "walk", style: "lane-walk", w26: 1.75, w36: 2.3, tag: "Kaki lima",
    vehicles: [0.12, 0.31, 0.5, 0.64, 0.88].map((at, i) => ({
      kind: "person", at: (at + s * 0.07) % 1, v: 1.2 + (i % 3) * 0.15, y: 34 + (i % 3) * 16, tone: ["#0047ab", "#d92332", "#0e7c59"][i % 3],
    })),
  },
  { id: "verge", style: "lane-verge", w26: 6.45, w36: 0, tag: "Verge and drain" },
  {
    id: "bike", style: "lane-bike", w26: 0, w36: 1.5, tag: "Bike track",
    vehicles: [0.2, 0.55, 0.8].map((at) => ({ kind: "bike", at: (at + s * 0.1) % 1, v: 4.4 })),
  },
  {
    id: "moto", style: "lane-moto", w26: 0, w36: 3.3, tag: "Motorbike lane", paint: "MOTOSIKAL 50",
    vehicles: [0.08, 0.27, 0.45, 0.7, 0.86].map((at, i) => ({ kind: "moto", at: (at + s * 0.06) % 1, v: MOTO_LANE, y: i % 2 ? 36 : 64 })),
  },
  {
    id: "bus", style: "lane-bus", w26: 0, w36: 3.5, tag: "Bus lane", paint: "BAS SAHAJA",
    vehicles: [{ kind: "bus", at: s ? 0.75 : 0.35, v: BUS_LANE }],
  },
  { id: "wall", style: "lane-wall", w26: 0, w36: 0.8 },
  {
    id: "car3", style: "", w26: 3.2, w36: 0, tag: "Cars, buses and motorbikes, one queue",
    vehicles: [
      { kind: "bus", at: s ? 0.62 : 0.5, v: JAM },
      ...cars([0.8, 0.94, 0.08, 0.22, 0.36].map((a) => (a + (s ? 0.12 : 0)) % 1), 1 + s),
      ...[0.15, 0.3, 0.88].map((at): Vehicle => ({ kind: "moto", at, v: 9, y: 8 })),
    ],
  },
  { id: "car2", style: "lane-dash", w26: 3.2, w36: 3.2, tag: "Cars", vehicles: cars([0.03, 0.18, 0.33, 0.47, 0.62, 0.77, 0.91], 2 + s) },
  { id: "car1", style: "lane-dash", w26: 3.2, w36: 3.2, vehicles: cars([0.1, 0.24, 0.4, 0.55, 0.69, 0.84], 4 + s) },
];

function Shape({ kind, tone }: { kind: Kind; tone?: string }) {
  switch (kind) {
    case "car":
      return (
        <svg viewBox="0 0 43 18">
          <rect width="43" height="18" rx="5" fill={tone} />
          <path d="M27 2.5h4.5q2 6.5 0 13H27zM9 3h3v12H9q-1.5-6 0-12z" fill="#14191f" />
          <rect x="13" y="1.8" width="13" height="1.2" fill="#14191f" />
          <rect x="13" y="15" width="13" height="1.2" fill="#14191f" />
        </svg>
      );
    case "bus":
      return (
        <svg viewBox="0 0 120 25">
          <rect width="120" height="25" rx="3" fill="#f7f8f8" />
          <rect y="0" width="120" height="3" fill="#d92332" />
          <rect y="22" width="120" height="3" fill="#0047ab" />
          <rect x="113" y="3" width="4" height="19" rx="1" fill="#14191f" />
          <rect x="22" y="7" width="22" height="11" rx="2" fill="#c5ccd3" />
          <rect x="66" y="7" width="22" height="11" rx="2" fill="#c5ccd3" />
        </svg>
      );
    case "moto":
      return (
        <svg viewBox="0 0 20 9">
          <rect y="3.5" width="20" height="2" rx="1" fill="#14191f" />
          <rect x="13.5" y="0.5" width="1.5" height="8" rx="0.7" fill="#14191f" />
          <ellipse cx="9" cy="4.5" rx="3" ry="3.8" fill="#d92332" />
          <circle cx="9.8" cy="4.5" r="2" fill="#f7f8f8" />
        </svg>
      );
    case "bike":
      return (
        <svg viewBox="0 0 18 8">
          <rect y="3.4" width="18" height="1.2" fill="#f7f8f8" />
          <rect x="12.5" y="1" width="1" height="6" fill="#f7f8f8" />
          <ellipse cx="8" cy="4" rx="2.4" ry="3.3" fill="#ffc20e" />
          <circle cx="8.6" cy="4" r="1.7" fill="#14191f" />
        </svg>
      );
    case "person":
      return (
        <svg viewBox="0 0 6 8">
          <ellipse cx="3" cy="4" rx="2.3" ry="4" fill={tone} />
          <circle cx="3.2" cy="4" r="1.8" fill="#14191f" />
        </svg>
      );
  }
}

function LaneRow({ lane, year, showTag }: { lane: Lane; year: 2026 | 2036; showTag: boolean }) {
  const width = year === 2026 ? lane.w26 : lane.w36;
  return (
    <div className={cn("lane", lane.style)} style={{ "--w26": lane.w26, "--w36": lane.w36 } as CSSProperties}>
      {lane.paint && <span className="lane-paint">{lane.paint}</span>}
      {lane.vehicles?.map((v, i) => (
        <span
          key={i}
          className="veh"
          style={{ "--vl": SIZE[v.kind][0], "--vw": SIZE[v.kind][1], "--v": v.v, "--at": v.at, "--y": `${v.y ?? 50}%` } as CSSProperties}
        >
          <Shape kind={v.kind} tone={v.tone} />
        </span>
      ))}
      {showTag && lane.tag && width > 0 && (
        <span className="lane-tag">
          {lane.tag} <b>{width} m</b>
        </span>
      )}
    </div>
  );
}

const READOUT = {
  2026: {
    people: "11,275", bus: "40 min", busNote: "measured",
    alt: "The street today: six car lanes with buses and motorbikes stuck in the outer queue, 12.9 metres of verge and drain, and a 1.75 metre footpath on each side.",
  },
  2036: {
    people: "29,920", bus: "22 to 26 min", busNote: "projected",
    alt: "The same street in 2036: four car lanes, and on each side a 3.5 metre bus lane, a 3.3 metre motorbike lane, a bike track and a 2.3 metre shaded footpath.",
  },
} as const;

const top = half(0);
const bottom = half(1).reverse();

export default function Street() {
  const [year, setYear] = useState<2026 | 2036>(2026);
  const [paused, setPaused] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const touched = useRef(false);

  // How many metres of street are on screen, so vehicles cover it at their real speed.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => el.style.setProperty("--span", String(Math.round((el.clientWidth / el.clientHeight) * 36)));
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Once, on arrival, the street re-divides itself. Skipped for reduced motion or if the visitor got there first.
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setPaused(true);
      return;
    }
    const id = setTimeout(() => {
      if (!touched.current) setYear(2036);
    }, 2600);
    return () => clearTimeout(id);
  }, []);

  const r = READOUT[year];

  return (
    <section aria-label="The same 36 metre street, today and in 2036">
      <div className="bg-asphalt-deep text-paint">
        <div className="shell flex flex-wrap items-center justify-between gap-x-6 gap-y-2 py-2.5">
          <p className="font-display text-h3 font-extrabold">Same 36 metres. Different shares.</p>
          <div className="flex items-center gap-2">
            <div role="group" aria-label="Year" className="flex rounded-md bg-asphalt p-1">
              {([2026, 2036] as const).map((y) => (
                <button
                  key={y}
                  type="button"
                  aria-pressed={year === y}
                  onClick={() => {
                    touched.current = true;
                    setYear(y);
                  }}
                  className={cn(
                    "min-h-11 min-w-20 cursor-pointer rounded font-display text-base font-extrabold tabular-nums transition-colors",
                    year === y ? "bg-lane-moto text-asphalt-deep" : "text-paint hover:bg-asphalt-deep",
                  )}
                >
                  {y}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setPaused(!paused)}
              aria-label={paused ? "Play the traffic" : "Pause the traffic"}
              className="grid size-11 cursor-pointer place-items-center rounded-md bg-asphalt text-paint hover:text-lane-moto"
            >
              {paused ? <Play className="size-5" aria-hidden="true" /> : <Pause className="size-5" aria-hidden="true" />}
            </button>
          </div>
        </div>
      </div>

      <div ref={ref} className="street" data-year={year} data-paused={paused} role="img" aria-label={r.alt}>
        <div className="side-a">
          {top.map((l) => (
            <LaneRow key={l.id} lane={l} year={year} showTag />
          ))}
        </div>
        <div className="lane lane-median" style={{ "--w26": 0.4, "--w36": 0.4 } as CSSProperties} />
        <div className="side-b">
          {bottom.map((l) => (
            <LaneRow key={l.id} lane={l} year={year} showTag={false} />
          ))}
        </div>
      </div>

      <div className="bg-asphalt-deep text-paint">
        <dl className="shell grid gap-x-10 gap-y-4 py-5 sm:grid-cols-[auto_auto_1fr] sm:items-end" aria-live="polite">
          <div>
            <dt className="text-small">People moved an hour*</dt>
            <dd className="font-display text-h2 leading-none font-extrabold tabular-nums">{r.people}</dd>
          </div>
          <div>
            <dt className="text-small">18 km to work by bus, {r.busNote}{year === 2036 && "*"}</dt>
            <dd className="font-display text-h2 leading-none font-extrabold tabular-nums">{r.bus}</dd>
          </div>
          <div className="text-small sm:justify-self-end sm:text-right">
            <dt className="sr-only">Notes</dt>
            <dd>
              Widths, vehicles and speeds are drawn to scale.
              <br />
              *From an illustrative model.{" "}
              <Link href="/jalan-kita#sources" className="font-bold underline underline-offset-4 hover:text-lane-moto">
                See the working
              </Link>
            </dd>
          </div>
        </dl>
      </div>
    </section>
  );
}
