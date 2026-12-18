// Light haptic tick on taps for phones that support it (Android Chrome). No-op elsewhere and with reduced motion.
const ok = typeof navigator !== 'undefined' && 'vibrate' in navigator
  && matchMedia('(pointer: coarse)').matches
  && !matchMedia('(prefers-reduced-motion: reduce)').matches;
export function initHaptics() {
  if (!ok) return;
  const sel = '[role="tab"], .v2-tab, .v2-dock-btn, .v2-year-seg__btn, .preset-pill, .mobile-tab-btn, .panel-tab, .cam-pill, .studio-btn, .v2-btn, .seg button';
  document.addEventListener('pointerdown', (e) => {
    const t = e.target instanceof Element ? e.target.closest(sel) : null;
    if (t && !t.disabled) navigator.vibrate(8);
  }, { passive: true });
}
