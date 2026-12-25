"use client";

import { useState } from "react";

const PASS = 50;
const WEEKS = 30 / 7;

export default function RideMaths() {
  const [fare, setFare] = useState(16);
  const [rides, setRides] = useState(3);
  const month = Math.round(fare * rides * WEEKS);
  const row = "mt-1 flex items-center gap-5";
  const out = "w-20 shrink-0 text-right font-display text-h3 font-extrabold tabular-nums";
  return (
    <div className="rounded-md bg-asphalt p-6 text-paint">
      <label htmlFor="fare" className="font-bold">What the app charges you</label>
      <div className={row}>
        <input id="fare" type="range" min={5} max={40} value={fare} onChange={(e) => setFare(Number(e.target.value))} aria-valuetext={`RM${fare}`} className="range" />
        <output htmlFor="fare" className={out}>RM{fare}</output>
      </div>
      <label htmlFor="rides" className="mt-4 block font-bold">Rides a week</label>
      <div className={row}>
        <input id="rides" type="range" min={1} max={14} value={rides} onChange={(e) => setRides(Number(e.target.value))} aria-valuetext={`${rides} a week`} className="range" />
        <output htmlFor="rides" className={out}>{rides}</output>
      </div>
      <p className="mt-5 text-lead" aria-live="polite">
        That’s <strong className="text-lane-moto">RM{month.toLocaleString("en-MY")}</strong> over 30 days. An unlimited My50 pass is{" "}
        <strong className="text-lane-moto">RM{PASS}</strong>
        {month > PASS ? <>, so you’d keep RM{(month - PASS).toLocaleString("en-MY")}.</> : <>, so at this rate the rides are still cheaper.</>}
      </p>
    </div>
  );
}
