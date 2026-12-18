import { PAL, LINES } from './palette.js';

/**
 * 2D transit kit. Every function returns an HTML/SVG string, so any page can drop it in with innerHTML.
 * Icons use a 32x32 grid, fill `currentColor`, and cut-outs use `var(--tk-on, #fff)`.
 */

const rr = (x, y, w, h, r) =>
  `M${x + r} ${y}h${w - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${h - 2 * r}a${r} ${r} 0 0 1 -${r} ${r}h-${w - 2 * r}a${r} ${r} 0 0 1 -${r} -${r}v-${h - 2 * r}a${r} ${r} 0 0 1 ${r} -${r}Z`;
const ci = (cx, cy, r) => `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 -${2 * r} 0Z`;
const cut = (d) => `<path d="${d}" fill="currentColor" fill-rule="evenodd"/>`;
const on = (d) => `<path d="${d}" fill="var(--tk-on,#fff)"/>`;

const G = {
  bus: () =>
    cut(rr(5, 3, 22, 22, 5) + rr(8, 6.5, 16, 8, 2) + ci(10.5, 19.5, 1.7) + ci(21.5, 19.5, 1.7)) +
    cut(rr(7.5, 24.5, 4.5, 4, 1.5) + rr(20, 24.5, 4.5, 4, 1.5)),
  busSide: () =>
    cut(rr(2, 7, 28, 15, 4) + rr(5, 10, 5, 5, 1) + rr(12, 10, 5, 5, 1) + rr(19, 10, 5, 5, 1) + rr(26, 10, 2.5, 5, 1)) +
    cut(ci(9, 23, 3) + ci(23, 23, 3)),
  train: () =>
    cut(rr(7, 3, 18, 21, 7) + rr(10, 7, 12, 7, 2.5) + ci(12, 19, 1.6) + ci(20, 19, 1.6)) +
    cut(rr(12, 0.8, 8, 1.6, 0.8) + rr(5, 26, 22, 2.4, 1.2) + rr(9, 24, 2.2, 2, 0.5) + rr(20.8, 24, 2.2, 2, 0.5)),
  trainSide: () =>
    cut(rr(1.5, 9, 29, 13, 5) + rr(5, 11.5, 4, 5, 1) + rr(11, 11.5, 4, 5, 1) + rr(17, 11.5, 4, 5, 1) + rr(23, 11.5, 5, 5, 1.5)) +
    cut(rr(0, 24.5, 32, 2, 1)),
  station: () =>
    cut('M2 13C2 8 8 4 16 4s14 4 14 9Z') +
    cut(rr(4, 14, 3.4, 10, 0.6) + rr(10.3, 14, 3.4, 10, 0.6) + rr(18.3, 14, 3.4, 10, 0.6) + rr(24.6, 14, 3.4, 10, 0.6) + rr(2, 24.5, 28, 3.5, 1)),
  stop: () =>
    cut(rr(15, 12, 2, 17, 1) + rr(11, 27.5, 10, 2, 1)) +
    cut(rr(6, 2.5, 20, 11, 3.5)) +
    `<g transform="translate(9.5 3.6) scale(.4375)" style="color:var(--tk-on,#fff)">${G.bus()}</g>`,
  shelter: () =>
    cut('M2 9C2 6 4 5 6 5h20c2 0 4 1 4 4v1.6H2Z') +
    cut(rr(5, 11, 2, 15, 1) + rr(25, 11, 2, 15, 1) + rr(9, 19, 14, 2.6, 1.3) + rr(3, 26.5, 26, 2, 1)),
  walk: () =>
    cut(ci(17.5, 5.5, 3)) +
    cut('M14 12.5c1.6-1 4.4-1 6 .6l1.8 3.4 3.2 1.4a1.4 1.4 0 0 1-1 2.6l-3.8-1.6-1-1.8-1 4.2 3.2 3.4v6.6a1.5 1.5 0 0 1-3 0v-5.6l-2.8-3-1.6 7.2a1.5 1.5 0 0 1-3-.6l2-10.4-1.5 1.2-.8 3a1.4 1.4 0 0 1-2.7-.8l1-3.6c.2-.8.7-1.4 1.4-1.8Z'),
  bike: () =>
    cut(ci(7.5, 21, 5.5) + ci(7.5, 21, 3.9)) + cut(ci(24.5, 21, 5.5) + ci(24.5, 21, 3.9)) +
    cut('M14 9.5h4.2l2.6 8.6-1.8.6-2.2-7.2h-2.8l-.6 2.4 4.2 4.8-.6 4.6-1.9-.2.4-3.6-3.6-3.2-2 3.6-1.7-.9 3-5.5Z') + cut(ci(21.5, 6.5, 2.5)),
  moto: () =>
    cut(ci(7, 22, 4.5) + ci(7, 22, 3)) + cut(ci(25, 22, 4.5) + ci(25, 22, 3)) +
    cut('M10 12h7l3.6 4.6 3.4-.2 1.4 2.6-1.8 1-1.4-1.6h-4.4l-1 4h-2.4l.8-4.4-3.2-1.8-1.6 2.2H7.8Z') + cut(rr(17, 9, 6, 2, 1)),
  transfer: () =>
    cut('M4 11h20l-4.5-4.5 2-2L30 12l-8.5 7.5-2-2L24 13H4ZM28 21H8l4.5 4.5-2 2L2 20l8.5-7.5 2 2L8 19h20Z'),
  clock: () => cut(ci(16, 16, 13) + ci(16, 16, 10.6)) + cut('M15 8.5h2v7l4.6 2.8-1 1.7-5.6-3.4Z'),
  access: () =>
    cut(ci(13, 5, 3)) + cut('M11 10h4v6h6l3 8h-2.6l-2.4-5.5h-6.6a2 2 0 0 1-2-2Z') + cut('M11 17.5a6.5 6.5 0 1 0 9 8.2l-1.8-.9a4.5 4.5 0 1 1-6.2-5.4Z'),
  lift: () => cut(rr(4, 3, 24, 26, 3.5) + rr(7, 6, 18, 20, 1.5)) + cut('M16 8.5l4 5h-8ZM16 23.5l-4-5h8Z'),
  live: () => cut(ci(16, 24, 3)) + cut('M8.2 17.6a11 11 0 0 1 15.6 0l-1.9 1.9a8.3 8.3 0 0 0-11.8 0Zm-5-5a18 18 0 0 1 25.6 0l-1.9 1.9a15.3 15.3 0 0 0-21.8 0Z'),
  pin: () => cut('M16 30.5S5 19.5 5 12.2a11 11 0 0 1 22 0C27 19.5 16 30.5 16 30.5Z' + ci(16, 12.2, 4.4)),
};

/** Inner SVG markup for an icon (for embedding inside an existing <svg>). */
export const iconPaths = (name) => G[name]();
export const ICON_NAMES = Object.keys(G).filter((k) => k !== 'pin');

/** One icon as inline SVG. `size` in px, `title` makes it announced to screen readers. */
export function icon(name, { size = 24, title = '', cls = '' } = {}) {
  const g = G[name];
  if (!g) throw new Error('transit icon: unknown ' + name);
  const a11y = title ? `role="img" aria-label="${title}"` : 'aria-hidden="true" focusable="false"';
  return `<svg class="tk-icon ${cls}" width="${size}" height="${size}" viewBox="0 0 32 32" ${a11y}>${title ? `<title>${title}</title>` : ''}${g()}</svg>`;
}

/** Pill with a line's mode glyph and number. Reads on light and dark. */
export function lineBadge(id, { size = 'md' } = {}) {
  const L = LINES[id];
  if (!L) throw new Error('transit line: unknown ' + id);
  return `<span class="tk-badge tk-${size}" style="--tk-c:${L.color};--tk-ink:${L.ink}" title="${L.name}">${icon(L.mode, { size: size === 'lg' ? 22 : 16 })}<b>${L.label}</b></span>`;
}

/** Map pin. kind: 'bus' | 'rail' | 'hub' (interchange) | 'you'. The halo pulses with transform and opacity only. */
export function stopMarker(kind = 'bus', { label = '', line = '', active = false } = {}) {
  const color = line && LINES[line] ? LINES[line].color : kind === 'rail' ? PAL.red : kind === 'hub' ? PAL.emerald : PAL.cobalt;
  const glyph = kind === 'rail' ? 'train' : kind === 'hub' ? 'station' : kind === 'you' ? 'walk' : 'bus';
  return `<div class="tk-marker tk-${kind}${active ? ' is-active' : ''}" style="--tk-c:${color}">
    <i class="tk-halo"></i>
    <svg class="tk-pin" width="44" height="52" viewBox="0 0 32 36" aria-hidden="true">
      <path d="M16 34.5S4.5 23 4.5 14.6a11.5 11.5 0 0 1 23 0C27.5 23 16 34.5 16 34.5Z" fill="var(--tk-c)" stroke="#fff" stroke-width="1.6"/>
      <g transform="translate(7.2 5.6) scale(.55)" style="color:#fff">${G[glyph]()}</g>
    </svg>
    ${label ? `<span class="tk-tag">${label}</span>` : ''}
  </div>`;
}

/**
 * Line diagram. `stops` = [{name, hub?, walkMin?}], `at` = index of the active stop.
 * Vertical on phones, same markup. Draws the line itself in CSS.
 */
export function routeStrip(lineId, stops, { at = -1 } = {}) {
  const L = LINES[lineId];
  return `<ol class="tk-route" style="--tk-c:${L.color}" aria-label="${L.name} stops">${stops
    .map(
      (s, i) => `<li class="${s.hub ? 'is-hub ' : ''}${i === at ? 'is-here ' : ''}${i < at ? 'is-past' : ''}">
        <span class="tk-dot"></span><span class="tk-name">${s.name}</span>${s.hub ? icon('transfer', { size: 16, title: 'Interchange' }) : ''}${i === at ? '<em>You are here</em>' : ''}
      </li>`
    )
    .join('')}</ol>`;
}

/** LED-style arrival board. rows = [{line, to, min, live?}]. */
export function arrivalBoard(stopName, rows) {
  return `<section class="tk-board" aria-label="Departures from ${stopName}">
    <header><span>${icon('stop', { size: 20 })}${stopName}</span><span class="tk-live">${icon('live', { size: 14 })} live</span></header>
    ${rows
      .map(
        (r) => `<div class="tk-row">${lineBadge(r.line, { size: 'sm' })}<span class="tk-to">${r.to}</span>
        <span class="tk-min${r.min <= 1 ? ' is-due' : ''}">${r.delayed ? '<em class="tk-delay">Delayed</em> ' : ''}${r.min <= 1 ? 'Due' : r.min + ' min'}</span></div>`
      )
      .join('')}
  </section>`;
}

/** Step chips for a door-to-door trip: walk, bus, train, ride. legs = [{mode, min}]. */
export function tripChips(legs) {
  return `<div class="tk-trip">${legs
    .map((l, i) => `${i ? '<span class="tk-sep" aria-hidden="true"></span>' : ''}<span class="tk-leg tk-m-${l.mode}">${icon(l.mode, { size: 18 })}<b>${l.min}</b><small>min</small></span>`)
    .join('')}</div>`;
}
