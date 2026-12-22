// Swipe left or right to move between the main tabs on phones.
// Starts only on the tab strip or the top strip of a bottom sheet, so it never fights map drags, sliders or scrolling chip rows.
const SHEETS = '.v2-plan, .v2-action, .tkn, .v2-drawer, .v2-studio__bar';
export function initTabSwipe() {
  if (!matchMedia('(pointer: coarse)').matches) return;
  const tabs = () => [...document.querySelectorAll('.v2-tabs .v2-tab')];
  let s = null;
  const startOk = (t, y) => {
    if (!(t instanceof Element)) return false;
    if (t.closest('.v2-tabs')) return true;
    const sheet = t.closest(SHEETS);
    if (!sheet || t.closest('input, select, textarea, .v2-plan__pills, .tkn-legend')) return false;
    return y - sheet.getBoundingClientRect().top < 44;
  };
  document.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'touch' || !e.isPrimary) { s = null; return; }
    s = startOk(e.target, e.clientY) ? { x: e.clientX, y: e.clientY } : null;
  }, { passive: true });
  document.addEventListener('pointerup', (e) => {
    if (!s) return;
    const dx = e.clientX - s.x, dy = e.clientY - s.y; s = null;
    if (Math.abs(dx) < 60 || Math.abs(dx) < Math.abs(dy) * 2) return;
    const list = tabs(), i = list.findIndex((b) => b.classList.contains('is-active'));
    const next = list[i + (dx < 0 ? 1 : -1)];
    if (i >= 0 && next) next.click();
  }, { passive: true });
  document.addEventListener('pointercancel', () => { s = null; }, { passive: true });
}

// Swipe down on a bottom sheet's grip to close it. The sheet follows the finger, then closes or springs back.
const SHEET_SEL = '.v2-plan, .v2-action, .tkn, .wn, .onb, .builder-root .studio-controls, .builder-root .studio-metrics';
function closeSheet(sheet) {
  if (sheet.matches('.wn')) sheet.querySelector('.wn__x')?.click();
  else if (sheet.matches('.onb')) sheet.querySelector('.onb__done')?.click();
  else if (sheet.matches('.v2-plan, .v2-action, .tkn')) document.querySelector('.v2-tab[data-main-tab="map"]')?.click();
  else document.querySelector('.builder-root .mobile-tab-btn')?.click(); // 3D Street
}
function addGrips() {
  document.querySelectorAll(SHEET_SEL).forEach((sh) => {
    if (sh.querySelector(':scope > .m-grip')) return;
    const g = document.createElement('div'); g.className = 'm-grip'; g.setAttribute('aria-hidden', 'true');
    sh.prepend(g);
  });
}
export function initSheetDismiss() {
  if (!matchMedia('(max-width: 780px), (max-width: 1080px) and (pointer: coarse)').matches && !matchMedia('(pointer: coarse)').matches) return;
  addGrips();
  new MutationObserver(addGrips).observe(document.body, { childList: true, subtree: true });
  let d = null;
  document.addEventListener('pointerdown', (e) => {
    const g = e.target instanceof Element ? e.target.closest('.m-grip') : null;
    if (!g || e.pointerType !== 'touch') return;
    const sheet = g.parentElement;
    d = { id: e.pointerId, y: e.clientY, sheet, dy: 0 };
    try { g.setPointerCapture(e.pointerId); } catch (_) {}
    sheet.style.transition = 'none';
  });
  document.addEventListener('pointermove', (e) => {
    if (!d || d.id !== e.pointerId) return;
    d.dy = Math.max(0, e.clientY - d.y);
    d.sheet.style.transform = `translateY(${d.dy}px)`;
  });
  const end = (e) => {
    if (!d || d.id !== e.pointerId) return;
    const { sheet, dy } = d; d = null;
    sheet.style.transition = 'transform .22s ease';
    if (dy > 90 && e.type === 'pointerup') { sheet.style.transform = 'translateY(105%)'; setTimeout(() => { closeSheet(sheet); sheet.style.transform = ''; sheet.style.transition = ''; }, 200); }
    else { sheet.style.transform = ''; setTimeout(() => { sheet.style.transition = ''; }, 240); }
  };
  document.addEventListener('pointerup', end); document.addEventListener('pointercancel', end);
  // Keyboard / external-keyboard Escape closes open phone bottom sheets when no modal dialog or popover owns Escape.
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    const blocking = [...document.querySelectorAll('[role="dialog"][aria-modal="true"], .v2-music-pop, .v2-share-pop')].some((el) => !el.hidden && el.getClientRects().length > 0);
    if (blocking) return;
    const open = [...document.querySelectorAll('.wn, .v2-plan, .v2-action, .tkn')].find((el) => !el.hidden && el.getClientRects().length > 0);
    if (open && matchMedia('(max-width: 780px)').matches) closeSheet(open);
  });
}

// Keep the current Plan chapter pill in view as the chapter changes.
export function initPillScroll() {
  const row = document.getElementById('v2-plan-pills');
  if (!row) return;
  const keep = () => row.querySelector('.is-active')?.scrollIntoView({ inline: 'center', block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  new MutationObserver(keep).observe(row, { attributes: true, subtree: true, attributeFilter: ['class'] });
}
