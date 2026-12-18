import { arrivalBoard } from './icons.js';

/**
 * Simulated live arrivals that behave like a real feed: scheduled headways, a bit of drift,
 * "Due" under a minute, and a delayed flag now and then. Replace `rows(now)` with a real API later;
 * the board only needs [{line, to, min, live, delayed?, platform?}].
 */
export function createFeed({ routes, seed = 7 }) {
  let s = seed; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const state = routes.map((r) => ({ ...r, drift: (rnd() - 0.5) * 60, delayedUntil: 0 }));
  return {
    rows(now = Date.now()) {
      return state
        .map((r) => {
          const head = r.headway * 60000, off = (r.offset || 0) * 60000;
          const t = now + r.drift * 1000;
          const nextAt = Math.ceil((t - off) / head) * head + off;
          const d = nextAt - t;
          const delayed = r.delayEvery && Math.floor(now / 60000 / r.delayEvery) % 3 === 0 && (r.delayMin || 0) > 0;
          const min = Math.max(0, Math.ceil((d + (delayed ? r.delayMin * 60000 : 0)) / 60000));
          return { line: r.line, to: r.to, min: d < 45000 && !delayed ? 0 : min, live: true, delayed, platform: r.platform };
        })
        .sort((a, b) => a.min - b.min);
    },
  };
}

/** Mount a ticking board into `el`. Pauses when the tab is hidden. Returns stop(). */
export function mountBoard(el, name, feed, { every = 1000, limit = 4 } = {}) {
  const draw = () => { el.innerHTML = arrivalBoard(name, feed.rows().slice(0, limit)); };
  draw();
  let id = setInterval(draw, every);
  const vis = () => { if (document.hidden) { clearInterval(id); id = 0; } else if (!id) { draw(); id = setInterval(draw, every); } };
  document.addEventListener('visibilitychange', vis);
  return () => { clearInterval(id); document.removeEventListener('visibilitychange', vis); };
}
