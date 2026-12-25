"use client";

import { Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { cn } from "@/lib/cn";
import { navLinks } from "@/lib/site";
import DisplaySettings from "./DisplaySettings";
import { Mark } from "./Mark";

export default function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [pathname]);

  return (
    <header className="edge sticky top-0 z-30 border-x-0 border-t-0 border-border bg-bg">
      <div className="shell flex items-center gap-x-2 py-2">
        <Link href="/" className="mr-auto flex min-h-11 items-center gap-2.5 rounded-md text-text no-underline">
          <Mark className="size-8" />
          <span className="pt-[0.2em] font-display text-[1.3rem] leading-none font-extrabold tracking-tight">KakiLima</span>
        </Link>
        <nav
          id="main-nav"
          aria-label="Main"
          className={cn(
            "max-lg:edge max-lg:absolute max-lg:inset-x-0 max-lg:top-full max-lg:border-x-0 max-lg:border-t-0 max-lg:border-border max-lg:bg-bg max-lg:px-4 max-lg:py-3",
            !open && "max-lg:hidden",
          )}
        >
          <ul className="flex flex-col lg:flex-row lg:gap-1">
            {navLinks.map((l) => {
              const here = pathname === l.href || pathname.startsWith(`${l.href}/`);
              return (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    aria-current={here ? "page" : undefined}
                    className={cn(
                      "flex min-h-11 items-center rounded-md px-3 font-bold no-underline hover:bg-sunk lg:max-xl:px-2 hover:text-brand",
                      here ? "text-brand underline decoration-[3px] underline-offset-8" : "text-text",
                    )}
                  >
                    {l.text}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
        <div className="flex items-center">
          <DisplaySettings />
          <button
            type="button"
            aria-expanded={open}
            aria-controls="main-nav"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen(!open)}
            className="grid size-11 cursor-pointer place-items-center rounded-md hover:bg-sunk lg:hidden"
          >
            {open ? <X className="size-6" aria-hidden="true" /> : <Menu className="size-6" aria-hidden="true" />}
          </button>
        </div>
      </div>
    </header>
  );
}
