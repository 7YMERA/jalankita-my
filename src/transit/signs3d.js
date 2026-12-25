import * as THREE from 'three';
import { PAL, LINES } from './palette.js';
import { Parts, labelTexture, plane } from './models.js';

/**
 * 3D signage for the street and stations. Textures are drawn on canvas with the same colours as the 2D kit.
 * Each builder returns a THREE.Group (metres, y = 0 ground, front faces +Z).
 */

const F = (w, px, fam = '"Atkinson Hyperlegible Next Variable", system-ui, sans-serif') => `${w} ${px}px ${fam}`;
const MONO = '"Atkinson Hyperlegible Next Variable", ui-monospace, monospace';
function pill(c, x, y, id, h = 40) {
  const L = LINES[id]; const w = 28 + id.length * h * 0.62;
  c.fillStyle = L.color; c.beginPath(); c.roundRect ? c.roundRect(x, y, w, h, h / 2) : c.rect(x, y, w, h); c.fill();
  c.fillStyle = L.ink; c.font = F(700, h * 0.55, MONO); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(id, x + w / 2, y + h / 2 + 2);
  return w;
}

/** Tall station pylon (the roadside "here is the station" marker). Two faces. */
export function createStationPylon({ name = 'KL Sentral', lines = ['LRT', 'MRT'], interchange = true, height = 9 } = {}) {
  const P = new Parts();
  P.rbox(1.4, 0.35, 1.4, 0.05, 'concrete', 0, 0.18, 0);
  P.rbox(1.0, height, 0.4, 0.08, 'cobaltDeep', 0, height / 2 + 0.3, 0);
  P.box(1.06, 0.12, 0.46, 'gold', 0, height + 0.34, 0); P.box(1.06, 0.1, 0.46, 'gold', 0, 0.9, 0);
  const g = P.build();
  const tex = labelTexture((c, w, h) => {
    c.fillStyle = PAL.cobaltDeep; c.fillRect(0, 0, w, h);
    lines.forEach((id, i) => pill(c, 22 + (i % 2) * 0, 40 + i * 60, id, 44));
    c.fillStyle = '#ffffff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = F(800, 34);
    const words = name.split(' '); words.forEach((wd, i) => c.fillText(wd, w / 2, 200 + i * 44));
    if (interchange) { c.fillStyle = PAL.gold; c.fillRect(24, 330, w - 48, 4); c.fillStyle = '#fff'; c.font = F(700, 20); c.fillText('Interchange', w / 2, 360); c.font = F(500, 16); c.fillText('Pertukaran', w / 2, 384); }
    c.fillStyle = 'rgba(255,255,255,.9)'; c.beginPath(); c.arc(w / 2, h - 64, 34, 0, 7); c.fill(); c.fillStyle = PAL.cobalt; c.font = F(800, 44, MONO); c.fillText('S', w / 2, h - 62);
  }, 256, 640);
  [[0.21, 0], [-0.21, Math.PI]].forEach(([z, ry]) => { const p = plane(0.9, height * 0.9, tex); p.position.set(0, height * 0.5 + 0.3, z); p.rotation.y = ry; g.add(p); });
  g.userData.kit = { kind: 'pylon' }; return g;
}

/** Overhead wayfinding gantry sign on two posts. rows = [{text, line?, arrow:'left'|'right'|'up'}]. */
export function createWayfindingSign({ rows = [{ text: 'LRT platforms', line: 'LRT', arrow: 'right' }, { text: 'Bus bay', line: 'BUS', arrow: 'left' }, { text: 'Exit', arrow: 'up' }], width = 6 } = {}) {
  const P = new Parts(); const h = 0.9 + rows.length * 0.62;
  P.box(0.16, 4.4, 0.16, 'steel', -width / 2 - 0.1, 2.2, 0); P.box(0.16, 4.4, 0.16, 'steel', width / 2 + 0.1, 2.2, 0);
  P.rbox(width + 0.3, h + 0.2, 0.18, 0.06, 'cobaltDeep', 0, 4.3 - h / 2 + 0.6, 0);
  const g = P.build();
  const tex = labelTexture((c, w, hh) => {
    c.fillStyle = PAL.cobaltDeep; c.fillRect(0, 0, w, hh);
    rows.forEach((r, i) => {
      const y = 16 + i * (hh - 32) / rows.length, rh = (hh - 32) / rows.length;
      if (i) { c.fillStyle = 'rgba(255,255,255,.15)'; c.fillRect(24, y - 2, w - 48, 2); }
      c.fillStyle = '#fff'; c.font = F(700, rh * 0.5); c.textBaseline = 'middle';
      const left = r.arrow === 'left';
      c.textAlign = 'left'; c.fillText((left ? '\u2190  ' : r.arrow === 'up' ? '\u2191  ' : '') + r.text + (r.arrow === 'right' ? '  \u2192' : ''), 28, y + rh / 2);
      if (r.line) pill(c, w - 28 - (28 + r.line.length * rh * 0.3) , y + rh * 0.2, r.line, rh * 0.6);
    });
  }, 1024, 64 + rows.length * 90);
  const p = plane(width, h, tex); p.position.set(0, 4.3 - h / 2 + 0.6, 0.1); g.add(p);
  const q = plane(width, h, tex); q.position.set(0, 4.3 - h / 2 + 0.6, -0.1); q.rotation.y = Math.PI; g.add(q);
  g.userData.kit = { kind: 'wayfinding' }; return g;
}

/** Slim bus stop totem with route badges and a live board that can be updated: g.userData.kit.update(rows). */
export function createStopTotem({ name = 'Section 13', code = 'SA 4021', routes = ['BUS', 'BRT'], rows } = {}) {
  const P = new Parts();
  P.rbox(0.8, 0.15, 0.8, 0.03, 'concrete', 0, 0.08, 0);
  P.rbox(0.62, 3.3, 0.18, 0.05, 'cobalt', 0, 1.8, 0);
  P.box(0.7, 0.08, 0.24, 'gold', 0, 3.5, 0);
  const g = P.build();
  const draw = (rs) => (c, w, h) => {
    c.fillStyle = PAL.cobalt; c.fillRect(0, 0, w, h);
    c.fillStyle = '#fff'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.font = F(800, 40); c.fillText(name, 20, 44);
    c.fillStyle = 'rgba(255,255,255,.75)'; c.font = F(500, 22, MONO); c.fillText(code, 20, 84);
    routes.forEach((id, i) => pill(c, 20 + i * 112, 112, id, 44));
    c.fillStyle = '#0a1218'; c.fillRect(0, 190, w, h - 190);
    rs.slice(0, 4).forEach((r, i) => {
      const y = 232 + i * 62; pill(c, 16, y - 20, r.line, 38);
      c.fillStyle = '#eaf1f5'; c.textAlign = 'left'; c.font = F(500, 28); c.fillText(r.to, 110, y);
      c.textAlign = 'right'; c.fillStyle = r.min <= 1 ? '#6be3b0' : '#ffd28a'; c.font = F(700, 28, MONO); c.fillText(r.min <= 1 ? 'Due' : r.min + 'm', w - 16, y);
    });
  };
  const defaults = rows || [{ line: routes[0], to: 'KL Sentral', min: 1 }, { line: routes[1] || routes[0], to: 'Subang Jaya', min: 4 }, { line: routes[0], to: 'Loop', min: 12 }];
  const tex = labelTexture(draw(defaults), 360, 520);
  [[0.1, 0], [-0.1, Math.PI]].forEach(([z, ry]) => { const p = plane(0.56, 0.56 * 520 / 360 * 1.0, tex); p.scale.set(1, 1, 1); p.position.set(0, 2.0, z); p.rotation.y = ry; g.add(p); });
  g.userData.kit = { kind: 'totem', update(rs) { tex.userData.draw = draw(rs); tex.userData.draw(tex.userData.ctx, tex.userData.w, tex.userData.h); tex.needsUpdate = true; } };
  return g;
}
