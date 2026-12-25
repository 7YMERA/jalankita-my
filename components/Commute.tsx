"use client";

import { useState } from "react";
import { computeCommuteStats } from "@/src/evidence.js";

export default function Commute() {
  const [min, setMin] = useState(40);
  const s = computeCommuteStats(min, 5);
  return (
    <div>
      <label htmlFor="commute" className="font-display text-h3 font-extrabold">
        How long is your trip to work, one way?
      </label>
      <div className="mt-3 flex items-center gap-5">
        <input id="commute" type="range" min={15} max={120} step={5} value={min} onChange={(e) => setMin(Number(e.target.value))} aria-valuetext={`${min} minutes`} className="range" />
        <output htmlFor="commute" className="w-24 shrink-0 text-right font-display text-h3 font-extrabold tabular-nums">
          {min} min
        </output>
      </div>
      <p className="mt-6 text-lead" aria-live="polite">
        That’s <strong className="text-lane-moto">{s.hoursPerYear} hours a year</strong>, or {s.fullDaysPerYear} full days. With a bus lane the whole way,
        you could get about <strong className="text-lane-moto">{s.savedHoursPerYear} hours</strong> of it back.*
      </p>
      <p className="mt-3 text-small">*A projection for five days a week, 46 weeks a year, at the same time saving as my own route. Yours depends on stops and connections.</p>
    </div>
  );
}
