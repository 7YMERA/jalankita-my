// Timed challenge: start from the 2026 Federal Highway and reach a street score of 85 before the clock runs out.
import { byId } from './builder/dom.js';

const KEY = 'jk-street-challenge-best';
const TARGET = 85;
const SECONDS = 90;

export function createChallenge({ start, toast }) {
  const btn = byId('btn-challenge');
  const hud = byId('challenge-hud');
  let left = 0, timer = 0, active = false, lastScore = 0;
  const best = () => Number(localStorage.getItem(KEY) || 0);

  function paint() {
    if (!hud) return;
    hud.hidden = !active;
    if (active) hud.textContent = `Challenge  ${String(Math.floor(left / 60))}:${String(left % 60).padStart(2, '0')}  ·  score ${lastScore} / ${TARGET}`;
  }
  function stop(msg) {
    clearInterval(timer); timer = 0; active = false;
    if (btn) { btn.setAttribute('aria-pressed', 'false'); btn.textContent = 'Challenge'; }
    paint();
    if (msg) toast(msg);
  }
  function begin() {
    active = true; left = SECONDS; lastScore = 0;
    start();
    if (btn) { btn.setAttribute('aria-pressed', 'true'); btn.textContent = 'Stop challenge'; }
    paint();
    clearInterval(timer);
    timer = setInterval(() => {
      left -= 1; paint();
      if (left <= 0) stop(`Time is up at score ${lastScore}. Target was ${TARGET}.`);
    }, 1000);
    toast(`Reach score ${TARGET} in ${SECONDS} seconds. Go!`);
  }
  if (btn) btn.addEventListener('click', () => (active ? stop() : begin()));
  return {
    update(score) {
      lastScore = score;
      if (!active) return;
      paint();
      if (score >= TARGET) {
        const took = SECONDS - left;
        const prev = best();
        if (!prev || took < prev) localStorage.setItem(KEY, String(took));
        stop(`You made it in ${took}s${!prev || took < prev ? ' (new best)' : ` (best ${prev}s)`}.`);
      }
    },
    destroy() { clearInterval(timer); },
  };
}
