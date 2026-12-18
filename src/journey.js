// Commute Line rail: the whole 2026 -> 2036 story drawn as one transit line.
// One station per chapter, current station lit, click to jump. transform/opacity only.
const STATIONS = [
  ['opening', 'The reality'], ['frustration', 'The bus'], ['stage-widen', 'Widening fails'],
  ['stage-highways', 'Green highways'], ['stage-underdeck', 'Under the deck'], ['stage-skyline', 'No flyovers'],
  ['goal-1', 'Goal 1 · Own lanes'], ['stage-stops', 'Safe bus stops'], ['stage-underline', 'Under the line'],
  ['goal-2', 'Goal 2 · Station city'], ['stage-transit', 'Dream transit'], ['stage-bridges', 'Footbridges'],
  ['goal-3', 'Safe, not lucky'], ['stage-jalan', 'Jalan-jalan'], ['goal-shared', 'Goal 3 · Car parks'],
  ['stage-connect', 'Door to door'], ['phase-4', '2036 · 7:40 a.m.'], ['build-your-own', 'Build your own'],
];

export function initJourneyRail() {
  const items = STATIONS.map(([id, label]) => ({ id, label, el: document.getElementById(id) })).filter((s) => s.el);
  if (items.length < 4 || document.getElementById('journey-rail')) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const nav = document.createElement('nav');
  nav.id = 'journey-rail';
  nav.className = 'jrail';
  nav.setAttribute('aria-label', 'Commute line: jump to a stop on the 2026 to 2036 journey');
  nav.innerHTML = `
    <div class="jrail__now" aria-live="polite"><span class="jrail__kicker">[ now at ]</span><b class="jrail__name"></b><span class="jrail__next"></span></div>
    <ol class="jrail__line"><span class="jrail__bar" aria-hidden="true"><i class="jrail__fill"></i></span>
    ${items.map((s, i) => `<li><a href="#${s.id}" class="jrail__stop" data-i="${i}" aria-label="${s.label}"><i class="jrail__dot"></i><span class="jrail__tip">${s.label}</span></a></li>`).join('')}
    </ol>`;
  document.body.appendChild(nav);

  const name = nav.querySelector('.jrail__name');
  const next = nav.querySelector('.jrail__next');
  const fill = nav.querySelector('.jrail__fill');
  const stops = [...nav.querySelectorAll('.jrail__stop')];
  let cur = -1;

  function set(i) {
    if (i === cur) return;
    cur = i;
    stops.forEach((a, k) => {
      a.classList.toggle('is-past', k < i);
      a.classList.toggle('is-here', k === i);
      if (k === i) a.setAttribute('aria-current', 'step'); else a.removeAttribute('aria-current');
    });
    name.textContent = items[i].label;
    next.textContent = items[i + 1] ? `Next stop · ${items[i + 1].label}` : 'Terminus';
    const f = items.length > 1 ? i / (items.length - 1) : 0;
    fill.style.transform = matchMedia('(max-width: 720px)').matches ? `scaleX(${f})` : `scaleY(${f})`;
  }

  let ticking = false;
  function update() {
    ticking = false;
    const mid = innerHeight * 0.5;
    let best = 0;
    for (let i = 0; i < items.length; i++) {
      if (items[i].el.getBoundingClientRect().top <= mid) best = i;
    }
    const top = items[0].el.getBoundingClientRect().top;
    nav.classList.toggle('is-on', top < innerHeight * 0.2);
    set(best);
    document.body.classList.toggle('in-byo', items[best].id === 'build-your-own');
  }
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  addEventListener('resize', update);

  nav.addEventListener('click', (e) => {
    const a = e.target.closest('.jrail__stop');
    if (!a) return;
    e.preventDefault();
    const t = items[+a.dataset.i].el;
    t.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  });
  update();
}

// Lazy-mount the street builder into the landing page finale.
// The builder thread exports mountBuilder(containerEl) from src/builder/mount.js; absent until it lands.
const builderModules = import.meta.glob('./builder/mount.js');
export function initBuilderMount() {
  const host = document.getElementById('builder-mount');
  if (!host) return;
  const load = builderModules['./builder/mount.js'];
  if (!load) { host.querySelector('.byo__loading').textContent = 'The street builder lands here.'; return; }
  const io = new IntersectionObserver((es) => {
    if (!es.some((e) => e.isIntersecting)) return;
    io.disconnect();
    load().then((m) => { host.innerHTML = ''; return m.mountBuilder(host); })
      .catch(() => { host.innerHTML = '<p class="byo__loading">The builder could not load. <a href="./play.html">Open it on its own page</a>.</p>'; });
  }, { rootMargin: '600px 0px' });
  io.observe(host);
}
