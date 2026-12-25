import { cn } from "@/lib/cn";

// Works on <a>, <Link> and <button>. 48px tall by default, 44px for sm.
const base =
  "inline-flex items-center justify-center gap-2 rounded-md font-bold no-underline select-none " +
  "transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-55 [&_svg]:size-[1.1em] [&_svg]:shrink-0";

const variants = {
  primary: "edge border-brand bg-brand text-brand-ink hover:border-brand-hover hover:bg-brand-hover",
  outline: "edge border-muted bg-surface text-text hover:border-brand hover:text-brand",
  // On the asphalt sections, which stay dark in every theme.
  road: "edge border-paint bg-paint text-asphalt hover:border-lane-moto hover:bg-lane-moto",
};

const sizes = {
  default: "min-h-12 px-5 py-2 text-base",
  sm: "min-h-11 min-w-11 px-3.5 py-1.5 text-small",
};

export function buttonVariants({
  variant = "outline",
  size = "default",
  className,
}: { variant?: keyof typeof variants; size?: keyof typeof sizes; className?: string } = {}) {
  return cn(base, variants[variant], sizes[size], className);
}
