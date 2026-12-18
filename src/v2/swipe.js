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
