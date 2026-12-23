// Epic pass (desktop only): hero, sliding tab pill, staggered panel entrances,
// scroll reveals and count-up numbers. Everything is DOM + one IntersectionObserver
// per scroller and a few MutationObservers; no per-frame work, transform/opacity only.
const DESKTOP = window.matchMedia('(min-width: 901px)');
const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)');

function $(s, r = document) { return r.querySelector(s); }

/* ---- Sliding tab pill ---------------------------------------------------- */
function initTabPill() {
  const tabs = $('.v2-tabs');
  if (!tabs) return;
  const pill = document.createElement('span');
  pill.className = 'epic-tab-pill';
  pill.setAttribute('aria-hidden', 'true');
  tabs.prepend(pill);
  const place = () => {
    const a = $('.v2-tab.is-active', tabs);
    if (!a || !DESKTOP.matches) return;
    pill.style.width = `${a.offsetWidth}px`;
    pill.style.transform = `translateX(${a.offsetLeft - 3}px)`;
  };
  place();
  new MutationObserver(place).observe(tabs, { subtree: true, attributes: true, attributeFilter: ['class'] });
  window.addEventListener('resize', place);
  if ('ResizeObserver' in window) { const ro = new ResizeObserver(place); ro.observe(tabs); tabs.querySelectorAll('.v2-tab').forEach((t) => ro.observe(t)); }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(place);
}

/* ---- Staggered entrances and scroll reveals ------------------------------- */
function rise(container) {
  if (!container || !DESKTOP.matches || REDUCED.matches) return;
  const kids = [...container.children].filter((el) => !el.hidden && el.offsetParent !== null);
  const scroller = container.closest('.v2-plan__body, .v2-action__scroll, .v2-drawer__scroll, [class*="__scroll"]') || container;
  const limit = scroller.getBoundingClientRect().bottom;
  let i = 0;
  for (const el of kids) {
    el.classList.remove('epic-rise', 'epic-wait', 'epic-in');
    void el.offsetWidth;
    if (el.getBoundingClientRect().top > limit - 24) {
      el.classList.add('epic-wait');
      revealObserver(scroller).observe(el);
    } else {
      el.style.setProperty('--i', String(i++));
      el.classList.add('epic-rise');
    }
  }
}
const observers = new WeakMap();
function revealObserver(scroller) {
  let io = observers.get(scroller);
  if (!io) {
    io = new IntersectionObserver((entries) => {
      for (const e of entries) if (e.isIntersecting) {
        e.target.classList.add('epic-in');
        io.unobserve(e.target);
      }
    }, { root: scroller === document.body ? null : scroller, threshold: 0.12 });
    observers.set(scroller, io);
  }
  return io;
}

/* Tab direction: panels slide in from the side the tab sits on, and a light runs across the top bar. */
function initTabDirection() {
  const order = [...document.querySelectorAll('.v2-tab')].map((t) => t.dataset.mainTab);
  let prev = document.body.dataset.activeTab;
  const root = document.documentElement;
  new MutationObserver(() => {
    const cur = document.body.dataset.activeTab;
    const dir = order.indexOf(cur) >= order.indexOf(prev) ? 1 : -1;
    root.style.setProperty('--epic-dir', String(dir));
    root.classList.remove('epic-switch');
    void root.offsetWidth;
    root.classList.add('epic-switch');
    prev = cur;
  }).observe(document.body, { attributes: true, attributeFilter: ['data-active-tab'] });
}

function initPanels() {
  const tabPanels = { map: '.v2-subpanel:not([hidden])', plan: '#v2-plan-body', action: '.v2-action__scroll', network: '#v2-network-panel > *' };
  const run = () => {
    const tab = document.body.dataset.activeTab;
    const sel = tab === 'map' ? '.v2-subpanel:not([hidden])' : tabPanels[tab];
    const target = sel ? $(sel) : null;
    rise(target);
  };
  new MutationObserver(run).observe(document.body, { attributes: true, attributeFilter: ['data-active-tab'] });
  for (const p of document.querySelectorAll('.v2-subpanel')) {
    new MutationObserver(() => { if (!p.hidden) rise(p); }).observe(p, { attributes: true, attributeFilter: ['hidden'] });
  }
  const body = $('#v2-plan-body');
  if (body) new MutationObserver(() => rise(body)).observe(body, { childList: true });
  run();
}

/* ---- Count-up ---------------------------------------------------------------- */
function countUp(el, to, ms = 1400, delay = 0) {
  if (REDUCED.matches) { el.textContent = String(to); return; }
  const t0 = performance.now() + delay;
  const step = (now) => {
    const k = Math.min(1, Math.max(0, (now - t0) / ms));
    el.textContent = String(Math.round(to * (1 - Math.pow(1 - k, 3))));
    if (k < 1) requestAnimationFrame(step);
  };
  el.textContent = '0';
  requestAnimationFrame(step);
}

/* ---- Hero --------------------------------------------------------------------- */
function initHero() {
  if (!DESKTOP.matches) return;
  if (location.search || location.hash) return; // deep links go straight to the map
  const hero = document.createElement('section');
  hero.className = 'epic-hero';
  hero.id = 'epic-hero';
  hero.setAttribute('aria-label', 'Welcome to Jalan Kita');
  hero.innerHTML = `
    <div class="epic-hero__inner">
      <p class="epic-hero__label"><i></i>Jalan Kita · Safer local streets · 2026 → 2036</p>
      <p class="epic-hero__title" role="presentation">
        <span class="epic-hero__line"><span>Selamat,</span></span>
        <span class="epic-hero__line"><span><em>bukan nasib.</em></span></span>
      </p>
      <div class="epic-hero__route" aria-hidden="true"></div>
      <p class="epic-hero__lede">Safe, not lucky: proper sidewalks, own lanes for buses, bikes and motorbikes, safe crossings and school streets, and car parks turned into places for people. Built for any neighbourhood, city or kampung.</p>
      <ul class="epic-hero__stats" aria-label="What a safer street looks like">
        <li><b><span data-count="30">30</span><small>km/h</small></b><span>at every school gate</span></li>
        <li><b>3.6<small>m</small></b><span>own bus lane</span></li>
        <li><b>0<small>gaps</small></b><span>walk, bike, bus, rail*</span></li>
      </ul>
      <div class="epic-hero__cta">
        <button type="button" class="v2-btn v2-btn--navy" id="epic-enter">Explore your street &rarr;</button>
        <button type="button" class="v2-btn v2-btn--ghost" id="epic-plan">Read the plan</button>
      </div>
      <p class="epic-hero__hint"><kbd>Enter</kbd> to explore · <kbd>Esc</kbd> to skip · *illustrative projection</p>
    </div>`;
  document.body.appendChild(hero);
  document.body.classList.add('epic-hero-open');
  hero.querySelectorAll('[data-count]').forEach((el, i) => countUp(el, +el.dataset.count, 1400, 1000 + i * 150));

  let closed = false;
  const close = (toTab) => {
    if (closed) return;
    closed = true;
    document.removeEventListener('keydown', onKey);
    hero.classList.add('is-leaving');
    document.body.classList.remove('epic-hero-open');
    if (toTab) { const b = $(`#tab-btn-${toTab}`); if (b) b.click(); }
    setTimeout(() => hero.remove(), REDUCED.matches ? 0 : 850);
  };
  const onKey = (e) => {
    if (e.key === 'Enter' && document.activeElement && document.activeElement.id === 'epic-plan') return;
    if (e.key === 'Enter' || e.key === 'Escape') close();
  };
  document.addEventListener('keydown', onKey);
  $('#epic-enter').addEventListener('click', () => close());
  $('#epic-plan').addEventListener('click', () => close('plan'));
  // Tapping any main tab (or the brand) also dismisses the welcome, so it never sits over a panel on tablets
  document.querySelectorAll('.v2-tabs .v2-tab, #v2-brand-home').forEach((b) => b.addEventListener('click', () => close(), { once: true }));
  $('#epic-enter').focus({ preventScroll: true });
}

function init() {
  initTabPill();
  initTabDirection();
  initPanels();
  initHero();
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
else init();
