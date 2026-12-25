"use client";

import { Volume2, VolumeX } from "lucide-react";
import { usePathname } from "next/navigation";
import { useEffect, useSyncExternalStore } from "react";
import { cn } from "@/lib/cn";
import { sound } from "@/src/sound.js";

const useOn = () => useSyncExternalStore(sound.onChange, () => sound.on, () => false);

/** The header switch. It also picks the mix for ordinary pages; the ride and the scroll scenes set their own. */
export function SoundButton() {
  const on = useOn();
  const path = usePathname();
  useEffect(() => sound.resume(), []);
  useEffect(() => sound.mood(path === "/" ? { band: 0, jam: 0.9, day: 0, night: 0 } : { band: 0.55, jam: 0, day: 0.45, night: 0 }), [path]);
  const Icon = on ? Volume2 : VolumeX;
  return (
    <button
      type="button"
      data-sound
      aria-pressed={on}
      aria-label="Sound"
      title={on ? "Turn sound off" : "Turn sound on"}
      onClick={() => sound.set(!on)}
      className={cn("flex min-h-11 min-w-11 cursor-pointer items-center justify-center gap-2 rounded-md px-2.5 font-bold", on ? "bg-brand text-brand-ink" : "text-text hover:bg-sunk hover:text-brand")}
    >
      <Icon className="size-6" aria-hidden="true" />
      <span className="max-sm:hidden">Sound {on ? "on" : "off"}</span>
    </button>
  );
}

/** The invitation on the opening screen. */
export function PlayWithSound({ className }: { className?: string }) {
  const on = useOn();
  return (
    <button type="button" data-sound aria-pressed={on} onClick={() => sound.set(!on)} className={className}>
      {on ? <Volume2 className="size-6" aria-hidden="true" /> : <VolumeX className="size-6" aria-hidden="true" />}
      {on ? "Sound is on" : "Ride with sound"}
    </button>
  );
}
