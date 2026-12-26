"use client";

import { BusFront, Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";
import { DRIVE, menu, navLinks } from "@/lib/site";
import { Mark } from "./Mark";
import PageLink from "./PageLink";
import { SoundButton } from "./Sound";

export default function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const bar = useRef<HTMLElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      button.current?.focus();
    };
    const outside = (e: Event) => !bar.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
    };
  }, [open]);

  return (
    <header ref={bar} className="edge sticky top-0 z-30 border-x-0 border-t-0 border-border bg-bg">
      <div className="shell flex items-center gap-x-1 py-2">
        <Link href="/" className="mr-auto flex min-h-11 items-center gap-2.5 rounded-md text-text no-underline">
          <Mark className="size-8" />
          <span className="pt-[0.2em] font-display text-[1.3rem] leading-none font-extrabold tracking-tight">KakiLima</span>
        </Link>
        <nav aria-label="Main" className="max-[70rem]:hidden">
          <ul className="flex">
            {navLinks.map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  aria-current={pathname === l.href ? "page" : undefined}
                  className={cn("flex min-h-11 items-center rounded-md px-3 max-xl:px-2 font-bold whitespace-nowrap no-underline hover:bg-sunk hover:text-brand", pathname === l.href ? "text-brand underline decoration-[3px] underline-offset-8" : "text-text")}
                >
                  {l.text}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <a href={DRIVE.href} className="mx-2 flex min-h-11 items-center gap-2 whitespace-nowrap rounded-md bg-lane-moto px-3.5 font-bold text-[#14191f] no-underline hover:underline max-sm:hidden">
          <BusFront className="size-5" aria-hidden="true" />
          Drive my bus
        </a>
        <SoundButton />
        <button
          ref={button}
          type="button"
          aria-expanded={open}
          aria-controls="all-pages"
          onClick={() => setOpen(!open)}
          className="flex min-h-11 cursor-pointer items-center gap-2 rounded-md bg-text px-3.5 font-bold text-bg hover:bg-brand hover:text-brand-ink"
        >
          {open ? <X className="size-5" aria-hidden="true" /> : <Menu className="size-5" aria-hidden="true" />}
          Menu
        </button>
      </div>
      <nav id="all-pages" aria-label="All pages" hidden={!open} className="edge absolute inset-x-0 top-full max-h-[calc(100dvh-4rem)] overflow-y-auto overscroll-contain border-x-0 border-t-0 border-border bg-bg shadow-lg">
        <div className="shell pt-6 sm:hidden">
          <a href={DRIVE.href} className="flex min-h-16 items-center gap-3 rounded-md bg-lane-moto px-4 font-display text-h3 font-extrabold text-[#14191f] no-underline">
            <BusFront className="size-7" aria-hidden="true" />
            Drive my bus <span aria-hidden="true" className="ml-auto">→</span>
          </a>
        </div>
        <div className="shell grid gap-x-8 gap-y-6 py-6 sm:grid-cols-2 lg:grid-cols-4">
          {menu.map((g) => (
            <div key={g.title}>
              <p className="font-display text-h3 font-extrabold">{g.title}</p>
              <ul className="mt-1">
                {g.pages.map((p) => (
                  <li key={p.href}>
                    <PageLink page={p} onClick={() => setOpen(false)} aria-current={pathname === p.href ? "page" : undefined} className="-mx-2 block rounded-md px-2 py-2 text-text no-underline hover:bg-sunk aria-[current]:bg-sunk">
                      <span className="block leading-snug font-bold text-brand underline decoration-2 underline-offset-4">{p.text}</span>
                      <span className="mt-0.5 block text-small leading-snug text-muted">{p.note}</span>
                    </PageLink>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </nav>
    </header>
  );
}
