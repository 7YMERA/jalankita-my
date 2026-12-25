/* ==========================================================================
   JALAN KITA — Civic Transit Node Pointer (Slice 5A)
   Desktop fine-pointer + non-reduced-motion ONLY · Sleeps RAF when idle
   Animates ONLY transform & opacity · Zero purple/magenta/pink
   Self-contained styles with documented CSS hooks for Slice 5B overrides:
     html.jk-cursor-on
     .jk-cursor, .jk-cursor--on, .jk-cursor--pressed
     .jk-cursor--idle, .jk-cursor--link, .jk-cursor--hold,
     .jk-cursor--zebra, .jk-cursor--label, .jk-cursor--native
     .jk-cursor__node, .jk-cursor__ring, .jk-cursor__pill,
     .jk-cursor__zebra, .jk-cursor__zebra-bars, .jk-cursor__zebra-text
   ========================================================================== */

const STYLE_ID = 'jk-civic-cursor-styles';

const NATIVE_SELECTOR =
  'input, textarea, select, option, [contenteditable=""], [contenteditable="true"]';
const ZEBRA_SELECTOR =
  '.goal-hold, .tour__hold, [data-cursor="zebra"]';
const INTERACTIVE_SELECTOR =
  'a[href], button, [role="button"], [role="tab"], [role="link"], summary, label, [tabindex]:not([tabindex="-1"])';
const STAGE_BLOCK_SELECTOR =
  '.goal-stage__head, .goal-stage__foot, .goal-pins, .sim-tag, .corner-copy, .compare-dock, .year-hud-wrap, .topbar, .evidence-drawer, .tour__chrome, .field-note';

const CURSOR_CSS = `
html.jk-cursor-on,
html.jk-cursor-on * {
  cursor: none !important;
}
html.jk-cursor-on input,
html.jk-cursor-on textarea,
html.jk-cursor-on select,
html.jk-cursor-on option,
html.jk-cursor-on [contenteditable=""],
html.jk-cursor-on [contenteditable="true"] {
  cursor: auto !important;
}
html.jk-cursor-on input[type="range"] {
  cursor: ew-resize !important;
}

.jk-cursor {
  position: fixed;
  top: 0;
  left: 0;
  width: 0;
  height: 0;
  pointer-events: none;
  z-index: 2147483000;
  opacity: 0;
  transition: opacity 0.16s ease;
  contain: layout style;
}
.jk-cursor--on {
  opacity: 1;
}
.jk-cursor--native {
  opacity: 0 !important;
}

.jk-cursor__node,
.jk-cursor__ring,
.jk-cursor__pill,
.jk-cursor__zebra {
  position: absolute;
  top: 0;
  left: 0;
  pointer-events: none;
  will-change: transform, opacity;
}

/* Default: crisp 8px RapidKL Cobalt transit node */
.jk-cursor__node {
  width: 8px;
  height: 8px;
  margin: -4px 0 0 -4px;
  border-radius: 50%;
  background: #0047AB;
  border: 1.5px solid #ffffff;
  opacity: 1;
  transition: opacity 0.14s ease;
}
.jk-cursor--pressed .jk-cursor__node {
  background: #D92332;
}

/* Link / button: subtle cobalt focus ring */
.jk-cursor__ring {
  width: 30px;
  height: 30px;
  margin: -15px 0 0 -15px;
  border-radius: 50%;
  border: 1.75px solid #0047AB;
  background: rgba(0, 71, 171, 0.08);
  opacity: 0;
  transition: opacity 0.15s ease;
}

/* Open .goal-stage canvas: compact "Hold · 2026" pill */
.jk-cursor__pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 5px 10px;
  margin: 14px 0 0 14px;
  border-radius: 999px;
  background: rgba(16, 25, 38, 0.94);
  border: 1px solid #FFB259;
  color: #ffffff;
  font: 700 11px/1 'Atkinson Hyperlegible Next Variable', ui-monospace, SFMono-Regular, monospace;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  white-space: nowrap;
  opacity: 0;
  transition: opacity 0.15s ease;
}
.jk-cursor__pill-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #FFB259;
  flex-shrink: 0;
}
.jk-cursor--pressed .jk-cursor__pill {
  border-color: #D92332;
}
.jk-cursor--pressed .jk-cursor__pill-dot {
  background: #D92332;
}

/* Compare / crossing targets: miniature 3-bar zebra-crossing yield glyph */
.jk-cursor__zebra {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 5px 9px;
  margin: 14px 0 0 14px;
  border-radius: 7px;
  background: #101926;
  border: 1.5px solid #D6CBB8;
  color: #ffffff;
  font: 700 9.5px/1 'Atkinson Hyperlegible Next Variable', ui-monospace, SFMono-Regular, monospace;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  white-space: nowrap;
  opacity: 0;
  transition: opacity 0.14s ease;
}
.jk-cursor__zebra-bars {
  display: inline-flex;
  flex-direction: column;
  gap: 2.5px;
  width: 12px;
  flex-shrink: 0;
}
.jk-cursor__zebra-bars i {
  display: block;
  height: 2px;
  width: 100%;
  border-radius: 1px;
  background: #ffffff;
}
.jk-cursor__zebra-dot {
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: #D92332;
  flex-shrink: 0;
}
.jk-cursor--pressed .jk-cursor__zebra {
  border-color: #0E7C59;
}
.jk-cursor--pressed .jk-cursor__zebra-dot {
  background: #0E7C59;
}

/* Mode visibility toggles (opacity only) */
.jk-cursor--link .jk-cursor__ring {
  opacity: 1;
}
.jk-cursor--hold .jk-cursor__pill,
.jk-cursor--label .jk-cursor__pill {
  opacity: 1;
}
.jk-cursor--zebra .jk-cursor__zebra {
  opacity: 1;
}

@media (hover: none), (pointer: coarse), (prefers-reduced-motion: reduce), print {
  html.jk-cursor-on,
  html.jk-cursor-on * {
    cursor: auto !important;
  }
  .jk-cursor {
    display: none !important;
  }
}
`;

let activeInstance = null;

export function initCivicCursor(options = {}) {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return { destroy() {}, setStageHint() {} };
  }
  if (activeInstance) return activeInstance;

  const mqFine = window.matchMedia('(hover: hover) and (pointer: fine)');
  const mqReduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const rootEl = document.documentElement;

  let mounted = false;
  let destroyed = false;
  let shown = false;
  let pressed = false;
  let mode = 'idle';
  let customStageHint = typeof options.stageHint === 'string' ? options.stageHint : 'Hold · 2026';
  let activeLabelText = customStageHint;
  let lastTarget = null;

  // DOM refs
  let styleEl = null;
  let cursorEl = null;
  let nodeEl = null;
  let ringEl = null;
  let pillEl = null;
  let pillTextEl = null;
  let zebraEl = null;

  // Pointer & spring state (RAF sleeps automatically when settled)
  let tx = -120;
  let ty = -120;
  let rx = -120;
  let ry = -120;
  let ringScale = 1;
  let ringScaleTarget = 1;
  let pressScale = 1;
  let pressScaleTarget = 1;
  let rafId = 0;
  let lastFrameT = 0;

  function canRun() {
    return !destroyed && mqFine.matches && !mqReduced.matches;
  }

  function ensureStyles() {
    styleEl = document.getElementById(STYLE_ID);
    if (!styleEl) {
      styleEl = document.createElement('style');
      styleEl.id = STYLE_ID;
      styleEl.textContent = CURSOR_CSS;
      document.head.appendChild(styleEl);
    }
  }

  function buildDom() {
    if (cursorEl) return;
    cursorEl = document.createElement('div');
    cursorEl.className = 'jk-cursor jk-cursor--idle';
    cursorEl.setAttribute('aria-hidden', 'true');

    ringEl = document.createElement('i');
    ringEl.className = 'jk-cursor__ring';

    nodeEl = document.createElement('i');
    nodeEl.className = 'jk-cursor__node';

    pillEl = document.createElement('span');
    pillEl.className = 'jk-cursor__pill';
    const pillDot = document.createElement('i');
    pillDot.className = 'jk-cursor__pill-dot';
    pillTextEl = document.createElement('span');
    pillTextEl.textContent = customStageHint || 'Hold · 2026';
    pillEl.appendChild(pillDot);
    pillEl.appendChild(pillTextEl);

    zebraEl = document.createElement('span');
    zebraEl.className = 'jk-cursor__zebra';
    const bars = document.createElement('span');
    bars.className = 'jk-cursor__zebra-bars';
    bars.appendChild(document.createElement('i'));
    bars.appendChild(document.createElement('i'));
    bars.appendChild(document.createElement('i'));
    const zebraDot = document.createElement('i');
    zebraDot.className = 'jk-cursor__zebra-dot';
    const zebraText = document.createElement('span');
    zebraText.className = 'jk-cursor__zebra-text';
    zebraText.textContent = 'STOP · PEJALAN KAKI';
    zebraEl.appendChild(bars);
    zebraEl.appendChild(zebraDot);
    zebraEl.appendChild(zebraText);

    cursorEl.appendChild(ringEl);
    cursorEl.appendChild(nodeEl);
    cursorEl.appendChild(pillEl);
    cursorEl.appendChild(zebraEl);
    document.body.appendChild(cursorEl);
  }

  function syncClasses() {
    if (!cursorEl) return;
    cursorEl.className =
      `jk-cursor jk-cursor--${mode}` +
      (shown ? ' jk-cursor--on' : '') +
      (pressed ? ' jk-cursor--pressed' : '');
  }

  function setMode(nextMode, nextLabel = '') {
    const labelChanged = nextLabel && nextLabel !== activeLabelText;
    if (nextLabel) {
      activeLabelText = nextLabel;
      if (pillTextEl) pillTextEl.textContent = nextLabel;
    }
    if (nextMode === mode && !labelChanged) return;
    mode = nextMode;
    ringScaleTarget = mode === 'link' ? 1 : 0.72;
    syncClasses();
    kick();
  }

  function isOpenHoldStage(el) {
    if (!el || document.body.classList.contains('is-gated')) return false;
    if (customStageHint === null || customStageHint === '') return false;
    const stage = el.closest('.goal-stage');
    if (!stage || !stage.classList.contains('is-active')) return false;
    // Only show hold pill if this stage actually supports hold-to-compare
    const holdBtn = stage.querySelector('.goal-hold');
    if (!holdBtn) return false;
    if (el.closest(STAGE_BLOCK_SELECTOR)) return false;
    return true;
  }

  function classifyTarget(target) {
    lastTarget = target;
    if (!target || !(target instanceof Element) || target === rootEl || target === document.body) {
      setMode('idle');
      return;
    }
    if (target.closest(NATIVE_SELECTOR)) {
      setMode('native');
      return;
    }
    const explicit = target.closest('[data-cursor]');
    if (explicit) {
      const val = (explicit.getAttribute('data-cursor') || '').trim();
      if (val === 'native') {
        setMode('native');
        return;
      }
      if (val === 'zebra') {
        setMode('zebra');
        return;
      }
      if (val === 'hold') {
        setMode('hold', pressed ? '2026 · Release' : (customStageHint || 'Hold · 2026'));
        return;
      }
      if (val) {
        setMode('label', val);
        return;
      }
    }
    if (target.closest(ZEBRA_SELECTOR)) {
      setMode('zebra');
      return;
    }
    if (target.closest(INTERACTIVE_SELECTOR)) {
      setMode('link');
      return;
    }
    if (isOpenHoldStage(target)) {
      const stage = target.closest('.goal-stage');
      const isHeld = stage && stage.classList.contains('is-held');
      const label = (pressed || isHeld) ? '2026 · Release' : (customStageHint || 'Hold · 2026');
      setMode('hold', label);
      return;
    }
    setMode('idle');
  }

  function frame(now) {
    rafId = 0;
    if (!mounted || !cursorEl) return;

    const dt = Math.min(2.4, (now - (lastFrameT || now - 16)) / 16.67);
    lastFrameT = now;

    const kFollow = 1 - Math.pow(1 - 0.24, dt);
    const kScale = 1 - Math.pow(1 - 0.28, dt);

    rx += (tx - rx) * kFollow;
    ry += (ty - ry) * kFollow;
    ringScale += (ringScaleTarget - ringScale) * kScale;
    pressScale += (pressScaleTarget - pressScale) * kScale;

    // Immediate zero-lag node; silky spring follower for ring & badges
    nodeEl.style.transform =
      `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0) scale(${pressScale.toFixed(3)})`;

    if (mode === 'link' || ringScale > 0.74) {
      const s = ringScale * pressScale;
      ringEl.style.transform =
        `translate3d(${rx.toFixed(1)}px, ${ry.toFixed(1)}px, 0) scale(${s.toFixed(3)})`;
    }
    if (mode === 'hold' || mode === 'label') {
      pillEl.style.transform =
        `translate3d(${rx.toFixed(1)}px, ${ry.toFixed(1)}px, 0) scale(${pressScale.toFixed(3)})`;
    }
    if (mode === 'zebra') {
      zebraEl.style.transform =
        `translate3d(${rx.toFixed(1)}px, ${ry.toFixed(1)}px, 0) scale(${pressScale.toFixed(3)})`;
    }

    const residual =
      Math.abs(tx - rx) +
      Math.abs(ty - ry) +
      Math.abs(ringScaleTarget - ringScale) * 24 +
      Math.abs(pressScaleTarget - pressScale) * 24;

    // Sleep RAF completely when settled (0 wasted frames at rest)
    if (residual > 0.08) {
      rafId = requestAnimationFrame(frame);
    }
  }

  function kick() {
    if (!rafId && mounted) {
      lastFrameT = performance.now();
      rafId = requestAnimationFrame(frame);
    }
  }

  function onPointerMove(e) {
    if (e.pointerType && e.pointerType !== 'mouse') return;
    tx = e.clientX;
    ty = e.clientY;
    if (!shown) {
      shown = true;
      rx = tx;
      ry = ty;
      rootEl.classList.add('jk-cursor-on');
      syncClasses();
    }
    if (e.target !== lastTarget) {
      classifyTarget(e.target);
    }
    kick();
  }

  function onPointerOver(e) {
    if (e.pointerType && e.pointerType !== 'mouse') return;
    if (e.target !== lastTarget) {
      classifyTarget(e.target);
    }
  }

  function onPointerDown(e) {
    if (e.pointerType && e.pointerType !== 'mouse') return;
    pressed = true;
    pressScaleTarget = 0.86;
    if (mode === 'hold' && pillTextEl) {
      pillTextEl.textContent = '2026 · Release';
    }
    syncClasses();
    kick();
  }

  function onPointerUp() {
    if (!pressed) return;
    pressed = false;
    pressScaleTarget = 1;
    if (mode === 'hold' && pillTextEl) {
      pillTextEl.textContent = customStageHint || 'Hold · 2026';
    }
    syncClasses();
    kick();
  }

  function onLeave() {
    shown = false;
    pressed = false;
    pressScaleTarget = 1;
    syncClasses();
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
  }

  function mount() {
    if (mounted || !canRun() || !document.body) return;
    mounted = true;
    ensureStyles();
    buildDom();

    document.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('pointerover', onPointerOver, { passive: true });
    document.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('pointerup', onPointerUp, { passive: true });
    window.addEventListener('pointercancel', onPointerUp, { passive: true });
    rootEl.addEventListener('pointerleave', onLeave);
    window.addEventListener('blur', onLeave);
  }

  function unmount() {
    if (!mounted) return;
    mounted = false;
    shown = false;
    pressed = false;
    lastTarget = null;
    rootEl.classList.remove('jk-cursor-on');

    document.removeEventListener('pointermove', onPointerMove);
    document.removeEventListener('pointerover', onPointerOver);
    document.removeEventListener('pointerdown', onPointerDown);
    window.removeEventListener('pointerup', onPointerUp);
    window.removeEventListener('pointercancel', onPointerUp);
    rootEl.removeEventListener('pointerleave', onLeave);
    window.removeEventListener('blur', onLeave);

    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
    if (cursorEl) {
      cursorEl.remove();
      cursorEl = null;
      nodeEl = null;
      ringEl = null;
      pillEl = null;
      pillTextEl = null;
      zebraEl = null;
    }
  }

  function syncCapability() {
    if (canRun()) mount();
    else unmount();
  }

  if (mqFine.addEventListener) {
    mqFine.addEventListener('change', syncCapability);
    mqReduced.addEventListener('change', syncCapability);
  } else if (mqFine.addListener) {
    mqFine.addListener(syncCapability);
    mqReduced.addListener(syncCapability);
  }

  if (document.body) {
    syncCapability();
  } else {
    document.addEventListener('DOMContentLoaded', syncCapability, { once: true });
  }

  const controller = {
    setStageHint(hint) {
      customStageHint = hint === null || hint === false ? null : String(hint || 'Hold · 2026');
      if (mode === 'hold') {
        if (customStageHint === null) {
          setMode('idle');
        } else if (pillTextEl && !pressed) {
          activeLabelText = customStageHint;
          pillTextEl.textContent = customStageHint;
        }
      }
    },
    destroy() {
      if (destroyed) return;
      destroyed = true;
      unmount();
      if (mqFine.removeEventListener) {
        mqFine.removeEventListener('change', syncCapability);
        mqReduced.removeEventListener('change', syncCapability);
      } else if (mqFine.removeListener) {
        mqFine.removeListener(syncCapability);
        mqReduced.removeListener(syncCapability);
      }
      if (styleEl && styleEl.parentNode) {
        styleEl.parentNode.removeChild(styleEl);
        styleEl = null;
      }
      if (activeInstance === controller) {
        activeInstance = null;
      }
    },
  };

  activeInstance = controller;
  return controller;
}
