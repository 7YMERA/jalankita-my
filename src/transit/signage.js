import { icon, lineBadge } from './icons.js';
import { LINES } from './palette.js';

/**
 * Station signage and wayfinding, as HTML strings. Bilingual where it helps (English first, Malay second).
 * Pair with kit.css and signage.css.
 */

const ARROWS = {
  left:  'M4 16l9-9v6h15v6H13v6Z',
  right: 'M28 16l-9-9v6H4v6h15v6Z',
  up:    'M16 3l9 9h-6v16h-6V12H7Z',
  down:  'M16 29l-9-9h6V4h6v16h6Z',
  upRight: 'M9 6h17v17h-5V13.5L8.5 26 5 22.5 17.5 10H9Z',
  upLeft:  'M23 6H6v17h5V13.5L23.5 26 27 22.5 14.5 10H23Z',
};
export const arrow = (dir = 'right', size = 28) => `<svg class="tk-arrow" width="${size}" height="${size}" viewBox="0 0 32 32" aria-hidden="true"><path d="${ARROWS[dir]}" fill="currentColor"/></svg>`;

/** Overhead station name sign: line badges + name + optional Malay sub-line. */
export function stationSign({ name, sub = '', lines = [], interchange = false }) {
  return `<div class="tk-station" role="img" aria-label="${name}${interchange ? ', interchange' : ''}">
    <div class="tk-st-lines">${lines.map((l) => lineBadge(l, { size: 'lg' })).join('')}</div>
    <div class="tk-st-name"><b>${name}</b>${sub ? `<small>${sub}</small>` : ''}</div>
    ${interchange ? `<div class="tk-st-ic">${icon('transfer', { size: 26 })}<span>Interchange<small>Pertukaran</small></span></div>` : ''}
  </div>`;
}

/** Wayfinding panel. items = [{icon, text, ms?, dir, lines?}] */
export function wayfinding(items, { title = '' } = {}) {
  return `<div class="tk-way" role="group" aria-label="${title || 'Directions'}">
    ${title ? `<div class="tk-way-title">${title}</div>` : ''}
    ${items
      .map(
        (it) => `<div class="tk-way-row ${it.dir === 'left' || it.dir === 'upLeft' ? 'is-left' : ''}">
        ${it.dir === 'left' || it.dir === 'upLeft' ? arrow(it.dir) : ''}
        <span class="tk-way-ic">${it.icon ? icon(it.icon, { size: 28 }) : ''}</span>
        <span class="tk-way-tx"><b>${it.text}</b>${it.ms ? `<small>${it.ms}</small>` : ''}</span>
        <span class="tk-way-lines">${(it.lines || []).map((l) => lineBadge(l, { size: 'sm' })).join('')}</span>
        ${it.dir !== 'left' && it.dir !== 'upLeft' ? arrow(it.dir) : ''}
      </div>`
      )
      .join('')}
  </div>`;
}

/** Platform number + direction + next trains. */
export function platformSign({ platform = 1, line = 'LRT', towards, next = [] }) {
  const L = LINES[line];
  return `<div class="tk-platform" style="--tk-c:${L.color}">
    <div class="tk-pf-no"><small>Platform</small><b>${platform}</b></div>
    <div class="tk-pf-body">
      <div class="tk-pf-top">${lineBadge(line)}<span>towards <b>${towards}</b></span></div>
      <div class="tk-pf-next">${next.map((n, i) => `<span class="${i === 0 ? 'is-first' : ''}">${n}</span>`).join('')}</div>
    </div>
  </div>`;
}

/** Green exit sign (Keluar). */
export function exitSign({ text = 'Exit', ms = 'Keluar', dir = 'right' } = {}) {
  return `<div class="tk-exit">${icon('walk', { size: 30 })}<span><b>${text}</b><small>${ms}</small></span>${arrow(dir, 26)}</div>`;
}

/** Bus stop flag: pole head with the stop name, code and routes that call here. */
export function stopFlag({ name, code = '', routes = [] }) {
  return `<div class="tk-flag" role="img" aria-label="Bus stop ${name}">
    <div class="tk-flag-head">${icon('bus', { size: 26 })}<div><b>${name}</b>${code ? `<small>${code}</small>` : ''}</div></div>
    <div class="tk-flag-routes">${routes.map((r) => lineBadge(r, { size: 'sm' })).join('')}</div>
  </div>`;
}

/** Horizontal in-carriage line strip. stops = [{name, hub?}], at = current index, next shown larger. */
export function lineStrip(lineId, stops, { at = 0 } = {}) {
  const L = LINES[lineId];
  return `<div class="tk-strip" style="--tk-c:${L.color}" role="img" aria-label="${L.name}, now at ${stops[at]?.name}">
    ${stops
      .map((s, i) => `<div class="tk-sp ${i < at ? 'is-past' : ''} ${i === at ? 'is-now' : ''} ${i === at + 1 ? 'is-next' : ''} ${s.hub ? 'is-hub' : ''}"><i></i><span>${s.name}</span></div>`)
      .join('')}
  </div>`;
}

/** Crowding meter: level 1..3 (seats, standing, packed). */
export function crowding(level = 1) {
  const word = ['Plenty of seats', 'Standing room', 'Very busy'][level - 1];
  return `<span class="tk-crowd l${level}" role="img" aria-label="${word}">${[1, 2, 3].map((i) => icon('walk', { size: 16, cls: i <= level ? 'on' : '' })).join('')}<small>${word}</small></span>`;
}
