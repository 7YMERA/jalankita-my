// The mark is the plan in miniature: a street with a bus lane, a motorbike lane and a bike track.
export function Mark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <rect width="32" height="32" rx="5" fill="#2b3138" />
      <path d="M5 27 13 5" stroke="#f7f8f8" strokeWidth="2.4" strokeDasharray="5 3.4" />
      <path d="M10.5 27 16 5h4l-2.5 22z" fill="#2f7bf0" />
      <path d="M18.7 27 21 5h3v22z" fill="#f5b518" />
      <path d="M25.2 27V5h2.3v22z" fill="#1fa877" />
    </svg>
  );
}

// Goal numbers sit on the yellow shield that marks Malaysian federal routes.
export function RouteShield({ n }: { n: number }) {
  return (
    <svg viewBox="0 0 48 52" className="h-14 w-13 shrink-0" role="img" aria-label={`Goal ${n}`}>
      <path d="M24 2 45 13v26L24 50 3 39V13z" fill="#ffc20e" stroke="#14191f" strokeWidth="3" strokeLinejoin="round" />
      <text x="24" y="36" textAnchor="middle" fontSize="28" fontWeight="900" fill="#14191f" style={{ fontFamily: "var(--font-display)" }}>
        {n}
      </text>
    </svg>
  );
}
