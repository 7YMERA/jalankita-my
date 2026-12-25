"use client";

import { ALargeSmall } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";
import { DISPLAY_KEY as KEY } from "@/lib/site";

const sizes = ["normal", "large", "larger"] as const;
type Size = (typeof sizes)[number];
const sizeNames: Record<Size, string> = { normal: "Normal", large: "Large", larger: "Larger" };

export default function DisplaySettings() {
  const [open, setOpen] = useState(false);
  const [size, setSize] = useState<Size>("normal");
  const [contrast, setContrast] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const d = document.documentElement.dataset;
    if ((sizes as readonly string[]).includes(d.textSize ?? "")) setSize(d.textSize as Size);
    setContrast(d.contrast === "high");
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      button.current?.focus();
    };
    const onDown = (e: PointerEvent) => {
      if (!box.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
    };
  }, [open]);

  function save(next: { size: Size; contrast: boolean }) {
    setSize(next.size);
    setContrast(next.contrast);
    const d = document.documentElement;
    d.dataset.textSize = next.size;
    if (next.contrast) d.dataset.contrast = "high";
    else delete d.dataset.contrast;
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
    } catch {
      // Storage can be blocked; the setting still applies for this visit.
    }
  }

  return (
    <div ref={box} className="relative">
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        aria-controls="display-settings"
        aria-label="Text size and contrast"
        onClick={() => setOpen(!open)}
        className="grid size-11 cursor-pointer place-items-center rounded-md text-text hover:bg-sunk hover:text-brand"
      >
        <ALargeSmall className="size-6" aria-hidden="true" />
      </button>
      <div
        id="display-settings"
        hidden={!open}
        className="edge absolute right-0 z-40 mt-2 w-72 max-w-[calc(100vw-2rem)] rounded-md border-border bg-surface p-4 shadow-lg"
      >
        <fieldset>
          <legend className="font-bold">Text size</legend>
          <div className="mt-2 grid grid-cols-3 gap-2">
            {sizes.map((s, i) => (
              <label
                key={s}
                className={cn(
                  "edge relative grid min-h-12 cursor-pointer place-items-center rounded-md font-bold leading-none",
                  size === s ? "border-brand bg-brand text-brand-ink" : "border-border hover:border-brand",
                )}
                style={{ fontSize: `${1 + i * 0.25}em` }}
              >
                <input
                  type="radio"
                  name="text-size"
                  checked={size === s}
                  onChange={() => save({ size: s, contrast })}
                  className="absolute inset-0 m-0 cursor-pointer opacity-0"
                />
                <span aria-hidden="true">A</span>
                <span className="sr-only">{sizeNames[s]}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <label className="mt-4 flex min-h-11 cursor-pointer items-center gap-3 rounded-md font-bold">
          <input type="checkbox" checked={contrast} onChange={() => save({ size, contrast: !contrast })} className="size-6 accent-brand" />
          High contrast
        </label>
      </div>
    </div>
  );
}
