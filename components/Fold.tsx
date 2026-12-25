import type { ReactNode } from "react";

// Folded behind a tap on phones, always open on wider screens (see .fold in globals.css).
export function Fold({ label, topic, children }: { label: string; topic: string; children: ReactNode }) {
  return (
    <details className="fold group">
      <summary className="edge mt-6 flex min-h-13 cursor-pointer items-center justify-between gap-4 rounded-md border-border px-4 font-bold hover:text-brand">
        <span>
          {label}
          <span className="sr-only">: {topic}</span>
        </span>
        <span aria-hidden="true" className="text-h3 leading-none group-open:rotate-45">
          +
        </span>
      </summary>
      {children}
    </details>
  );
}
