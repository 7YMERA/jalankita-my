"use client";

import { useEffect, useRef } from "react";

/** The bus game, playing on its own under a big button. The film is recorded from the game itself. */
export default function DriveTeaser() {
  const video = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const v = video.current!;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const seen = new IntersectionObserver(([e]) => (e.isIntersecting ? v.play().catch(() => {}) : v.pause()), { threshold: 0.3 });
    seen.observe(v);
    return () => seen.disconnect();
  }, []);

  return (
    <section aria-labelledby="drive-title" className="drive">
      <video ref={video} src="/video/drive.mp4" poster="/img/drive.webp" muted loop playsInline preload="none" aria-hidden="true" tabIndex={-1} />
      <div className="drive-sign">
        <h2 id="drive-title">Your turn to drive</h2>
        <p>Pick people up, hear them tap in, and sit in my jam. Then give the bus its own lane and leave it behind.</p>
        {/* A static 3D page outside the Next router, so it needs a full page load. */}
        <a href="/3d/drive">
          Drive my bus <span aria-hidden="true">→</span>
        </a>
      </div>
    </section>
  );
}
