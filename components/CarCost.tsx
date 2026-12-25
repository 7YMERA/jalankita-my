"use client";

import { useState } from "react";

const PASS = 50;
const rows = [
  { id: "loan", text: "Car loan", max: 2000, start: 700 },
  { id: "petrol", text: "Petrol", max: 1000, start: 250 },
  { id: "tolls", text: "Tolls and parking", max: 1000, start: 200 },
  { id: "care", text: "Insurance, road tax and repairs", max: 800, start: 200 },
] as const;
const rm = (n: number) => `RM${n.toLocaleString("en-MY")}`;

export default function CarCost() {
  const [cost, setCost] = useState<Record<string, number>>(Object.fromEntries(rows.map((r) => [r.id, r.start])));
  const month = Object.values(cost).reduce((a, b) => a + b, 0);
  const keep = (month - PASS) * 12;
  return (
    <div className="rounded-md bg-asphalt p-6 text-paint sm:p-8">
      {rows.map((r) => (
        <div key={r.id} className="mb-3">
          <label htmlFor={r.id} className="font-bold">
            {r.text}, a month
          </label>
          <div className="mt-1 flex items-center gap-5">
            <input id={r.id} type="range" min={0} max={r.max} step={10} value={cost[r.id]} onChange={(e) => setCost((c) => ({ ...c, [r.id]: Number(e.target.value) }))} aria-valuetext={rm(cost[r.id])} className="range" />
            <output htmlFor={r.id} className="w-24 shrink-0 text-right font-display text-h3 font-extrabold tabular-nums">
              {rm(cost[r.id])}
            </output>
          </div>
        </div>
      ))}
      <p className="mt-6 text-lead" aria-live="polite">
        That car costs <strong className="text-lane-moto">{rm(month * 12)}</strong> a year.{" "}
        {keep > 0 ? (
          <>
            Swap it for one My50 pass and you’d keep <strong className="text-lane-moto">{rm(keep)}</strong>.
          </>
        ) : (
          <>At that price, keep the car.</>
        )}
      </p>
    </div>
  );
}
