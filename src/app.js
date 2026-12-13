import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ManifestoAudio } from './audio.js';
import { WIDEN_STEPS } from './scenarioCopy.js';
import { GOAL_PINS } from './pins.js';
import { initTour } from './tour.js';
import { initCommuteCalculator, initEvidenceDrawer, getCommuteState } from './evidence.js';
import { initCivicCursor } from './cursor.js';
import { exportStagePostcard, exportCommuterPass } from './postcard.js';
import { initMapMode, openMapMode, closeMapMode, parseMapUrlParams, mountSplitWipe } from './mapMode.js';

gsap.registerPlugin(ScrollTrigger);

export function initApp(ManifestoScene) {
  const busOverlay = document.getElementById('bus-intro-overlay');
  const busTrigger = document.getElementById('bus-intro-trigger');
  const gateSoundBtn = document.getElementById('gate-sound-optin');
  const gateStuckClock = document.getElementById('gate-stuck-clock');
  const gateDistEl = document.getElementById('gate-2036-dist');
  const sceneLoader = document.getElementById('scene-loader');
  const sceneLoaderBar = document.getElementById('scene-loader-bar');
  const sceneLoaderStatus = document.getElementById('scene-loader-status');
  const webglNotice = document.getElementById('webgl-notice');
  const webglReloadBtn = document.getElementById('webgl-reload-btn');
  const sceneCanvas = document.getElementById('scene-canvas');
  const soundBtn = document.getElementById('sound-toggle');
  const compareLiveStatus = document.getElementById('compare-live-status');
  const acousticPill = document.getElementById('acoustic-pill');
  const acousticPillDb = document.getElementById('acoustic-pill-db');
  const acousticPillCaption = document.getElementById('acoustic-pill-caption');
  const scrollCue = document.getElementById('scroll-cue');
  const backToTopBtn = document.getElementById('back-to-top');
  const progressBar = document.getElementById('scroll-progress-bar');

  const yearHudWrap = document.getElementById('year-hud-wrap');
  const yearHud = document.getElementById('year-hud');
  const yearHudDot = document.getElementById('year-hud-dot');
  const yearHudYear = document.getElementById('year-hud-year');
  const yearHudStage = document.getElementById('year-hud-stage');
  const yearHudFill = document.getElementById('year-hud-fill');
  const routeDrawer = document.getElementById('route-drawer');
  const routeStops = routeDrawer ? Array.from(routeDrawer.querySelectorAll('.route-stop')) : [];

  const compareDock = document.getElementById('compare-dock');
  const compareSlider = document.getElementById('compare-slider');
  const compareBefore = document.getElementById('compare-before');
  const compareAfter = document.getElementById('compare-after');
  const timelapseBtn = document.getElementById('timelapse-play');
  if (compareBefore) compareBefore.setAttribute('data-cursor', 'zebra');
  if (compareAfter) compareAfter.setAttribute('data-cursor', 'zebra');

  const civicCursor = initCivicCursor();

  const reducedQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const scrollBehavior = () => (reducedQuery.matches ? 'auto' : 'smooth');

  // ── Lenis Smooth Scroll + GSAP ScrollTrigger sync ──────────────────────
  let lenis = null;
  let tourOn = false;   // the Showcase tour owns the page: no scrolling, no stage updates
  let mapOn = false;    // Living Map Mode owns the viewport
  let evidenceOpen = false;
  let storySplitStageKey = null;
  let storyRideMode = null;
  let lenisRaf = 0;

  const stopLenisRaf = () => {
    if (!lenisRaf) return;
    cancelAnimationFrame(lenisRaf);
    lenisRaf = 0;
  };

  const startLenisRaf = () => {
    if (!lenis || lenisRaf || document.hidden) return;
    const tick = (time) => {
      lenisRaf = 0;
      if (!lenis || document.hidden) return;
      lenis.raf(time);
      lenisRaf = requestAnimationFrame(tick);
    };
    lenisRaf = requestAnimationFrame(tick);
  };

  function syncLenis() {
    if (reducedQuery.matches) {
      stopLenisRaf();
      if (lenis) {
        lenis.destroy();
        lenis = null;
      }
      return;
    }
    if (!lenis) {
      lenis = new Lenis({
        lerp: 0.09,
        smoothWheel: true,
        wheelMultiplier: 0.92,
        syncTouch: false,
      });
      lenis.on('scroll', () => {
        ScrollTrigger.update();
        if (typeof queueUpdate === 'function') queueUpdate();
      });
    }
    if (document.body.classList.contains('is-gated') || tourOn || mapOn || evidenceOpen) {
      lenis.stop();
      stopLenisRaf();
    } else if (!document.hidden) {
      lenis.start();
      startLenisRaf();
    }
  }

  if (reducedQuery.addEventListener) {
    reducedQuery.addEventListener('change', syncLenis);
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      stopLenisRaf();
    } else if (lenis && !document.body.classList.contains('is-gated')) {
      startLenisRaf();
    }
  });

  function syncSoundBtn(on) {
    const active = !!on;
    if (soundBtn) {
      soundBtn.setAttribute('aria-pressed', String(active));
      soundBtn.setAttribute('aria-label', active ? 'Mute street sound' : 'Turn on street sound');
    }
    if (acousticPill) {
      acousticPill.dataset.sound = active ? 'on' : 'off';
    }
  }

  if (soundBtn) {
    soundBtn.addEventListener('click', () => {
      syncSoundBtn(ManifestoAudio.toggle());
    });
  }
  syncSoundBtn(ManifestoAudio.isEnabled());

  // ── Top Asset Loading Indicator (transform: scaleX only) ───────────────
  function finishSceneLoader() {
    if (!sceneLoader || sceneLoader.dataset.done === '1') return;
    sceneLoader.dataset.done = '1';
    if (sceneLoaderBar) sceneLoaderBar.style.transform = 'scaleX(1)';
    if (sceneLoaderStatus) sceneLoaderStatus.textContent = '3D Klang Valley corridor ready';
    setTimeout(() => {
      sceneLoader.classList.add('is-done');
      setTimeout(() => { sceneLoader.hidden = true; }, reducedQuery.matches ? 0 : 380);
    }, reducedQuery.matches ? 0 : 180);
  }
  if (sceneLoader && sceneLoaderBar) {
    sceneLoaderBar.style.transform = 'scaleX(0.24)';
    if (!ManifestoScene) {
      finishSceneLoader();
    } else {
      let loadTicks = 0;
      const pollReady = setInterval(() => {
        loadTicks++;
        const ready = Boolean(ManifestoScene.isReady && ManifestoScene.isReady());
        if (ready || loadTicks >= 20) {
          clearInterval(pollReady);
          finishSceneLoader();
        } else {
          const pct = Math.min(0.9, 0.24 + loadTicks * 0.06);
          sceneLoaderBar.style.transform = `scaleX(${pct.toFixed(2)})`;
        }
      }, 220);
      window.addEventListener('load', () => {
        if (ManifestoScene.isReady && ManifestoScene.isReady()) {
          clearInterval(pollReady);
          finishSceneLoader();
        } else if (sceneLoader.dataset.done !== '1') {
          sceneLoaderBar.style.transform = 'scaleX(0.84)';
        }
      }, { once: true });
    }
  }

  // ── WebGL Context Loss & Fallback Notice ───────────────────────────────
  function showWebglNotice(show) {
    if (!webglNotice) return;
    webglNotice.hidden = !show;
  }
  if (webglReloadBtn) {
    webglReloadBtn.addEventListener('click', () => window.location.reload());
  }
  if (sceneCanvas) {
    sceneCanvas.addEventListener('webglcontextlost', () => showWebglNotice(true));
    sceneCanvas.addEventListener('webglcontextrestored', () => showWebglNotice(false));
  }

  // ── Gate Opt-In Sound Toggle & Live Stuck Clock ────────────────────────
  let gateSoundOptIn = false;
  if (gateSoundBtn) {
    const labelEl = gateSoundBtn.querySelector('.bus-intro-sound__label');
    gateSoundBtn.addEventListener('click', () => {
      gateSoundOptIn = !gateSoundOptIn;
      gateSoundBtn.setAttribute('aria-pressed', String(gateSoundOptIn));
      gateSoundBtn.setAttribute('aria-label', gateSoundOptIn ? 'Mute street sound' : 'Turn on street sound');
      if (labelEl) labelEl.textContent = gateSoundOptIn ? 'Street sound: on' : 'Street sound: off';
    });
  }

  let gateClockTimer = 0;
  if (gateStuckClock && document.body.classList.contains('is-gated')) {
    const gateStart = Date.now();
    const tickGate = () => {
      if (document.hidden || !document.body.classList.contains('is-gated')) return;
      const secs = Math.floor((Date.now() - gateStart) / 1000);
      gateStuckClock.textContent = `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`;
      if (gateDistEl) {
        // 49 km/h express bus lane vs 27 km/h jammed bus = 22 km/h (6.11 m/s) gap gained
        const metres = Math.round(secs * 6.11);
        gateDistEl.textContent = metres >= 1000 ? `${(metres / 1000).toFixed(2)} km` : `${metres} m`;
      }
    };
    tickGate();
    gateClockTimer = window.setInterval(tickGate, 1000);
  }

  function syncGatedTopbar(gated) {
    const tourBtn = document.querySelector('.top-link--tour');
    if (tourBtn) {
      tourBtn.disabled = gated;
      tourBtn.setAttribute('aria-disabled', String(gated));
      tourBtn.tabIndex = gated ? -1 : 0;
    }
  }

  // Live "time here" clock in #opening: starts once when the gate opens.
  const timeHere = document.getElementById('time-here');
  let clockStarted = false;
  function startTimeHere() {
    if (clockStarted || !timeHere) return;
    clockStarted = true;
    const t0 = Date.now();
    const tick = () => {
      const secs = Math.floor((Date.now() - t0) / 1000);
      timeHere.textContent = `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`;
    };
    tick();
    setInterval(tick, 1000);
  }

  window.onBusIntroStart = () => {
    if (gateClockTimer) {
      window.clearInterval(gateClockTimer);
      gateClockTimer = 0;
    }
    if (busOverlay) {
      busOverlay.classList.add('is-hidden');
      busOverlay.setAttribute('aria-hidden', 'true');
    }
    startTimeHere();
    // Respectful opt-in sound: only start audio if the visitor opted in on the gate.
    if (gateSoundOptIn) {
      syncSoundBtn(ManifestoAudio.start());
      ManifestoAudio.setProgress(0);
    } else {
      syncSoundBtn(ManifestoAudio.isEnabled());
    }
    setTimeout(() => {
      document.body.classList.remove('is-gated');
      syncGatedTopbar(false);
      window.scrollTo({ top: 0, behavior: 'auto' });
      syncLenis();
      updateScroll();
      ScrollTrigger.refresh();
    }, reducedQuery.matches ? 250 : 1150);
  };

  function startFromBus() {
    if (ManifestoScene && ManifestoScene.triggerBusDeparture) {
      ManifestoScene.triggerBusDeparture();
    } else {
      window.onBusIntroStart();
    }
  }

  // Graceful fallback if WebGL failed to initialize (build-threejs-scroll-worlds skill)
  if (!ManifestoScene) {
    document.body.classList.add('no-webgl');
    document.body.classList.remove('is-gated');
    if (busOverlay) {
      busOverlay.classList.add('is-hidden');
      busOverlay.setAttribute('aria-hidden', 'true');
    }
    showWebglNotice(true);
    startTimeHere();
  }

  if (busTrigger) busTrigger.addEventListener('click', startFromBus);
  window.addEventListener('keydown', (e) => {
    if (!document.body.classList.contains('is-gated')) return;
    if (e.key === 'Tab' && busOverlay) {
      const focusable = Array.from(
        busOverlay.querySelectorAll('button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])')
      );
      if (focusable.length) {
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        const active = document.activeElement;
        if (e.shiftKey) {
          if (active === first || !busOverlay.contains(active)) {
            e.preventDefault();
            last.focus();
          }
        } else if (active === last || !busOverlay.contains(active)) {
          e.preventDefault();
          first.focus();
        }
      }
      return;
    }
    const onControl = e.target instanceof Element && e.target.closest('button, a, input, select, textarea');
    if (!onControl && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      startFromBus();
    }
  });

  function scrollToSection(targetEl) {
    if (!targetEl) return;
    if (lenis && !reducedQuery.matches) {
      lenis.scrollTo(targetEl, { offset: -76 });
    } else {
      targetEl.scrollIntoView({ behavior: scrollBehavior(), block: 'start' });
    }
    if (!targetEl.hasAttribute('tabindex')) targetEl.setAttribute('tabindex', '-1');
    targetEl.focus({ preventScroll: true });
  }

  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const targetId = anchor.getAttribute('href').slice(1);
      const targetEl = document.getElementById(targetId);
      if (!targetEl) return;
      e.preventDefault();
      scrollToSection(targetEl);
    });
  });

  if (backToTopBtn) {
    backToTopBtn.addEventListener('click', () => {
      if (lenis && !reducedQuery.matches) {
        lenis.scrollTo(0);
      } else {
        window.scrollTo({ top: 0, behavior: scrollBehavior() });
      }
    });
  }

  // ── Kinetic Year & Transit Line HUD + Klang Valley Route Drawer ────────
  // Chronology is strictly monotonic from 2026 -> 2036.
  const HUD_CHAPTERS = [
    { id: 'opening',             year: '2026', stage: 'Shah Alam gridlock',   line: 'red' },
    { id: 'frustration',         year: '2026', stage: 'RapidKL bus · 40 min', line: 'red' },
    { id: 'goal-zero',           year: '2026', stage: '★ Goal Zero · Nobody dies walking', line: 'green' },
    { id: 'stage-widen',         year: '2026', stage: 'Why widening fails',   line: 'red' },
    { id: 'stage-highways',      year: '2027', stage: 'Support · Green highways', line: 'green', stop: 'highways-reimagined' },
    { id: 'stage-underdeck',     year: '2027', stage: 'Under the highway',    line: 'green', stop: 'stage-underdeck' },
    { id: 'highways-reimagined', year: '2027', stage: 'Support · Highways',   line: 'green' },
    { id: 'stage-skyline',       year: '2027', stage: 'What if: no flyovers', line: 'green' },
    { id: 'goal-1',              year: '2027', stage: '★ Goal 1 · Own lanes for buses and motorbikes', line: 'blue', stop: 'phase-1' },
    { id: 'phase-1',             year: '2027', stage: '★ Goal 1 · Own lanes', line: 'blue' },
    { id: 'stage-stops',         year: '2028', stage: 'Safe bus stops',       line: 'blue', stop: 'stage-stops' },
    { id: 'stage-underline',     year: '2029', stage: 'Under the line',       line: 'green', stop: 'stage-underline' },
    { id: 'goal-2',              year: '2029', stage: '★ Goal 2 · Station cities', line: 'red', stop: 'phase-2' },
    { id: 'phase-2',             year: '2029', stage: '★ Goal 2 · Station cities', line: 'red' },
    { id: 'stage-transit',       year: '2030', stage: 'Dream transit',        line: 'blue', stop: 'stage-transit' },
    { id: 'stage-bridges',       year: '2030', stage: 'Footbridges you’d use', line: 'green', stop: 'stage-bridges' },
    { id: 'goal-3',              year: '2031', stage: 'Safe, not lucky',      line: 'green', stop: 'phase-3' },
    { id: 'phase-3',             year: '2031', stage: 'Support · Safe, not lucky', line: 'green' },
    { id: 'stage-jalan',         year: '2032', stage: 'Jalan-jalan without a car', line: 'green', stop: 'stage-jalan' },
    { id: 'goal-shared',         year: '2033', stage: '★ Goal 3 · Shared spaces', line: 'green', stop: 'shared-spaces' },
    { id: 'shared-spaces',       year: '2033', stage: '★ Goal 3 · Shared spaces', line: 'green' },
    { id: 'stage-connect',       year: '2034', stage: 'End to end · Door to door', line: 'green', stop: 'stage-connect' },
    { id: 'stage-nyc',           year: '2035', stage: 'New York · Paint first', line: 'green', stop: 'stage-nyc' },
    { id: 'stage-dutch',         year: '2035', stage: 'The Dutch junction',   line: 'green', stop: 'stage-dutch' },
    { id: 'stage-freebus',       year: '2035', stage: 'Free and fast bus',    line: 'blue', stop: 'stage-freebus' },
    { id: 'phase-4',             year: '2036', stage: '2036 · One morning',   line: 'blue' },
    { id: 'city-showcase',       year: '2036', stage: '2036 · Shared KL',     line: 'gold' }
  ].map((c) => ({ ...c, el: document.getElementById(c.id) }));

  function isRouteDrawerOpen() {
    return Boolean(routeDrawer && !routeDrawer.hidden);
  }

  function openRouteDrawer() {
    if (!routeDrawer || !yearHud) return;
    routeDrawer.hidden = false;
    yearHud.setAttribute('aria-expanded', 'true');
    if (yearHudWrap) yearHudWrap.classList.add('is-open');
  }

  function closeRouteDrawer({ restoreFocus = false } = {}) {
    if (!routeDrawer || !yearHud || routeDrawer.hidden) return;
    routeDrawer.hidden = true;
    yearHud.setAttribute('aria-expanded', 'false');
    if (yearHudWrap) yearHudWrap.classList.remove('is-open');
    if (restoreFocus) yearHud.focus();
  }

  let currentActiveStopId = 'opening';
  function syncActiveRouteStop(activeId) {
    if (!routeStops.length || currentActiveStopId === activeId) return;
    currentActiveStopId = activeId;
    const selector = `#${activeId}`;
    routeStops.forEach((stop) => {
      if (stop.dataset.target === selector) {
        stop.setAttribute('aria-current', 'location');
      } else {
        stop.removeAttribute('aria-current');
      }
    });
  }

  function setYearHudStage(stage) {
    if (!yearHudStage) return;
    yearHudStage.dataset.realStage = stage;
    if (!yearHudStage.dataset.honkActive) {
      yearHudStage.textContent = stage;
    }
  }

  if (yearHud && routeDrawer) {
    yearHud.addEventListener('click', () => {
      if (isRouteDrawerOpen()) {
        closeRouteDrawer();
      } else {
        openRouteDrawer();
      }
    });

    routeStops.forEach((stop, idx) => {
      stop.addEventListener('click', () => {
        const targetSelector = stop.dataset.target;
        const targetEl = targetSelector ? document.querySelector(targetSelector) : null;
        closeRouteDrawer({ restoreFocus: false });
        if (targetEl) {
          syncActiveRouteStop(targetEl.id);
          scrollToSection(targetEl);
        }
      });

      stop.addEventListener('keydown', (e) => {
        if (!isRouteDrawerOpen()) return;
        let nextIdx = -1;
        if (e.key === 'ArrowDown') nextIdx = (idx + 1) % routeStops.length;
        else if (e.key === 'ArrowUp') nextIdx = (idx - 1 + routeStops.length) % routeStops.length;
        else if (e.key === 'Home') nextIdx = 0;
        else if (e.key === 'End') nextIdx = routeStops.length - 1;
        if (nextIdx >= 0) {
          e.preventDefault();
          routeStops[nextIdx].focus();
        }
      });
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && isRouteDrawerOpen()) {
        e.preventDefault();
        closeRouteDrawer({ restoreFocus: true });
      }
    });

    document.addEventListener('pointerdown', (e) => {
      if (!isRouteDrawerOpen()) return;
      if (yearHudWrap && e.target instanceof Node && !yearHudWrap.contains(e.target)) {
        closeRouteDrawer({ restoreFocus: false });
      }
    });
  }

  let lastScrollProgress = 0;
  let goalStages = [];
  function getHeldGoal() {
    return goalStages.find((g) => g.active && g.held) || null;
  }

  function updateYearHud(progress, overrideRatio = null) {
    lastScrollProgress = progress;
    if (!yearHud) return;
    const heldGoal = overrideRatio === null ? getHeldGoal() : null;
    if (heldGoal) {
      yearHud.classList.add('is-compare-2026');
      yearHud.dataset.line = 'red';
      if (yearHudDot) yearHudDot.dataset.line = 'red';
      if (yearHudYear) yearHudYear.textContent = '2026 · TODAY';
      setYearHudStage(heldGoal.latched ? 'Showing 2026 · tap for 2036' : 'Showing 2026 · release for 2036');
      if (yearHudFill) yearHudFill.style.transform = `scaleX(${Math.max(0.04, progress).toFixed(3)})`;
      return;
    }
    yearHud.classList.remove('is-compare-2026');
    if (overrideRatio !== null) {
      const yr = Math.round(2026 + overrideRatio * 10);
      const isAfter = overrideRatio >= 0.5;
      yearHud.dataset.line = isAfter ? 'gold' : 'red';
      if (yearHudYear) yearHudYear.textContent = String(yr);
      setYearHudStage(isAfter ? 'After · Shared KL' : 'Before · 2026 Jam');
      if (yearHudFill) yearHudFill.style.transform = `scaleX(${Math.max(0.04, overrideRatio).toFixed(3)})`;
      if (yearHudDot) yearHudDot.dataset.line = yearHud.dataset.line;
      syncActiveRouteStop('city-showcase');
      return;
    }
    const triggerY = window.innerHeight * 0.55;
    let active = HUD_CHAPTERS[0];
    for (let i = 0; i < HUD_CHAPTERS.length; i++) {
      const el = HUD_CHAPTERS[i].el;
      if (el && el.getBoundingClientRect().top <= triggerY) {
        active = HUD_CHAPTERS[i];
      }
    }
    yearHud.dataset.line = active.line;
    if (yearHudDot) yearHudDot.dataset.line = active.line;
    if (yearHudYear) yearHudYear.textContent = active.year;
    setYearHudStage(active.stage);
    if (yearHudFill) yearHudFill.style.transform = `scaleX(${Math.max(0.04, progress).toFixed(3)})`;
    syncActiveRouteStop(active.stop || active.id);
  }

  // Timelapse Transformation Controls (2026 <-> 2036)
  let timelapseRaf = 0;
  let timelapsePlaying = false;

  function stopTimelapse() {
    if (!timelapsePlaying) return;
    timelapsePlaying = false;
    cancelAnimationFrame(timelapseRaf);
    if (timelapseBtn) {
      timelapseBtn.classList.remove('is-playing');
      const label = timelapseBtn.querySelector('span');
      if (label) label.textContent = 'Play Timelapse';
    }
  }

  function applyCompareUI(ratio) {
    const clamped = Math.max(0, Math.min(1, ratio));
    if (compareSlider) compareSlider.value = String(Math.round(clamped * 100));
    if (compareBefore) compareBefore.classList.toggle('is-active', clamped < 0.5);
    if (compareAfter) compareAfter.classList.toggle('is-active', clamped >= 0.5);
    if (ManifestoScene && ManifestoScene.setCompareRatio) {
      ManifestoScene.setCompareRatio(clamped);
    }
    ManifestoAudio.setProgress(clamped);
    updateYearHud(1, clamped);
    if (typeof syncAcousticPill === 'function') syncAcousticPill();
  }

  if (compareSlider) {
    compareSlider.addEventListener('input', () => {
      stopTimelapse();
      applyCompareUI(Number(compareSlider.value) / 100);
    });
  }
  if (compareBefore) {
    compareBefore.addEventListener('click', () => {
      stopTimelapse();
      applyCompareUI(0);
    });
  }
  if (compareAfter) {
    compareAfter.addEventListener('click', () => {
      stopTimelapse();
      applyCompareUI(1);
    });
  }

  if (timelapseBtn) {
    timelapseBtn.addEventListener('click', () => {
      if (timelapsePlaying) {
        stopTimelapse();
        return;
      }
      if (reducedQuery.matches) {
        applyCompareUI(compareSlider && compareSlider.value === '100' ? 0 : 1);
        return;
      }
      timelapsePlaying = true;
      timelapseBtn.classList.add('is-playing');
      const label = timelapseBtn.querySelector('span');
      if (label) label.textContent = 'Pause Timelapse';

      const duration = 8000;
      const startTime = performance.now();
      applyCompareUI(0);

      const step = (now) => {
        if (!timelapsePlaying) return;
        const t = Math.min(1, (now - startTime) / duration);
        const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
        applyCompareUI(eased);
        if (t < 1) {
          timelapseRaf = requestAnimationFrame(step);
        } else {
          stopTimelapse();
        }
      };
      timelapseRaf = requestAnimationFrame(step);
    });
  }

  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  window.scrollTo(0, 0);

  // ── Goal stages: full-screen 3D moments with pins and Sensory Hold-to-Compare 2.0 ────────────────
  const phoneQuery = window.matchMedia('(max-width: 720px)');
  goalStages = Array.from(document.querySelectorAll('.goal-stage')).map((el) => {
    const key = el.dataset.goal;
    const pinsEl = el.querySelector('.goal-pins');
    const pins = (GOAL_PINS[key] || []).map((pn) => {
      const d = document.createElement('div');
      d.className = `sim-tag sim-tag--${pn.tone}`;
      d.innerHTML = `<i class="sim-tag__line"></i><div class="sim-tag__box"><b></b></div>`;
      d.querySelector('b').textContent = pn.label;
      if (pinsEl) pinsEl.appendChild(d);
      return { el: d, at: pn.at, anchor: pn.anchor || null, when: pn.when || null, win: pn.win || null, shown: false, flip: false, bw: 160, bh: 34 };
    });

    // Inject authentic 2026 reality subline inside .goal-stage__head when data-reality-2026 is provided
    let realityEl = null;
    const realityCopy = el.getAttribute('data-reality-2026');
    const headContainer = el.querySelector('.goal-stage__head');
    if (realityCopy && headContainer) {
      realityEl = document.createElement('p');
      realityEl.className = 'goal-stage__reality';
      realityEl.textContent = realityCopy;
      realityEl.hidden = true;
      const subEl = headContainer.querySelector('.goal-stage__sub');
      if (subEl && subEl.parentNode === headContainer) {
        subEl.insertAdjacentElement('afterend', realityEl);
      } else {
        headContainer.appendChild(realityEl);
      }
    }

    return {
      el,
      key,
      top: 0,
      h: 1,
      t: 0,
      active: false,
      held: false,
      latched: false,
      realityEl,
      pins,
      headEls: Array.from(el.querySelectorAll('.signature-badge, .eyebrow, .goal-stage__title, .goal-stage__sub, .goal-stage__reality, .field-note, .nyc-facts, .nyc-kv, .stage-share-group, .story-beats')),
      beats: Array.from(el.querySelectorAll('[data-beat]')).map((b) => ({ el: b, win: b.dataset.beat.split(',').map(Number), on: false })),
      counts: Array.from(el.querySelectorAll('[data-count-to]')).map((c) => ({ el: c, to: Number(c.dataset.countTo), win: c.dataset.countWin.split(',').map(Number), shown: -1 })),
      hx0: 0, hy0: 0, hx1: 0, hy1: 0,
      bx0: 0, by0: 0, bx1: 0, by1: 0,
      px0: 0, py0: 0, px1: 0, py1: 0,
    };
  });

  // Live illustrative Street dB & Acoustic Caption Pill (works even when audio is muted)
  let lastAcousticSig = '';
  function announceLive(msg) {
    if (!compareLiveStatus || !msg) return;
    compareLiveStatus.textContent = '';
    requestAnimationFrame(() => {
      compareLiveStatus.textContent = msg;
    });
  }

  function syncAcousticPill() {
    if (!acousticPill) return;
    const gated = document.body.classList.contains('is-gated');
    const anyStageActive = goalStages.some((g) => g.active);
    const show = !gated && !evidenceOpen && !mapOn && (anyStageActive || tourOn || document.body.classList.contains('is-compare'));
    const st = ManifestoAudio.getAcousticState();
    const sig = `${show ? 1 : 0}|${st.db}|${st.label}|${st.mode}|${st.rain ? 1 : 0}|${ManifestoAudio.isEnabled() ? 1 : 0}`;
    if (sig === lastAcousticSig) return;
    lastAcousticSig = sig;

    acousticPill.hidden = !show;
    acousticPill.classList.toggle('is-shown', show);
    if (!show) return;

    acousticPill.dataset.mode = st.mode;
    acousticPill.dataset.rain = st.rain ? '1' : '0';
    acousticPill.dataset.sound = ManifestoAudio.isEnabled() ? 'on' : 'off';
    const level = Math.max(0.22, Math.min(1, (st.db - 46) / 42));
    acousticPill.style.setProperty('--db-level', level.toFixed(3));
    if (acousticPillDb) acousticPillDb.textContent = `~${st.db} dB`;
    if (acousticPillCaption) {
      acousticPillCaption.textContent = st.label;
      acousticPillCaption.title = st.caption;
    }
  }

  // Field Notes: open by default on desktop, collapsed 1-line pill on 390px phones
  const fieldNotes = Array.from(document.querySelectorAll('details.field-note'));
  document.querySelectorAll('details.nyc-kv').forEach((d) => { d.open = !phoneQuery.matches; });   // the proposals list opens by default on desktop only
  fieldNotes.forEach((note) => {
    note.open = !phoneQuery.matches;
    note.addEventListener('toggle', () => {
      const st = goalStages.find((g) => g.el.contains(note));
      if (st) measureHead(st);
    });
  });
  // where the Before/After dock takes over: ONLY once #city-showcase takes the viewport (never over #phase-4!)
  let endAt = 0.94;
  const endCard = document.getElementById('phase-4');
  const showcaseEl = document.getElementById('city-showcase');
  // the title block's real extent (badge, title, sub), measured once per scroll event, so pins never sit on the words
  function measureHead(g) {
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let i = 0; i < g.headEls.length; i++) {
      const r = g.headEls[i].getBoundingClientRect();
      if (r.width < 1) continue;
      x0 = Math.min(x0, r.left); y0 = Math.min(y0, r.top); x1 = Math.max(x1, r.right); y1 = Math.max(y1, r.bottom);
    }
    g.hx0 = x0 - 8; g.hy0 = y0 - 8; g.hx1 = x1 + 8; g.hy1 = y1 + 8;
    const hb = g.el.querySelector('.goal-stage__actions') || g.el.querySelector('.goal-hold');
    if (hb) { const r = hb.getBoundingClientRect(); g.bx0 = r.left - 10; g.by0 = r.top - 10; g.bx1 = r.right + 10; g.by1 = r.bottom + 10; }
    if (acousticPill && !acousticPill.hidden) {
      const pr = acousticPill.getBoundingClientRect();
      g.px0 = pr.left - 8; g.py0 = pr.top - 8; g.px1 = pr.right + 8; g.py1 = pr.bottom + 8;
    } else {
      g.px0 = g.py0 = g.px1 = g.py1 = 0;
    }
  }
  function measurePins() {
    goalStages.forEach((g) => g.pins.forEach((p) => {
      const b = p.el.firstElementChild && p.el.querySelector('.sim-tag__box');
      if (b && b.offsetWidth) { p.bw = b.offsetWidth; p.bh = b.offsetHeight; }
    }));
  }
  function measureStages() {
    measurePins();
    const sy = window.scrollY || window.pageYOffset || 0;
    if (showcaseEl) {
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const r = showcaseEl.getBoundingClientRect();
      endAt = Math.min(0.995, Math.max(0.72, (r.top + sy - window.innerHeight * 0.45) / max));
    } else if (endCard) {
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const r = endCard.getBoundingClientRect();
      endAt = Math.min(0.98, Math.max(0.72, (r.bottom + sy - window.innerHeight * 0.6) / max));
    }
    goalStages.forEach((g) => {
      g.top = g.el.getBoundingClientRect().top + sy;
      g.h = g.el.offsetHeight;
    });
  }
  window.addEventListener('resize', measureStages, { passive: true });
  window.addEventListener('load', measureStages);
  window.addEventListener('pageshow', measureStages);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(measureStages);

  // #stage-widen plays the five "why widening fails" scenarios by scroll, through the scene's simulator override
  const widenEl = document.getElementById('widen-caption');
  const widenDots = Array.from(document.querySelectorAll('.widen-steps i'));
  let widenStep = -1;
  function setWidenStep(i) {
    if (i === widenStep) return;
    widenStep = i;
    if (ManifestoScene && ManifestoScene.setSimScenario) ManifestoScene.setSimScenario(i < 0 ? null : WIDEN_STEPS[i].key);
    if (i >= 0 && widenEl) widenEl.innerHTML = WIDEN_STEPS[i].text;
    widenDots.forEach((d, k) => {
      d.className = k <= i ? ('is-' + (WIDEN_STEPS[k].tone === 'on' ? 'on' : WIDEN_STEPS[k].tone)) : '';
    });
  }
  function widenIndex(t) {
    return t < 0.18 ? 0 : t < 0.36 ? 1 : t < 0.56 ? 2 : t < 0.76 ? 3 : 4;
  }

  // Goal Zero: the number counts 18 -> 0 with scroll, and the five lever chips light in step with the 3D crossing (same thresholds as src/city/goalZero.js)
  const ZERO_LEVER_AT = [0.14, 0.28, 0.42, 0.56, 0.70];
  const zeroNumEl = document.getElementById('zero-num');
  const zeroChips = Array.from(document.querySelectorAll('.zero-chips li'));
  let zeroShown = -1;
  function updateZeroStage(g, t) {
    if (!zeroNumEl) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const p = Math.max(0, Math.min(1, (t - 0.1) / 0.8));
    const sm = p * p * (3 - 2 * p);
    const held = g.held;
    const n = reduced ? 0 : (held ? 18 : Math.round(18 * (1 - sm)));
    zeroChips.forEach((li, i) => li.classList.toggle('is-on', !held && t >= ZERO_LEVER_AT[i]));
    if (zeroShown === n) return;
    zeroShown = n;
    zeroNumEl.textContent = String(n);
    zeroNumEl.parentElement.classList.toggle('is-zero', n === 0);
  }
  // Scroll-driven story beats (#stage-dutch, #stage-freebus): one beat shows at a time; a number can count up while its beat plays
  function updateStoryBeats(g, t) {
    let changed = false;
    for (let i = 0; i < g.beats.length; i++) {
      const b = g.beats[i];
      const on = t >= b.win[0] && t < b.win[1];
      if (on !== b.on) { b.on = on; b.el.classList.toggle('is-on', on); changed = true; }
    }
    for (let i = 0; i < g.counts.length; i++) {
      const c = g.counts[i];
      const u = Math.max(0, Math.min(1, (t - c.win[0]) / (c.win[1] - c.win[0])));
      const v = Math.round(c.to * (reducedMotionPref() ? (u > 0 ? 1 : 0) : 1 - Math.pow(1 - u, 3)));
      if (v !== c.shown) { c.shown = v; c.el.textContent = String(v); }
    }
    if (changed) measureHead(g);
  }
  function reducedMotionPref() { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; }

  function updateGoalStages(scrollTop, gated) {
    const vh = window.innerHeight;
    let activeStage = null;
    for (let i = 0; i < goalStages.length; i++) {
      const g = goalStages[i];
      const span = Math.max(1, g.h - vh);
      const t = gated ? 0 : Math.max(0, Math.min(1, (scrollTop - g.top) / span));
      const active = !gated && scrollTop + vh > g.top && scrollTop < g.top + g.h;
      g.t = t;
      if (active) {
        measureHead(g);   // once per scroll event, not per frame
        if (!activeStage || (g.t > 0.05 && g.t < 0.96)) activeStage = g;
      }
      if (g.active !== active) {
        g.active = active;
        g.el.classList.toggle('is-active', active);
        if (!active && g.held) {
          setGoalCompare(g, false, { latched: false, announce: false });
        }
      }
      if (ManifestoScene && ManifestoScene.setGoalProgress) ManifestoScene.setGoalProgress(g.key, t);
      if (g.key === 'zero') updateZeroStage(g, t);
      if (g.beats.length && (active || g.beats.some((b) => b.on))) updateStoryBeats(g, active ? t : 0);
      if (g.key === 'widen') {
        const on = !gated && scrollTop > g.top - vh * 0.3 && scrollTop < g.top + g.h - vh * 0.5;
        setWidenStep(on ? widenIndex(t) : -1);
      }
    }
    document.body.classList.toggle('has-active-stage', Boolean(activeStage));
    if (storySplitStageKey && (!activeStage || activeStage.key !== storySplitStageKey) && storySplitStageKey !== 'finale') {
      stopStorySplitWipe();
    }
    if (!tourOn && !mapOn) {
      if (activeStage) {
        if (activeStage.key === 'widen') {
          ManifestoAudio.setStage('stage-widen', 0);
          civicCursor.setStageHint(null);
        } else {
          const factor = activeStage.held
            ? 0
            : (ManifestoScene && ManifestoScene.getGoalFactor ? ManifestoScene.getGoalFactor(activeStage.key) : (activeStage.t > 0.15 ? 1 : 0));
          ManifestoAudio.setStage(activeStage.key, factor);
          civicCursor.setStageHint(activeStage.key === 'skyline' ? 'Hold · flyovers' : 'Hold · 2026');
        }
      } else {
        ManifestoAudio.setStage(null);
        civicCursor.setStageHint(null);
      }
      syncAcousticPill();
    }
    if (!pinRaf && goalStages.some((g) => g.active)) pinRaf = requestAnimationFrame(pinLoop);
  }

  let pinRaf = 0;
  const placedR = new Float32Array(48);
  function labelHits(g, p, x, y, fl) {
    const lx0 = fl ? x - 26 - p.bw : x + 26, lx1 = lx0 + p.bw, ly0 = y - 24 - p.bh, ly1 = y - 24;
    return lx1 > g.hx0 && lx0 < g.hx1 && ly1 > g.hy0 && ly0 < g.hy1;
  }
  function labelOff(p, x, w, fl) {
    return fl ? x - 26 - p.bw < 6 : x + 26 + p.bw > w - 6;
  }
  function pinLoop() {
    pinRaf = 0;
    if (mapOn || tourOn) return;
    const w = window.innerWidth, h = window.innerHeight;
    const phone = phoneQuery.matches;
    let any = false;
    for (let i = 0; i < goalStages.length; i++) {
      const g = goalStages[i];
      if (!g.active) {
        if (g.pins.length && g.pins[0].shown) g.pins.forEach((p) => { p.shown = false; p.el.classList.remove('is-shown'); });
        continue;
      }
      any = true;
      const factor = ManifestoScene && ManifestoScene.getGoalFactor ? ManifestoScene.getGoalFactor(g.key) : 0;
      const live = factor > 0.6 && !g.held && g.t > 0.05 && g.t < 0.97;
      const old = (g.held || factor < 0.35) && g.t > 0.05 && g.t < 0.97;   // 'Today' pins: the 2026 breaks of the door-to-door trip
      const max = phone ? 3 : g.pins.length;
      let nShown = 0;
      for (let j = 0; j < g.pins.length; j++) {
        const p = g.pins[j];
        let show = false;
        if ((p.when === 'old' ? old : live) && (!p.win || (g.t >= p.win[0] && g.t <= p.win[1])) && nShown < max && ManifestoScene && ManifestoScene.project) {
          const at = p.anchor && ManifestoScene.getAnchor ? (ManifestoScene.getAnchor(p.anchor) || p.at) : p.at;
          const q = ManifestoScene.project(at[0], at[1], at[2]);
          show = q.ok && q.x > 28 && q.x < w - 28 && q.y > 104 && q.y < h - (phone ? 210 : 150);
          if (show) {
            // keep each label (and its anchor) off the title block: flip it to the other side of the anchor, else hide it
            let flip = q.x > w - (phone ? 190 : 340);
            if (labelOff(p, q.x, w, flip)) flip = !flip;
            if (labelHits(g, p, q.x, q.y, flip)) flip = !flip;
            const lx0 = flip ? q.x - 26 - p.bw : q.x + 26, lx1 = lx0 + p.bw, ly0 = q.y - 24 - p.bh, ly1 = q.y - 24;
            const onHold = (lx1 > g.bx0 && lx0 < g.bx1 && ly1 > g.by0 && ly0 < g.by1) || (q.x > g.bx0 && q.x < g.bx1 && q.y > g.by0 && q.y < g.by1);
            const onPill = g.px1 > g.px0 && ((lx1 > g.px0 && lx0 < g.px1 && ly1 > g.py0 && ly0 < g.py1) || (q.x > g.px0 && q.x < g.px1 && q.y > g.py0 && q.y < g.py1));
            if ((q.x > g.hx0 && q.x < g.hx1 && q.y > g.hy0 && q.y < g.hy1) || labelHits(g, p, q.x, q.y, flip) || labelOff(p, q.x, w, flip) || onHold || onPill) show = false;
            else if (flip !== p.flip) { p.flip = flip; p.el.classList.toggle('flip', flip); }
          }
          if (show) {   // never stack one label on another
            const lx0 = p.flip ? q.x - 26 - p.bw : q.x + 26, lx1 = lx0 + p.bw, ly0 = q.y - 24 - p.bh, ly1 = q.y - 24;
            for (let k = 0; k < nShown; k++) {
              if (lx1 > placedR[k * 4] - 6 && lx0 < placedR[k * 4 + 2] + 6 && ly1 > placedR[k * 4 + 1] - 6 && ly0 < placedR[k * 4 + 3] + 6) { show = false; break; }
            }
            if (show) { placedR[nShown * 4] = lx0; placedR[nShown * 4 + 1] = ly0; placedR[nShown * 4 + 2] = lx1; placedR[nShown * 4 + 3] = ly1; }
          }
          if (show) {
            nShown++;
            p.el.style.transform = `translate3d(${q.x.toFixed(1)}px, ${q.y.toFixed(1)}px, 0)`;
          }
        }
        if (show !== p.shown) { p.shown = show; p.el.classList.toggle('is-shown', show); }
      }
      g.el.classList.toggle('is-2036', factor > 0.5);
    }
    if (any) pinRaf = requestAnimationFrame(pinLoop);
  }

  // ── Sensory Hold-to-Compare 2.0 (Tap-or-Hold + Hold-Anywhere + B key + Audio/HUD/dB sync) ────────
  function setGoalCompare(g, on, { latched = false, announce = true } = {}) {
    const nextOn = Boolean(on);
    const nextLatched = nextOn && Boolean(latched);
    const changed = g.held !== nextOn || g.latched !== nextLatched;
    if (!changed) return;

    g.held = nextOn;
    g.latched = nextLatched;

    const btn = g.el.querySelector('.goal-hold');
    const label = btn && btn.querySelector('.goal-hold__label');
    if (btn) btn.setAttribute('aria-pressed', String(nextOn));
    g.el.classList.toggle('is-held', nextOn);
    g.el.classList.toggle('is-latched', nextLatched);

    if (label && btn) {
      if (nextOn) {
        label.textContent = nextLatched
          ? (btn.dataset.labelLatched || 'Showing 2026 \u00b7 Tap for 2036')
          : (btn.dataset.labelOn || 'Showing 2026 \u00b7 Release for 2036');
      } else {
        label.textContent = btn.dataset.labelOff || 'Hold or tap for 2026';
      }
    }

    if (g.realityEl) {
      g.realityEl.hidden = !nextOn;
      measureHead(g);
    }

    if (ManifestoScene && ManifestoScene.setGoalHold) {
      ManifestoScene.setGoalHold(g.key, nextOn);
    }

    const anyHeld = goalStages.some((st) => st.active && st.held);
    ManifestoAudio.setCompareOverride(anyHeld);
    if (g.active) {
      ManifestoAudio.setStage(g.key, nextOn ? 0 : 1);
    }
    updateYearHud(lastScrollProgress, null);
    syncAcousticPill();

    if (announce) {
      const ac = ManifestoAudio.getAcousticState();
      announceLive(
        nextOn
          ? `Showing 2026 today. ${ac.label}, illustrative ${ac.db} decibels.`
          : `Returned to 2036 plan. ${ac.label}, illustrative ${ac.db} decibels.`
      );
    }
  }

  goalStages.forEach((g) => {
    const btn = g.el.querySelector('.goal-hold');
    if (!btn) return;

    let downX = 0;
    let downY = 0;
    let pointerActive = false;
    let wasLatched = false;
    let holdEngaged = false;
    let holdTimer = 0;
    let dragCancelled = false;
    let suppressClick = false;

    const clearHoldTimer = () => {
      if (holdTimer) {
        window.clearTimeout(holdTimer);
        holdTimer = 0;
      }
    };

    btn.addEventListener('pointerdown', (e) => {
      if (e.button !== undefined && e.button !== 0 && e.pointerType === 'mouse') return;
      e.preventDefault();
      try { btn.setPointerCapture(e.pointerId); } catch (_) {}
      downX = e.clientX;
      downY = e.clientY;
      wasLatched = g.latched;
      holdEngaged = false;
      dragCancelled = false;
      pointerActive = true;
      suppressClick = true;
      clearHoldTimer();
      // Start press-and-hold preview after 240ms (so quick taps reliably latch even on busy GPUs)
      if (!wasLatched) {
        holdTimer = window.setTimeout(() => {
          holdTimer = 0;
          if (!pointerActive || dragCancelled) return;
          holdEngaged = true;
          setGoalCompare(g, true, { latched: false, announce: true });
        }, 240);
      }
    });

    btn.addEventListener('pointermove', (e) => {
      if (!pointerActive || dragCancelled) return;
      if (Math.hypot(e.clientX - downX, e.clientY - downY) > 8) {
        dragCancelled = true;
        clearHoldTimer();
        if (holdEngaged) {
          holdEngaged = false;
          setGoalCompare(g, wasLatched, { latched: wasLatched, announce: false });
        }
      }
    });

    btn.addEventListener('pointerup', (e) => {
      if (!pointerActive) return;
      pointerActive = false;
      clearHoldTimer();
      const moved = Math.hypot(e.clientX - downX, e.clientY - downY);
      if (holdEngaged) {
        // Long press-and-hold: spring cleanly back to 2036 on release
        holdEngaged = false;
        setGoalCompare(g, false, { latched: false, announce: true });
      } else if (!dragCancelled && moved <= 8) {
        // Short tap: toggle 2026 latch cleanly
        const nextLatched = !wasLatched;
        setGoalCompare(g, nextLatched, { latched: nextLatched, announce: true });
      }
      setTimeout(() => { suppressClick = false; }, 80);
    });

    ['pointercancel', 'lostpointercapture'].forEach((ev) => {
      btn.addEventListener(ev, () => {
        if (!pointerActive) return;
        pointerActive = false;
        clearHoldTimer();
        if (holdEngaged) {
          holdEngaged = false;
          if (!g.latched) setGoalCompare(g, false, { latched: false, announce: false });
        }
        setTimeout(() => { suppressClick = false; }, 80);
      });
    });

    // Synthetic / assistive-tech click fallback when pointer events didn't drive the interaction
    btn.addEventListener('click', (e) => {
      if (suppressClick) {
        e.preventDefault();
        return;
      }
      const next = !g.held;
      setGoalCompare(g, next, { latched: next, announce: true });
    });

    btn.addEventListener('keydown', (e) => {
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        suppressClick = true;
        const next = !g.held;
        setGoalCompare(g, next, { latched: next, announce: true });
        setTimeout(() => { suppressClick = false; }, 80);
      }
    });
    btn.addEventListener('contextmenu', (e) => e.preventDefault());
  });

  // Hold-anywhere on open .goal-stage canvas (cancelled immediately on >8px scroll drag)
  const HOLD_BLOCKED = 'button, a, input, textarea, select, details, summary, .field-note, .goal-stage__head, .goal-stage__foot, .goal-stage__actions, .year-hud-wrap, .topbar, .acoustic-pill, .evidence-backdrop, .compare-dock, .back-to-top';
  let canvasHoldGoal = null;
  let canvasHoldTimer = 0;
  let canvasDownX = 0;
  let canvasDownY = 0;
  let canvasHoldEngaged = false;

  function findActiveHoldableGoal() {
    const vh = window.innerHeight;
    let best = null;
    let bestDist = Infinity;
    for (let i = 0; i < goalStages.length; i++) {
      const g = goalStages[i];
      if (!g.active || !g.el.querySelector('.goal-hold')) continue;
      const r = g.el.getBoundingClientRect();
      const mid = (Math.max(0, r.top) + Math.min(vh, r.bottom)) * 0.5;
      const dist = Math.abs(mid - vh * 0.5);
      if (dist < bestDist) { bestDist = dist; best = g; }
    }
    return best;
  }

  function cancelCanvasHold() {
    if (canvasHoldTimer) {
      window.clearTimeout(canvasHoldTimer);
      canvasHoldTimer = 0;
    }
    if (canvasHoldEngaged && canvasHoldGoal && !canvasHoldGoal.latched) {
      setGoalCompare(canvasHoldGoal, false, { latched: false, announce: true });
    }
    canvasHoldEngaged = false;
    canvasHoldGoal = null;
  }

  document.addEventListener('pointerdown', (e) => {
    if (e.button !== undefined && e.button !== 0 && e.pointerType === 'mouse') return;
    if (tourOn || mapOn || evidenceOpen || document.body.classList.contains('is-gated') || storySplitStageKey || storyRideMode) return;
    if (e.target instanceof Element && e.target.closest(HOLD_BLOCKED)) return;
    const g = findActiveHoldableGoal();
    if (!g || g.latched) return;
    canvasHoldGoal = g;
    canvasDownX = e.clientX;
    canvasDownY = e.clientY;
    canvasHoldEngaged = false;
    canvasHoldTimer = window.setTimeout(() => {
      canvasHoldTimer = 0;
      if (!canvasHoldGoal) return;
      canvasHoldEngaged = true;
      setGoalCompare(canvasHoldGoal, true, { latched: false, announce: true });
    }, 180);
  }, { passive: true });

  window.addEventListener('pointermove', (e) => {
    if (!canvasHoldGoal) return;
    if (Math.hypot(e.clientX - canvasDownX, e.clientY - canvasDownY) > 8) {
      cancelCanvasHold();
    }
  }, { passive: true });
  ['pointerup', 'pointercancel', 'blur'].forEach((ev) => window.addEventListener(ev, cancelCanvasHold, { passive: true }));

  // Global 'B' shortcut across all story .goal-stage sections
  window.addEventListener('keydown', (e) => {
    if (e.key !== 'b' && e.key !== 'B') return;
    if (e.metaKey || e.ctrlKey || e.altKey || e.repeat) return;
    if (tourOn || mapOn || evidenceOpen || document.body.classList.contains('is-gated')) return;
    if (e.target instanceof Element && e.target.closest('input, textarea, select, [contenteditable]')) return;
    const g = findActiveHoldableGoal();
    if (!g) return;
    e.preventDefault();
    const next = !g.held;
    setGoalCompare(g, next, { latched: next, announce: true });
  });

  // ── Story "Hujan" Monsoon Test Toggle & Scene Atmosphere Sync ──────────
  const storyRainBtns = Array.from(document.querySelectorAll('[data-rain-toggle]'));
  let storyRainOverride = false;

  function syncStoryRainBtns(on) {
    storyRainOverride = Boolean(on);
    storyRainBtns.forEach((b) => {
      b.setAttribute('aria-pressed', String(storyRainOverride));
    });
  }

  storyRainBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const next = !storyRainOverride;
      syncStoryRainBtns(next);
      if (ManifestoScene && ManifestoScene.setRainOverride) {
        ManifestoScene.setRainOverride(next ? true : null);
      }
      const nextIntensity = next
        ? 0.9
        : (ManifestoScene && ManifestoScene.getRainState ? ManifestoScene.getRainState().intensity : 0);
      ManifestoAudio.setRain(nextIntensity);
      syncAcousticPill();
      const ac = ManifestoAudio.getAcousticState();
      announceLive(
        next
          ? `Monsoon downpour test on. ${ac.label}, illustrative ${ac.db} decibels.`
          : `Monsoon downpour test off. ${ac.label}, illustrative ${ac.db} decibels.`
      );
    });
  });

  window.addEventListener('scene:atmosphere', (e) => {
    const detail = (e && e.detail) || {};
    if (typeof detail.rain === 'number') {
      ManifestoAudio.setRain(detail.rain);
    }
    if (!tourOn && detail.stageKey && !getHeldGoal()) {
      ManifestoAudio.setStage(detail.stageKey, detail.is2026 ? 0 : 1);
    }
    syncAcousticPill();
  });

  window.addEventListener('acoustic:sync', () => {
    syncAcousticPill();
  });

  function updateScroll() {
    if (tourOn || mapOn) return;
    const gated = document.body.classList.contains('is-gated');
    if (gated) {
      if (ManifestoScene) {
        ManifestoScene.setScrollProgress(0);
        if (ManifestoScene.setCompareRatio) ManifestoScene.setCompareRatio(null);
      }
      ManifestoAudio.setProgress(0);
      updateGoalStages(0, true);
      if (progressBar) progressBar.style.transform = 'scaleX(0)';
      if (scrollCue) scrollCue.classList.remove('is-shown');
      if (backToTopBtn) backToTopBtn.classList.remove('is-shown');
      if (compareDock) compareDock.classList.remove('is-shown');
      if (yearHud) yearHud.classList.remove('is-shown');
      closeRouteDrawer({ restoreFocus: false });
      return;
    }

    const scrollTop = window.scrollY || window.pageYOffset || 0;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const progress = Math.max(0, Math.min(1, scrollTop / maxScroll));

    updateGoalStages(scrollTop, false);
    if (ManifestoScene) {
      ManifestoScene.setScrollProgress(progress);
      if (progress < endAt - 0.02 && ManifestoScene.setCompareRatio) {
        ManifestoScene.setCompareRatio(null);
      }
    }

    if (progress < endAt) {
      const audioPretty = Math.max(0, Math.min(1, (progress - 0.25) / 0.50));
      ManifestoAudio.setProgress(audioPretty);
      updateYearHud(progress, null);
    }

    if (progressBar) progressBar.style.transform = `scaleX(${progress.toFixed(4)})`;
    // Disappear cleanly before #year-hud appears at progress > 0.02 so mobile #opening never overlaps
    const openingCard = document.getElementById('opening');
    const openingClear = !openingCard || openingCard.getBoundingClientRect().top > window.innerHeight - 110;
    if (scrollCue) scrollCue.classList.toggle('is-shown', progress < 0.014 && openingClear);
    if (backToTopBtn) backToTopBtn.classList.toggle('is-shown', progress > 0.14);
    if (yearHud) {
      const showHud = progress > 0.02;
      yearHud.classList.toggle('is-shown', showHud);
      if (!showHud || document.body.classList.contains('is-sim') || (progress > endAt && window.innerWidth <= 720)) {
        closeRouteDrawer({ restoreFocus: false });
      }
    }

    if (showcaseEl && endCard) {
      const scTop = showcaseEl.getBoundingClientRect().top;
      const p4Bot = endCard.getBoundingClientRect().bottom;
      const atEnd = scTop <= window.innerHeight * 0.56 && p4Bot <= window.innerHeight * 0.72;
      document.body.classList.toggle('is-compare', atEnd);
      if (!atEnd && storySplitStageKey === 'finale') stopStorySplitWipe();
      if (compareDock) compareDock.classList.toggle('is-shown', atEnd);
    }
  }

  let scrollQueued = false;
  const queueUpdate = () => {
    if (scrollQueued) return;
    scrollQueued = true;
    requestAnimationFrame(() => {
      scrollQueued = false;
      updateScroll();
    });
  };
  window.addEventListener('scroll', queueUpdate, { passive: true });
  window.addEventListener('resize', queueUpdate, { passive: true });
  measureStages();
  updateScroll();
  syncLenis();

  // ── Story Mode Live 3D Split-Screen Wipe & Calm Ride-Along Bus ──────────
  const storyRideBanner = document.getElementById('story-ride-banner');
  const storyRideText = document.getElementById('story-ride-text');
  const storyRideExitBtn = document.getElementById('story-ride-exit');

  const storySplitWipe = mountSplitWipe({
    container: document.body,
    initialRatio: 0.5,
    onChange(ratio) {
      if (ManifestoScene && ManifestoScene.setSplitWipe) ManifestoScene.setSplitWipe(ratio);
    },
    onClose() {
      stopStorySplitWipe();
    },
  });

  function stopStorySplitWipe() {
    if (!storySplitStageKey) return;
    storySplitStageKey = null;
    storySplitWipe.hide();
    document.body.classList.remove('is-story-splitting');
    if (ManifestoScene && ManifestoScene.setSplitWipe) ManifestoScene.setSplitWipe(null);
    document.querySelectorAll('[data-story-split]').forEach((b) => b.setAttribute('aria-pressed', 'false'));
  }

  function startStorySplitWipe(stageKey) {
    if (storyRideMode) stopStoryRideAlong();
    if (storySplitStageKey === stageKey) {
      stopStorySplitWipe();
      return;
    }
    storySplitStageKey = stageKey;
    document.body.classList.add('is-story-splitting');
    storySplitWipe.show(0.5);
    if (ManifestoScene && ManifestoScene.setSplitWipe) ManifestoScene.setSplitWipe(0.5);
    document.querySelectorAll('[data-story-split]').forEach((b) => {
      b.setAttribute('aria-pressed', String(b.getAttribute('data-story-split') === stageKey));
    });
  }

  function stopStoryRideAlong() {
    if (!storyRideMode) return;
    storyRideMode = null;
    document.body.classList.remove('is-story-riding');
    if (storyRideBanner) storyRideBanner.hidden = true;
    if (ManifestoScene && ManifestoScene.setRideAlong) ManifestoScene.setRideAlong(null);
    document.querySelectorAll('[data-story-ride]').forEach((b) => b.setAttribute('aria-pressed', 'false'));
  }

  function startStoryRideAlong(mode) {
    if (storySplitStageKey) stopStorySplitWipe();
    if (storyRideMode === mode) {
      stopStoryRideAlong();
      return;
    }
    storyRideMode = mode;
    document.body.classList.add('is-story-riding');
    if (storyRideText) {
      storyRideText.textContent = mode === 'bus'
        ? 'Riding the 2036 RapidKL bus past the jam'
        : `Riding along (${mode})`;
    }
    if (storyRideBanner) storyRideBanner.hidden = false;
    if (ManifestoScene && ManifestoScene.setRideAlong) ManifestoScene.setRideAlong(mode);
    document.querySelectorAll('[data-story-ride]').forEach((b) => {
      b.setAttribute('aria-pressed', String(b.getAttribute('data-story-ride') === mode));
    });
  }

  document.querySelectorAll('[data-story-split]').forEach((btn) => {
    btn.addEventListener('click', () => {
      startStorySplitWipe(btn.getAttribute('data-story-split') || 'lane');
    });
  });

  document.querySelectorAll('[data-story-ride]').forEach((btn) => {
    btn.addEventListener('click', () => {
      startStoryRideAlong(btn.getAttribute('data-story-ride') || 'bus');
    });
  });

  if (storyRideExitBtn) {
    storyRideExitBtn.addEventListener('click', stopStoryRideAlong);
  }

  window.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || mapOn || tourOn) return;
    if (storyRideMode) { e.preventDefault(); stopStoryRideAlong(); }
    else if (storySplitStageKey) { e.preventDefault(); stopStorySplitWipe(); }
  });
  window.addEventListener('wheel', () => { if (storyRideMode && !mapOn) stopStoryRideAlong(); }, { passive: true });

  // ── Living Explorable Klang Valley Map Mode (src/mapMode.js) ────────────
  function dismissGateSilently() {
    if (gateClockTimer) {
      window.clearInterval(gateClockTimer);
      gateClockTimer = 0;
    }
    if (busOverlay) {
      busOverlay.classList.add('is-hidden');
      busOverlay.setAttribute('aria-hidden', 'true');
    }
    document.body.classList.remove('is-gated');
    syncGatedTopbar(false);
    startTimeHere();
  }

  function jumpToStoryId(storyId) {
    if (!storyId) return;
    const targetEl = document.getElementById(storyId);
    if (!targetEl) return;
    requestAnimationFrame(() => {
      measureStages();
      const sy = window.scrollY || window.pageYOffset || 0;
      const rect = targetEl.getBoundingClientRect();
      const absTop = rect.top + sy;
      const isStage = targetEl.classList.contains('goal-stage');
      const destY = isStage
        ? Math.round(absTop + Math.max(0, targetEl.offsetHeight - window.innerHeight) * 0.52)
        : Math.max(0, Math.round(absTop - 72));
      window.scrollTo({ top: destY, behavior: 'auto' });
      updateScroll();
      ScrollTrigger.refresh();
    });
  }

  const mapController = initMapMode({
    scene: ManifestoScene,
    onEnter() {
      mapOn = true;
      stopStorySplitWipe();
      stopStoryRideAlong();
      closeRouteDrawer({ restoreFocus: false });
      civicCursor.setStageHint(null);
      if (ManifestoScene && ManifestoScene.setPhoneLightMode) {
        ManifestoScene.setPhoneLightMode(window.innerWidth <= 780);
      }
      syncLenis();
      syncAcousticPill();
    },
    onExit() {
      mapOn = false;
      syncLenis();
      updateScroll();
      syncAcousticPill();
    },
    onJumpToStory(storyId) {
      jumpToStoryId(storyId);
    },
  });

  document.querySelectorAll('[data-open-map]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (document.body.classList.contains('is-gated')) {
        dismissGateSilently();
      }
      closeRouteDrawer({ restoreFocus: false });
      mapController.open();
    });
  });

  if (ManifestoScene && ManifestoScene.setPhoneLightMode) {
    const syncPhoneLight = () => ManifestoScene.setPhoneLightMode(window.innerWidth <= 780);
    syncPhoneLight();
    window.addEventListener('resize', syncPhoneLight, { passive: true });
  }

  const mapUrlOpts = parseMapUrlParams();
  if (mapUrlOpts) {
    dismissGateSilently();
    requestAnimationFrame(() => mapController.open(mapUrlOpts));
  }

  // Expose convenient global hooks for Tour / debugging
  window.openMapMode = openMapMode;
  window.closeMapMode = closeMapMode;

  // ── The Showcase tour (src/tour.js): the page stops scrolling while it runs, then resumes where it was ──────────────
  window.addEventListener('tour:start', () => {
    tourOn = true;
    stopStorySplitWipe();
    stopStoryRideAlong();
    if (mapOn) mapController.close();
    closeRouteDrawer({ restoreFocus: false });
    stopTimelapse();
    syncLenis();
    syncAcousticPill();
  });
  window.addEventListener('tour:end', () => {
    tourOn = false;
    syncStoryRainBtns(false);
    syncLenis();
    updateScroll();
    syncAcousticPill();
  });
  if (ManifestoScene) initTour(ManifestoScene, { reduced: () => reducedQuery.matches });
  syncGatedTopbar(document.body.classList.contains('is-gated'));

  // ── Evidence Drawer & Personal Commute Cost Calculator (src/evidence.js) ─
  initEvidenceDrawer();
  window.addEventListener('evidence:open', () => {
    evidenceOpen = true;
    closeRouteDrawer({ restoreFocus: false });
    syncLenis();
    syncAcousticPill();
  });
  window.addEventListener('evidence:close', () => {
    evidenceOpen = false;
    syncLenis();
    syncAcousticPill();
  });
  const calcMount = document.getElementById('commute-calc-mount');
  if (calcMount) {
    initCommuteCalculator(calcMount);
  }

  // ── Actionable 2036 Ending: Priority Picker, Honest Witness Stamp & Commuter Pass ─
  const emitToast = (message) => {
    window.dispatchEvent(new CustomEvent('manifesto:toast', { detail: { message } }));
  };

  const priorityBtns = Array.from(document.querySelectorAll('.pass-priority'));
  const passPreviewEl = document.getElementById('pass-commute-preview');
  const passExportBtn = document.getElementById('commuter-pass-btn');
  let selectedPriority = 'Own bus & motorbike lanes';
  try {
    const savedPrio = localStorage.getItem('jalan-kita-priority');
    if (savedPrio) selectedPriority = savedPrio;
  } catch {}

  function syncPriorityUI() {
    priorityBtns.forEach((btn) => {
      const isMatch = btn.dataset.priority === selectedPriority;
      btn.classList.toggle('is-selected', isMatch);
      btn.setAttribute('aria-checked', String(isMatch));
      btn.tabIndex = isMatch ? 0 : -1;
    });
  }

  if (priorityBtns.length) {
    if (!priorityBtns.some((b) => b.dataset.priority === selectedPriority)) {
      selectedPriority = priorityBtns[0].dataset.priority || selectedPriority;
    }
    syncPriorityUI();
    priorityBtns.forEach((btn, idx) => {
      btn.addEventListener('click', () => {
        selectedPriority = btn.dataset.priority || selectedPriority;
        try { localStorage.setItem('jalan-kita-priority', selectedPriority); } catch {}
        syncPriorityUI();
      });
      btn.addEventListener('keydown', (e) => {
        let nextIdx = -1;
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') nextIdx = (idx + 1) % priorityBtns.length;
        else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') nextIdx = (idx - 1 + priorityBtns.length) % priorityBtns.length;
        if (nextIdx >= 0) {
          e.preventDefault();
          priorityBtns[nextIdx].click();
          priorityBtns[nextIdx].focus();
        }
      });
    });
  }

  function syncPassCommutePreview(stats) {
    if (!passPreviewEl || !stats) return;
    passPreviewEl.textContent = `Illustrative: ~${stats.savedHoursPerYear} hrs/yr back (${stats.savedMinPerTrip} min/trip)`;
  }
  syncPassCommutePreview(getCommuteState());
  window.addEventListener('commute:change', (e) => {
    if (e && e.detail) syncPassCommutePreview(e.detail);
  });

  const pledgeBtn = document.getElementById('pledge-btn');
  if (pledgeBtn) {
    let stamped = false;
    try {
      stamped = localStorage.getItem('alif-manifesto-witnessed') === 'true';
    } catch {}

    function renderStamp() {
      pledgeBtn.classList.toggle('is-stamped', stamped);
      pledgeBtn.setAttribute('aria-pressed', String(stamped));
      pledgeBtn.textContent = stamped
        ? '✓ Witnessed on this device · 2036'
        : 'Witness this 2036 plan';
      if (passExportBtn) {
        passExportBtn.classList.toggle('is-highlighted', stamped);
      }
    }

    renderStamp();

    pledgeBtn.addEventListener('click', () => {
      stamped = !stamped;
      try {
        localStorage.setItem('alif-manifesto-witnessed', String(stamped));
      } catch {}
      renderStamp();
      if (stamped) {
        emitToast('Witnessed locally on this device — your 2036 Commuter Pass is ready to save.');
      }
    });
  }

  if (passExportBtn) {
    passExportBtn.addEventListener('click', async () => {
      const stats = getCommuteState();
      passExportBtn.disabled = true;
      try {
        const res = await exportCommuterPass({
          priority: selectedPriority,
          minutesSaved: stats.savedMinPerTrip,
          hoursPerYear: stats.savedHoursPerYear,
        });
        const kb = Math.round((res.bytes || 0) / 1024);
        emitToast(res.shared ? 'Shared your 2036 Commuter Pass.' : `Saved 2036 Commuter Pass (${kb} KB).`);
      } catch (_) {
        emitToast('Could not export pass — try again in a modern browser.');
      } finally {
        passExportBtn.disabled = false;
      }
    });
  }

  // ── Per-Stage Sharing (?stage=<alias>) & Live-Canvas Postcard Export ────
  async function copyTextSafe(text) {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch {}
    }
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.cssText = 'position:fixed;top:-9999px;left:-9999px;opacity:0;';
    document.body.appendChild(ta);
    let ok = false;
    try {
      ta.select();
      ok = document.execCommand('copy');
    } catch {}
    ta.remove();
    return ok;
  }

  document.querySelectorAll('[data-stage-share]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const alias = btn.getAttribute('data-stage-share') || 'lane';
      const base = `${window.location.origin}${window.location.pathname}`;
      const deepUrl = `${base}?stage=${encodeURIComponent(alias)}`;
      const isCoarse = window.matchMedia('(pointer: coarse)').matches;
      if (isCoarse && typeof navigator.share === 'function') {
        try {
          await navigator.share({
            title: 'Jalan Kita · Selamat, bukan nasib',
            text: 'See this 2036 Klang Valley street fix in 3D.',
            url: deepUrl,
          });
          return;
        } catch (err) {
          if (err && err.name === 'AbortError') return;
        }
      }
      const ok = await copyTextSafe(deepUrl);
      emitToast(ok ? `Stage link copied (?stage=${alias})` : deepUrl);
    });
  });

  document.querySelectorAll('[data-stage-postcard]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const stageKey = btn.getAttribute('data-stage-postcard') || 'lane';
      const section = btn.closest('.goal-stage, .city-showcase');
      const titleEl = section && section.querySelector('.goal-stage__title');
      const subEl = section && section.querySelector('.goal-stage__sub');
      const title = btn.getAttribute('data-postcard-title') || (titleEl ? titleEl.textContent.trim() : 'Jalan Kita · 2036');
      const subtitle = btn.getAttribute('data-postcard-sub') || (subEl ? subEl.textContent.trim() : '');
      const stat = btn.getAttribute('data-postcard-stat') || '40 min measured → ~22 min projected';
      const isHeld = section && section.classList.contains('is-held');
      btn.disabled = true;
      try {
        const res = await exportStagePostcard({
          canvas: sceneCanvas,
          title,
          subtitle,
          stat,
          stageKey,
          yearLabel: isHeld ? '2026 TODAY' : '2036 VISION',
        });
        const kb = Math.round((res.bytes || 0) / 1024);
        emitToast(res.shared ? 'Shared 1200×630 postcard.' : `Saved 1200×630 postcard (${kb} KB).`);
      } catch (_) {
        emitToast('Could not generate postcard image.');
      } finally {
        btn.disabled = false;
      }
    });
  });

  // ── ?stage=<id> Deep-Link Boot Past Opening Gate ────────────────────────
  const STAGE_PARAM_MAP = {
    widen: 'stage-widen',
    highways: 'stage-highways',
    underdeck: 'stage-underdeck',
    deck: 'stage-underdeck',
    skyline: 'stage-skyline',
    lane: 'goal-1',
    'goal-1': 'goal-1',
    stops: 'stage-stops',
    underline: 'stage-underline',
    under: 'stage-underline',
    station: 'goal-2',
    'goal-2': 'goal-2',
    transit: 'stage-transit',
    bridges: 'stage-bridges',
    crossing: 'goal-3',
    'goal-3': 'goal-3',
    jalan: 'stage-jalan',
    shared: 'goal-shared',
    'goal-shared': 'goal-shared',
    connect: 'stage-connect',
    zero: 'goal-zero',
    'goal-zero': 'goal-zero',
    nyc: 'stage-nyc',
    newyork: 'stage-nyc',
    dutch: 'stage-dutch',
    freebus: 'stage-freebus',
    ending: 'phase-4',
    'phase-4': 'phase-4',
    finale: 'city-showcase',
    showcase: 'city-showcase',
    'city-showcase': 'city-showcase',
  };

  const stageParamRaw = new URLSearchParams(window.location.search).get('stage');
  if (stageParamRaw) {
    const key = stageParamRaw.trim().toLowerCase();
    const targetId = STAGE_PARAM_MAP[key] || stageParamRaw.trim();
    const targetEl = document.getElementById(targetId);
    if (targetEl) {
      if (gateClockTimer) {
        window.clearInterval(gateClockTimer);
        gateClockTimer = 0;
      }
      if (busOverlay) {
        busOverlay.classList.add('is-hidden');
        busOverlay.setAttribute('aria-hidden', 'true');
      }
      document.body.classList.remove('is-gated');
      syncGatedTopbar(false);
      startTimeHere();
      syncLenis();

      const jumpToStage = () => {
        measureStages();
        const sy = window.scrollY || window.pageYOffset || 0;
        const rect = targetEl.getBoundingClientRect();
        const absTop = rect.top + sy;
        const isStage = targetEl.classList.contains('goal-stage');
        const destY = isStage
          ? Math.round(absTop + Math.max(0, targetEl.offsetHeight - window.innerHeight) * 0.52)
          : Math.max(0, Math.round(absTop - 72));
        window.scrollTo({ top: destY, behavior: 'auto' });
        updateScroll();
        ScrollTrigger.refresh();
      };
      requestAnimationFrame(() => {
        jumpToStage();
        setTimeout(jumpToStage, 180);
      });
    }
  }

  // ── Scroll-Drawn Rail-Map SVG Connectors (timeline beam) ───────────────
  const LINE_CLASS = { blue: 'rl-blue', red: 'rl-red', green: 'rl-green' };
  const railTriggers = [];

  function drawRailLinks() {
    while (railTriggers.length) {
      const st = railTriggers.pop();
      if (st) st.kill();
    }

    document.querySelectorAll('.rail-link').forEach((link) => {
      const prev = link.previousElementSibling;
      const next = link.nextElementSibling;
      if (!prev || !next || next.classList.contains('goal-stage')) return;   // hidden: it would span a stage
      const box = link.getBoundingClientRect();
      const a = prev.getBoundingClientRect();
      const b = next.getBoundingClientRect();
      const w = box.width;
      const h = box.height;
      const ax = a.left + a.width / 2 - box.left;
      const bx = b.left + b.width / 2 - box.left;
      const r = Math.min(26, h * 0.18);
      const dot = (x, y, c, extra = '') => `<circle cx="${x}" cy="${y}" r="8" class="${c}${extra ? ' ' + extra : ''}"/>`;
      let tracks = '';
      let beams = '';
      let dots = '';

      if (link.classList.contains('rail-link--fan')) {
        const cols = ['rl-blue', 'rl-red', 'rl-green'];
        const left = b.left - box.left;
        const right = b.right - box.left;
        const narrow = b.width > w - 8 || left < 70;
        cols.forEach((c, i) => {
          const sx = ax + (i - 1) * 11;
          const targets = narrow ? [bx + (i - 1) * 11] : [left - 43 + i * 12, right + 19 + i * 12];
          targets.forEach((tx) => {
            const yTurn = h * 0.42;
            const dir = Math.sign(tx - sx) || 1;
            const rr = Math.min(r, Math.abs(tx - sx) / 2);
            const d = `M${sx} 0 V${yTurn - rr} Q${sx} ${yTurn} ${sx + dir * rr} ${yTurn} H${tx - dir * rr} Q${tx} ${yTurn} ${tx} ${yTurn + rr} V${h}`;
            tracks += `<path class="rail-track ${c}" d="${d}"/>`;
            beams += `<path class="rail-beam ${c}" d="${d}"/>`;
          });
          dots += dot(sx, 0, c, 'rail-dot-start');
        });
      } else {
        const c = LINE_CLASS[link.dataset.from] || 'rl-blue';
        const nc = link.nextElementSibling && link.nextElementSibling.id === 'phase-3' ? 'rl-green' : 'rl-red';
        const yMid = h / 2;
        let d;
        if (Math.abs(ax - bx) < 4) {
          d = `M${ax} 0 V${h}`;
        } else {
          const dir = Math.sign(bx - ax);
          const rr = Math.min(r, Math.abs(bx - ax) / 2);
          d = `M${ax} 0 V${yMid - rr} Q${ax} ${yMid} ${ax + dir * rr} ${yMid} H${bx - dir * rr} Q${bx} ${yMid} ${bx} ${yMid + rr} V${h}`;
        }
        tracks = `<path class="rail-track ${c}" d="${d}"/>`;
        beams = `<path class="rail-beam ${c}" d="${d}"/>`;
        dots = dot(ax, 0, c, 'rail-dot-start') + dot(bx, h, nc, 'rail-dot-end');
      }

      link.innerHTML = `<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" role="presentation">${tracks}${beams}${dots}</svg>`;

      if (reducedQuery.matches) {
        link.classList.add('is-arrived');
        return;
      }

      const beamPaths = Array.from(link.querySelectorAll('.rail-beam'));
      beamPaths.forEach((p) => {
        const len = p.getTotalLength ? p.getTotalLength() : h * 2;
        p.style.strokeDasharray = `${len}`;
        p.style.strokeDashoffset = `${len}`;
        p.dataset.len = String(len);
      });

      const st = ScrollTrigger.create({
        trigger: link,
        start: 'top 84%',
        end: 'bottom 44%',
        scrub: 0.45,
        onUpdate: (self) => {
          const prog = self.progress;
          beamPaths.forEach((p) => {
            const len = Number(p.dataset.len || 0);
            p.style.strokeDashoffset = String(len * (1 - prog));
          });
          link.classList.toggle('is-arrived', prog > 0.92);
        },
      });
      railTriggers.push(st);
    });
  }

  let railQueued = false;
  const queueRails = () => {
    if (railQueued) return;
    railQueued = true;
    requestAnimationFrame(() => {
      railQueued = false;
      drawRailLinks();
      ScrollTrigger.refresh();
    });
  };
  drawRailLinks();
  window.addEventListener('resize', queueRails, { passive: true });
  window.addEventListener('load', queueRails);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(queueRails);

  // ── Masked Word-by-Word Kinetic Headlines (cinematic-scroll-storytelling) ─
  function splitWordsSafe(element) {
    if (element.dataset.splitReady === 'true') return;
    const rawText = (element.textContent || '').trim();
    element.setAttribute('aria-label', rawText);

    const wrapTextNode = (node) => {
      const frag = document.createDocumentFragment();
      const parts = (node.nodeValue || '').split(/(\s+)/);
      parts.forEach((part) => {
        if (!part) return;
        if (!part.trim()) {
          frag.appendChild(document.createTextNode(part));
          return;
        }
        const mask = document.createElement('span');
        const word = document.createElement('span');
        mask.className = 'split-word-mask';
        mask.setAttribute('aria-hidden', 'true');
        word.className = 'split-word';
        word.textContent = part;
        mask.appendChild(word);
        frag.appendChild(mask);
      });
      node.parentNode.replaceChild(frag, node);
    };

    const children = Array.from(element.childNodes);
    children.forEach((child) => {
      if (child.nodeType === Node.TEXT_NODE) {
        wrapTextNode(child);
      } else if (child.nodeType === Node.ELEMENT_NODE) {
        child.setAttribute('aria-hidden', 'true');
        Array.from(child.childNodes).forEach((grand) => {
          if (grand.nodeType === Node.TEXT_NODE) wrapTextNode(grand);
        });
      }
    });
    element.dataset.splitReady = 'true';
  }

  function initCinematicMotion() {
    const revealEls = document.querySelectorAll('.animate-on-scroll');

    if (reducedQuery.matches) {
      revealEls.forEach((el) => el.classList.add('is-revealed'));
      document.querySelectorAll('mark.hl').forEach((m) => m.classList.add('is-lit'));
      return;
    }

    // 1. Editorial card reveals + fallback IntersectionObserver so elements always reveal cleanly
    const io = 'IntersectionObserver' in window
      ? new IntersectionObserver((entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-revealed');
              io.unobserve(entry.target);
            }
          });
        }, { threshold: 0.08, rootMargin: '0px 0px -6% 0px' })
      : null;

    revealEls.forEach((el) => {
      if (io) io.observe(el);
      else el.classList.add('is-revealed');
    });

    // 2. Masked word-by-word kinetic headlines
    document.querySelectorAll('[data-split-reveal]').forEach((heading) => {
      splitWordsSafe(heading);
      const words = heading.querySelectorAll('.split-word');
      const marks = heading.querySelectorAll('mark.hl');
      gsap.fromTo(
        words,
        { yPercent: 118, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: 0.82,
          ease: 'power4.out',
          stagger: 0.042,
          scrollTrigger: {
            trigger: heading,
            start: 'top 86%',
            once: true,
            onEnter: () => {
              setTimeout(() => {
                marks.forEach((m) => m.classList.add('is-lit'));
              }, 220);
            },
          },
        }
      );
    });

    // 3. Staggered flowchart station nodes inside Phases I-III
    document.querySelectorAll('.milestone-list').forEach((list) => {
      const items = list.querySelectorAll('li');
      gsap.fromTo(
        items,
        { x: -16, opacity: 0 },
        {
          x: 0,
          opacity: 1,
          duration: 0.65,
          ease: 'power3.out',
          stagger: 0.09,
          scrollTrigger: {
            trigger: list,
            start: 'top 84%',
            once: true,
          },
        }
      );
    });

    // 4. Rolling stat tickers (RapidKL bus 40 min -> 22 min)
    document.querySelectorAll('[data-count-to]').forEach((el) => {
      const target = Number(el.dataset.countTo || 0);
      const suffix = el.dataset.suffix || '';
      const counter = { val: 0 };
      ScrollTrigger.create({
        trigger: el,
        start: 'top 88%',
        once: true,
        onEnter: () => {
          gsap.to(counter, {
            val: target,
            duration: 1.15,
            ease: 'power3.out',
            onUpdate: () => {
              el.textContent = `${Math.round(counter.val)}${suffix}`;
            },
          });
        },
      });
    });
  }

  initCinematicMotion();

  // ── 21st.dev Pointer-Tracked Border Spotlight & Subtle 3D Tilt ─────────
  const finePointer = window.matchMedia('(pointer: fine)').matches;
  if (finePointer && !reducedQuery.matches) {
    document.querySelectorAll('[data-spotlight]').forEach((card) => {
      const isPillar = card.classList.contains('charter-card');
      card.addEventListener('pointermove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        card.style.setProperty('--mx', `${x.toFixed(1)}px`);
        card.style.setProperty('--my', `${y.toFixed(1)}px`);
        if (isPillar && !card.closest('.is-deck')) {
          const rx = ((y / rect.height) - 0.5) * -6;
          const ry = ((x / rect.width) - 0.5) * 6;
          card.style.setProperty('--tilt-x', `${rx.toFixed(2)}deg`);
          card.style.setProperty('--tilt-y', `${ry.toFixed(2)}deg`);
        }
      }, { passive: true });
      card.addEventListener('pointerleave', () => {
        card.style.setProperty('--tilt-x', '0deg');
        card.style.setProperty('--tilt-y', '0deg');
      });
    });
  }

  // ── 21st.dev Interactive 3D Charter Deck (Grid <-> 3D Spring Deck) ─────
  const phase4Section = document.getElementById('phase-4');
  const charterGrid = document.getElementById('charter-grid');
  const deckNav = document.getElementById('charter-deck-nav');
  const deckDots = document.getElementById('deck-dots');
  const deckCount = document.getElementById('deck-count');
  const deckPrev = document.getElementById('deck-prev');
  const deckNext = document.getElementById('deck-next');
  const viewBtns = Array.from(document.querySelectorAll('[data-charter-view]'));

  if (charterGrid && deckNav) {
    const cards = Array.from(charterGrid.querySelectorAll('.charter-card'));
    let activeIdx = 0;
    let isDeck = false;

    if (deckDots) {
      cards.forEach((_, idx) => {
        const dot = document.createElement('button');
        dot.type = 'button';
        dot.className = 'deck-dot';
        dot.setAttribute('role', 'tab');
        dot.setAttribute('aria-selected', String(idx === 0));
        dot.setAttribute('aria-label', `Pillar ${idx + 1}`);
        dot.addEventListener('click', () => setDeckIndex(idx));
        deckDots.appendChild(dot);
      });
    }

    function syncCharterPressed() {
      cards.forEach((c, i) => {
        const pressed = isDeck ? i === activeIdx : c.classList.contains('is-pinned');
        c.setAttribute('aria-pressed', String(pressed));
      });
    }

    function applyDeckLayout() {
      if (!isDeck) {
        cards.forEach((c) => {
          c.style.transform = '';
          c.style.opacity = '';
          c.style.zIndex = '';
          c.classList.remove('is-deck-front', 'is-deck-behind');
        });
        syncCharterPressed();
        return;
      }
      const n = cards.length;
      cards.forEach((card, i) => {
        const offset = (i - activeIdx + n) % n;
        const visibleDepth = Math.min(offset, 3);
        const y = visibleDepth * 14;
        const scale = 1 - visibleDepth * 0.048;
        const rotX = -visibleDepth * 3.5;
        const alpha = offset > 3 ? 0 : 1 - visibleDepth * 0.18;
        card.style.zIndex = String(n - offset);
        card.style.opacity = String(alpha);
        card.style.transform = reducedQuery.matches
          ? (offset === 0 ? 'translate3d(0,0,0)' : 'translate3d(0,0,0) scale(0.96)')
          : `translate3d(0, ${y}px, 0) perspective(900px) rotateX(${rotX}deg) scale(${scale.toFixed(3)})`;
        card.classList.toggle('is-deck-front', offset === 0);
        card.classList.toggle('is-deck-behind', offset > 0);
      });
      syncCharterPressed();
      if (deckCount) {
        const activeTitle = cards[activeIdx]?.querySelector('h3')?.textContent?.trim() || '';
        const visibleCount = `${String(activeIdx + 1).padStart(2, '0')} / ${String(n).padStart(2, '0')}`;
        deckCount.textContent = '';
        const visSpan = document.createElement('span');
        visSpan.setAttribute('aria-hidden', 'true');
        visSpan.textContent = visibleCount;
        const srSpan = document.createElement('span');
        srSpan.className = 'sr-only';
        srSpan.textContent = activeTitle
          ? `Pillar ${activeIdx + 1} of ${n}: ${activeTitle}`
          : `Pillar ${activeIdx + 1} of ${n}`;
        deckCount.append(visSpan, srSpan);
      }
      if (deckDots) {
        deckDots.querySelectorAll('.deck-dot').forEach((d, idx) => {
          d.classList.toggle('is-active', idx === activeIdx);
          d.setAttribute('aria-selected', String(idx === activeIdx));
        });
      }
    }

    function setDeckIndex(idx) {
      const n = cards.length;
      activeIdx = ((idx % n) + n) % n;
      applyDeckLayout();
    }

    function activateCharterCard(card, idx) {
      if (isDeck) {
        setDeckIndex(idx === activeIdx ? activeIdx + 1 : idx);
      } else {
        const nextPinned = !card.classList.contains('is-pinned');
        cards.forEach((c) => {
          const pinned = c === card && nextPinned;
          c.classList.toggle('is-pinned', pinned);
          c.setAttribute('aria-pressed', String(pinned));
        });
      }
    }

    cards.forEach((card, idx) => {
      card.addEventListener('click', () => activateCharterCard(card, idx));
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          activateCharterCard(card, idx);
        }
      });
    });

    if (phase4Section) {
      phase4Section.addEventListener('keydown', (e) => {
        if (!isDeck) return;
        if (e.target instanceof Element && e.target.closest('input, textarea, select')) return;
        if (e.key === 'ArrowLeft') {
          e.preventDefault();
          setDeckIndex(activeIdx - 1);
        } else if (e.key === 'ArrowRight') {
          e.preventDefault();
          setDeckIndex(activeIdx + 1);
        }
      });
    }

    if (deckPrev) deckPrev.addEventListener('click', () => setDeckIndex(activeIdx - 1));
    if (deckNext) deckNext.addEventListener('click', () => setDeckIndex(activeIdx + 1));

    viewBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        isDeck = btn.dataset.charterView === 'deck';
        charterGrid.classList.toggle('is-deck', isDeck);
        deckNav.hidden = !isDeck;
        viewBtns.forEach((b) => {
          const active = b === btn;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-pressed', String(active));
        });
        applyDeckLayout();
        queueRails();
      });
    });
  }
}
