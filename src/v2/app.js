/**
 * Jalan Kita v2 — Zero-Scroll Tabbed & Sliding Panel App Controller
 *
 * Connects:
 *  - Sunlit Toy-Diorama Floating Diamond Klang Valley 3D Engine (src/v2/engine.js)
 *  - Composed Generative Malaysian Music Engine (src/v2/music.js)
 *  - Real Klang Valley Data, 9 Proposals, 6 Plan Chapters, 10 Personas (src/v2/data.js)
 *  - Evidence Drawer & Commute Calculator (src/evidence.js)
 *  - 1200x630 Postcard & 2036 Commuter Pass Exporters (src/postcard.js)
 *  - Desktop Civic Cursor (src/cursor.js)
 */

import { MusicEngine, TRACKS } from './music.js';
import { lazyAmbience } from '../ambience/lazy.js';
import { mountSoundPanel } from '../ambience/panel.js';
import {
  DISTRICTS,
  PROPOSALS,
  PLAN_CHAPTERS,
  PERSONAS,
  TIMELAPSE_PHASES,
  PIN_CATEGORIES,
  PASS_PRIORITIES,
  RACE_PRESETS,
  TIME_OF_DAY_OPTIONS,
  getDistrictById,
  getTimelapsePhaseForYear,
} from './data.js';
import { initCommuteCalculator, initEvidenceDrawer, getCommuteState } from '../evidence.js';
import { exportStagePostcard, exportCommuterPass } from '../postcard.js';
import { initCivicCursor } from '../cursor.js';
import { initHaptics } from './haptics.js';
import { initTabSwipe, initSheetDismiss, initPillScroll } from './swipe.js';

const PINS_KEY = 'jalan-kita-v2-pins';
const WITNESS_KEY = 'jalan-kita-witness-v2';

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

const LEGACY_STAGE_MAP = {
  lane: { tab: 'plan', chapter: 1 },
  'goal-1': { tab: 'plan', chapter: 1 },
  station: { tab: 'plan', chapter: 2 },
  'goal-2': { tab: 'plan', chapter: 2 },
  shared: { tab: 'plan', chapter: 3 },
  'goal-3': { tab: 'plan', chapter: 3 },
  stops: { tab: 'plan', chapter: 4 },
  'stage-stops': { tab: 'plan', chapter: 4 },
  connect: { tab: 'plan', chapter: 5 },
  'phase-4': { tab: 'action' },
  finale: { tab: 'map', district: 'overview' },
};

function loadPins() {
  try {
    const raw = localStorage.getItem(PINS_KEY);
    const arr = raw ? JSON.parse(raw) : [];
    return Array.isArray(arr) ? arr : [];
  } catch (_) {
    return [];
  }
}

function savePins(pins) {
  try {
    localStorage.setItem(PINS_KEY, JSON.stringify(pins));
  } catch (_) {}
}

function initV2App() {
  const $ = (sel) => document.querySelector(sel);
  const canvas = $('#v2-canvas');
  const webglNotice = $('#v2-webgl-notice');
  const webglReload = $('#v2-webgl-reload');
  const perfHud = $('#v2-perf-hud');
  const toastEl = $('#v2-toast');

  const phoneMq = window.matchMedia('(max-width: 780px)');
  const reducedMq = window.matchMedia('(prefers-reduced-motion: reduce)');

  // ── Boot 3D Floating Diamond Engine ───────────────────────────────────────
  // The engine (and with it three.js, ~130 kB gzip) is imported after the UI is built,
  // so the story panel paints first. Until it arrives `engine` is null and every call is guarded.
  let engine = null;

  if (webglReload) {
    webglReload.addEventListener('click', () => window.location.reload());
  }

  // Reusable Evidence Drawer & Desktop Fine-Pointer Cursor
  const evidence = initEvidenceDrawer();
  initCivicCursor();
  initHaptics();
  initTabSwipe();
  initSheetDismiss();
  initPillScroll();
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
    window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}), { once: true });
  }

  // ── Application State ─────────────────────────────────────────────────────
  const state = {
    mainTab: 'map', // 'map' | 'network' | 'plan' | 'studio' | 'action'
    subTab: 'districts',
    drawerOpen: !phoneMq.matches,
    districtId: 'section-13',
    year: 1, // 0 = 2026, 1 = 2036
    layers: Object.fromEntries(PROPOSALS.map((p) => [p.id, Boolean(p.defaultOn)])),
    xray: false,
    splitRatio: null,
    rideBus: false,
    todIndex: 0, // 0 morning, 1 midday, 2 golden, 3 night
    rain: false,
    personaId: null,
    timelapseOn: false,
    timelapsePlaying: false,
    timelapseYear: 2026,
    timelapseRaf: 0,
    timelapseTimer: 0,
    raceRunning: false,
    raceFromId: 'section-13',
    raceToId: 'midvalley-okr',
    pinMode: false,
    pinCat: 'crossing',
    pendingPinPos: null,
    pins: loadPins(),
    chapterIdx: 0,
    studioLoaded: false,
    selectedPriority: PASS_PRIORITIES[0].label,
    witnessed: (() => {
      try { return localStorage.getItem(WITNESS_KEY) === '1'; } catch (_) { return false; }
    })(),
  };

  // ── Toast Helper ──────────────────────────────────────────────────────────
  let toastTimer = 0;
  function showToast(msg) {
    if (!toastEl || !msg) return;
    toastEl.textContent = msg;
    toastEl.hidden = false;
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => { toastEl.hidden = true; }, 3000);
  }

  // ── DOM References ────────────────────────────────────────────────────────
  const mainTabBtns = Array.from(document.querySelectorAll('[data-main-tab]'));
  const subTabBtns = Array.from(document.querySelectorAll('[data-subtab]'));
  const subPanels = Array.from(document.querySelectorAll('[data-subpanel]'));

  const drawerEl = $('#v2-drawer');
  const drawerToggleBtn = $('#v2-drawer-toggle');
  const drawerHandleText = $('#v2-drawer-handle-text');
  const dockEl = $('#v2-dock');
  const planPanel = $('#v2-plan-panel');
  const studioPanel = $('#v2-studio-panel');
  const studioMount = $('#v2-studio-mount');
  const actionPanel = $('#v2-action-panel');
  const networkPanel = $('#v2-network-panel');

  const modeBanner = $('#v2-mode-banner');
  const modeBannerText = $('#v2-mode-banner-text');
  const modeBannerExit = $('#v2-mode-banner-exit');

  const splitCurtain = $('#v2-split-curtain');
  const splitLine = $('#v2-split-line');
  const splitHandle = $('#v2-split-handle');
  const splitExitBtn = $('#v2-split-exit');

  const yearBtns = Array.from(document.querySelectorAll('.v2-year-seg__btn'));
  const dockSplitBtn = $('#v2-dock-split');
  const dockXrayBtn = $('#v2-dock-xray');
  const dockRideBtn = $('#v2-dock-ride');
  const dockTodBtn = $('#v2-dock-tod');
  const dockTodLabel = $('#v2-dock-tod-label');
  const dockRainBtn = $('#v2-dock-rain');
  const dockDiamondBtn = $('#v2-dock-diamond');
  const dockShareBtn = $('#v2-dock-share');

  const musicToggleBtn = $('#v2-music-toggle');
  const musicMenuBtn = $('#v2-music-menu-btn');
  const musicPopover = $('#v2-music-popover');
  const musicPopClose = $('#v2-music-pop-close');
  const musicPopTitle = $('#v2-music-pop-title');
  const musicCaption = $('#v2-music-caption');
  const musicDb = $('#v2-music-db');
  const musicTrackList = $('#v2-track-list');
  const musicVol = $('#v2-music-vol');
  const vizBars = Array.from(document.querySelectorAll('#v2-viz i'));

  const sharePopover = $('#v2-share-popover');
  const sharePopClose = $('#v2-share-pop-close');
  const copyLinkBtn = $('#v2-copy-link-btn');
  const savePostcardBtn = $('#v2-save-postcard-btn');

  // ── Mode Banner Sync ──────────────────────────────────────────────────────
  function syncModeBanner() {
    if (!modeBanner || !modeBannerText) return;
    if (state.mainTab === 'studio' || state.mainTab === 'action' || state.mainTab === 'network') {
      modeBanner.hidden = true;
      return;
    }
    if (state.pinMode) {
      modeBannerText.textContent = 'Pin mode · Click anywhere on the 3D Klang Valley ground';
      modeBanner.hidden = false;
    } else if (state.rideBus) {
      modeBannerText.textContent = 'Riding the 2036 RapidKL bus past the jam';
      modeBanner.hidden = false;
    } else if (state.xray) {
      modeBannerText.textContent = 'Underground X-Ray · Live Dream Transit stations & trains';
      modeBanner.hidden = false;
    } else {
      modeBanner.hidden = true;
    }
  }

  if (modeBannerExit) {
    modeBannerExit.addEventListener('click', () => {
      if (state.pinMode) setPinMode(false);
      else if (state.rideBus) setRideBus(false);
      else if (state.xray) setXray(false);
    });
  }

  // ── Music Player & Visualizer (0% CPU when muted) ─────────────────────────
  let vizRaf = 0;

  function syncMusicUI() {
    const cap = MusicEngine.getMoodCaption();
    const isOn = MusicEngine.isPlaying();
    if (musicToggleBtn) {
      musicToggleBtn.setAttribute('aria-pressed', String(isOn));
      musicToggleBtn.setAttribute('aria-label', isOn ? 'Pause Klang Valley music' : 'Play original Klang Valley music');
    }
    if (musicPopTitle) musicPopTitle.textContent = cap.trackTitle;
    if (musicCaption) musicCaption.textContent = cap.mood;
    if (musicDb) musicDb.textContent = cap.dbLabel;
    if (musicTrackList) {
      musicTrackList.querySelectorAll('[data-track]').forEach((btn) => {
        const active = btn.getAttribute('data-track') === cap.trackId;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-checked', String(active));
      });
    }
    if (isOn && !reducedMq.matches) {
      if (!vizRaf) runVizLoop();
    } else {
      if (vizRaf) { cancelAnimationFrame(vizRaf); vizRaf = 0; }
      const idle = MusicEngine.getVisualizerBars(vizBars.length);
      vizBars.forEach((bar, i) => {
        bar.style.transform = `scaleY(${idle[i] || 0.22})`;
      });
    }
  }

  function runVizLoop() {
    vizRaf = 0;
    if (!MusicEngine.isPlaying() || reducedMq.matches) return;
    const vals = MusicEngine.getVisualizerBars(vizBars.length);
    vizBars.forEach((bar, i) => {
      bar.style.transform = `scaleY(${vals[i] || 0.2})`;
    });
    vizRaf = requestAnimationFrame(runVizLoop);
  }

  function buildMusicTrackList() {
    if (!musicTrackList) return;
    musicTrackList.innerHTML = '';
    TRACKS.forEach((tr) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'v2-track-card';
      btn.setAttribute('role', 'radio');
      btn.setAttribute('data-track', tr.id);
      btn.innerHTML = `
        <div class="v2-track-card__top">
          <span>${tr.title}</span>
          <span class="v2-track-card__bpm">${tr.bpmRange}</span>
        </div>
        <p class="v2-track-card__sub">${tr.subtitle}</p>
      `;
      btn.addEventListener('click', () => {
        MusicEngine.setTrack(tr.id);
        if (!MusicEngine.isPlaying()) MusicEngine.start();
        syncMusicUI();
      });
      musicTrackList.appendChild(btn);
    });
  }

  function setMusicPopover(open) {
    if (!musicPopover || !musicMenuBtn) return;
    musicPopover.hidden = !open;
    musicMenuBtn.setAttribute('aria-expanded', String(open));
    if (open) setSharePopover(false);
  }

  if (musicToggleBtn) {
    musicToggleBtn.addEventListener('click', () => {
      MusicEngine.toggle();
      syncMusicUI();
    });
  }
  if (musicMenuBtn) {
    musicMenuBtn.addEventListener('click', () => {
      setMusicPopover(musicPopover.hidden);
    });
  }
  if (musicPopClose) musicPopClose.addEventListener('click', () => setMusicPopover(false));
  if (musicVol) {
    musicVol.addEventListener('input', () => {
      MusicEngine.setVolume(Number(musicVol.value) / 100);
    });
  }

  // ── Core 3D State Setters ─────────────────────────────────────────────────
  function setDrawerOpen(open) {
    state.drawerOpen = Boolean(open);
    if (drawerEl) drawerEl.classList.toggle('is-collapsed', !state.drawerOpen);
    if (drawerToggleBtn) drawerToggleBtn.setAttribute('aria-expanded', String(state.drawerOpen));
    if (drawerHandleText) {
      drawerHandleText.textContent = state.drawerOpen
        ? 'Hide Panel'
        : 'Explore Klang Valley · 5 Districts · 9 Fixes';
    }
  }

  function setYear(val) {
    clearTimelapse();
    state.year = clamp(Number(val) || 0, 0, 1);
    yearBtns.forEach((b) => {
      const active = Number(b.dataset.year) === (state.year >= 0.5 ? 1 : 0);
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-pressed', String(active));
    });
    if (engine) engine.setYear(state.year);
    MusicEngine.setYearBlend(state.year);
    syncMusicUI();
  }

  function setXray(on) {
    const next = Boolean(on);
    if (next && state.splitRatio !== null) setSplitWipe(null);
    if (next && state.rideBus) setRideBus(false);
    state.xray = next;
    if (dockXrayBtn) dockXrayBtn.setAttribute('aria-pressed', String(next));
    if (engine) engine.setXray(next);
    if (next) MusicEngine.playCue('xray');
    syncModeBanner();
  }

  function setRideBus(on) {
    const next = Boolean(on);
    if (next && state.splitRatio !== null) setSplitWipe(null);
    if (next && state.xray) setXray(false);
    state.rideBus = next;
    if (dockRideBtn) dockRideBtn.setAttribute('aria-pressed', String(next));
    if (engine) engine.setView(next ? 'ride-bus' : 'diamond');
    syncModeBanner();
  }

  // ── Street ambience (shared engine: rain, traffic, mamak, MRT chimes, UI cues). Music is the track player's job here.
  const amb = lazyAmbience(); amb.setMusic(false);
  const ambHost = document.querySelector('.v2-top-right');
  if (ambHost) { const slot = document.createElement('span'); slot.className = 'v2-amb-slot'; ambHost.insertBefore(slot, ambHost.firstChild); mountSoundPanel(slot, amb, { label: 'Ambience', musicRow: false, down: true }); }
  const TAB_ZONE = { map: { zone: 'blvd', station: false, crowd: 0.35, traffic: 0.55 }, plan: { zone: 'P', station: false, crowd: 0.15, traffic: 0.2 }, action: { zone: 'S', station: false, crowd: 0.6, traffic: 0.4 } };
  function syncAmbience() {
    if (state.mainTab === 'studio') return; // the Street Studio drives the scene itself
    const z = TAB_ZONE[state.mainTab] || TAB_ZONE.map, tod = TIME_OF_DAY_OPTIONS[state.todIndex]?.id;
    amb.setScene({ tod: tod === 'midday' ? 'noon' : tod, rain: state.rain ? 1 : 0, lrt: state.mainTab === 'map', cabin: false, altitude: 0.35, ...z });
  }

  function setTimeOfDayById(todId) {
    const idx = TIME_OF_DAY_OPTIONS.findIndex((o) => o.id === todId);
    state.todIndex = idx >= 0 ? idx : 0;
    const cur = TIME_OF_DAY_OPTIONS[state.todIndex];
    if (dockTodLabel) dockTodLabel.textContent = cur.label;
    if (engine) engine.setTimeOfDay(cur.id);
    MusicEngine.setTimeOfDay(cur.id);
    syncAmbience();
    syncMusicUI();
  }

  function setRain(on) {
    state.rain = Boolean(on);
    if (dockRainBtn) dockRainBtn.setAttribute('aria-pressed', String(state.rain));
    if (engine) engine.setRain(state.rain);
    MusicEngine.setRain(state.rain ? 0.75 : 0);
    syncAmbience();
    syncMusicUI();
  }

  function paintSplitLine(ratio) {
    if (!splitLine || !splitHandle) return;
    const px = Math.round(window.innerWidth * ratio);
    splitLine.style.transform = `translateX(${px}px)`;
    splitHandle.setAttribute('aria-valuenow', String(Math.round(ratio * 100)));
  }

  function setSplitWipe(ratio) {
    if (ratio === null || ratio === undefined) {
      state.splitRatio = null;
      if (splitCurtain) splitCurtain.hidden = true;
      if (dockSplitBtn) dockSplitBtn.setAttribute('aria-pressed', 'false');
      if (engine) engine.setSplitWipe(null);
      return;
    }
    if (state.xray) setXray(false);
    if (state.rideBus) setRideBus(false);
    clearTimelapse();
    state.splitRatio = clamp(Number(ratio), 0.08, 0.92);
    if (splitCurtain) splitCurtain.hidden = false;
    if (dockSplitBtn) dockSplitBtn.setAttribute('aria-pressed', 'true');
    paintSplitLine(state.splitRatio);
    if (engine) engine.setSplitWipe(state.splitRatio);
    MusicEngine.setYearBlend(1 - state.splitRatio);
  }

  // Draggable + Keyboard Split Wipe
  if (splitHandle) {
    let draggingSplit = false;
    const onMove = (clientX) => {
      const r = clamp(clientX / Math.max(1, window.innerWidth), 0.08, 0.92);
      setSplitWipe(r);
    };
    splitHandle.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      draggingSplit = true;
      splitHandle.setPointerCapture(e.pointerId);
      onMove(e.clientX);
    });
    splitHandle.addEventListener('pointermove', (e) => {
      if (draggingSplit) onMove(e.clientX);
    });
    const endDrag = () => { draggingSplit = false; };
    splitHandle.addEventListener('pointerup', endDrag);
    splitHandle.addEventListener('pointercancel', endDrag);
    splitHandle.addEventListener('keydown', (e) => {
      if (state.splitRatio === null) return;
      if (e.key === 'ArrowLeft') { e.preventDefault(); setSplitWipe(state.splitRatio - 0.05); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); setSplitWipe(state.splitRatio + 0.05); }
      else if (e.key === 'Escape') { e.preventDefault(); setSplitWipe(null); }
    });
  }
  if (splitExitBtn) splitExitBtn.addEventListener('click', () => setSplitWipe(null));
  window.addEventListener('resize', () => {
    if (state.splitRatio !== null) paintSplitLine(state.splitRatio);
  });

  // ── Main 4-Tab Router ─────────────────────────────────────────────────────
  // Fly the 3D map through a list of district ids (used by the network journey planner).
  let tourTimer = 0;
  function flyTour(ids) {
    clearTimeout(tourTimer);
    setMainTab('map');
    let i = 0;
    const step = () => { if (state.mainTab !== 'map' || i >= ids.length) return; selectDistrict(ids[i++]); tourTimer = setTimeout(step, 4200); };
    step();
  }
  function setMainTab(tabId) {
    // The plan and the street builder have their own pages now.
    if (tabId === 'plan') { window.location.href = '/jalan-kita'; return; }
    if (tabId === 'studio') { window.location.href = './play'; return; }
    if (tabId !== 'map') clearTimeout(tourTimer);
    const valid = ['map', 'network', 'plan', 'studio', 'action'].includes(tabId) ? tabId : 'map';
    const prevTab = state.mainTab;
    state.mainTab = valid;
    document.body.dataset.activeTab = valid;
    syncAmbience();
    setMusicPopover(false);
    setSharePopover(false);

    if (prevTab === 'plan' && valid !== 'plan' && state.xray) {
      setXray(false);
    }
    if ((valid === 'studio' || valid === 'action') && state.xray) {
      setXray(false);
    }

    mainTabBtns.forEach((btn) => {
      const active = btn.dataset.mainTab === valid;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', String(active));
    });

    if (drawerEl) drawerEl.hidden = valid !== 'map';
    if (dockEl) dockEl.hidden = valid !== 'map';
    if (planPanel) planPanel.hidden = valid !== 'plan';
    if (studioPanel) studioPanel.hidden = valid !== 'studio';
    if (actionPanel) actionPanel.hidden = valid !== 'action';
    if (networkPanel) networkPanel.hidden = valid !== 'network';

    if (valid !== 'map') {
      if (state.pinMode) setPinMode(false);
      if (state.splitRatio !== null) setSplitWipe(null);
      if (state.rideBus) setRideBus(false);
    }
    syncModeBanner();

    if (valid === 'network') {
      if (engine && engine.setPaused) engine.setPaused(true);
      if (state.builder && state.builder.setActive) state.builder.setActive(false);
      if (networkPanel && !state.network) {
        state.network = 'loading';
        import('../transit/network.js').then((m) => { state.network = m.mountNetwork(networkPanel, { onOpenMap: (sid) => { setMainTab('map'); selectDistrict(m.DISTRICT_OF[sid] || 'section-13'); }, onTour: (ids) => flyTour(ids) }); if (state.mainTab !== 'network') state.network.setActive(false); }).catch(() => { state.network = null; networkPanel.innerHTML = '<p class="v2-studio__loading">The network diagram could not load.</p>'; });
      } else if (state.network && state.network.setActive) state.network.setActive(true);
    } else if (state.network && state.network.setActive) state.network.setActive(false);

    if (valid === 'studio') {
      if (engine && engine.setPaused) engine.setPaused(true);
      if (studioMount && !state.studioLoaded) {
        state.studioLoaded = true;
        import('../builder/mount.js')
          .then((m) => { studioMount.innerHTML = ''; state.builder = m.mountBuilder(studioMount); })
          .catch(() => { studioMount.innerHTML = '<p class="v2-studio__loading">The builder could not load. <a href="./play.html">Open it on its own page</a>.</p>'; state.studioLoaded = false; });
      }
      if (state.builder && state.builder.setActive) state.builder.setActive(true);
    } else if (valid !== 'network') {
      if (engine && engine.setPaused) engine.setPaused(false);
      if (state.builder && state.builder.setActive) state.builder.setActive(false);
    }

    if (valid === 'plan') {
      renderPlanChapter(state.chapterIdx);
    } else if (valid === 'action') {
      if (state.xray) setXray(false);
      if (engine) engine.resetDiamondView();
      setYear(1);
      syncActionPassSummary();
    }
  }

  mainTabBtns.forEach((btn) => {
    btn.addEventListener('click', () => setMainTab(btn.dataset.mainTab));
  });

  // ── Sub-Tab Router Inside Klang Valley Panel ──────────────────────────────
  function setSubTab(subId) {
    state.subTab = subId;
    subTabBtns.forEach((b) => {
      const active = b.dataset.subtab === subId;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-selected', String(active));
    });
    subPanels.forEach((p) => {
      p.hidden = p.dataset.subpanel !== subId;
    });
    if (subId !== 'pins' && state.pinMode) setPinMode(false);
  }

  subTabBtns.forEach((b) => b.addEventListener('click', () => setSubTab(b.dataset.subtab)));
  if (drawerToggleBtn) drawerToggleBtn.addEventListener('click', () => setDrawerOpen(!state.drawerOpen));

  // ── Sub-Tab 1: 5 Real Malaysian Districts ─────────────────────────────────
  const distPillsEl = $('#v2-district-pills');
  const distCardEl = $('#v2-district-card');
  const distResetBtn = $('#v2-dist-reset');

  function selectDistrict(id, { fly = true } = {}) {
    const d = getDistrictById(id) || DISTRICTS[0];
    state.districtId = d.id;
    if (distPillsEl) {
      distPillsEl.querySelectorAll('.v2-dist-pill').forEach((p) => {
        p.classList.toggle('is-active', p.dataset.district === d.id);
      });
    }
    if (fly && engine) {
      if (state.rideBus) setRideBus(false);
      engine.flyToDistrict(d.id);
      MusicEngine.playCue('fly');
    }
    if (!distCardEl) return;
    const isSentral = d.id === 'kl-sentral';
    distCardEl.innerHTML = `
      <span class="v2-district-card__tag">${d.malayTag}</span>
      <h3 class="v2-district-card__title">${d.name}</h3>
      <p class="v2-district-card__sub">${d.subtitle}</p>
      <div class="v2-compare-box">
        <div class="v2-compare-row v2-compare-row--2026">
          <strong>2026 · Today</strong>
          ${d.before2026}
        </div>
        <div class="v2-compare-row v2-compare-row--2036">
          <strong>2036 · Jalan Kita</strong>
          ${d.after2036}
        </div>
      </div>
      <div class="v2-metric-list">
        <div class="v2-metric-chip"><span>Commute</span>${d.metrics.commute}</div>
        <div class="v2-metric-chip"><span>Noise</span>${d.metrics.noise}</div>
        <div class="v2-metric-chip"><span>Shade</span>${d.metrics.shade}</div>
        <div class="v2-metric-chip"><span>Safety</span>${d.metrics.safety}</div>
      </div>
      <div class="v2-fieldnote">
        <span class="v2-fieldnote__place">Field Note · ${d.fieldNote.place}</span>
        <blockquote>${d.fieldNote.quote}</blockquote>
      </div>
      <div class="v2-district-card__actions">
        ${isSentral ? `<button type="button" class="v2-btn v2-btn--teal v2-btn--sm" id="v2-dist-xray-btn">${state.xray ? 'Exit Underground X-Ray' : 'X-Ray Underground'}</button>` : ''}
        <button type="button" class="v2-mini-btn" data-dist-evidence="${d.evidenceId}">Sources &amp; math</button>
      </div>
    `;
    const xrayBtn = distCardEl.querySelector('#v2-dist-xray-btn');
    if (xrayBtn) {
      xrayBtn.addEventListener('click', () => {
        setXray(!state.xray);
        xrayBtn.textContent = state.xray ? 'Exit Underground X-Ray' : 'X-Ray Underground';
      });
    }
    const evBtn = distCardEl.querySelector('[data-dist-evidence]');
    if (evBtn) {
      evBtn.addEventListener('click', () => evidence.open(d.evidenceId));
    }
  }

  function buildDistrictsUI() {
    if (!distPillsEl) return;
    distPillsEl.innerHTML = '';
    DISTRICTS.forEach((d) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'v2-dist-pill';
      btn.dataset.district = d.id;
      btn.style.setProperty('--pill-color', d.badgeColor);
      btn.innerHTML = `<i aria-hidden="true"></i><span>${d.shortName}</span>`;
      btn.addEventListener('click', () => selectDistrict(d.id, { fly: true }));
      distPillsEl.appendChild(btn);
    });
    selectDistrict(state.districtId, { fly: false });
  }

  if (distResetBtn) {
    distResetBtn.addEventListener('click', () => {
      if (state.rideBus) setRideBus(false);
      if (engine) engine.resetDiamondView();
      MusicEngine.playCue('fly');
    });
  }

  // ── Sub-Tab 2: 9 Live Toggleable Proposals ────────────────────────────────
  const propSigEl = $('#v2-prop-signature');
  const propSupEl = $('#v2-prop-supporting');
  const propAllOnBtn = $('#v2-prop-all-on');
  const propAllOffBtn = $('#v2-prop-all-off');

  function syncLayersToEngine() {
    if (engine) engine.setLayers(state.layers);
    document.querySelectorAll('[data-prop-id]').forEach((btn) => {
      const id = btn.getAttribute('data-prop-id');
      btn.setAttribute('aria-pressed', String(Boolean(state.layers[id])));
    });
    renderMapLegend();
  }

  // On-map legend of the proposals currently switched on
  const legendEl = document.createElement('aside');
  legendEl.className = 'v2-legend';
  legendEl.setAttribute('aria-label', 'Map legend');
  legendEl.innerHTML = '<button type="button" class="v2-legend__head" aria-expanded="true"><span>Legend</span><span class="v2-legend__count"></span></button><ul class="v2-legend__list"></ul>';
  document.body.appendChild(legendEl);
  const legendHead = legendEl.querySelector('.v2-legend__head');
  legendHead.addEventListener('click', () => {
    const c = legendEl.classList.toggle('is-collapsed');
    legendHead.setAttribute('aria-expanded', String(!c));
  });
  if (window.matchMedia('(max-width: 780px)').matches) { legendEl.classList.add('is-collapsed'); legendHead.setAttribute('aria-expanded', 'false'); }
  function renderMapLegend() {
    const on = PROPOSALS.filter((p) => state.layers[p.id]);
    legendEl.querySelector('.v2-legend__count').textContent = `${on.length}/${PROPOSALS.length}`;
    legendEl.querySelector('.v2-legend__list').innerHTML = on.length
      ? on.map((p) => `<li style="--c:${p.color}"><i aria-hidden="true"></i>${p.id === 'dreamTransit' ? 'Dream Transit' : p.label}</li>`).join('')
      : '<li class="is-empty">2026 as it is today</li>';
  }

  function buildProposalsUI() {
    renderMapLegend();
    if (!propSigEl || !propSupEl) return;
    propSigEl.innerHTML = '';
    propSupEl.innerHTML = '';
    PROPOSALS.forEach((p) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'v2-prop-btn';
      btn.setAttribute('data-prop-id', p.id);
      btn.setAttribute('aria-pressed', String(Boolean(state.layers[p.id])));
      btn.style.setProperty('--prop-color', p.color);
      const label = p.id === 'dreamTransit' ? 'Dream Transit underground network' : p.label;
      btn.innerHTML = `
        <span class="v2-prop-dot" aria-hidden="true"></span>
        <span class="v2-prop-copy">
          <span class="v2-prop-top">
            <span class="v2-prop-name">${label}</span>
            <span class="v2-prop-tag">${p.goalBadge}</span>
          </span>
          <p class="v2-prop-desc">${p.impact}</p>
        </span>
        <span class="v2-prop-switch" aria-hidden="true"></span>
      `;
      btn.addEventListener('click', () => {
        const next = !state.layers[p.id];
        state.layers[p.id] = next;
        if (state.year < 0.5 && next) setYear(1);
        syncLayersToEngine();
        MusicEngine.playCue(next ? 'layer-on' : 'layer-off');
        if (p.id === 'dreamTransit' && next && !state.xray) {
          showToast('Tip: tap X-Ray in the bottom dock to see Dream Transit underground.');
        }
      });
      (p.group === 'signature' ? propSigEl : propSupEl).appendChild(btn);
    });
  }

  if (propAllOnBtn) {
    propAllOnBtn.addEventListener('click', () => {
      PROPOSALS.forEach((p) => { state.layers[p.id] = true; });
      setYear(1);
      syncLayersToEngine();
      MusicEngine.playCue('layer-on');
    });
  }
  if (propAllOffBtn) {
    propAllOffBtn.addEventListener('click', () => {
      PROPOSALS.forEach((p) => { state.layers[p.id] = false; });
      setYear(0);
      syncLayersToEngine();
      MusicEngine.playCue('layer-off');
    });
  }

  // ── Sub-Tab 3: 10 Malaysian Fairness Personas ─────────────────────────────
  const personaGridEl = $('#v2-persona-grid');
  const personaCardEl = $('#v2-persona-card');
  const personaClearBtn = $('#v2-persona-clear');

  function selectPersona(id) {
    state.personaId = id;
    if (engine) engine.setPersona(id);
    if (personaClearBtn) personaClearBtn.hidden = !id;
    if (personaGridEl) {
      personaGridEl.querySelectorAll('.v2-persona-chip').forEach((c) => {
        c.classList.toggle('is-active', c.dataset.persona === id);
      });
    }
    if (!personaCardEl) return;
    const p = PERSONAS.find((item) => item.id === id) || PERSONAS[0];
    personaCardEl.innerHTML = `
      <h3>${p.name}</h3>
      <p class="v2-persona-card__role">${p.role}</p>
      <div class="v2-compare-box">
        <div class="v2-compare-row v2-compare-row--2026">
          <strong>2026 · Today</strong>
          ${p.before2026.summary}
        </div>
        <div class="v2-compare-row v2-compare-row--2036">
          <strong>2036 · Gain</strong>
          ${p.gain}
        </div>
      </div>
      <div class="v2-tradeoff-box">${p.tradeoff}</div>
    `;
    if (id && engine) {
      engine.flyToDistrict(p.districtId);
      MusicEngine.playCue('fly');
    }
  }

  function buildPersonasUI() {
    if (!personaGridEl) return;
    personaGridEl.innerHTML = '';
    PERSONAS.forEach((p) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'v2-persona-chip';
      btn.dataset.persona = p.id;
      btn.textContent = p.name;
      btn.addEventListener('click', () => selectPersona(p.id));
      personaGridEl.appendChild(btn);
    });
    selectPersona(null);
  }

  if (personaClearBtn) {
    personaClearBtn.addEventListener('click', () => selectPersona(null));
  }

  // ── Sub-Tab 4: Decade Build (2026 -> 2036) ────────────────────────────────
  const tlYearEl = $('#v2-tl-year');
  const tlPlayBtn = $('#v2-tl-play');
  const tlRange = $('#v2-tl-range');
  const tlCardEl = $('#v2-tl-card');
  const tlResetBtn = $('#v2-tl-reset');

  function renderTimelapseCard(year) {
    const m = getTimelapsePhaseForYear(year);
    if (!m || !tlCardEl) return;
    tlCardEl.style.setProperty('--tl-accent', m.accent);
    tlCardEl.innerHTML = `
      <span class="v2-tl-card__span">${m.spanLabel}</span>
      <h3>${m.title}</h3>
      <p>${m.summary}</p>
    `;
  }

  function stopTimelapsePlay() {
    state.timelapsePlaying = false;
    if (state.timelapseRaf) { cancelAnimationFrame(state.timelapseRaf); state.timelapseRaf = 0; }
    if (state.timelapseTimer) { clearInterval(state.timelapseTimer); state.timelapseTimer = 0; }
    if (tlPlayBtn) {
      tlPlayBtn.setAttribute('aria-pressed', 'false');
      tlPlayBtn.textContent = 'Play 10-yr build';
    }
  }

  function clearTimelapse() {
    stopTimelapsePlay();
    if (!state.timelapseOn) return;
    state.timelapseOn = false;
    if (engine) engine.setTimelapseYear(null);
  }

  function setTimelapseYear(year) {
    const y = clamp(Number(year) || 2026, 2026, 2036);
    state.timelapseOn = true;
    state.timelapseYear = y;
    if (tlYearEl) tlYearEl.textContent = y.toFixed(1).replace(/\.0$/, '');
    if (tlRange) tlRange.value = y.toFixed(1);
    renderTimelapseCard(y);
    if (engine) engine.setTimelapseYear(y);
    MusicEngine.setYearBlend((y - 2026) / 10);
    syncMusicUI();
  }

  function toggleTimelapsePlay() {
    if (state.timelapsePlaying) {
      stopTimelapsePlay();
      return;
    }
    if (state.splitRatio !== null) setSplitWipe(null);
    if (state.timelapseYear >= 2035.9) setTimelapseYear(2026);
    state.timelapsePlaying = true;
    if (tlPlayBtn) {
      tlPlayBtn.setAttribute('aria-pressed', 'true');
      tlPlayBtn.textContent = 'Pause build';
    }
    if (reducedMq.matches) {
      state.timelapseTimer = window.setInterval(() => {
        if (!state.timelapsePlaying) return;
        const next = Math.min(2036, Math.floor(state.timelapseYear) + 1);
        setTimelapseYear(next);
        if (next >= 2036) stopTimelapsePlay();
      }, 1100);
      return;
    }
    let lastT = performance.now();
    const step = (now) => {
      state.timelapseRaf = 0;
      if (!state.timelapsePlaying) return;
      const dt = Math.min(120, now - lastT);
      lastT = now;
      const next = Math.min(2036, state.timelapseYear + (dt / 26000) * 10);
      setTimelapseYear(next);
      if (next >= 2036) stopTimelapsePlay();
      else state.timelapseRaf = requestAnimationFrame(step);
    };
    state.timelapseRaf = requestAnimationFrame(step);
  }

  if (tlPlayBtn) tlPlayBtn.addEventListener('click', toggleTimelapsePlay);
  if (tlRange) {
    tlRange.addEventListener('input', () => {
      stopTimelapsePlay();
      setTimelapseYear(Number(tlRange.value));
    });
  }
  if (tlResetBtn) {
    tlResetBtn.addEventListener('click', () => {
      clearTimelapse();
      if (tlYearEl) tlYearEl.textContent = '2026';
      if (tlRange) tlRange.value = '2026';
      renderTimelapseCard(2026);
    });
  }
  document.querySelectorAll('[data-tl-jump]').forEach((b) => {
    b.addEventListener('click', () => {
      stopTimelapsePlay();
      setTimelapseYear(Number(b.dataset.tlJump));
    });
  });
  renderTimelapseCard(2026);

  // ── Sub-Tab 5: Live 3D Commute Race ───────────────────────────────────────
  const racePresetsEl = $('#v2-race-presets');
  const raceFromSel = $('#v2-race-from');
  const raceToSel = $('#v2-race-to');
  const raceStartBtn = $('#v2-race-start');
  const raceStopBtn = $('#v2-race-stop');
  const raceMin26 = $('#v2-race-min26');
  const raceMin36 = $('#v2-race-min36');
  const raceBar26 = $('#v2-race-bar26');
  const raceBar36 = $('#v2-race-bar36');
  const raceResult = $('#v2-race-result');
  const raceCost = $('#v2-race-cost');

  function updateRaceBoard(info) {
    if (!info) return;
    if (raceBar26) raceBar26.style.transform = `scaleX(${clamp(info.progress2026 || 0, 0, 1)})`;
    if (raceBar36) raceBar36.style.transform = `scaleX(${clamp(info.progress2036 || 0, 0, 1)})`;
    if (raceMin26) raceMin26.textContent = `${Math.round(info.min2026 || 0)} min`;
    if (raceMin36) raceMin36.textContent = `${Math.round(info.min2036 || 0)} min`;
    if (raceResult) {
      if (info.done) {
        const saved = Math.max(1, Math.round(info.savedMin || 18));
        raceResult.textContent = `2036 arrived ${saved} min earlier (~${Math.round((saved * 2 * 230) / 60)} hrs/yr back*)`;
        state.raceRunning = false;
      } else {
        raceResult.textContent = 'Racing live across Federal Highway (2026 Red vs 2036 Cobalt)...';
      }
    }
  }

  function stopRace() {
    state.raceRunning = false;
    if (engine) engine.stopRace();
    if (raceStopBtn) raceStopBtn.hidden = true;
  }

  function startRace() {
    if (state.raceFromId === state.raceToId) {
      showToast('Pick two different districts to race 2026 vs 2036.');
      return;
    }
    clearTimelapse();
    if (state.rideBus) setRideBus(false);
    if (state.splitRatio !== null) setSplitWipe(null);
    const pr = RACE_PRESETS.find((x) => x.fromId === state.raceFromId && x.toId === state.raceToId);
    if (raceCost) {
      raceCost.textContent = pr
        ? pr.costNote
        : 'Illustrative corridor model: My50 pass (RM 50/mo) vs ~RM 320–550/mo fuel, tolls & city parking.';
    }
    state.raceRunning = true;
    if (raceStopBtn) raceStopBtn.hidden = false;
    MusicEngine.playCue('race');
    if (engine) {
      engine.startRace({
        fromId: state.raceFromId,
        toId: state.raceToId,
        onUpdate: updateRaceBoard,
      });
    }
  }

  function buildRaceUI() {
    if (racePresetsEl) {
      racePresetsEl.innerHTML = '';
      RACE_PRESETS.forEach((pr, idx) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `v2-race-preset${idx === 0 ? ' is-active' : ''}`;
        btn.textContent = pr.label;
        btn.addEventListener('click', () => {
          state.raceFromId = pr.fromId;
          state.raceToId = pr.toId;
          if (raceFromSel) raceFromSel.value = pr.fromId;
          if (raceToSel) raceToSel.value = pr.toId;
          racePresetsEl.querySelectorAll('button').forEach((b) => b.classList.toggle('is-active', b === btn));
          startRace();
        });
        racePresetsEl.appendChild(btn);
      });
    }
    if (raceFromSel && raceToSel) {
      raceFromSel.innerHTML = '';
      raceToSel.innerHTML = '';
      DISTRICTS.forEach((d) => {
        const o1 = document.createElement('option');
        o1.value = d.id;
        o1.textContent = d.name;
        raceFromSel.appendChild(o1);
        const o2 = document.createElement('option');
        o2.value = d.id;
        o2.textContent = d.name;
        raceToSel.appendChild(o2);
      });
      raceFromSel.value = state.raceFromId;
      raceToSel.value = state.raceToId;
      raceFromSel.addEventListener('change', () => { state.raceFromId = raceFromSel.value; });
      raceToSel.addEventListener('change', () => { state.raceToId = raceToSel.value; });
    }
  }

  if (raceStartBtn) raceStartBtn.addEventListener('click', startRace);
  if (raceStopBtn) raceStopBtn.addEventListener('click', stopRace);

  // ── Sub-Tab 6: Anonymous Civic Pins ───────────────────────────────────────
  const pinCatsEl = $('#v2-pin-cats');
  const pinModeBtn = $('#v2-pin-mode-btn');
  const pinForm = $('#v2-pin-form');
  const pinNoteInput = $('#v2-pin-note');
  const pinCancelBtn = $('#v2-pin-cancel');
  const pinListEl = $('#v2-pin-list');
  const pinCountEl = $('#v2-pin-count');

  function setPinMode(on) {
    state.pinMode = Boolean(on);
    if (canvas) canvas.classList.toggle('is-pinning', state.pinMode);
    if (pinModeBtn) pinModeBtn.setAttribute('aria-pressed', String(state.pinMode));
    if (!state.pinMode && pinForm) {
      pinForm.hidden = true;
      state.pendingPinPos = null;
    }
    syncModeBanner();
  }

  function renderPinList() {
    if (pinCountEl) pinCountEl.textContent = `${state.pins.length} ${state.pins.length === 1 ? 'pin' : 'pins'}`;
    if (engine) engine.setPins(state.pins);
    if (!pinListEl) return;
    pinListEl.innerHTML = '';
    if (!state.pins.length) {
      pinListEl.innerHTML = '<p class="v2-subpanel__note">No pins saved on this device yet.</p>';
      return;
    }
    state.pins.forEach((pin, idx) => {
      const cat = PIN_CATEGORIES.find((c) => c.id === pin.category) || PIN_CATEGORIES[0];
      const row = document.createElement('div');
      row.className = 'v2-pin-item';
      row.innerHTML = `
        <div>
          <strong>${cat.label}</strong>
          <div>${pin.note || 'Flagged on Klang Valley island'}</div>
        </div>
        <button type="button" class="v2-pin-item__del" aria-label="Remove pin">&times;</button>
      `;
      row.querySelector('.v2-pin-item__del').addEventListener('click', () => {
        state.pins.splice(idx, 1);
        savePins(state.pins);
        renderPinList();
      });
      pinListEl.appendChild(row);
    });
  }

  function buildPinsUI() {
    if (pinCatsEl) {
      pinCatsEl.innerHTML = '';
      PIN_CATEGORIES.forEach((cat) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = `v2-pin-cat${cat.id === state.pinCat ? ' is-active' : ''}`;
        b.textContent = cat.shortLabel;
        b.addEventListener('click', () => {
          state.pinCat = cat.id;
          pinCatsEl.querySelectorAll('button').forEach((x) => x.classList.toggle('is-active', x === b));
        });
        pinCatsEl.appendChild(b);
      });
    }
    renderPinList();
  }

  if (pinModeBtn) {
    pinModeBtn.addEventListener('click', () => {
      setPinMode(!state.pinMode);
      if (state.pinMode && phoneMq.matches) setDrawerOpen(false);
    });
  }
  if (pinCancelBtn) pinCancelBtn.addEventListener('click', () => setPinMode(false));
  if (pinForm) {
    pinForm.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!state.pendingPinPos) return;
      const cat = PIN_CATEGORIES.find((c) => c.id === state.pinCat) || PIN_CATEGORIES[0];
      state.pins.push({
        id: Date.now(),
        category: cat.id,
        color: cat.color,
        x: state.pendingPinPos.x,
        z: state.pendingPinPos.z,
        note: (pinNoteInput ? pinNoteInput.value.trim() : '').slice(0, 90),
      });
      savePins(state.pins);
      if (pinNoteInput) pinNoteInput.value = '';
      setPinMode(false);
      renderPinList();
      MusicEngine.playCue('layer-on');
      showToast('Civic pin saved locally on this device.');
    });
  }

  // ── TAB 2: The Plan — Zero-Scroll 6-Chapter Sliding Deck ──────────────────
  const planPillsEl = $('#v2-plan-pills');
  const planBodyEl = $('#v2-plan-body');
  const planCounterEl = $('#v2-plan-counter');
  const planPrevBtn = $('#v2-plan-prev');
  const planNextBtn = $('#v2-plan-next');
  const planToMapBtn = $('#v2-plan-to-map');

  function renderPlanChapter(index) {
    const idx = clamp(index, 0, PLAN_CHAPTERS.length - 1);
    state.chapterIdx = idx;
    const ch = PLAN_CHAPTERS[idx];
    if (!ch) return;

    if (planPillsEl) {
      planPillsEl.querySelectorAll('.v2-plan-pill').forEach((p, i) => {
        p.classList.toggle('is-active', i === idx);
        p.setAttribute('aria-selected', String(i === idx));
      });
    }
    if (planCounterEl) planCounterEl.textContent = `${idx + 1} / ${PLAN_CHAPTERS.length}`;
    updateCommuteLine(idx);
    if (planPrevBtn) planPrevBtn.disabled = idx === 0;
    if (planNextBtn) planNextBtn.textContent = idx === PLAN_CHAPTERS.length - 1 ? 'Take Action →' : 'Next →';

    // Drive the live Floating Diamond behind The Plan!
    if (engine) {
      if (ch.districtId === 'overview') engine.resetDiamondView();
      else engine.flyToDistrict(ch.districtId);

      // Chapter 3 (Goal 2: KL Sentral Dream Transit) turns on Live X-Ray!
      const wantXray = ch.id === 'goal-2-stations';
      setXray(wantXray);

      if (ch.triggerTimelapse) {
        setTimelapseYear(2031);
      } else {
        clearTimelapse();
        setYear(ch.yearTarget);
      }
      if (Array.isArray(ch.highlightLayers)) {
        PROPOSALS.forEach((p) => {
          state.layers[p.id] = ch.highlightLayers.includes(p.id);
        });
        syncLayersToEngine();
      }
    }
    MusicEngine.playCue('fly');

    if (!planBodyEl) return;
    const statsHtml = Array.isArray(ch.stats)
      ? `<div class="v2-plan__stats">${ch.stats.map((s) => `
          <div class="v2-plan__stat">
            <span>${s.label}</span>
            <strong>${s.value === 'Cutaway rim' ? 'Live X-Ray' : s.value}</strong>
            <small>${s.sub}</small>
          </div>`).join('')}</div>`
      : '';

    const quoteCalloutHtml = ch.quoteCallout ? `<div class="v2-plan__quote">${ch.quoteCallout}</div>` : '';

    const fieldNoteHtml = ch.fieldNote
      ? `<div class="v2-fieldnote">
          <span class="v2-fieldnote__place">Field Note · ${ch.fieldNote.place}</span>
          <blockquote>${ch.fieldNote.quote}</blockquote>
        </div>`
      : '';

    const bulletsHtml = Array.isArray(ch.bullets)
      ? `<ul class="v2-plan__bullets">${ch.bullets.map((b) => `<li>${b.replace('front cliff edge of the Floating Diamond:', 'X-Ray underground view of the Floating Diamond:')}</li>`).join('')}</ul>`
      : '';

    const promiseHtml = Array.isArray(ch.promiseSteps)
      ? `<p class="v2-plan__lead"><strong>${ch.promiseIntro || ''}</strong></p>
         <div class="v2-promise-list">${ch.promiseSteps.map((s) => `
           <div class="v2-promise-step"><strong>${s.span}</strong>${s.body}</div>`).join('')}
         </div>
         ${ch.creed ? `<div class="v2-fieldnote"><span class="v2-fieldnote__place">${ch.creed.sign}</span><blockquote>${ch.creed.quote}</blockquote></div>` : ''}`
      : '';

    const bridgesHtml = Array.isArray(ch.ctaBridges)
      ? `<div class="v2-district-card__actions">
           <button type="button" class="v2-btn v2-btn--primary v2-btn--sm" data-plan-jump="studio">Build Your Own 36 m Street &rarr;</button>
           <button type="button" class="v2-btn v2-btn--emerald v2-btn--sm" data-plan-jump="action">Take Action &amp; Commuter Pass &rarr;</button>
         </div>`
      : '';

    planBodyEl.innerHTML = `
      <span class="v2-eyebrow">${ch.number} · ${ch.kicker}</span>
      <h2 class="v2-plan__title">${ch.title}</h2>
      <p class="v2-plan__lead">${ch.lead}</p>
      ${statsHtml}
      ${quoteCalloutHtml}
      ${ch.hasCalculator ? '<div id="v2-plan-calc-mount"></div>' : ''}
      ${fieldNoteHtml}
      ${bulletsHtml}
      ${promiseHtml}
      ${bridgesHtml}
      <div class="v2-mt-sm">
        <button type="button" class="v2-mini-btn" id="v2-plan-ev-btn">Sources &amp; math (${ch.badge})</button>
      </div>
    `;

    if (ch.hasCalculator) {
      const mount = planBodyEl.querySelector('#v2-plan-calc-mount');
      if (mount) {
        initCommuteCalculator(mount, {
          onChange() { syncActionPassSummary(); },
        });
      }
    }
    const evBtn = planBodyEl.querySelector('#v2-plan-ev-btn');
    if (evBtn) evBtn.addEventListener('click', () => evidence.open(ch.evidenceId));
    planBodyEl.querySelectorAll('[data-plan-jump]').forEach((b) => {
      b.addEventListener('click', () => setMainTab(b.getAttribute('data-plan-jump')));
    });
    planBodyEl.scrollTop = 0;
  }

  // Commute Line: the plan as one transit line, chapters as stations, "Build yours" as the terminus.
  let lineEl = null;
  function buildCommuteLine() {
    const head = document.querySelector('.v2-plan__head');
    if (!head || lineEl) return;
    lineEl = document.createElement('div');
    lineEl.className = 'v2-cline';
    lineEl.innerHTML = `<div class="v2-cline__now" aria-live="polite"><span class="v2-cline__kicker">[ now at ]</span><b class="v2-cline__name"></b><span class="v2-cline__next"></span></div>
      <ol class="v2-cline__track"><span class="v2-cline__bar" aria-hidden="true"><i class="v2-cline__fill"></i></span>${PLAN_CHAPTERS.map((c, i) => `<li><button type="button" class="v2-cline__stop" data-i="${i}" aria-label="${c.title}"><i></i><span>${c.number}</span></button></li>`).join('')}<li><button type="button" class="v2-cline__stop v2-cline__stop--end" data-i="end" aria-label="Build your own street"><i></i><span>Build</span></button></li></ol>`;
    head.after(lineEl);
    lineEl.addEventListener('click', (e) => {
      const b = e.target.closest('.v2-cline__stop');
      if (!b) return;
      if (b.dataset.i === 'end') setMainTab('studio'); else renderPlanChapter(+b.dataset.i);
    });
  }
  function updateCommuteLine(idx) {
    if (!lineEl) return;
    const n = PLAN_CHAPTERS.length;
    lineEl.querySelectorAll('.v2-cline__stop').forEach((b, k) => {
      b.classList.toggle('is-past', k < idx);
      b.classList.toggle('is-here', k === idx);
      if (k === idx) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
    });
    lineEl.querySelector('.v2-cline__name').textContent = PLAN_CHAPTERS[idx].title;
    lineEl.querySelector('.v2-cline__next').textContent = idx + 1 < n ? `Next stop · ${PLAN_CHAPTERS[idx + 1].title}` : 'Next stop · Build your own street';
    lineEl.querySelector('.v2-cline__fill').style.transform = `scaleX(${idx / n})`;
  }

  function buildPlanPills() {
    buildCommuteLine();
    if (!planPillsEl) return;
    planPillsEl.innerHTML = '';
    PLAN_CHAPTERS.forEach((ch, idx) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'v2-plan-pill';
      b.setAttribute('role', 'tab');
      b.textContent = ch.number;
      b.setAttribute('aria-label', `Chapter ${ch.number}: ${ch.title}`);
      b.addEventListener('click', () => renderPlanChapter(idx));
      planPillsEl.appendChild(b);
    });
  }

  if (planPrevBtn) planPrevBtn.addEventListener('click', () => renderPlanChapter(state.chapterIdx - 1));
  if (planNextBtn) {
    planNextBtn.addEventListener('click', () => {
      if (state.chapterIdx >= PLAN_CHAPTERS.length - 1) setMainTab('action');
      else renderPlanChapter(state.chapterIdx + 1);
    });
  }
  if (planToMapBtn) planToMapBtn.addEventListener('click', () => setMainTab('map'));

  // ── TAB 4: Take Action — 2036 Commuter Pass & Local Witness ───────────────
  const passPriosEl = $('#v2-pass-priorities');
  const passStatEl = $('#v2-pass-stat');
  const witnessBtn = $('#v2-witness-btn');
  const passExportBtn = $('#v2-pass-export-btn');
  const actionPostcardBtn = $('#v2-action-postcard-btn');
  const actionOpenStudioBtn = $('#v2-action-open-studio');

  function syncActionPassSummary() {
    const c = getCommuteState();
    if (passStatEl && c) {
      passStatEl.textContent = `Illustrative: ~${c.hoursPerYear ?? 268} hrs/yr back (${c.minutesSaved ?? 35} min/trip)`;
    }
    if (witnessBtn) {
      witnessBtn.classList.toggle('is-stamped', state.witnessed);
      witnessBtn.textContent = state.witnessed ? 'Witnessed on this device · 2036' : 'Witness this 2036 plan';
    }
  }

  function buildActionUI() {
    if (passPriosEl) {
      passPriosEl.innerHTML = '';
      PASS_PRIORITIES.forEach((pr, idx) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = `v2-pass-prio${idx === 0 ? ' is-selected' : ''}`;
        b.setAttribute('role', 'radio');
        b.setAttribute('aria-checked', String(idx === 0));
        b.textContent = pr.label;
        b.addEventListener('click', () => {
          state.selectedPriority = pr.label;
          passPriosEl.querySelectorAll('button').forEach((x) => {
            const sel = x === b;
            x.classList.toggle('is-selected', sel);
            x.setAttribute('aria-checked', String(sel));
          });
        });
        passPriosEl.appendChild(b);
      });
    }
    syncActionPassSummary();
  }

  if (witnessBtn) {
    witnessBtn.addEventListener('click', () => {
      state.witnessed = true;
      try { localStorage.setItem(WITNESS_KEY, '1'); } catch (_) {}
      syncActionPassSummary();
      MusicEngine.playCue('stamp');
      showToast('Stamped locally on this device · 2036');
    });
  }

  if (passExportBtn) {
    passExportBtn.addEventListener('click', async () => {
      const c = getCommuteState();
      passExportBtn.disabled = true;
      try {
        await exportCommuterPass({
          priority: state.selectedPriority,
          minutesSaved: c ? c.minutesSaved : 35,
          hoursPerYear: c ? c.hoursPerYear : 268,
        });
        MusicEngine.playCue('stamp');
        showToast('Saved your 2036 Commuter Pass!');
      } catch (_) {
        showToast('Could not export pass right now.');
      } finally {
        passExportBtn.disabled = false;
      }
    });
  }

  async function saveLivePostcard() {
    const d = getDistrictById(state.districtId);
    try {
      if (engine && engine.captureFrame) engine.captureFrame();
      await exportStagePostcard({
        canvas,
        title: d ? `KakiLima · ${d.name}` : 'KakiLima · Klang Valley 2036',
        subtitle: d ? d.subtitle : 'Floating Diamond Klang Valley — own lanes, station cities & shared parks.',
        stat: state.xray ? 'Underground X-Ray · Dream Transit' : (state.year >= 0.5 ? '2036 · about 40 min*' : '2026 · 60 to 90 min'),
        stageKey: state.districtId || 'diamond',
        yearLabel: state.year >= 0.5 ? '2036' : '2026',
      });
      showToast('Saved live 3D Klang Valley postcard!');
    } catch (_) {
      showToast('Could not capture 3D postcard.');
    }
  }

  if (actionPostcardBtn) actionPostcardBtn.addEventListener('click', saveLivePostcard);
  if (actionOpenStudioBtn) actionOpenStudioBtn.addEventListener('click', () => setMainTab('studio'));

  // ── Floating Bottom Dock Controls & Share Popover ─────────────────────────
  function setSharePopover(open) {
    if (!sharePopover || !dockShareBtn) return;
    sharePopover.hidden = !open;
    dockShareBtn.setAttribute('aria-expanded', String(open));
    if (open) setMusicPopover(false);
  }

  yearBtns.forEach((b) => {
    b.addEventListener('click', () => {
      if (state.splitRatio !== null) setSplitWipe(null);
      setYear(Number(b.dataset.year));
    });
  });

  if (dockSplitBtn) {
    dockSplitBtn.addEventListener('click', () => {
      setSplitWipe(state.splitRatio === null ? 0.5 : null);
    });
  }
  if (dockXrayBtn) dockXrayBtn.addEventListener('click', () => setXray(!state.xray));
  if (dockRideBtn) dockRideBtn.addEventListener('click', () => setRideBus(!state.rideBus));
  if (dockTodBtn) {
    dockTodBtn.addEventListener('click', () => {
      const nextIdx = (state.todIndex + 1) % TIME_OF_DAY_OPTIONS.length;
      setTimeOfDayById(TIME_OF_DAY_OPTIONS[nextIdx].id);
    });
  }
  if (dockRainBtn) dockRainBtn.addEventListener('click', () => setRain(!state.rain));
  if (dockDiamondBtn) {
    dockDiamondBtn.addEventListener('click', () => {
      if (state.rideBus) setRideBus(false);
      if (engine) engine.resetDiamondView();
      MusicEngine.playCue('fly');
    });
  }
  if (dockShareBtn) dockShareBtn.addEventListener('click', () => setSharePopover(sharePopover.hidden));
  if (sharePopClose) sharePopClose.addEventListener('click', () => setSharePopover(false));

  if (copyLinkBtn) {
    copyLinkBtn.addEventListener('click', async () => {
      const u = new URL(window.location.href);
      u.search = '';
      u.searchParams.set('tab', state.mainTab);
      if (state.districtId) u.searchParams.set('district', state.districtId);
      u.searchParams.set('year', state.year >= 0.5 ? '2036' : '2026');
      if (state.xray) u.searchParams.set('xray', '1');
      if (state.splitRatio !== null) u.searchParams.set('split', state.splitRatio.toFixed(2));
      const tod = TIME_OF_DAY_OPTIONS[state.todIndex];
      if (tod && tod.id !== 'morning') u.searchParams.set('tod', tod.id);
      if (state.rain) u.searchParams.set('rain', '1');
      try {
        await navigator.clipboard.writeText(u.toString());
        showToast('View link copied!');
      } catch (_) {
        showToast(u.toString());
      }
      setSharePopover(false);
    });
  }
  if (savePostcardBtn) {
    savePostcardBtn.addEventListener('click', () => {
      setSharePopover(false);
      saveLivePostcard();
    });
  }

  const brandHomeBtn = $('#v2-brand-home');
  if (brandHomeBtn) {
    brandHomeBtn.addEventListener('click', () => {
      setMainTab('map');
      if (state.xray) setXray(false);
      if (state.rideBus) setRideBus(false);
      if (state.splitRatio !== null) setSplitWipe(null);
      if (engine) engine.resetDiamondView();
    });
  }

  // ── Calm Pointer, Pinch & Keyboard Controls on Floating Diamond Canvas ────
  function attachCanvasControls() {
  if (canvas && engine) {
    const pointers = new Map();
    let dragging = false;
    let movedDist = 0;
    let lastX = 0;
    let lastY = 0;
    let lastPinchDist = 0;

    canvas.addEventListener('contextmenu', (e) => e.preventDefault());

    canvas.addEventListener('pointerdown', (e) => {
      setMusicPopover(false);
      setSharePopover(false);
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      canvas.setPointerCapture(e.pointerId);
      if (pointers.size === 1) {
        dragging = true;
        movedDist = 0;
        lastX = e.clientX;
        lastY = e.clientY;
      } else if (pointers.size === 2) {
        const [a, b] = Array.from(pointers.values());
        lastPinchDist = Math.hypot(a.x - b.x, a.y - b.y);
      }
    });

    canvas.addEventListener('pointermove', (e) => {
      if (!pointers.has(e.pointerId)) return;
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

      if (pointers.size === 2) {
        const [a, b] = Array.from(pointers.values());
        const d = Math.hypot(a.x - b.x, a.y - b.y);
        if (lastPinchDist > 0) {
          engine.setCameraDelta({ zoomDelta: (lastPinchDist - d) * 0.55 });
        }
        lastPinchDist = d;
        return;
      }

      if (!dragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      movedDist += Math.hypot(dx, dy);
      lastX = e.clientX;
      lastY = e.clientY;

      const isOrbit = e.shiftKey || (e.buttons & 2) === 2;
      if (isOrbit) {
        engine.setCameraDelta({ yawDelta: -dx * 0.005, pitchDelta: dy * 0.004 });
      } else {
        engine.setCameraDelta({ panX: -dx * 0.9, panZ: -dy * 0.9 });
      }
    });

    const onPointerEnd = (e) => {
      const wasTap = pointers.size === 1 && movedDist < 7;
      pointers.delete(e.pointerId);
      if (pointers.size < 2) lastPinchDist = 0;
      if (pointers.size === 0) dragging = false;

      if (wasTap && state.pinMode) {
        const pt = engine.pickGround(e.clientX, e.clientY);
        if (pt) {
          state.pendingPinPos = pt;
          setSubTab('pins');
          setDrawerOpen(true);
          if (pinForm) pinForm.hidden = false;
          if (pinNoteInput) pinNoteInput.focus();
        } else {
          showToast('Click directly on the Klang Valley island to drop a pin.');
        }
      }
    };
    canvas.addEventListener('pointerup', onPointerEnd);
    canvas.addEventListener('pointercancel', onPointerEnd);

    canvas.addEventListener('wheel', (e) => {
      if (state.mainTab === 'studio') return;
      e.preventDefault();
      engine.setCameraDelta({ zoomDelta: e.deltaY * 0.16 });
    }, { passive: false });
  }
  }

  // Keyboard shortcuts
  window.addEventListener('keydown', (e) => {
    const tag = e.target && e.target.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

    if (e.key === 'Escape') {
      if (musicPopover && !musicPopover.hidden) { setMusicPopover(false); return; }
      if (sharePopover && !sharePopover.hidden) { setSharePopover(false); return; }
      if (state.pinMode) { setPinMode(false); return; }
      if (state.splitRatio !== null) { setSplitWipe(null); return; }
      if (state.rideBus) { setRideBus(false); return; }
      if (state.xray) { setXray(false); return; }
    }

    if (state.mainTab === 'plan') {
      if (e.key === 'ArrowRight') { e.preventDefault(); renderPlanChapter(state.chapterIdx + 1); return; }
      if (e.key === 'ArrowLeft') { e.preventDefault(); renderPlanChapter(state.chapterIdx - 1); return; }
    }

    if (state.mainTab !== 'map' || !engine) return;
    const k = e.key.toLowerCase();
    if (k === 'w' || e.key === 'ArrowUp') engine.setCameraDelta({ panZ: -28 });
    else if (k === 's' || e.key === 'ArrowDown') engine.setCameraDelta({ panZ: 28 });
    else if (k === 'a' || e.key === 'ArrowLeft') engine.setCameraDelta({ panX: -28 });
    else if (k === 'd' || e.key === 'ArrowRight') engine.setCameraDelta({ panX: 28 });
    else if (k === 'q') engine.setCameraDelta({ yawDelta: -0.14 });
    else if (k === 'e') engine.setCameraDelta({ yawDelta: 0.14 });
    else if (k === '+' || k === '=') engine.setCameraDelta({ zoomDelta: -22 });
    else if (k === '-') engine.setCameraDelta({ zoomDelta: 22 });
    else if (k === 'b') setYear(state.year >= 0.5 ? 0 : 1);
    else if (k === 'x') setXray(!state.xray);
    else if (k === 'r') {
      if (state.rideBus) setRideBus(false);
      engine.resetDiamondView();
    }
  });

  // ── Initial Build & Deep Link Hydration ───────────────────────────────────
  buildMusicTrackList();
  buildDistrictsUI();
  buildProposalsUI();
  buildPersonasUI();
  buildRaceUI();
  buildPinsUI();
  buildPlanPills();
  buildActionUI();
  setDrawerOpen(!phoneMq.matches);
  syncMusicUI();

  // Parse URL params & legacy hashes cleanly
  const params = new URLSearchParams(window.location.search);
  const stageAlias = params.get('stage') || (window.location.hash || '').replace(/^#/, '');
  if (stageAlias && LEGACY_STAGE_MAP[stageAlias.toLowerCase()]) {
    const mapped = LEGACY_STAGE_MAP[stageAlias.toLowerCase()];
    if (mapped.chapter !== undefined) state.chapterIdx = mapped.chapter;
    setMainTab(mapped.tab);
    if (mapped.district && mapped.district !== 'overview') selectDistrict(mapped.district, { fly: true });
  }

  const tabParam = params.get('tab');
  if (tabParam) setMainTab(tabParam);

  const distParam = params.get('district');
  if (distParam && getDistrictById(distParam)) selectDistrict(distParam, { fly: true });

  const yearParam = params.get('year');
  if (yearParam === '2026' || yearParam === '0') setYear(0);
  else if (yearParam === '2036' || yearParam === '1') setYear(1);

  const todParam = params.get('tod');
  if (todParam) setTimeOfDayById(todParam);

  if (params.get('rain') === '1') setRain(true);
  if (params.get('xray') === '1') setXray(true);

  const splitParam = params.get('split');
  if (splitParam !== null && !Number.isNaN(Number(splitParam))) {
    setSplitWipe(Number(splitParam));
  }

  // ── Boot the 3D engine lazily, then replay the state set while it loaded ──
  function bootEngine() {
    import('./engine.js').then(({ createKlangValleyEngine }) => {
      engine = createKlangValleyEngine(canvas);
      attachCanvasControls();
      engine.setYear(state.year);
      engine.setTimeOfDay(TIME_OF_DAY_OPTIONS[state.todIndex].id);
      engine.setRain(state.rain);
      engine.setXray(state.xray);
      engine.setLayers(state.layers);
      if (state.pins) engine.setPins(state.pins);
      if (state.personaId) engine.setPersona(state.personaId);
      if (state.splitRatio !== null) engine.setSplitWipe(state.splitRatio);
      if (state.rideBus) engine.setView('ride-bus');
      if (state.districtId && state.districtId !== 'overview' && (params.get('district') || stageAlias)) engine.flyToDistrict(state.districtId);
      if (params.get('perf') === '1' && perfHud) {
        perfHud.hidden = false;
        window.setInterval(() => {
          const p = engine.getPerf();
          perfHud.textContent = `${p.calls} calls · ${(p.tris / 1000).toFixed(1)}k tris`;
        }, 350);
      }
      document.documentElement.classList.add('v2-engine-ready');
    }).catch((err) => {
      console.warn('WebGL engine unavailable:', err);
      if (webglNotice) webglNotice.hidden = false;
    });
  }
  bootEngine();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initV2App, { once: true });
} else {
  initV2App();
}
