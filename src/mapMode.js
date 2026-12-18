/* ==========================================================================
   JALAN KITA — Living Explorable Klang Valley Map Mode UI (Slice R2-4)
   Seamless Story <-> Map switch · Free-roam camera · 9 live layers ·
   Draggable 3D Split-Screen Wipe · 10 Fairness Personas · Heatmaps ·
   Subuh-to-Midnight scrubber · Ride-Along · Anonymous Civic Pin Dropper
   ========================================================================== */

import './mapMode.css';
import * as MapData from './mapData.js';
import { ManifestoAudio } from './audio.js';
import { exportStagePostcard } from './postcard.js';

const PINS_STORAGE_KEY = 'jalan-kita-map-pins-v1';
const DISCOVERIES_STORAGE_KEY = 'jalan-kita-discoveries-v1';

const FALLBACK_LAYERS = [
  { id: 'busLane', label: 'Dedicated bus lanes', color: '#0047AB', desc: 'Defended RapidKL bus spine past the jam', spec: '3.3 m kerb-defended lane' },
  { id: 'motoLane', label: 'Motorbike lanes', color: '#FFB259', desc: 'Far-left separated lane & lit dry tunnels', spec: '3.3 m lane · 50 km/h cap' },
  { id: 'stops', label: 'Safe island stops', color: '#0047AB', desc: 'Set back 1.65 m behind barrier & canopy', spec: 'Live boards + rain roof' },
  { id: 'stationCity', label: 'Station cities', color: '#D92332', desc: 'Homes, clinics & plazas in 10-min walk', spec: 'Mixed-use TOD around rail' },
  { id: 'sharedParks', label: 'Car parks → parks', color: '#0E7C59', desc: 'Futsal, wakaf & pasar malam plazas', spec: 'Stacked parking + open park' },
  { id: 'safeCrossing', label: 'Safe 30 km/h crossings', color: '#0E7C59', desc: 'Raised zebras & kerb build-outs', spec: '30 km/h residential limit' },
  { id: 'greenHighway', label: 'Greened highways', color: '#0E7C59', desc: '1.2 m solid noise wall + vines & under-deck park', spec: 'Zero highways destroyed' },
  { id: 'bridges', label: 'Footbridges + lifts', color: '#0F6E6A', desc: 'Low step-free bridges linked to kaki lima', spec: 'Twin lifts + rain cover' },
  { id: 'dreamTransit', label: 'Dream transit line', color: '#0F6E6A', desc: 'Underground where dense, daylit box stations', spec: 'Step-free screen doors' },
];

const TOD_PRESETS = [
  { label: 'Subuh', hour: 5.75 },
  { label: 'Morning', hour: 8.0 },
  { label: 'Midday', hour: 12.5 },
  { label: 'Hujan', hour: 16.5 },
  { label: 'Maghrib', hour: 19.25 },
  { label: 'Night', hour: 22.0 },
];

const PIN_CATEGORIES = [
  { id: 'crossing', label: 'Broken crossing', color: '#D92332' },
  { id: 'shelter', label: 'No bus shelter', color: '#0047AB' },
  { id: 'kakilima', label: 'Blocked kaki lima', color: '#FFB259' },
  { id: 'drain', label: 'Flooded drain', color: '#0F6E6A' },
];

const RIDE_MODES = [
  { id: 'bus', label: 'Bus (pass jam)' },
  { id: 'moto', label: 'Moto lane' },
  { id: 'cycle', label: 'Cycle track' },
  { id: 'walk', label: 'Walkway' },
];

const ICONS = {
  back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5"/><path d="M12 19l-7-7 7-7"/></svg>',
  search: '<svg class="map-search__ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.35-4.35"/></svg>',
  share: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/></svg>',
  camera: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8.5" cy="9.5" r="1.5"/><path d="M21 15l-5-5L5 20"/></svg>',
  layers: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>',
  people: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
  sun: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>',
  pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>',
  rain: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M16 13v8M8 13v8M12 15v8M20 16.58A5 5 0 0 0 18 7h-1.26A8 8 0 1 0 4 15.25"/></svg>',
  split: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="12" y1="3" x2="12" y2="21"/><polyline points="8 8 4 12 8 16"/><polyline points="16 8 20 12 16 16"/></svg>',
  bus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="3" width="16" height="14" rx="2"/><path d="M4 11h16M8 20v-3M16 20v-3"/><circle cx="8" cy="14" r="1"/><circle cx="16" cy="14" r="1"/></svg>',
  sliders: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="4" y1="6" x2="20" y2="6"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="18" x2="20" y2="18"/><circle cx="9" cy="6" r="2"/><circle cx="15" cy="12" r="2"/><circle cx="11" cy="18" r="2"/></svg>',
  crane: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 21h16M8 21V4l12 4H3"/><path d="M17 8v5"/><circle cx="17" cy="15" r="1.5"/></svg>',
  flag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 22V4"/><path d="M4 4h13l-2.5 5L17 14H4"/></svg>',
  compass: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/></svg>',
  studio: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2"/><line x1="9" y1="4" x2="9" y2="20"/><line x1="15" y1="4" x2="15" y2="20"/></svg>',
};

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

function formatHour(h) {
  const hrs = Math.floor(h);
  const mins = Math.round((h - hrs) * 60);
  const hh = hrs % 12 === 0 ? 12 : hrs % 12;
  const suffix = hrs >= 12 ? 'p.m.' : 'a.m.';
  return `${hh}:${String(mins).padStart(2, '0')} ${suffix}`;
}

function getPlaces() {
  const list = MapData.MAP_PLACES || [];
  return Array.isArray(list) ? list : [];
}

function getLayers() {
  const list = MapData.MAP_LAYERS;
  return Array.isArray(list) && list.length ? list : FALLBACK_LAYERS;
}

function getPersonas() {
  const list = MapData.MAP_PERSONAS || [];
  return Array.isArray(list) ? list : [];
}

function getHeatmaps() {
  const raw = MapData.MAP_HEATMAPS;
  if (Array.isArray(raw)) return raw;
  if (raw && typeof raw === 'object') {
    return Object.entries(raw).map(([id, val]) => ({ id, ...(val || {}) }));
  }
  return [
    { id: 'none', label: 'Off', legend2026: '', legend2036: '', stops: [] },
    { id: 'noise', label: 'Noise', legend2026: '82–86 dB highway roar', legend2036: '55–61 dB behind noise walls', stops: [] },
    { id: 'heat', label: 'Heat & Shade', legend2026: 'Exposed tarmac & bare kerbs', legend2036: 'Rain-tree canopy & covered walkways', stops: [] },
    { id: 'danger', label: 'Danger', legend2026: '50 km/h weaving & kerb hazards', legend2036: 'Separated lanes & 30 km/h zebras', stops: [] },
  ];
}

function getTodPresets() {
  return Array.isArray(MapData.MAP_TIMEOFDAY_STOPS) && MapData.MAP_TIMEOFDAY_STOPS.length
    ? MapData.MAP_TIMEOFDAY_STOPS
    : TOD_PRESETS;
}

function getPinCategories() {
  return Array.isArray(MapData.MAP_PIN_CATEGORIES) && MapData.MAP_PIN_CATEGORIES.length
    ? MapData.MAP_PIN_CATEGORIES
    : PIN_CATEGORIES;
}

function getTimelapseMilestones() {
  return Array.isArray(MapData.MAP_TIMELAPSE_MILESTONES) ? MapData.MAP_TIMELAPSE_MILESTONES : [];
}

function getDiscoveries() {
  return Array.isArray(MapData.MAP_DISCOVERIES) ? MapData.MAP_DISCOVERIES : [];
}

function getRacePresets() {
  return Array.isArray(MapData.COMMUTE_RACE_PRESETS) ? MapData.COMMUTE_RACE_PRESETS : [];
}

function loadDiscoveries() {
  try {
    const raw = localStorage.getItem(DISCOVERIES_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return new Set(Array.isArray(parsed) ? parsed : []);
  } catch (_) {
    return new Set();
  }
}

function saveDiscoveries(set) {
  try {
    localStorage.setItem(DISCOVERIES_STORAGE_KEY, JSON.stringify(Array.from(set)));
  } catch (_) {}
}

function emitToast(message) {
  if (typeof window === 'undefined' || !message) return;
  window.dispatchEvent(new CustomEvent('manifesto:toast', { detail: { message } }));
}

async function copyText(text) {
  if (typeof navigator !== 'undefined' && navigator.clipboard && navigator.clipboard.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (_) {}
  }
  if (typeof document === 'undefined') return false;
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.setAttribute('readonly', '');
  ta.style.cssText = 'position:fixed;top:-9999px;left:-9999px;opacity:0;';
  document.body.appendChild(ta);
  let ok = false;
  try {
    ta.select();
    ok = document.execCommand('copy');
  } catch (_) {}
  ta.remove();
  return ok;
}

function loadSavedPins() {
  try {
    const raw = localStorage.getItem(PINS_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.slice(0, 30) : [];
  } catch (_) {
    return [];
  }
}

function savePins(pins) {
  try {
    localStorage.setItem(PINS_STORAGE_KEY, JSON.stringify(pins.slice(0, 30)));
  } catch (_) {}
}

/**
 * Reusable Live 3D Split-Screen Wipe Curtain (works in both Map Mode & Story Mode).
 */
export function mountSplitWipe({
  container = typeof document !== 'undefined' ? document.body : null,
  initialRatio = 0.5,
  onChange = () => {},
  onClose = () => {},
} = {}) {
  if (!container) return { setRatio() {}, show() {}, hide() {}, destroy() {}, isVisible: () => false };

  let ratio = clamp(Number(initialRatio) || 0.5, 0.06, 0.94);
  let visible = false;
  let dragging = false;

  const wrap = document.createElement('div');
  wrap.className = 'jk-split-wipe';
  wrap.hidden = true;
  wrap.innerHTML = `
    <div class="jk-split-wipe__rail">
      <span class="jk-split-wipe__badge jk-split-wipe__badge--left" aria-hidden="true">2026 &middot; Today</span>
      <span class="jk-split-wipe__badge jk-split-wipe__badge--right" aria-hidden="true">2036 &middot; Jalan Kita</span>
      <button type="button" class="jk-split-wipe__handle" role="slider" aria-label="Drag split view between 2026 and 2036" aria-valuemin="6" aria-valuemax="94" aria-valuenow="50" data-cursor="zebra">
        ${ICONS.split}
      </button>
    </div>
  `;
  container.appendChild(wrap);

  const rail = wrap.querySelector('.jk-split-wipe__rail');
  const handle = wrap.querySelector('.jk-split-wipe__handle');

  function paint() {
    const xPx = Math.round(ratio * window.innerWidth);
    rail.style.transform = `translate3d(${xPx}px, 0, 0)`;
    handle.setAttribute('aria-valuenow', String(Math.round(ratio * 100)));
  }

  function updateRatio(next) {
    const clamped = clamp(next, 0.06, 0.94);
    ratio = clamped;
    paint();
    if (ManifestoAudio && ManifestoAudio.setSplitWipeAudio) {
      ManifestoAudio.setSplitWipeAudio(ratio);
    }
    onChange(ratio);
  }

  function onPointerDown(e) {
    e.preventDefault();
    e.stopPropagation();
    dragging = true;
    try { handle.setPointerCapture(e.pointerId); } catch (_) {}
  }

  function onPointerMove(e) {
    if (!dragging) return;
    const w = Math.max(1, window.innerWidth);
    updateRatio(e.clientX / w);
  }

  function onPointerUp() {
    dragging = false;
  }

  function onKeyDown(e) {
    if (!visible) return;
    if (e.key === 'ArrowLeft') { e.preventDefault(); updateRatio(ratio - 0.04); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); updateRatio(ratio + 0.04); }
    else if (e.key === 'Home') { e.preventDefault(); updateRatio(0.12); }
    else if (e.key === 'End') { e.preventDefault(); updateRatio(0.88); }
    else if (e.key === 'Escape') { e.preventDefault(); hide(); onClose(); }
  }

  function onResize() {
    if (visible) paint();
  }

  handle.addEventListener('pointerdown', onPointerDown);
  window.addEventListener('pointermove', onPointerMove, { passive: true });
  window.addEventListener('pointerup', onPointerUp, { passive: true });
  window.addEventListener('pointercancel', onPointerUp, { passive: true });
  handle.addEventListener('keydown', onKeyDown);
  window.addEventListener('resize', onResize, { passive: true });

  function show(startRatio = ratio) {
    visible = true;
    wrap.hidden = false;
    updateRatio(startRatio);
  }

  function hide() {
    if (!visible) return;
    visible = false;
    dragging = false;
    wrap.hidden = true;
    if (ManifestoAudio && ManifestoAudio.setSplitWipeAudio) {
      ManifestoAudio.setSplitWipeAudio(null);
    }
  }

  function destroy() {
    handle.removeEventListener('pointerdown', onPointerDown);
    window.removeEventListener('pointermove', onPointerMove);
    window.removeEventListener('pointerup', onPointerUp);
    window.removeEventListener('pointercancel', onPointerUp);
    handle.removeEventListener('keydown', onKeyDown);
    window.removeEventListener('resize', onResize);
    wrap.remove();
  }

  return {
    show,
    hide,
    setRatio: updateRatio,
    getRatio: () => ratio,
    isVisible: () => visible,
    destroy,
  };
}

let singleton = null;

export function initMapMode({
  scene = null,
  onEnter = null,
  onExit = null,
  onJumpToStory = null,
} = {}) {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return { open() {}, close() {}, isOpen: () => false, mountSplitWipe, setState() {}, getShareUrl: () => '', destroy() {} };
  }
  if (singleton) return singleton;

  const getScene = () => scene || window.ManifestoScene || null;
  const phoneMq = window.matchMedia('(max-width: 780px)');
  const reducedMq = window.matchMedia('(prefers-reduced-motion: reduce)');

  const layerDefs = getLayers();
  const initialLayers = {};
  layerDefs.forEach((l) => { initialLayers[l.id] = true; });

  const state = {
    open: false,
    tab: 'layers',
    dockOpen: !phoneMq.matches,
    year: 1, // 0 = 2026, 1 = 2036
    wipeOn: false,
    wipeRatio: 0.5,
    tod: 10.5, // default clear morning
    rain: false,
    heatmap: 'none',
    ride: null, // 'bus' | 'moto' | 'cycle' | 'walk' | null
    placeId: null,
    personaId: null,
    overviewMode: true,
    pinningMode: false,
    pendingPinCoord: null,
    pendingPinCat: 'crossing',
    layers: { ...initialLayers },
    pins: loadSavedPins(),
    discoveries: loadDiscoveries(),
    discoveriesOpen: false,
    timelapseOn: false,
    timelapsePlaying: false,
    timelapseYear: 2026.0,
    timelapseRaf: 0,
    timelapseTimer: 0,
    raceRunning: false,
    raceFromId: 'section-13',
    raceToId: 'mid-valley-gateway',
    raceFallbackRaf: 0,
    cam: { x: 0, z: -20, dist: 195, yaw: 0.35, pitch: 0.72 },
  };

  // ── Build Map Mode DOM Shell ──────────────────────────────────────────────
  const rootEl = document.createElement('div');
  rootEl.className = 'map-ui';
  rootEl.id = 'map-mode-ui';
  rootEl.hidden = true;
  rootEl.setAttribute('role', 'region');
  rootEl.setAttribute('aria-label', 'Explorable Klang Valley 3D Map');

  rootEl.innerHTML = `
    <div class="map-surface" id="map-surface" aria-label="Drag to pan map, scroll or pinch to zoom, shift-drag to orbit"></div>

    <div class="map-top">
      <div class="map-top__bar">
        <button type="button" class="map-btn map-btn--story" id="map-back-story">
          ${ICONS.back}<span>Story</span>
        </button>
        <div class="map-search">
          ${ICONS.search}
          <input type="search" class="map-search__input" id="map-search-input" placeholder="Find a place in Klang Valley..." autocomplete="off" aria-label="Search Klang Valley places and districts">
          <button type="button" class="map-search__clear" id="map-search-clear" aria-label="Clear search" hidden>&times;</button>
          <div class="map-search__results" id="map-search-results" role="listbox" hidden></div>
        </div>
        <button type="button" class="map-btn map-top__dock-toggle" id="map-dock-toggle" aria-expanded="false" aria-controls="map-dock">
          ${ICONS.sliders}<span>Controls</span>
        </button>
        <span class="map-top__spacer"></span>
        <button type="button" class="map-btn map-btn--disc" id="map-disc-btn" aria-expanded="false" aria-controls="map-disc-panel" aria-label="Malaysian Map Discoveries">
          ${ICONS.compass}<span class="map-btn__hide-sm">Discoveries</span><span class="map-disc-count" id="map-disc-count">0/4</span>
        </button>
        <a class="map-btn map-btn--studio" href="./play.html" aria-label="Open 3D Build Your Own Street Studio">
          ${ICONS.studio}<span class="map-btn__hide-sm">Design Street &rarr;</span>
        </a>
        <button type="button" class="map-btn" id="map-share-btn" aria-label="Share this map view">
          ${ICONS.share}<span class="map-btn__hide-sm">Share place</span>
        </button>
        <button type="button" class="map-btn" id="map-postcard-btn" aria-label="Save live 3D map postcard">
          ${ICONS.camera}<span class="map-btn__hide-sm">Postcard</span>
        </button>
      </div>
      <div class="map-districts" id="map-districts" role="navigation" aria-label="Klang Valley districts"></div>
    </div>

    <aside class="map-disc-panel" id="map-disc-panel" aria-label="Malaysian corridor discoveries" hidden>
      <div class="map-disc-panel__head">
        <h2 class="map-disc-panel__title">Klang Valley Discoveries</h2>
        <button type="button" class="map-place-card__close" id="map-disc-close" aria-label="Close discoveries">&times;</button>
      </div>
      <div class="map-disc-list" id="map-disc-list"></div>
    </aside>

    <div class="map-banner" id="map-banner" hidden>
      <span id="map-banner-text"></span>
      <button type="button" id="map-banner-exit">Done</button>
    </div>

    <aside class="map-dock" id="map-dock" aria-label="Map layers, decade rollout, commute race, personas, weather and civic pins">
      <div class="map-dock__tabs" role="tablist">
        <button type="button" class="map-dock__tab" role="tab" data-tab="layers" aria-selected="true">${ICONS.layers}<span>Layers</span></button>
        <button type="button" class="map-dock__tab" role="tab" data-tab="build" aria-selected="false">${ICONS.crane}<span>Build</span></button>
        <button type="button" class="map-dock__tab" role="tab" data-tab="race" aria-selected="false">${ICONS.flag}<span>Race</span></button>
        <button type="button" class="map-dock__tab" role="tab" data-tab="people" aria-selected="false">${ICONS.people}<span>People</span></button>
        <button type="button" class="map-dock__tab" role="tab" data-tab="world" aria-selected="false">${ICONS.sun}<span>World</span></button>
        <button type="button" class="map-dock__tab" role="tab" data-tab="pins" aria-selected="false">${ICONS.pin}<span>Pins</span></button>
      </div>
      <div class="map-dock__body" data-lenis-prevent>
        <section class="map-panel" data-panel="layers">
          <div class="map-panel__head">
            <h2 class="map-panel__title">Proposal Layers</h2>
            <div class="map-panel__presets">
              <button type="button" class="map-mini-btn" data-layer-preset="all">All 2036</button>
              <button type="button" class="map-mini-btn" data-layer-preset="none">2026</button>
            </div>
          </div>
          <div class="map-layer-list" id="map-layer-list"></div>
        </section>

        <section class="map-panel" data-panel="build" hidden>
          <div class="map-panel__head">
            <h2 class="map-panel__title">Decade Rollout (26&rarr;36)</h2>
            <button type="button" class="map-mini-btn" id="map-tl-reset">Reset</button>
          </div>
          <div class="map-tl-year-row">
            <strong class="map-tl-year" id="map-tl-year">2026</strong>
            <button type="button" class="map-btn map-btn--primary" id="map-tl-play" aria-pressed="false" style="min-height:38px;padding:0 14px;box-shadow:none;">Play 10-yr build</button>
          </div>
          <input type="range" class="map-range" id="map-tl-range" min="2026" max="2036" step="0.1" value="2026" aria-label="Scrub decade construction from 2026 to 2036">
          <div class="map-preset-grid" style="grid-template-columns:repeat(4,1fr);">
            <button type="button" class="map-mini-btn" data-tl-jump="2027">2027</button>
            <button type="button" class="map-mini-btn" data-tl-jump="2029">2029</button>
            <button type="button" class="map-mini-btn" data-tl-jump="2031.5">2031</button>
            <button type="button" class="map-mini-btn" data-tl-jump="2036">2036</button>
          </div>
          <div class="map-tl-card" id="map-tl-card"></div>
        </section>

        <section class="map-panel" data-panel="race" hidden>
          <div class="map-panel__head">
            <h2 class="map-panel__title">My Commute Race</h2>
            <button type="button" class="map-mini-btn" id="map-race-stop" hidden>Stop</button>
          </div>
          <div class="map-race-presets" id="map-race-presets"></div>
          <div class="map-race-selects">
            <div class="map-race-field">
              <label for="map-race-from">Home (Start)</label>
              <select id="map-race-from"></select>
            </div>
            <div class="map-race-field">
              <label for="map-race-to">Destination (Finish)</label>
              <select id="map-race-to"></select>
            </div>
          </div>
          <button type="button" class="map-btn map-btn--emerald" id="map-race-start" style="width:100%;min-height:42px;box-shadow:none;">
            ${ICONS.flag}<span>Race 2026 vs 2036</span>
          </button>
          <div class="map-race-board" id="map-race-board" aria-live="polite">
            <div class="map-race-row">
              <div class="map-race-row__meta map-race-row__meta--2026">
                <span>2026 · Mixed traffic</span>
                <span id="map-race-min26">0 min</span>
              </div>
              <div class="map-race-bar"><i class="map-race-bar__fill map-race-bar__fill--2026" id="map-race-bar26"></i></div>
            </div>
            <div class="map-race-row">
              <div class="map-race-row__meta map-race-row__meta--2036">
                <span>2036 · Dedicated lane</span>
                <span id="map-race-min36">0 min</span>
              </div>
              <div class="map-race-bar"><i class="map-race-bar__fill map-race-bar__fill--2036" id="map-race-bar36"></i></div>
            </div>
            <div class="map-race-result" id="map-race-result">Pick a start and destination above, then race both commutes live in 3D.</div>
            <p class="map-race-cost" id="map-race-cost">Illustrative corridor model: My50 pass (RM 50/mo) vs ~RM 320–550/mo fuel, tolls &amp; city parking.</p>
          </div>
        </section>

        <section class="map-panel" data-panel="people" hidden>
          <div class="map-panel__head">
            <h2 class="map-panel__title">Who&rsquo;s Affected</h2>
            <button type="button" class="map-mini-btn" id="map-persona-clear" hidden>Clear route</button>
          </div>
          <div class="map-persona-grid" id="map-persona-grid"></div>
          <div id="map-fairness-mount"></div>
        </section>

        <section class="map-panel" data-panel="world" hidden>
          <div class="map-group">
            <div class="map-group__label">
              <span>Time of Day (Subuh &rarr; Night)</span>
              <output id="map-tod-output">10:30 a.m.</output>
            </div>
            <input type="range" class="map-range" id="map-tod-range" min="5.5" max="23.5" step="0.25" value="10.5" aria-label="Time of day from Subuh to midnight">
            <div class="map-preset-grid" id="map-tod-presets"></div>
          </div>

          <div class="map-group">
            <div class="map-group__label"><span>4:30 p.m. Klang Valley Weather</span></div>
            <button type="button" class="map-chip-btn" id="map-world-rain" aria-pressed="false" style="width:100%;">
              ${ICONS.rain}<span>Toggle Hujan (Monsoon Downpour)</span>
            </button>
          </div>

          <div class="map-group">
            <div class="map-group__label"><span>Ground Heatmap</span></div>
            <div class="map-preset-grid map-preset-grid--2" id="map-heatmap-grid"></div>
            <div class="map-heatmap-legend" id="map-heatmap-legend" hidden></div>
          </div>

          <div class="map-group">
            <div class="map-group__label"><span>Calm Ride-Along Camera</span></div>
            <div class="map-preset-grid map-preset-grid--2" id="map-ride-grid"></div>
          </div>
        </section>

        <section class="map-panel" data-panel="pins" hidden>
          <div class="map-panel__head">
            <h2 class="map-panel__title">Leave a Mark</h2>
          </div>
          <button type="button" class="map-btn map-btn--primary" id="map-pin-start" aria-pressed="false" style="width:100%;">
            ${ICONS.pin}<span>Pin a problem on the 3D map</span>
          </button>
          <form class="map-pin-form" id="map-pin-form" hidden>
            <div class="map-group__label"><span>Choose issue category</span></div>
            <div class="map-preset-grid map-preset-grid--2" id="map-pin-cats"></div>
            <textarea class="map-pin-note" id="map-pin-note" maxlength="120" placeholder="Optional short note (anonymous, zero personal data)..."></textarea>
            <div style="display:flex;gap:6px;">
              <button type="submit" class="map-btn map-btn--emerald" style="flex:1;min-height:40px;box-shadow:none;">Drop pin</button>
              <button type="button" class="map-btn" id="map-pin-cancel" style="min-height:40px;box-shadow:none;">Cancel</button>
            </div>
          </form>
          <div class="map-pin-list" id="map-pin-list"></div>
          <a class="map-kakilima-link" href="https://kakilima-iota.vercel.app" target="_blank" rel="noopener">
            ${ICONS.pin}<span>Report permanently on KakiLima &rarr;</span>
          </a>
        </section>
      </div>
    </aside>

    <div class="map-compass" aria-label="Map camera controls">
      <button type="button" class="map-compass__btn map-compass__btn--view" id="map-view-toggle" aria-pressed="false" title="Switch between valley overview and street view">Street</button>
      <div class="map-compass__group" role="group" aria-label="Zoom">
        <button type="button" class="map-compass__btn" id="map-zoom-in" aria-label="Zoom in" title="Zoom in (+)"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></button>
        <button type="button" class="map-compass__btn" id="map-zoom-out" aria-label="Zoom out" title="Zoom out (-)"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M5 12h14"/></svg></button>
      </div>
      <div class="map-compass__group" role="group" aria-label="Rotate">
        <button type="button" class="map-compass__btn" id="map-rot-left" aria-label="Rotate left" title="Rotate left (Q)"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 4v5h5"/></svg></button>
        <button type="button" class="map-compass__btn map-compass__btn--north" id="map-rot-reset" aria-label="Reset camera north" title="Reset north"><svg class="map-compass__needle" id="map-compass-needle" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l4 10H8z" fill="#D92332"/><path d="M12 22l-4-10h8z" fill="currentColor" opacity=".45"/></svg></button>
        <button type="button" class="map-compass__btn" id="map-rot-right" aria-label="Rotate right" title="Rotate right (E)"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a9 9 0 1 1-3-6.7"/><path d="M21 4v5h-5"/></svg></button>
      </div>
    </div>

    <div class="map-legend" id="map-legend" aria-label="Map legend">
      <button type="button" class="map-legend__head" id="map-legend-toggle" aria-expanded="true">
        <span>Legend</span><span class="map-legend__count" id="map-legend-count"></span>
      </button>
      <ul class="map-legend__list" id="map-legend-list"></ul>
    </div>

    <article class="map-place-card" id="map-place-card" aria-live="polite" hidden></article>

    <div class="map-bottom-bar" role="toolbar" aria-label="Quick 2026 vs 2036 comparison controls">
      <div class="map-year-seg" role="group" aria-label="Select year">
        <button type="button" data-year="0" data-cursor="zebra">2026</button>
        <button type="button" data-year="1" class="is-on" data-cursor="zebra">2036</button>
      </div>
      <button type="button" class="map-btn" id="map-wipe-btn" aria-pressed="false" data-cursor="zebra">
        ${ICONS.split}<span>Split</span>
      </button>
      <button type="button" class="map-btn" id="map-rain-btn" aria-pressed="false">
        ${ICONS.rain}<span class="map-btn__hide-sm">Hujan</span>
      </button>
      <button type="button" class="map-btn map-btn--emerald" id="map-quick-ride" aria-pressed="false">
        ${ICONS.bus}<span>Ride Bus</span>
      </button>
    </div>
  `;
  document.body.appendChild(rootEl);

  const $ = (sel) => rootEl.querySelector(sel);
  const surfaceEl = $('#map-surface');
  const searchInput = $('#map-search-input');
  const searchClear = $('#map-search-clear');
  const searchResults = $('#map-search-results');
  const districtsEl = $('#map-districts');
  const dockEl = $('#map-dock');
  const dockToggleBtn = $('#map-dock-toggle');
  const layerListEl = $('#map-layer-list');
  const personaGridEl = $('#map-persona-grid');
  const personaClearBtn = $('#map-persona-clear');
  const fairnessMount = $('#map-fairness-mount');
  const todRange = $('#map-tod-range');
  const todOutput = $('#map-tod-output');
  const todPresetsEl = $('#map-tod-presets');
  const heatmapGridEl = $('#map-heatmap-grid');
  const heatmapLegendEl = $('#map-heatmap-legend');
  const rideGridEl = $('#map-ride-grid');
  const pinStartBtn = $('#map-pin-start');
  const pinForm = $('#map-pin-form');
  const pinCatsEl = $('#map-pin-cats');
  const pinNoteInput = $('#map-pin-note');
  const pinListEl = $('#map-pin-list');
  const placeCardEl = $('#map-place-card');
  const bannerEl = $('#map-banner');
  const bannerTextEl = $('#map-banner-text');
  const bannerExitBtn = $('#map-banner-exit');
  const wipeBtn = $('#map-wipe-btn');
  const rainBtn = $('#map-rain-btn');
  const worldRainBtn = $('#map-world-rain');
  const quickRideBtn = $('#map-quick-ride');
  const viewToggleBtn = $('#map-view-toggle');
  const yearSegBtns = Array.from(rootEl.querySelectorAll('.map-year-seg button'));
  const discBtn = $('#map-disc-btn');
  const discCountEl = $('#map-disc-count');
  const discPanelEl = $('#map-disc-panel');
  const discListEl = $('#map-disc-list');
  const discCloseBtn = $('#map-disc-close');
  const tlYearEl = $('#map-tl-year');
  const tlPlayBtn = $('#map-tl-play');
  const tlRange = $('#map-tl-range');
  const tlCardEl = $('#map-tl-card');
  const tlResetBtn = $('#map-tl-reset');
  const racePresetsEl = $('#map-race-presets');
  const raceFromSel = $('#map-race-from');
  const raceToSel = $('#map-race-to');
  const raceStartBtn = $('#map-race-start');
  const raceStopBtn = $('#map-race-stop');
  const raceMin26El = $('#map-race-min26');
  const raceMin36El = $('#map-race-min36');
  const raceBar26El = $('#map-race-bar26');
  const raceBar36El = $('#map-race-bar36');
  const raceResultEl = $('#map-race-result');
  const raceCostEl = $('#map-race-cost');

  const splitWipe = mountSplitWipe({
    container: rootEl,
    initialRatio: 0.5,
    onChange(r) {
      state.wipeRatio = r;
      const sc = getScene();
      if (sc && sc.setSplitWipe) sc.setSplitWipe(r);
      syncUrl();
    },
    onClose() {
      setWipe(false);
    },
  });

  // ── Scene Sync Helpers ────────────────────────────────────────────────────
  function pushCamera(instant = false) {
    state.cam.x = clamp(state.cam.x, -260, 280);
    state.cam.z = clamp(state.cam.z, -320, 360);
    state.cam.dist = clamp(state.cam.dist, 22, 280);
    state.cam.pitch = clamp(state.cam.pitch, 0.22, 1.32);
    state.overviewMode = state.cam.dist > 110;
    if (viewToggleBtn) {
      viewToggleBtn.textContent = state.overviewMode ? 'Street' : 'Valley';
      viewToggleBtn.setAttribute('aria-pressed', String(!state.overviewMode));
    }
    const needle = document.getElementById('map-compass-needle');
    if (needle) needle.style.transform = `rotate(${(state.cam.yaw - 0.35) * -57.2958}deg)`;
    const sc = getScene();
    if (sc && sc.setMapCamera) {
      sc.setMapCamera({ ...state.cam, instant: instant || reducedMq.matches });
    }
    checkNearbyDiscoveries();
  }

  function flyTo(target) {
    if (!target) return;
    if (state.ride) setRideAlong(null);
    state.cam = {
      x: target.x ?? state.cam.x,
      z: target.z ?? state.cam.z,
      dist: clamp(target.dist ?? 74, 22, 280),
      yaw: target.yaw ?? state.cam.yaw,
      pitch: clamp(target.pitch ?? 0.58, 0.22, 1.32),
    };
    const needle = document.getElementById('map-compass-needle');
    if (needle) needle.style.transform = `rotate(${(state.cam.yaw - 0.35) * -57.2958}deg)`;
    const sc = getScene();
    if (sc && sc.flyToMapPoint) {
      sc.flyToMapPoint({ ...state.cam, instant: reducedMq.matches });
    } else {
      pushCamera(false);
    }
    state.overviewMode = state.cam.dist > 110;
    if (viewToggleBtn) {
      viewToggleBtn.textContent = state.overviewMode ? 'Street' : 'Valley';
      viewToggleBtn.setAttribute('aria-pressed', String(!state.overviewMode));
    }
  }

  function syncBanner() {
    if (state.pinningMode) {
      bannerEl.hidden = false;
      bannerTextEl.textContent = 'Click or tap anywhere on the 3D map to drop an anonymous civic pin';
      bannerExitBtn.textContent = 'Cancel';
    } else if (state.ride) {
      const rm = RIDE_MODES.find((m) => m.id === state.ride);
      bannerEl.hidden = false;
      bannerTextEl.textContent = `Riding along: ${rm ? rm.label : state.ride}`;
      bannerExitBtn.textContent = 'Exit ride';
    } else {
      bannerEl.hidden = true;
    }
  }

  function syncUrl() {
    if (!state.open || typeof history === 'undefined' || !history.replaceState) return;
    const params = new URLSearchParams();
    params.set('mode', 'map');
    if (state.placeId) params.set('place', state.placeId);
    const activeLayerIds = layerDefs.filter((l) => state.layers[l.id]).map((l) => l.id);
    if (activeLayerIds.length !== layerDefs.length) {
      params.set('layers', activeLayerIds.join(',') || 'none');
    }
    if (state.personaId) params.set('persona', state.personaId);
    if (state.year < 0.5) params.set('year', '2026');
    if (Math.abs(state.tod - 10.5) > 0.3) params.set('tod', state.tod.toFixed(2));
    if (state.wipeOn) params.set('wipe', state.wipeRatio.toFixed(2));
    if (state.heatmap !== 'none') params.set('heatmap', state.heatmap);
    if (state.rain) params.set('rain', '1');
    const url = `${window.location.pathname}?${params.toString()}`;
    try { history.replaceState(null, '', url); } catch (_) {}
  }

  function getShareUrl() {
    syncUrl();
    return `${window.location.origin}${window.location.pathname}${window.location.search}`;
  }

  // ── Feature Controllers ───────────────────────────────────────────────────
  function setDockOpen(open) {
    state.dockOpen = Boolean(open);
    dockEl.classList.toggle('is-collapsed', !state.dockOpen);
    dockToggleBtn.setAttribute('aria-expanded', String(state.dockOpen));
    if (state.dockOpen && phoneMq.matches && !placeCardEl.hidden) {
      closePlaceCard();
    }
  }

  function setTab(tabId) {
    state.tab = tabId;
    rootEl.querySelectorAll('.map-dock__tab').forEach((btn) => {
      btn.setAttribute('aria-selected', String(btn.dataset.tab === tabId));
    });
    rootEl.querySelectorAll('.map-panel').forEach((panel) => {
      panel.hidden = panel.dataset.panel !== tabId;
    });
  }

  function setYear(y) {
    state.year = clamp(Number(y) || 0, 0, 1);
    const after = state.year >= 0.5;
    yearSegBtns.forEach((b) => {
      b.classList.toggle('is-on', (b.dataset.year === '1') === after);
    });
    const sc = getScene();
    if (sc && sc.setMapYear) sc.setMapYear(state.year);
    ManifestoAudio.setCompareOverride(!after);
    if (state.heatmap !== 'none') renderHeatmapLegend();
    syncUrl();
  }

  function setWipe(on, ratio = state.wipeRatio) {
    state.wipeOn = Boolean(on);
    state.wipeRatio = clamp(ratio, 0.06, 0.94);
    wipeBtn.setAttribute('aria-pressed', String(state.wipeOn));
    const sc = getScene();
    if (state.wipeOn) {
      splitWipe.show(state.wipeRatio);
      if (sc && sc.setSplitWipe) sc.setSplitWipe(state.wipeRatio);
    } else {
      splitWipe.hide();
      if (sc && sc.setSplitWipe) sc.setSplitWipe(null);
    }
    syncUrl();
  }

  function setTimeOfDay(hour) {
    state.tod = clamp(Number(hour) || 10.5, 5.5, 23.5);
    if (todRange) todRange.value = String(state.tod);
    if (todOutput) todOutput.textContent = formatHour(state.tod);
    todPresetsEl.querySelectorAll('button').forEach((b) => {
      b.setAttribute('aria-pressed', String(Math.abs(Number(b.dataset.hour) - state.tod) < 0.35));
    });
    const sc = getScene();
    if (sc && sc.setTimeOfDay) sc.setTimeOfDay(state.tod);
    if (ManifestoAudio && ManifestoAudio.setTimeOfDay) ManifestoAudio.setTimeOfDay(state.tod);
    syncUrl();
  }

  function setRain(on) {
    state.rain = Boolean(on);
    rainBtn.setAttribute('aria-pressed', String(state.rain));
    worldRainBtn.setAttribute('aria-pressed', String(state.rain));
    const sc = getScene();
    if (sc && sc.setRainOverride) sc.setRainOverride(state.rain ? true : null);
    ManifestoAudio.setRain(state.rain ? 0.9 : 0);
    syncUrl();
  }

  function renderHeatmapLegend() {
    const hm = getHeatmaps().find((h) => h.id === state.heatmap);
    if (!hm || state.heatmap === 'none') {
      heatmapLegendEl.hidden = true;
      return;
    }
    heatmapLegendEl.hidden = false;
    const is2036 = state.year >= 0.5;
    const l26 = hm.legend2026 || hm.before2026 || 'High exposure in 2026';
    const l36 = hm.legend2036 || hm.after2036 || 'Improved comfort in 2036';
    const stops = Array.isArray(hm.stops) ? hm.stops : [];
    const bar = stops.length > 1
      ? `<div class="map-hm-bar" style="background:linear-gradient(90deg,${stops.map((s) => s.color).join(',')})" role="img" aria-label="Colour scale from ${stops[0].label} to ${stops[stops.length - 1].label}"></div>
         <div class="map-hm-ends"><span>${stops[0].label}</span><span>${stops[stops.length - 1].label}</span></div>`
      : '';
    heatmapLegendEl.innerHTML = `<strong>${hm.label || hm.id} <em>${is2036 ? '2036' : '2026'}</em></strong><p>${is2036 ? l36 : l26}</p>${bar}`;
  }

  function setHeatmap(type) {
    state.heatmap = type || 'none';
    heatmapGridEl.querySelectorAll('button').forEach((b) => {
      b.setAttribute('aria-pressed', String(b.dataset.heatmap === state.heatmap));
    });
    const sc = getScene();
    if (sc && sc.setHeatmap) sc.setHeatmap(state.heatmap);
    renderHeatmapLegend();
    syncUrl();
  }

  function setRideAlong(mode) {
    state.ride = mode || null;
    rideGridEl.querySelectorAll('button').forEach((b) => {
      b.setAttribute('aria-pressed', String(b.dataset.ride === state.ride));
    });
    quickRideBtn.setAttribute('aria-pressed', String(state.ride === 'bus'));
    const sc = getScene();
    if (sc && sc.setRideAlong) sc.setRideAlong(state.ride);
    if (state.ride && phoneMq.matches) setDockOpen(false);
    syncBanner();
  }

  const legendListEl = $('#map-legend-list');
  const legendCountEl = $('#map-legend-count');
  const legendEl = $('#map-legend');
  function renderLegend() {
    if (!legendListEl) return;
    const on = layerDefs.filter((l) => state.layers[l.id]);
    legendCountEl.textContent = `${on.length}/${layerDefs.length}`;
    legendListEl.innerHTML = on.length
      ? on.map((l) => `<li style="--c:${l.color || '#0047AB'}"><i aria-hidden="true"></i>${l.label}</li>`).join('')
      : '<li class="is-empty">2026 as it is today</li>';
  }
  $('#map-legend-toggle').addEventListener('click', (e) => {
    const collapsed = legendEl.classList.toggle('is-collapsed');
    e.currentTarget.setAttribute('aria-expanded', String(!collapsed));
  });
  if (phoneMq.matches) { legendEl.classList.add('is-collapsed'); $('#map-legend-toggle').setAttribute('aria-expanded', 'false'); }

  function syncLayersToScene() {
    const sc = getScene();
    if (sc && sc.setLayerState) sc.setLayerState({ ...state.layers });
    layerListEl.querySelectorAll('.map-layer-btn').forEach((b) => {
      const on = Boolean(state.layers[b.dataset.layer]);
      b.setAttribute('aria-pressed', String(on));
    });
    renderLegend();
    syncUrl();
  }

  function selectPersona(id) {
    state.personaId = id || null;
    personaGridEl.querySelectorAll('.map-persona-chip').forEach((b) => {
      b.classList.toggle('is-active', b.dataset.persona === state.personaId);
    });
    personaClearBtn.hidden = !state.personaId;

    const p = getPersonas().find((item) => item.id === state.personaId);
    const sc = getScene();
    if (!p) {
      fairnessMount.innerHTML = '<p style="margin:0;font-size:0.78rem;color:#526275;">Select any Malaysian commuter or resident above to trace their 3D route and honest trade-offs.</p>';
      if (sc && sc.setPersonaRoute) sc.setPersonaRoute(null);
      syncUrl();
      return;
    }

    if (sc && sc.setPersonaRoute) {
      sc.setPersonaRoute(p.routePoints || null, p.color || '#0047AB');
    }
    if (p.focusPlaceId) {
      const fp = getPlaces().find((pl) => pl.id === p.focusPlaceId);
      if (fp && fp.camera) flyTo({ ...fp.camera, dist: Math.max(82, fp.camera.dist || 82) });
    }

    const fmtSummary = (obj) => {
      if (!obj) return '';
      if (typeof obj === 'string') return obj;
      return [
        obj.time ? `Time: ${obj.time}` : '',
        obj.safety ? `Safety: ${obj.safety}` : '',
        obj.noise ? `Noise: ${obj.noise}` : '',
        obj.shade ? `Shade: ${obj.shade}` : '',
      ].filter(Boolean).join('<br>');
    };

    fairnessMount.innerHTML = `
      <div class="map-fairness-card">
        <span class="map-fairness-card__role">${p.role || 'Commuter perspective'}</span>
        <h3 class="map-fairness-card__name">${p.name}</h3>
        <div class="map-compare-rows">
          <div class="map-compare-col map-compare-col--2026">
            <b>2026 Today</b>
            ${fmtSummary(p.before2026)}
          </div>
          <div class="map-compare-col map-compare-col--2036">
            <b>2036 Plan</b>
            ${fmtSummary(p.after2036)}
          </div>
        </div>
        <p class="map-fairness-gain"><strong>What changes for them</strong>${p.gain || ''}</p>
        <p class="map-fairness-tradeoff"><strong>Honest trade-off</strong>${p.tradeoff || ''}</p>
      </div>
    `;
    syncUrl();
  }

  function openPlaceCard(place, shouldFly = true) {
    if (!place) return;
    state.placeId = place.id;
    districtsEl.querySelectorAll('.map-district-chip').forEach((c) => {
      c.classList.toggle('is-active', c.dataset.place === place.id);
    });
    if (shouldFly && place.camera) flyTo(place.camera);
    if (phoneMq.matches) setDockOpen(false);

    const m = place.metrics || {};
    const metricEntries = [
      m.time ? ['Time', m.time] : null,
      m.safety ? ['Safety', m.safety] : null,
      m.noise ? ['Noise', m.noise] : null,
      m.shade ? ['Shade', m.shade] : null,
    ].filter(Boolean);

    placeCardEl.innerHTML = `
      <button type="button" class="map-place-card__grab" aria-label="Drag to expand or dismiss place card"><span></span></button>
      <div class="map-place-card__top">
        <div>
          <span class="map-place-card__eyebrow">${place.district || 'Klang Valley'}</span>
          <h3 class="map-place-card__title">${place.name}</h3>
          ${place.malayTag ? `<p class="map-place-card__malay">${place.malayTag}</p>` : ''}
        </div>
        <button type="button" class="map-place-card__close" aria-label="Close place card">&times;</button>
      </div>
      <div class="map-compare-rows">
        <div class="map-compare-col map-compare-col--2026"><b>2026 Today</b>${place.before2026 || ''}</div>
        <div class="map-compare-col map-compare-col--2036"><b>2036 Plan</b>${place.after2036 || ''}</div>
      </div>
      ${metricEntries.length ? `
        <div class="map-place-card__metrics">
          ${metricEntries.map(([k, v]) => `<div class="map-metric-pill"><span>${k}</span><strong>${v}</strong></div>`).join('')}
        </div>` : ''}
      ${place.fieldNote ? `<blockquote class="map-place-card__quote">&ldquo;${place.fieldNote}&rdquo;</blockquote>` : ''}
      ${place.easterEgg ? `<p class="map-place-card__egg"><strong>Look closely:</strong> ${place.easterEgg}</p>` : ''}
      <div class="map-place-card__actions">
        ${place.storyId ? `<button type="button" class="map-btn map-btn--primary" data-jump-story="${place.storyId}">See this in the story &rarr;</button>` : ''}
        ${m.sourceId ? `<button type="button" class="map-btn" data-evidence-open="${m.sourceId}">Sources</button>` : ''}
        <button type="button" class="map-btn" data-place-share>${ICONS.share}<span>Share</span></button>
      </div>
    `;
    placeCardEl.hidden = false;
    requestAnimationFrame(() => placeCardEl.classList.add('is-open'));

    placeCardEl.classList.remove('is-tall');
    placeCardEl.style.transform = '';
    const grab = placeCardEl.querySelector('.map-place-card__grab');
    if (grab) {
      let y0 = null; let dy = 0;
      grab.addEventListener('pointerdown', (e) => { y0 = e.clientY; dy = 0; grab.setPointerCapture(e.pointerId); placeCardEl.style.transition = 'none'; });
      grab.addEventListener('pointermove', (e) => {
        if (y0 === null) return;
        dy = e.clientY - y0;
        if (dy > 0) placeCardEl.style.transform = `translate3d(0,${dy}px,0)`;
      });
      const end = () => {
        if (y0 === null) return;
        placeCardEl.style.transition = '';
        placeCardEl.style.transform = '';
        if (dy > 70) { if (placeCardEl.classList.contains('is-tall')) placeCardEl.classList.remove('is-tall'); else closePlaceCard(); }
        else if (dy < -40) placeCardEl.classList.add('is-tall');
        else if (Math.abs(dy) < 6) placeCardEl.classList.toggle('is-tall');
        y0 = null;
      };
      grab.addEventListener('pointerup', end);
      grab.addEventListener('pointercancel', end);
    }
    const closeBtn = placeCardEl.querySelector('.map-place-card__close');
    if (closeBtn) closeBtn.addEventListener('click', closePlaceCard);
    const storyBtn = placeCardEl.querySelector('[data-jump-story]');
    if (storyBtn) {
      storyBtn.addEventListener('click', () => {
        const sid = storyBtn.getAttribute('data-jump-story');
        close();
        if (typeof onJumpToStory === 'function') onJumpToStory(sid);
      });
    }
    const shBtn = placeCardEl.querySelector('[data-place-share]');
    if (shBtn) shBtn.addEventListener('click', handleShareMap);

    syncUrl();
  }

  function closePlaceCard() {
    state.placeId = null;
    placeCardEl.classList.remove('is-open');
    placeCardEl.hidden = true;
    districtsEl.querySelectorAll('.map-district-chip').forEach((c) => c.classList.remove('is-active'));
    syncUrl();
  }

  // ── Round 3: Decade Construction Time-Lapse (2026 -> 2036) ────────────────
  function renderTimelapseMilestone(year) {
    const list = getTimelapseMilestones();
    const m = list.find((item) => year >= item.fromYear && year <= item.toYear) || list[list.length - 1];
    if (!m || !tlCardEl) return;
    tlCardEl.style.setProperty('--tl-accent', m.accent || '#0047AB');
    tlCardEl.innerHTML = `
      <span class="map-tl-card__span">${m.spanLabel}</span>
      <h3 class="map-tl-card__title">${m.title}</h3>
      <p class="map-tl-card__desc">${m.summary}</p>
    `;
  }

  function stopTimelapsePlayback() {
    state.timelapsePlaying = false;
    if (state.timelapseRaf) { cancelAnimationFrame(state.timelapseRaf); state.timelapseRaf = 0; }
    if (state.timelapseTimer) { clearInterval(state.timelapseTimer); state.timelapseTimer = 0; }
    if (tlPlayBtn) {
      tlPlayBtn.setAttribute('aria-pressed', 'false');
      tlPlayBtn.textContent = 'Play 10-yr build';
    }
  }

  function clearTimelapse() {
    stopTimelapsePlayback();
    if (!state.timelapseOn) return;
    state.timelapseOn = false;
    const sc = getScene();
    if (sc && sc.setTimelapseYear) sc.setTimelapseYear(null);
    if (ManifestoAudio && ManifestoAudio.setTimelapsePhase) ManifestoAudio.setTimelapsePhase(null);
  }

  function setTimelapseYear(year) {
    const clamped = clamp(Number(year) || 2026, 2026, 2036);
    state.timelapseOn = true;
    state.timelapseYear = clamped;
    if (tlYearEl) tlYearEl.textContent = clamped.toFixed(1).replace(/\.0$/, '');
    if (tlRange) tlRange.value = clamped.toFixed(1);
    renderTimelapseMilestone(clamped);
    const sc = getScene();
    if (sc && sc.setTimelapseYear) sc.setTimelapseYear(clamped);
    if (ManifestoAudio && ManifestoAudio.setTimelapsePhase) ManifestoAudio.setTimelapsePhase(clamped);
  }

  function toggleTimelapsePlay() {
    if (state.timelapsePlaying) {
      stopTimelapsePlayback();
      return;
    }
    if (state.wipeOn) setWipe(false);
    if (state.timelapseYear >= 2035.9) setTimelapseYear(2026);
    state.timelapsePlaying = true;
    if (tlPlayBtn) {
      tlPlayBtn.setAttribute('aria-pressed', 'true');
      tlPlayBtn.textContent = 'Pause build';
    }

    if (reducedMq.matches) {
      // Static year steps under prefers-reduced-motion
      state.timelapseTimer = window.setInterval(() => {
        if (!state.timelapsePlaying) return;
        const next = Math.min(2036, Math.floor(state.timelapseYear) + 1);
        setTimelapseYear(next);
        if (next >= 2036) stopTimelapsePlayback();
      }, 1100);
      return;
    }

    const totalMs = 30000;
    let lastT = performance.now();
    const step = (now) => {
      state.timelapseRaf = 0;
      if (!state.timelapsePlaying || !state.open) return;
      const dt = Math.min(120, now - lastT);
      lastT = now;
      const next = Math.min(2036, state.timelapseYear + (dt / totalMs) * 10);
      setTimelapseYear(next);
      if (next >= 2036) {
        stopTimelapsePlayback();
      } else {
        state.timelapseRaf = requestAnimationFrame(step);
      }
    };
    state.timelapseRaf = requestAnimationFrame(step);
  }

  // ── Round 3: Live 3D "My Commute" Head-to-Head Race ───────────────────────
  function updateRaceBoard({ progress2026 = 0, progress2036 = 0, min2026 = 0, min2036 = 0, savedMin = 0, done = false } = {}) {
    if (raceBar26El) raceBar26El.style.transform = `scaleX(${clamp(progress2026, 0, 1).toFixed(3)})`;
    if (raceBar36El) raceBar36El.style.transform = `scaleX(${clamp(progress2036, 0, 1).toFixed(3)})`;
    if (raceMin26El) raceMin26El.textContent = `${Math.round(min2026)} min`;
    if (raceMin36El) raceMin36El.textContent = `${Math.round(min2036)} min`;
    if (raceResultEl) {
      if (done) {
        const saved = Math.max(1, Math.round(savedMin || (min2026 - min2036)));
        raceResultEl.textContent = `2036 arrived ${saved} min earlier (~${Math.round((saved * 2 * 230) / 60)} hrs/yr back*)`;
      } else {
        raceResultEl.textContent = 'Racing live across the Klang Valley corridor...';
      }
    }
  }

  function stopCommuteRace() {
    state.raceRunning = false;
    if (state.raceFallbackRaf) { cancelAnimationFrame(state.raceFallbackRaf); state.raceFallbackRaf = 0; }
    const sc = getScene();
    if (sc && sc.stopCommuteRace) sc.stopCommuteRace();
    if (raceStopBtn) raceStopBtn.hidden = true;
    if (raceStartBtn) raceStartBtn.querySelector('span').textContent = 'Race 2026 vs 2036';
  }

  function startCommuteRace() {
    const places = getPlaces();
    const fromP = places.find((p) => p.id === state.raceFromId) || places[0];
    const toP = places.find((p) => p.id === state.raceToId) || places[places.length - 1];
    if (!fromP || !toP || fromP.id === toP.id) {
      emitToast('Pick two different stops to race 2026 vs 2036.');
      return;
    }
    stopCommuteRace();
    clearTimelapse();
    if (state.ride) setRideAlong(null);

    const fromPos = { x: fromP.camera ? fromP.camera.x : 0, z: fromP.camera ? fromP.camera.z : 100 };
    const toPos = { x: toP.camera ? toP.camera.x : 0, z: toP.camera ? toP.camera.z : -180 };
    const preset = getRacePresets().find((pr) => pr.fromId === fromP.id && pr.toId === toP.id);
    if (raceCostEl) {
      raceCostEl.textContent = preset
        ? preset.costNote
        : 'Illustrative corridor model: My50 pass (RM 50/mo) vs ~RM 320–550/mo fuel, tolls & city parking.';
    }

    // Pull camera smoothly to frame the full race corridor
    flyTo({
      x: (fromPos.x + toPos.x) * 0.5,
      z: (fromPos.z + toPos.z) * 0.5,
      dist: clamp(Math.hypot(toPos.x - fromPos.x, toPos.z - fromPos.z) * 0.85, 110, 245),
      yaw: 0.35,
      pitch: 0.78,
    });

    state.raceRunning = true;
    if (raceStopBtn) raceStopBtn.hidden = false;
    if (raceStartBtn) raceStartBtn.querySelector('span').textContent = 'Restart Race';
    updateRaceBoard({ progress2026: 0, progress2036: 0, min2026: 0, min2036: 0, done: false });

    const sc = getScene();
    if (sc && sc.startCommuteRace) {
      sc.startCommuteRace({
        fromId: fromP.id,
        toId: toP.id,
        fromPos,
        toPos,
        onUpdate(info) {
          if (!info) return;
          updateRaceBoard(info);
          if (info.done) state.raceRunning = false;
        },
      });
      return;
    }

    // Graceful fallback simulation if 3D race hook is unavailable
    const target26 = preset ? preset.est2026Min : 36;
    const target36 = preset ? preset.est2036Min : 20;
    if (reducedMq.matches) {
      updateRaceBoard({ progress2026: 1, progress2036: 1, min2026: target26, min2036: target36, savedMin: target26 - target36, done: true });
      state.raceRunning = false;
      return;
    }
    const t0 = performance.now();
    const durMs = 9000;
    const tick = (now) => {
      state.raceFallbackRaf = 0;
      if (!state.raceRunning) return;
      const elapsed = (now - t0) / durMs;
      const p36 = Math.min(1, elapsed / 0.56);
      const p26 = Math.min(1, elapsed);
      updateRaceBoard({
        progress2026: p26,
        progress2036: p36,
        min2026: p26 * target26,
        min2036: p36 * target36,
        savedMin: target26 - target36,
        done: p26 >= 1,
      });
      if (p26 < 1) state.raceFallbackRaf = requestAnimationFrame(tick);
      else state.raceRunning = false;
    };
    state.raceFallbackRaf = requestAnimationFrame(tick);
  }

  // ── Round 3: Malaysian Discovery Tracker (0/4) ────────────────────────────
  function getMergedDiscoveries() {
    const base = getDiscoveries();
    const sc = getScene();
    const livePts = sc && sc.getDiscoveryPoints ? sc.getDiscoveryPoints() : null;
    if (!Array.isArray(livePts) || !livePts.length) return base;
    return base.map((d) => {
      const match = livePts.find((pt) => pt.id === d.id);
      if (!match) return d;
      const pos = Array.isArray(match.pos) ? match.pos : (match.x !== undefined ? [match.x, match.y || 0, match.z] : d.worldPos);
      return { ...d, worldPos: pos };
    });
  }

  function renderDiscoveriesUI() {
    const list = getMergedDiscoveries();
    const foundCount = list.filter((d) => state.discoveries.has(d.id)).length;
    if (discCountEl) discCountEl.textContent = `${foundCount}/${list.length || 4}`;
    if (!discListEl) return;
    discListEl.innerHTML = '';
    list.forEach((d) => {
      const found = state.discoveries.has(d.id);
      const card = document.createElement('div');
      card.className = `map-disc-card${found ? ' is-found' : ''}`;
      card.innerHTML = `
        <div class="map-disc-card__top">
          <span class="map-disc-card__name">${d.title}</span>
          <span class="map-disc-card__badge">${found ? 'Found' : 'Hidden'}</span>
        </div>
        <p class="map-disc-card__malay">${d.malayTag || ''}</p>
        <p class="map-disc-card__body">${found ? d.story : d.hint}</p>
        <button type="button" class="map-disc-card__fly">Fly near &rarr;</button>
      `;
      card.querySelector('.map-disc-card__fly').addEventListener('click', () => {
        setDiscoveriesOpen(false);
        clearTimelapse();
        if (d.requiresRain) setRain(true);
        if (d.requiresYear !== undefined) setYear(d.requiresYear);
        if (d.camera) flyTo(d.camera);
        unlockDiscovery(d.id, d.title);
      });
      discListEl.appendChild(card);
    });
  }

  function unlockDiscovery(id, titleOverride = null) {
    if (!id || state.discoveries.has(id)) return;
    state.discoveries.add(id);
    saveDiscoveries(state.discoveries);
    renderDiscoveriesUI();
    const list = getDiscoveries();
    const item = list.find((d) => d.id === id);
    const label = titleOverride || (item ? item.title : id);
    emitToast(`Discovery unlocked (${state.discoveries.size}/${list.length || 4}): ${label}`);
  }

  function checkNearbyDiscoveries() {
    if (!state.open) return;
    getMergedDiscoveries().forEach((d) => {
      if (state.discoveries.has(d.id) || !d.worldPos) return;
      if (d.requiresRain && !state.rain) return;
      // Far-horizon landmark (Blue Mosque at z ~ 410) unlocks when panning south toward Shah Alam
      if (d.id === 'blue-mosque') {
        if (state.cam.z >= 135) unlockDiscovery(d.id, d.title);
        return;
      }
      if (state.cam.dist > 115) return;
      const dist = Math.hypot((d.worldPos[0] || 0) - state.cam.x, (d.worldPos[2] || 0) - state.cam.z);
      if (dist <= 48) unlockDiscovery(d.id, d.title);
    });
  }

  function setDiscoveriesOpen(open) {
    state.discoveriesOpen = Boolean(open);
    if (discBtn) discBtn.setAttribute('aria-expanded', String(state.discoveriesOpen));
    if (discPanelEl) {
      discPanelEl.hidden = !state.discoveriesOpen;
      if (state.discoveriesOpen) {
        renderDiscoveriesUI();
        requestAnimationFrame(() => discPanelEl.classList.add('is-open'));
      } else {
        discPanelEl.classList.remove('is-open');
      }
    }
  }

  // ── Community Civic Pins ──────────────────────────────────────────────────
  function syncPinsToScene() {
    const sc = getScene();
    if (sc && sc.setCommunityPins) sc.setCommunityPins(state.pins);
    renderPinList();
  }

  function renderPinList() {
    if (!state.pins.length) {
      pinListEl.innerHTML = '<p style="margin:4px 0 0;font-size:0.75rem;color:#526275;">No pins dropped yet. Tap the button above, then click anywhere on the 3D streets.</p>';
      return;
    }
    pinListEl.innerHTML = '';
    const pinCats = getPinCategories();
    state.pins.forEach((pin) => {
      const cat = pinCats.find((c) => c.id === pin.category) || pinCats[0];
      const row = document.createElement('div');
      row.className = 'map-pin-item';
      row.innerHTML = `
        <button type="button" class="map-pin-item__go">
          <strong>${cat.label}</strong>
          <span>${pin.note ? pin.note : `Corridor (${Math.round(pin.x)}m, ${Math.round(pin.z)}m)`}</span>
        </button>
        <button type="button" class="map-pin-item__del" aria-label="Remove pin">&times;</button>
      `;
      row.querySelector('.map-pin-item__go').addEventListener('click', () => {
        flyTo({ x: pin.x, z: pin.z, dist: 58, pitch: 0.56 });
      });
      row.querySelector('.map-pin-item__del').addEventListener('click', () => {
        state.pins = state.pins.filter((p) => p.id !== pin.id);
        savePins(state.pins);
        syncPinsToScene();
      });
      pinListEl.appendChild(row);
    });
  }

  function setPinningMode(on) {
    state.pinningMode = Boolean(on);
    pinStartBtn.setAttribute('aria-pressed', String(state.pinningMode));
    surfaceEl.classList.toggle('is-pinning', state.pinningMode);
    if (!state.pinningMode) {
      pinForm.hidden = true;
      state.pendingPinCoord = null;
    }
    syncBanner();
  }

  // ── Build Dynamic Controls Once ───────────────────────────────────────────
  function buildDynamicUI() {
    const places = getPlaces();
    districtsEl.innerHTML = '';
    places.forEach((p) => {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'map-district-chip';
      chip.dataset.place = p.id;
      chip.innerHTML = `<span class="map-district-chip__dot"></span><span>${p.name}</span>`;
      chip.addEventListener('click', () => openPlaceCard(p, true));
      districtsEl.appendChild(chip);
    });

    layerListEl.innerHTML = '';
    layerDefs.forEach((l) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'map-layer-btn';
      btn.dataset.layer = l.id;
      btn.style.setProperty('--layer-color', l.color || '#0047AB');
      btn.setAttribute('aria-pressed', 'true');
      const specText = l.plannerSpec || l.spec || '';
      const row = document.createElement('div');
      row.className = 'map-layer-row';
      row.style.setProperty('--layer-color', l.color || '#0047AB');
      btn.innerHTML = `
        <span class="map-layer-btn__swatch" aria-hidden="true"></span>
        <span class="map-layer-btn__name">${l.label}</span>
        <span class="map-layer-btn__state" aria-hidden="true"></span>
      `;
      const info = document.createElement('button');
      info.type = 'button';
      info.className = 'map-layer-info';
      info.setAttribute('aria-expanded', 'false');
      info.setAttribute('aria-label', `About ${l.label}`);
      info.textContent = 'i';
      const more = document.createElement('div');
      more.className = 'map-layer-more';
      more.hidden = true;
      more.innerHTML = `<p>${l.effect || l.desc || ''}</p>${specText ? `<p class="map-layer-btn__spec">${specText}</p>` : ''}`;
      info.addEventListener('click', () => {
        const open = more.hidden;
        more.hidden = !open;
        info.setAttribute('aria-expanded', String(open));
      });
      btn.addEventListener('click', () => {
        state.layers[l.id] = !state.layers[l.id];
        syncLayersToScene();
      });
      row.append(btn, info, more);
      layerListEl.appendChild(row);
    });

    const personas = getPersonas();
    personaGridEl.innerHTML = '';
    personas.forEach((p) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'map-persona-chip';
      btn.dataset.persona = p.id;
      btn.style.setProperty('--p-color', p.color || '#0047AB');
      btn.innerHTML = `<span class="map-persona-chip__dot" aria-hidden="true"></span><span>${p.name}</span>`;
      btn.addEventListener('click', () => {
        selectPersona(state.personaId === p.id ? null : p.id);
      });
      personaGridEl.appendChild(btn);
    });
    selectPersona(null);
    renderLegend();

    todPresetsEl.innerHTML = '';
    getTodPresets().forEach((pr) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'map-chip-btn';
      b.dataset.hour = String(pr.hour);
      b.setAttribute('aria-pressed', 'false');
      b.textContent = pr.label;
      b.addEventListener('click', () => {
        setTimeOfDay(pr.hour);
        if (pr.rain || pr.label === 'Hujan') setRain(true);
      });
      todPresetsEl.appendChild(b);
    });

    heatmapGridEl.innerHTML = '';
    const heatList = getHeatmaps();
    const withOff = heatList.some((h) => h.id === 'none') ? heatList : [{ id: 'none', label: 'Off' }, ...heatList];
    withOff.forEach((hm) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'map-chip-btn';
      b.dataset.heatmap = hm.id;
      b.setAttribute('aria-pressed', String(hm.id === 'none'));
      b.textContent = hm.label || hm.id;
      b.addEventListener('click', () => setHeatmap(hm.id));
      heatmapGridEl.appendChild(b);
    });

    rideGridEl.innerHTML = '';
    RIDE_MODES.forEach((rm) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'map-chip-btn';
      b.dataset.ride = rm.id;
      b.setAttribute('aria-pressed', 'false');
      b.textContent = rm.label;
      b.addEventListener('click', () => setRideAlong(state.ride === rm.id ? null : rm.id));
      rideGridEl.appendChild(b);
    });

    pinCatsEl.innerHTML = '';
    getPinCategories().forEach((cat) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'map-chip-btn';
      b.dataset.pincat = cat.id;
      b.setAttribute('aria-pressed', String(cat.id === state.pendingPinCat));
      b.textContent = cat.label;
      b.addEventListener('click', () => {
        state.pendingPinCat = cat.id;
        pinCatsEl.querySelectorAll('button').forEach((x) => {
          x.setAttribute('aria-pressed', String(x.dataset.pincat === cat.id));
        });
      });
      pinCatsEl.appendChild(b);
    });

    renderPinList();
    renderTimelapseMilestone(state.timelapseYear);
    renderDiscoveriesUI();

    // Populate Race presets + From/To selects
    if (racePresetsEl) {
      racePresetsEl.innerHTML = '';
      getRacePresets().forEach((pr, idx) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = `map-race-preset-btn${idx === 0 ? ' is-active' : ''}`;
        b.textContent = pr.label;
        b.addEventListener('click', () => {
          state.raceFromId = pr.fromId;
          state.raceToId = pr.toId;
          if (raceFromSel) raceFromSel.value = pr.fromId;
          if (raceToSel) raceToSel.value = pr.toId;
          racePresetsEl.querySelectorAll('button').forEach((x) => x.classList.toggle('is-active', x === b));
          startCommuteRace();
        });
        racePresetsEl.appendChild(b);
      });
    }
    if (raceFromSel && raceToSel) {
      raceFromSel.innerHTML = '';
      raceToSel.innerHTML = '';
      places.forEach((p) => {
        const o1 = document.createElement('option');
        o1.value = p.id;
        o1.textContent = p.name;
        raceFromSel.appendChild(o1);
        const o2 = document.createElement('option');
        o2.value = p.id;
        o2.textContent = p.name;
        raceToSel.appendChild(o2);
      });
      raceFromSel.value = state.raceFromId;
      raceToSel.value = state.raceToId;
    }
  }

  // ── Search & Filter ───────────────────────────────────────────────────────
  function renderSearch(query) {
    const q = (query || '').trim().toLowerCase();
    searchClear.hidden = !q;
    if (!q) {
      searchResults.hidden = true;
      return;
    }
    const matches = getPlaces().filter((p) => {
      const kw = Array.isArray(p.keywords) ? p.keywords.join(' ') : '';
      const hay = `${p.name} ${p.district || ''} ${p.malayTag || ''} ${kw} ${p.before2026 || ''} ${p.after2036 || ''}`.toLowerCase();
      return hay.includes(q);
    });
    if (!matches.length) {
      searchResults.innerHTML = '<div style="padding:10px;font-size:0.78rem;color:#526275;">No matching place in the corridor yet.</div>';
      searchResults.hidden = false;
      return;
    }
    searchResults.innerHTML = '';
    matches.slice(0, 8).forEach((p) => {
      const item = document.createElement('button');
      item.type = 'button';
      item.className = 'map-search__item';
      item.setAttribute('role', 'option');
      item.innerHTML = `<strong>${p.name}</strong><span>${p.district || 'Klang Valley'}</span>`;
      item.addEventListener('click', () => {
        searchInput.value = p.name;
        searchResults.hidden = true;
        openPlaceCard(p, true);
      });
      searchResults.appendChild(item);
    });
    searchResults.hidden = false;
  }

  searchInput.addEventListener('input', () => renderSearch(searchInput.value));
  searchInput.addEventListener('focus', () => { if (searchInput.value.trim()) renderSearch(searchInput.value); });
  searchClear.addEventListener('click', () => {
    searchInput.value = '';
    renderSearch('');
    searchInput.focus();
  });

  // ── Share & Postcard Actions ──────────────────────────────────────────────
  async function handleShareMap() {
    const url = getShareUrl();
    const activePlace = getPlaces().find((p) => p.id === state.placeId);
    const title = activePlace ? `${activePlace.name} · Jalan Kita Map` : 'Jalan Kita · Explorable Klang Valley Map';
    if (window.matchMedia('(pointer: coarse)').matches && typeof navigator.share === 'function') {
      try {
        await navigator.share({ title, text: 'Explore this 2036 Klang Valley street proposal in 3D.', url });
        return;
      } catch (err) {
        if (err && err.name === 'AbortError') return;
      }
    }
    const ok = await copyText(url);
    emitToast(ok ? 'Map view link copied — share your street!' : url);
  }

  async function handleMapPostcard() {
    const activePlace = getPlaces().find((p) => p.id === state.placeId);
    const activePersona = getPersonas().find((p) => p.id === state.personaId);
    const canvas = document.getElementById('scene-canvas');
    const title = activePlace ? activePlace.name : 'Klang Valley · Explorable Map';
    const subtitle = activePersona
      ? `${activePersona.name}: ${activePersona.gain}`
      : (activePlace ? activePlace.after2036 : 'Roam the 2036 corridor, toggle proposals live, and compare 2026 vs 2036.');
    const stat = activePlace && activePlace.metrics && activePlace.metrics.time
      ? activePlace.metrics.time
      : (state.year < 0.5 ? '2026 · Today' : '40 min → 22 min · 2036');
    try {
      const res = await exportStagePostcard({
        canvas,
        title,
        subtitle,
        stat,
        stageKey: state.placeId || 'showcase',
        yearLabel: state.wipeOn ? '2026 | 2036 SPLIT' : (state.year < 0.5 ? '2026 TODAY' : '2036 MAP'),
      });
      emitToast(`Saved 1200×630 map postcard (${Math.round((res.bytes || 0) / 1024)} KB).`);
    } catch (_) {
      emitToast('Could not export map postcard.');
    }
  }

  // ── Free-Roam Pointer, Pinch & Wheel Gestures on #map-surface ─────────────
  const activePointers = new Map();
  let dragStart = null;
  let lastPinchDist = 0;

  surfaceEl.addEventListener('pointerdown', (e) => {
    if (!state.open) return;
    if (state.ride) setRideAlong(null);
    searchResults.hidden = true;
    try { surfaceEl.setPointerCapture(e.pointerId); } catch (_) {}
    activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (activePointers.size === 1) {
      dragStart = {
        id: e.pointerId,
        x: e.clientX,
        y: e.clientY,
        lastX: e.clientX,
        lastY: e.clientY,
        t: performance.now(),
        orbit: e.button === 2 || e.shiftKey,
        moved: 0,
      };
      surfaceEl.classList.add('is-dragging');
    } else if (activePointers.size === 2) {
      const pts = Array.from(activePointers.values());
      lastPinchDist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
    }
  });

  surfaceEl.addEventListener('pointermove', (e) => {
    if (!state.open || !activePointers.has(e.pointerId)) return;
    activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (activePointers.size === 2) {
      const pts = Array.from(activePointers.values());
      const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      if (lastPinchDist > 0) {
        const ratio = lastPinchDist / Math.max(20, dist);
        state.cam.dist = clamp(state.cam.dist * ratio, 22, 280);
        pushCamera(false);
      }
      lastPinchDist = dist;
      return;
    }

    if (!dragStart || dragStart.id !== e.pointerId) return;
    const dx = e.clientX - dragStart.lastX;
    const dy = e.clientY - dragStart.lastY;
    dragStart.lastX = e.clientX;
    dragStart.lastY = e.clientY;
    dragStart.moved += Math.hypot(dx, dy);

    if (dragStart.orbit) {
      state.cam.yaw -= dx * 0.0045;
      state.cam.pitch = clamp(state.cam.pitch + dy * 0.0035, 0.22, 1.32);
    } else {
      const panScale = (state.cam.dist / 160) * 0.34;
      const cosY = Math.cos(state.cam.yaw);
      const sinY = Math.sin(state.cam.yaw);
      state.cam.x += (-dx * cosY - dy * sinY) * panScale;
      state.cam.z += (dx * sinY - dy * cosY) * panScale;
    }
    pushCamera(false);
  });

  function finishPointer(e) {
    if (!activePointers.has(e.pointerId)) return;
    activePointers.delete(e.pointerId);
    if (activePointers.size < 2) lastPinchDist = 0;

    if (dragStart && dragStart.id === e.pointerId) {
      const elapsed = performance.now() - dragStart.t;
      const wasTap = dragStart.moved <= 8 && elapsed < 320 && !dragStart.orbit;
      dragStart = null;
      surfaceEl.classList.remove('is-dragging');

      if (wasTap && state.open) {
        const rect = surfaceEl.getBoundingClientRect();
        const ndcX = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
        const ndcY = -(((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 - 1);
        const sc = getScene();
        const hit = sc && sc.raycastMapGround ? sc.raycastMapGround(ndcX, ndcY) : { x: state.cam.x, z: state.cam.z };

        if (state.pinningMode && hit) {
          state.pendingPinCoord = { x: hit.x, z: hit.z };
          pinForm.hidden = false;
          setTab('pins');
          setDockOpen(true);
          if (pinNoteInput) pinNoteInput.focus();
        } else if (hit) {
          // Find closest place within 48m of tapped ground point
          let best = null;
          let bestD = 48;
          getPlaces().forEach((p) => {
            const c = p.camera || p;
            const d = Math.hypot((c.x || 0) - hit.x, (c.z || 0) - hit.z);
            if (d < bestD) { bestD = d; best = p; }
          });
          if (best) openPlaceCard(best, false);
        }
      }
    }
  }

  surfaceEl.addEventListener('pointerup', finishPointer);
  surfaceEl.addEventListener('pointercancel', finishPointer);
  surfaceEl.addEventListener('contextmenu', (e) => e.preventDefault());

  surfaceEl.addEventListener('wheel', (e) => {
    if (!state.open) return;
    e.preventDefault();
    if (state.ride) setRideAlong(null);
    const factor = 1 + clamp(e.deltaY, -120, 120) * 0.0014;
    state.cam.dist = clamp(state.cam.dist * factor, 22, 280);
    pushCamera(false);
  }, { passive: false });

  // ── UI Button Bindings ────────────────────────────────────────────────────
  $('#map-back-story').addEventListener('click', () => close());
  $('#map-share-btn').addEventListener('click', handleShareMap);
  $('#map-postcard-btn').addEventListener('click', handleMapPostcard);
  dockToggleBtn.addEventListener('click', () => setDockOpen(!state.dockOpen));

  rootEl.querySelectorAll('.map-dock__tab').forEach((btn) => {
    btn.addEventListener('click', () => setTab(btn.dataset.tab));
  });

  rootEl.querySelectorAll('[data-layer-preset]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const on = btn.dataset.layerPreset === 'all';
      layerDefs.forEach((l) => { state.layers[l.id] = on; });
      syncLayersToScene();
    });
  });

  personaClearBtn.addEventListener('click', () => selectPersona(null));
  todRange.addEventListener('input', () => setTimeOfDay(Number(todRange.value)));
  worldRainBtn.addEventListener('click', () => setRain(!state.rain));
  rainBtn.addEventListener('click', () => setRain(!state.rain));
  wipeBtn.addEventListener('click', () => setWipe(!state.wipeOn));
  quickRideBtn.addEventListener('click', () => setRideAlong(state.ride === 'bus' ? null : 'bus'));

  yearSegBtns.forEach((b) => {
    b.addEventListener('click', () => {
      clearTimelapse();
      if (state.wipeOn) setWipe(false);
      setYear(Number(b.dataset.year));
    });
  });

  if (discBtn) discBtn.addEventListener('click', () => setDiscoveriesOpen(!state.discoveriesOpen));
  if (discCloseBtn) discCloseBtn.addEventListener('click', () => setDiscoveriesOpen(false));

  if (tlPlayBtn) tlPlayBtn.addEventListener('click', toggleTimelapsePlay);
  if (tlRange) {
    tlRange.addEventListener('input', () => {
      stopTimelapsePlayback();
      setTimelapseYear(Number(tlRange.value));
    });
  }
  if (tlResetBtn) {
    tlResetBtn.addEventListener('click', () => {
      clearTimelapse();
      if (tlYearEl) tlYearEl.textContent = '2026';
      if (tlRange) tlRange.value = '2026';
      renderTimelapseMilestone(2026);
    });
  }
  rootEl.querySelectorAll('[data-tl-jump]').forEach((b) => {
    b.addEventListener('click', () => {
      stopTimelapsePlayback();
      setTimelapseYear(Number(b.dataset.tlJump));
    });
  });

  if (raceFromSel) raceFromSel.addEventListener('change', () => { state.raceFromId = raceFromSel.value; });
  if (raceToSel) raceToSel.addEventListener('change', () => { state.raceToId = raceToSel.value; });
  if (raceStartBtn) raceStartBtn.addEventListener('click', startCommuteRace);
  if (raceStopBtn) raceStopBtn.addEventListener('click', stopCommuteRace);

  viewToggleBtn.addEventListener('click', () => {
    if (state.ride) setRideAlong(null);
    if (state.overviewMode) {
      state.cam.dist = 46;
      state.cam.pitch = 0.44;
    } else {
      state.cam.dist = 205;
      state.cam.pitch = 0.86;
    }
    pushCamera(false);
  });

  $('#map-zoom-in').addEventListener('click', () => {
    state.cam.dist = clamp(state.cam.dist * 0.78, 22, 280);
    pushCamera(false);
  });
  $('#map-zoom-out').addEventListener('click', () => {
    state.cam.dist = clamp(state.cam.dist * 1.28, 22, 280);
    pushCamera(false);
  });
  $('#map-rot-left').addEventListener('click', () => {
    state.cam.yaw += 0.32;
    pushCamera(false);
  });
  $('#map-rot-right').addEventListener('click', () => {
    state.cam.yaw -= 0.32;
    pushCamera(false);
  });
  $('#map-rot-reset').addEventListener('click', () => {
    state.cam.yaw = 0.35;
    state.cam.pitch = state.overviewMode ? 0.82 : 0.48;
    pushCamera(false);
  });

  pinStartBtn.addEventListener('click', () => {
    setPinningMode(!state.pinningMode);
    if (state.pinningMode && phoneMq.matches) setDockOpen(false);
  });
  $('#map-pin-cancel').addEventListener('click', () => setPinningMode(false));

  pinForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const coord = state.pendingPinCoord || { x: state.cam.x, z: state.cam.z };
    const note = (pinNoteInput.value || '').trim().slice(0, 120);
    const pin = {
      id: `pin-${Date.now().toString(36)}`,
      x: Math.round(coord.x * 10) / 10,
      z: Math.round(coord.z * 10) / 10,
      category: state.pendingPinCat,
      note,
      createdAt: new Date().toISOString().slice(0, 10),
    };
    state.pins.unshift(pin);
    savePins(state.pins);
    pinNoteInput.value = '';
    setPinningMode(false);
    syncPinsToScene();
    emitToast('Anonymous civic pin dropped on your map.');
  });

  bannerExitBtn.addEventListener('click', () => {
    if (state.pinningMode) setPinningMode(false);
    else if (state.ride) setRideAlong(null);
  });

  // ── Keyboard Navigation (WASD / Arrows / +/- / Q / E / B / R / Esc) ───────
  function onKeyDown(e) {
    if (!state.open) return;
    if (e.target instanceof Element && e.target.closest('input, textarea, select, [contenteditable]')) {
      if (e.key === 'Escape') {
        e.target.blur();
        searchResults.hidden = true;
      }
      return;
    }

    const step = (state.cam.dist / 120) * 14;
    const cosY = Math.cos(state.cam.yaw);
    const sinY = Math.sin(state.cam.yaw);

    if (e.key === 'Escape') {
      e.preventDefault();
      if (state.discoveriesOpen) setDiscoveriesOpen(false);
      else if (state.pinningMode) setPinningMode(false);
      else if (state.raceRunning) stopCommuteRace();
      else if (state.ride) setRideAlong(null);
      else if (state.wipeOn) setWipe(false);
      else if (!placeCardEl.hidden) closePlaceCard();
      else close();
    } else if (e.key === 'w' || e.key === 'W' || e.key === 'ArrowUp') {
      e.preventDefault();
      state.cam.x -= sinY * step;
      state.cam.z -= cosY * step;
      pushCamera(false);
    } else if (e.key === 's' || e.key === 'S' || e.key === 'ArrowDown') {
      e.preventDefault();
      state.cam.x += sinY * step;
      state.cam.z += cosY * step;
      pushCamera(false);
    } else if (e.key === 'a' || e.key === 'A' || e.key === 'ArrowLeft') {
      e.preventDefault();
      state.cam.x -= cosY * step;
      state.cam.z += sinY * step;
      pushCamera(false);
    } else if (e.key === 'd' || e.key === 'D' || e.key === 'ArrowRight') {
      e.preventDefault();
      state.cam.x += cosY * step;
      state.cam.z -= sinY * step;
      pushCamera(false);
    } else if (e.key === '+' || e.key === '=') {
      e.preventDefault();
      state.cam.dist = clamp(state.cam.dist * 0.82, 22, 280);
      pushCamera(false);
    } else if (e.key === '-' || e.key === '_') {
      e.preventDefault();
      state.cam.dist = clamp(state.cam.dist * 1.22, 22, 280);
      pushCamera(false);
    } else if (e.key === 'q' || e.key === 'Q') {
      e.preventDefault();
      state.cam.yaw += 0.18;
      pushCamera(false);
    } else if (e.key === 'e' || e.key === 'E') {
      e.preventDefault();
      state.cam.yaw -= 0.18;
      pushCamera(false);
    } else if (e.key === 'b' || e.key === 'B') {
      e.preventDefault();
      if (state.wipeOn) setWipe(false);
      setYear(state.year >= 0.5 ? 0 : 1);
    } else if (e.key === 'r' || e.key === 'R') {
      e.preventDefault();
      setRain(!state.rain);
    }
  }
  window.addEventListener('keydown', onKeyDown);

  // ── Open & Close Lifecycle ────────────────────────────────────────────────
  let built = false;

  function applyOptions(opts = {}) {
    if (opts.layers) {
      if (opts.layers === 'none') {
        layerDefs.forEach((l) => { state.layers[l.id] = false; });
      } else if (Array.isArray(opts.layers)) {
        const set = new Set(opts.layers);
        layerDefs.forEach((l) => { state.layers[l.id] = set.has(l.id); });
      } else if (typeof opts.layers === 'object') {
        Object.assign(state.layers, opts.layers);
      }
      syncLayersToScene();
    }
    if (opts.year !== undefined) {
      setYear(opts.year === '2026' || opts.year === 0 ? 0 : 1);
    } else {
      setYear(state.year);
    }
    if (opts.tod !== undefined) setTimeOfDay(Number(opts.tod));
    if (opts.rain !== undefined) setRain(Boolean(opts.rain));
    if (opts.heatmap !== undefined) setHeatmap(opts.heatmap);
    if (opts.persona !== undefined) selectPersona(opts.persona);
    if (opts.wipe !== undefined && opts.wipe !== null && opts.wipe !== false) {
      setWipe(true, typeof opts.wipe === 'number' ? opts.wipe : 0.5);
    }
    if (opts.ride) setRideAlong(opts.ride);
    if (opts.tab) { setTab(opts.tab); setDockOpen(true); }
    if (opts.preset) {
      const pr = getRacePresets().find((item) => item.id === opts.preset);
      if (pr) {
        state.raceFromId = pr.fromId;
        state.raceToId = pr.toId;
        if (raceFromSel) raceFromSel.value = pr.fromId;
        if (raceToSel) raceToSel.value = pr.toId;
        if (racePresetsEl) {
          const allPresets = getRacePresets();
          racePresetsEl.querySelectorAll('button').forEach((btn, idx) => {
            btn.classList.toggle('is-active', allPresets[idx] && allPresets[idx].id === pr.id);
          });
        }
        startCommuteRace();
      }
    }
    if (opts.build !== undefined) { setTab('build'); setDockOpen(true); setTimelapseYear(Number(opts.build)); }
    if (opts.buildAutoplay) {
      setTab('build');
      setDockOpen(true);
      setTimelapseYear(2026);
      if (!state.timelapsePlaying) toggleTimelapsePlay();
    }
    if (opts.place) {
      const p = getPlaces().find((item) => item.id === opts.place);
      if (p) openPlaceCard(p, true);
    }
  }

  function open(opts = {}) {
    if (!built) {
      built = true;
      buildDynamicUI();
    }
    if (!state.open) {
      state.open = true;
      document.documentElement.classList.add('is-map-mode');
      rootEl.hidden = false;
      setDockOpen(!phoneMq.matches);

      const sc = getScene();
      if (sc && sc.setPhoneLightMode) sc.setPhoneLightMode(phoneMq.matches);
      if (sc && sc.enterMapMode) sc.enterMapMode({ camera: state.cam });
      syncLayersToScene();
      syncPinsToScene();
      if (typeof onEnter === 'function') onEnter();
      window.dispatchEvent(new CustomEvent('map:enter'));
    }

    if (opts && Object.keys(opts).length) {
      applyOptions(opts);
    } else {
      pushCamera(false);
    }
    syncUrl();
  }

  function close() {
    if (!state.open) return;
    state.open = false;
    setDiscoveriesOpen(false);
    clearTimelapse();
    stopCommuteRace();
    setPinningMode(false);
    setRideAlong(null);
    setWipe(false);
    closePlaceCard();

    const sc = getScene();
    if (sc && sc.setPersonaRoute) sc.setPersonaRoute(null);
    if (sc && sc.setHeatmap) sc.setHeatmap('none');
    if (sc && sc.setTimeOfDay) sc.setTimeOfDay(null);
    if (sc && sc.setRainOverride) sc.setRainOverride(null);
    if (sc && sc.exitMapMode) sc.exitMapMode();

    ManifestoAudio.setCompareOverride(false);
    ManifestoAudio.setRain(0);
    if (ManifestoAudio.setTimeOfDay) ManifestoAudio.setTimeOfDay(null);
    if (ManifestoAudio.setSplitWipeAudio) ManifestoAudio.setSplitWipeAudio(null);
    if (ManifestoAudio.setTimelapsePhase) ManifestoAudio.setTimelapsePhase(null);

    document.documentElement.classList.remove('is-map-mode');
    rootEl.hidden = true;
    try {
      if (window.location.search.includes('mode=map')) {
        history.replaceState(null, '', window.location.pathname);
      }
    } catch (_) {}

    if (typeof onExit === 'function') onExit();
    window.dispatchEvent(new CustomEvent('map:exit'));
  }

  function destroy() {
    close();
    window.removeEventListener('keydown', onKeyDown);
    splitWipe.destroy();
    rootEl.remove();
    if (singleton === controller) singleton = null;
  }

  const controller = {
    open,
    close,
    isOpen: () => state.open,
    setState: applyOptions,
    getShareUrl,
    mountSplitWipe,
    destroy,
  };

  singleton = controller;
  return controller;
}

export function openMapMode(opts = {}) {
  const ctrl = singleton || initMapMode();
  ctrl.open(opts);
  return ctrl;
}

export function closeMapMode() {
  if (singleton) singleton.close();
}

export function parseMapUrlParams(search = typeof window !== 'undefined' ? window.location.search : '') {
  const params = new URLSearchParams(search);
  if (params.get('mode') !== 'map') return null;
  const opts = {};
  const place = params.get('place');
  if (place) opts.place = place;
  const layers = params.get('layers');
  if (layers) opts.layers = layers === 'none' ? 'none' : layers.split(',').filter(Boolean);
  const persona = params.get('persona');
  if (persona) opts.persona = persona;
  const year = params.get('year');
  if (year) opts.year = year === '2026' ? 0 : 1;
  const tod = params.get('tod');
  if (tod !== null && !Number.isNaN(Number(tod))) opts.tod = Number(tod);
  const wipe = params.get('wipe');
  if (wipe !== null && !Number.isNaN(Number(wipe))) opts.wipe = Number(wipe);
  const heatmap = params.get('heatmap');
  if (heatmap) opts.heatmap = heatmap;
  if (params.get('rain') === '1') opts.rain = true;
  const tab = params.get('tab');
  if (tab) opts.tab = tab;
  const build = params.get('build');
  if (build !== null && !Number.isNaN(Number(build))) opts.build = Number(build);
  return opts;
}
