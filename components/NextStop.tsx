"use client";

import { ArrowLeft, ArrowRight } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { route } from "@/lib/site";

/** The stops either side of this page. The home page has its own ending. */
export default function NextStop() {
  const i = route.findIndex((p) => p.href === usePathname());
  if (i < 1) return null;
  const prev = route[i - 1];
  const next = route[(i + 1) % route.length];
  return (
    <nav aria-label="Previous and next page" className="stops">
      <Link href={prev.href}>
        <ArrowLeft className="size-7 shrink-0" aria-hidden="true" />
        <span>
          <small>Back to</small>
          <strong>{prev.text}</strong>
        </span>
      </Link>
      <Link href={next.href}>
        <span>
          <small>Next stop</small>
          <strong>{next.text}</strong>
          <span className="max-sm:hidden">{next.note}</span>
        </span>
        <ArrowRight className="size-7 shrink-0" aria-hidden="true" />
      </Link>
    </nav>
  );
}
