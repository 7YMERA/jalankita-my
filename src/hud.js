// HUD frame and chapter index (the 7ymera.github.io look): four corner
// brackets and a right-hand diamond index of the story's main chapters.
// Pure DOM, one IntersectionObserver, no per-frame work.
const CHAPTERS = [
  ['opening', '00', 'Reality'],
  ['goal-1', '01', 'Lanes'],
  ['goal-2', '02', 'Stations'],
  ['goal-3', '03', 'Crossings'],
  ['goal-shared', '04', 'Car parks'],
  ['phase-4', '05', '2036'],
];

export function initHud() {
  if (document.querySelector('.hud-index')) return;
  for (const pos of ['tl', 'tr', 'bl', 'br']) {
    const c = document.createElement('i');
    c.className = `hud-corner hud-corner--${pos}`;
    c.setAttribute('aria-hidden', '1');
    document.body.appendChild(c);
  }
  const list = document.createElement('ol');
  list.className = 'hud-index';
  list.setAttribute('aria-label', 'Chapters');
  const links = new Map();
  for (const [id, num, label] of CHAPTERS) {
    const target = document.getElementById(id);
    if (!target) continue;
    const li = document.createElement('li');
    const a = document.createElement('a');
    a.href = `#${id}`;
    a.innerHTML = `<b>${label}</b><span>${num}</span>`;
    li.appendChild(a);
    list.appendChild(li);
    links.set(target, a);
  }
  document.body.appendChild(list);
  const visible = new Map();
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) visible.set(e.target, e.isIntersecting ? e.intersectionRatio : 0);
    let best = null, bestR = 0;
    for (const [el, r] of visible) if (r > bestR) { best = el; bestR = r; }
    if (!best) return;
    for (const [el, a] of links) {
      if (el === best) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    }
  }, { threshold: [0, 0.15, 0.4, 0.7] });
  for (const el of links.keys()) io.observe(el);
}
