"use client";

import { MoveHorizontal } from "lucide-react";
import Image from "next/image";
import { useState, type CSSProperties } from "react";

type Props = { before: string; after: string; beforeAlt: string; afterAlt: string; label: string; start?: number };

export default function Compare({ before, after, beforeAlt, afterAlt, label, start = 50 }: Props) {
  const [cut, setCut] = useState(start);
  return (
    <figure>
      <div className="compare aspect-video" style={{ "--cut": `${cut}%` } as CSSProperties}>
        <Image src={before} alt={beforeAlt} width={1440} height={810} sizes="(min-width: 1024px) 720px, 100vw" />
        <Image src={after} alt={afterAlt} width={1440} height={810} sizes="(min-width: 1024px) 720px, 100vw" className="after" />
        <div className="line" aria-hidden="true">
          <span className="grip">
            <MoveHorizontal className="size-6" />
          </span>
        </div>
        <input
          type="range"
          min={0}
          max={100}
          value={cut}
          onChange={(e) => setCut(Number(e.target.value))}
          aria-label={`${label}: slide between 2026 and 2036`}
          aria-valuetext={`${100 - cut}% showing 2036`}
        />
      </div>
      <figcaption className="mt-2 flex justify-between font-display font-extrabold tabular-nums">
        <span>2026</span>
        <span>2036</span>
      </figcaption>
    </figure>
  );
}
