/**
 * Jalan Kita Hybrid — 18-Act Live Story Mode Controller
 *
 * Connects the 18-act scroll spine (main's narrative flow, owner field notes,
 * three signature goals, honest path, and finale) directly to Round 4's REAL
 * Floating Diamond 3D Engine and App Controller.
 *
 * Non-destructive: lives cleanly inside the `story` tab of the v2 stage,
 * leaving Map, The Plan, Build Street, and Take Action 100% intact.
 */

import { STORY_ACTS } from './storyData.js';

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

const STAR_SVG = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>';

export function createStoryMode({
  rootEl,
  scrollerEl,
  spineEl,
  progressBarEl,
  hudBtnEl,
  hudYearEl,
  hudCountEl,
  hudLabelEl,
  routeDrawerEl,
  routeListEl,
  routeCloseEl,
  prevBtnEl,
  nextBtnEl,
  compareBtnEl,
  toMapBtnEl,
  reducedMq,
  callbacks,
}) {
  if (!rootEl || !scrollerEl || !spineEl) return null;

  let active = false;
  let activeIdx = 0;
  let comparing2026 = false;
  let routeOpen = false;
  let observer = null;
  let elapsedSec = 0;
  let timerId = 0;
  let timerSpanEl = null;

  // ── 1. Build 18-Act Story Cards DOM ───────────────────────────────────────
  const cardEls = [];
  spineEl.innerHTML = '';

  STORY_ACTS.forEach((act, idx) => {
    const sec = document.createElement('section');
    sec.className = `v2-story-act v2-story-act--${act.side || 'left'}${act.signature ? ' is-signature' : ''}${idx === 0 ? ' is-opening' : ''}${idx === STORY_ACTS.length - 1 ? ' is-finale' : ''}`;
    sec.id = `story-act-${act.id}`;
    sec.dataset.actIndex = String(idx);
    sec.dataset.act = act.act;
    sec.style.setProperty('--act-accent', act.accent);

    const sigBadgeHtml = act.signature
      ? `<div class="v2-story-sig-badge">${STAR_SVG}<span>Signature Goal ${act.goalNumber} of 3</span></div>`
      : '';

    const statsHtml = Array.isArray(act.stats)
      ? `<div class="v2-story-stats">${act.stats.map((s) => `
          <div class="v2-story-stat v2-story-stat--${s.tone || 'cobalt'}">
            <span class="v2-story-stat__label">${s.label}</span>
            <strong class="v2-story-stat__val">${s.value}</strong>
            <small class="v2-story-stat__sub">${s.sub}</small>
          </div>`).join('')}</div>`
      : '';

    const quoteHtml = act.quote
      ? `<blockquote class="v2-story-quote">${act.quote}</blockquote>`
      : '';

    const fieldNoteHtml = act.fieldNote
      ? `<div class="v2-fieldnote v2-story-fieldnote">
          <span class="v2-fieldnote__place">Field Note · ${act.fieldNote.place}</span>
          <blockquote>${act.fieldNote.quote}</blockquote>
        </div>`
      : '';

    const timerHtml = act.hasTimer
      ? `<p class="v2-story-timer" aria-live="off">You’ve been here <strong id="v2-story-elapsed">0:00</strong>. Someone on a bus just lost the same.</p>`
      : '';

    const promiseHtml = Array.isArray(act.promiseSteps)
      ? `<div class="v2-promise-list v2-story-promises">${act.promiseSteps.map((p) => `
          <div class="v2-promise-step"><strong>${p.span}</strong>${p.body}</div>`).join('')}</div>
         ${act.creed ? `<div class="v2-fieldnote v2-story-fieldnote"><span class="v2-fieldnote__place">${act.creed.sign}</span><blockquote>${act.creed.quote}</blockquote></div>` : ''}`
      : '';

    const footnoteHtml = act.footnote
      ? `<p class="v2-story-footnote">${act.footnote}</p>`
      : '';

    const actionsHtml = Array.isArray(act.actions) && act.actions.length
      ? `<div class="v2-story-actions">${act.actions.map((a) => {
          const cls = a.primary ? 'v2-btn v2-btn--primary v2-btn--sm' : 'v2-mini-btn v2-story-action-btn';
          const extra = a.personaId ? ` data-persona="${a.personaId}"` : (a.subtab ? ` data-subtab="${a.subtab}"` : '');
          return `<button type="button" class="${cls}" data-story-action="${a.type}" data-act-index="${idx}"${extra}>${a.label}</button>`;
        }).join('')}</div>`
      : '';

    const headingTag = idx === 0 ? 'h2' : 'h3';

    sec.innerHTML = `
      <article class="v2-story-card" tabindex="-1">
        <div class="v2-story-card__bar" aria-hidden="true"></div>
        <div class="v2-story-card__body">
          ${sigBadgeHtml}
          <div class="v2-story-kicker">
            <span>${act.kicker}</span>
            <span class="v2-story-year-chip v2-story-year-chip--${act.year < 0.5 ? '2026' : '2036'}">${act.yearLabel}</span>
          </div>
          <${headingTag} class="v2-story-title">${act.titleHtml}</${headingTag}>
          <p class="v2-story-copy">${act.body}</p>
          ${timerHtml}
          ${quoteHtml}
          ${statsHtml}
          ${fieldNoteHtml}
          ${promiseHtml}
          ${footnoteHtml}
          ${actionsHtml}
        </div>
      </article>
    `;

    spineEl.appendChild(sec);
    cardEls.push(sec);
  });

  timerSpanEl = spineEl.querySelector('#v2-story-elapsed');

  // ── 2. Build 18-Stop Route Map Drawer ─────────────────────────────────────
  if (routeListEl) {
    routeListEl.innerHTML = '';
    STORY_ACTS.forEach((act, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `v2-route-stop${act.signature ? ' is-signature' : ''}`;
      btn.dataset.routeIdx = String(idx);
      btn.innerHTML = `
        <span class="v2-route-stop__num">${act.act}</span>
        <span class="v2-route-stop__dot" aria-hidden="true"></span>
        <span class="v2-route-stop__label">${act.shortLabel}</span>
        <span class="v2-route-stop__yr">${act.year < 0.5 ? '2026' : '2036'}</span>
      `;
      btn.addEventListener('click', () => {
        setRouteOpen(false);
        goToAct(idx);
      });
      routeListEl.appendChild(btn);
    });
  }

  // ── 3. Route Drawer & HUD Sync ────────────────────────────────────────────
  function setRouteOpen(open) {
    routeOpen = Boolean(open);
    if (routeDrawerEl) routeDrawerEl.hidden = !routeOpen;
    if (hudBtnEl) hudBtnEl.setAttribute('aria-expanded', String(routeOpen));
  }

  if (hudBtnEl) hudBtnEl.addEventListener('click', () => setRouteOpen(!routeOpen));
  if (routeCloseEl) routeCloseEl.addEventListener('click', () => setRouteOpen(false));

  function syncHud() {
    const act = STORY_ACTS[activeIdx] || STORY_ACTS[0];
    const show2026 = comparing2026 || act.year < 0.5;
    if (hudYearEl) {
      hudYearEl.textContent = comparing2026 ? '2026 · Compare' : act.yearLabel;
      hudYearEl.classList.toggle('is-2026', show2026);
    }
    if (hudCountEl) hudCountEl.textContent = `${act.act} / ${String(STORY_ACTS.length - 1).padStart(2, '0')}`;
    if (hudLabelEl) hudLabelEl.textContent = act.shortLabel;

    if (prevBtnEl) prevBtnEl.disabled = activeIdx <= 0;
    if (nextBtnEl) {
      nextBtnEl.textContent = activeIdx >= STORY_ACTS.length - 1 ? 'Explore Map →' : 'Next →';
    }
    if (compareBtnEl) {
      const canCompare = Boolean(act.canCompare2026 || act.year >= 0.5);
      compareBtnEl.hidden = !canCompare;
      compareBtnEl.setAttribute('aria-pressed', String(comparing2026));
      compareBtnEl.textContent = comparing2026 ? 'Showing 2026 · Tap for 2036' : 'Compare 2026';
    }

    if (routeListEl) {
      routeListEl.querySelectorAll('.v2-route-stop').forEach((el, i) => {
        const cur = i === activeIdx;
        el.classList.toggle('is-current', cur);
        if (cur) el.setAttribute('aria-current', 'step');
        else el.removeAttribute('aria-current');
      });
    }

    cardEls.forEach((el, i) => {
      el.classList.toggle('is-active', i === activeIdx);
      if (i <= activeIdx) el.classList.add('is-revealed');
    });
  }

  // ── 4. Apply Active Act to Floating Diamond Engine ────────────────────────
  function applyAct(idx, { force = false } = {}) {
    const clamped = clamp(idx, 0, STORY_ACTS.length - 1);
    if (!force && clamped === activeIdx && !comparing2026) return;
    activeIdx = clamped;
    comparing2026 = false;
    const act = STORY_ACTS[activeIdx];
    syncHud();
    if (active && callbacks && typeof callbacks.onActChange === 'function') {
      callbacks.onActChange(act, activeIdx);
    }
  }

  function setCompare2026(on) {
    const act = STORY_ACTS[activeIdx];
    if (!act || act.year < 0.5) return;
    comparing2026 = Boolean(on);
    syncHud();
    if (callbacks && typeof callbacks.onCompare2026 === 'function') {
      callbacks.onCompare2026(comparing2026, act);
    }
  }

  function goToAct(idx, { instant = false } = {}) {
    const clamped = clamp(idx, 0, STORY_ACTS.length - 1);
    const el = cardEls[clamped];
    applyAct(clamped, { force: true });
    if (el) {
      el.scrollIntoView({
        behavior: (instant || (reducedMq && reducedMq.matches)) ? 'auto' : 'smooth',
        block: 'center',
      });
    }
  }

  // ── 5. Wire Inline Card Actions + Hold-or-Tap for 2026 ────────────────────
  let holdDownAt = 0;
  let heldCompare = false;
  let wasComparingAtDown = false;
  let suppressNextCompareClick = false;

  spineEl.addEventListener('pointerdown', (e) => {
    const btn = e.target.closest('[data-story-action="compare-2026"]');
    if (!btn) return;
    holdDownAt = performance.now();
    heldCompare = true;
    wasComparingAtDown = comparing2026;
    suppressNextCompareClick = false;
    if (!wasComparingAtDown) setCompare2026(true);
  });

  const releaseHold = () => {
    if (!heldCompare) return;
    heldCompare = false;
    const heldMs = performance.now() - holdDownAt;
    suppressNextCompareClick = true;
    if (wasComparingAtDown) {
      setCompare2026(false);
    } else if (heldMs >= 220) {
      setCompare2026(false);
    }
  };
  window.addEventListener('pointerup', releaseHold);
  window.addEventListener('pointercancel', releaseHold);

  spineEl.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-story-action]');
    if (!btn) return;
    const type = btn.getAttribute('data-story-action');
    const idx = Number(btn.getAttribute('data-act-index'));
    const act = STORY_ACTS[Number.isNaN(idx) ? activeIdx : idx] || STORY_ACTS[activeIdx];

    if (type === 'next-act') {
      goToAct(activeIdx + 1);
      return;
    }
    if (type === 'compare-2026') {
      if (suppressNextCompareClick) {
        suppressNextCompareClick = false;
        return;
      }
      setCompare2026(!comparing2026);
      return;
    }
    if (callbacks && typeof callbacks.onAction === 'function') {
      callbacks.onAction(type, act, {
        personaId: btn.getAttribute('data-persona') || null,
        subtab: btn.getAttribute('data-subtab') || null,
      });
    }
  });

  // Bottom Story Pill controls
  if (prevBtnEl) prevBtnEl.addEventListener('click', () => goToAct(activeIdx - 1));
  if (nextBtnEl) {
    nextBtnEl.addEventListener('click', () => {
      if (activeIdx >= STORY_ACTS.length - 1) {
        if (callbacks && callbacks.onAction) callbacks.onAction('open-map', STORY_ACTS[activeIdx], {});
      } else {
        goToAct(activeIdx + 1);
      }
    });
  }
  if (compareBtnEl) {
    compareBtnEl.addEventListener('click', () => setCompare2026(!comparing2026));
  }
  if (toMapBtnEl) {
    toMapBtnEl.addEventListener('click', () => {
      if (callbacks && callbacks.onAction) callbacks.onAction('open-map', STORY_ACTS[activeIdx], {});
    });
  }

  // ── 6. Scroll Progress Hairline & IntersectionObserver ────────────────────
  function updateProgressBar() {
    if (!progressBarEl) return;
    const maxScroll = Math.max(1, scrollerEl.scrollHeight - scrollerEl.clientHeight);
    const ratio = clamp(scrollerEl.scrollTop / maxScroll, 0, 1);
    progressBarEl.style.transform = `scaleX(${ratio})`;
  }

  let scrollRaf = 0;
  scrollerEl.addEventListener('scroll', () => {
    if (scrollRaf) return;
    scrollRaf = requestAnimationFrame(() => {
      scrollRaf = 0;
      updateProgressBar();
    });
  }, { passive: true });

  function setupObserver() {
    if (observer) observer.disconnect();
    observer = new IntersectionObserver(
      (entries) => {
        if (!active) return;
        let bestIdx = -1;
        let bestRatio = 0;
        for (const entry of entries) {
          if (entry.isIntersecting && entry.intersectionRatio >= bestRatio) {
            bestRatio = entry.intersectionRatio;
            bestIdx = Number(entry.target.dataset.actIndex);
          }
        }
        if (bestIdx >= 0 && bestIdx !== activeIdx) {
          applyAct(bestIdx);
        }
      },
      {
        root: scrollerEl,
        rootMargin: '-24% 0px -28% 0px',
        threshold: [0.15, 0.35, 0.55, 0.75],
      }
    );
    cardEls.forEach((el) => observer.observe(el));
  }

  // ── 7. Direct Desktop Canvas Pan/Orbit Through Open Space in Story Mode ───
  let dragActive = false;
  let lastDragX = 0;
  let lastDragY = 0;
  scrollerEl.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse') return;
    if (e.target.closest('.v2-story-card, button, a, input, select')) return;
    dragActive = true;
    lastDragX = e.clientX;
    lastDragY = e.clientY;
    scrollerEl.classList.add('is-dragging-canvas');
  });
  window.addEventListener('pointermove', (e) => {
    if (!dragActive || !active) return;
    const dx = e.clientX - lastDragX;
    const dy = e.clientY - lastDragY;
    lastDragX = e.clientX;
    lastDragY = e.clientY;
    if (callbacks && typeof callbacks.onCanvasDrag === 'function') {
      const isOrbit = e.shiftKey || (e.buttons & 2) === 2;
      callbacks.onCanvasDrag({ dx, dy, isOrbit });
    }
  });
  const endCanvasDrag = () => {
    if (!dragActive) return;
    dragActive = false;
    scrollerEl.classList.remove('is-dragging-canvas');
  };
  window.addEventListener('pointerup', endCanvasDrag);
  window.addEventListener('pointercancel', endCanvasDrag);
  scrollerEl.addEventListener('contextmenu', (e) => {
    if (!e.target.closest('.v2-story-card')) e.preventDefault();
  });

  // ── 8. Act 00 Elapsed Morning Timer ───────────────────────────────────────
  function syncTimer() {
    const shouldRun = active && !document.hidden;
    if (shouldRun && !timerId) {
      timerId = window.setInterval(() => {
        elapsedSec += 1;
        if (timerSpanEl) {
          const m = Math.floor(elapsedSec / 60);
          const s = String(elapsedSec % 60).padStart(2, '0');
          timerSpanEl.textContent = `${m}:${s}`;
        }
      }, 1000);
    } else if (!shouldRun && timerId) {
      clearInterval(timerId);
      timerId = 0;
    }
  }
  document.addEventListener('visibilitychange', syncTimer);

  // ── 9. Activate / Deactivate Lifecycle ────────────────────────────────────
  function setActive(isOn, { actIndex } = {}) {
    active = Boolean(isOn);
    rootEl.hidden = !active;
    if (!active) {
      setRouteOpen(false);
      comparing2026 = false;
      syncTimer();
      return;
    }
    if (!observer) setupObserver();
    if (actIndex !== undefined && actIndex !== null) {
      goToAct(actIndex, { instant: true });
    } else {
      applyAct(activeIdx, { force: true });
    }
    updateProgressBar();
    syncTimer();
  }

  function handleKeydown(e) {
    if (!active) return false;
    if (e.key === 'Escape' && routeOpen) {
      setRouteOpen(false);
      return true;
    }
    if (e.key === 'ArrowDown' || e.key === 'PageDown' || e.key.toLowerCase() === 'j') {
      e.preventDefault();
      goToAct(activeIdx + 1);
      return true;
    }
    if (e.key === 'ArrowUp' || e.key === 'PageUp' || e.key.toLowerCase() === 'k') {
      e.preventDefault();
      goToAct(activeIdx - 1);
      return true;
    }
    if (e.key.toLowerCase() === 'b') {
      const act = STORY_ACTS[activeIdx];
      if (act && act.year >= 0.5) {
        setCompare2026(!comparing2026);
        return true;
      }
    }
    return false;
  }

  syncHud();

  return {
    setActive,
    goToAct,
    setCompare2026,
    setRouteOpen,
    handleKeydown,
    getActiveIndex: () => activeIdx,
    getActiveAct: () => STORY_ACTS[activeIdx],
    isRouteOpen: () => routeOpen,
  };
}
