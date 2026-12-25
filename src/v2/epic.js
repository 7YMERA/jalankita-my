// Epic pass (desktop only): sliding tab pill, staggered panel entrances
// and scroll reveals. Everything is DOM + one IntersectionObserver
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

function init() {
  initTabPill();
  initTabDirection();
  initPanels();
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
else init();
