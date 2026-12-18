import * as THREE from 'three';
import { ISLAND_STOPS, blocks } from './layout.js';

// Take the wheel: motorbike (free ride), bus (stop, alight and board passengers) or delivery rider (timed drops).
const _v = new THREE.Vector3();
export function assetToObject(a) {
  const inner = new THREE.Group();
  for (const p of a.parts) { const m = new THREE.Mesh(p.geometry, p.material); m.matrixAutoUpdate = false; m.matrix.copy(p.local); m.castShadow = true; inner.add(m); }
  const c = a.box.getCenter(_v); inner.position.set(-c.x, -a.box.min.y, -c.z);
  const g = new THREE.Group(); g.add(inner); return g;
}
const STOP_NAMES = ['Jalan Kita', 'Taman Kota', 'Pasar Malam', 'Masjid Raya', 'Kampung Baru', 'Stesen Sentral'];

const KEY = 'kk-city-scores';
export const scores = {
  get() { try { return JSON.parse(localStorage.getItem(KEY)) || { courier: [], bus: [] }; } catch { return { courier: [], bus: [] }; } },
  add(kind, value, extra = 0) { const s = this.get(); const a = (s[kind] ||= []); a.push({ v: value, e: extra, d: new Date().toISOString().slice(0, 10) }); a.sort((x, y) => y.v - x.v || y.e - x.e); s[kind] = a.slice(0, 5); try { localStorage.setItem(KEY, JSON.stringify(s)); } catch {} return s[kind]; },
  best(kind) { const a = this.get()[kind] || []; return a.length ? a[0].v : 0; },
};

export class Drive {
  constructor(scene, hud, bike, busAsset) {
    this.scene = scene; this.hud = hud; this.bike = bike; this.active = false; this.kind = 'moto';
    this.bus = busAsset ? assetToObject(busAsset) : null; if (this.bus) { this.bus.visible = false; scene.add(this.bus); }
    this.h = 0; this.v = 0; this.t = 0;
    this.stops = []; ISLAND_STOPS.forEach((z, i) => { for (const s of [-1, 1]) this.stops.push({ x: s * 17.3, z, name: STOP_NAMES[i % 6] + (s < 0 ? ' W' : ' E'), waiting: 3 + (i * 3 + (s > 0 ? 2 : 0)) % 7, regrow: 0 }); });
    this.beacon = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.2, 90, 20, 1, true), new THREE.MeshBasicMaterial({ color: 0xFFB259, transparent: true, opacity: 0.4, side: THREE.DoubleSide, depthWrite: false, fog: false }));
    this.beacon.position.y = 45; this.beacon.visible = false; scene.add(this.beacon);
    this.blocks = blocks().filter((b) => Math.abs(b.cx) > 60);
    this.reset();
  }
  reset() { this.pax = 0; this.fare = 0; this.score = 0; this.time = 0; this.over = false; this.target = null; this.gameT = 0; }
  vehicle() { return this.kind === 'bus' ? this.bus : this.bike; }
  start(kind) {
    this.kind = kind; this.active = true; this.reset(); this.v = 0;
    this.bike.visible = kind !== 'bus'; if (this.bus) this.bus.visible = kind === 'bus';
    const o = this.vehicle(); this.h = Math.PI; o.position.set(kind === 'bus' ? 17.3 : 25.6, 0.2, kind === 'bus' ? 150 : 60); o.rotation.set(0, this.h, 0);
    if (kind === 'courier') { this.gameT = 60; this.next(); }
    this.beacon.visible = kind === 'courier'; this.hud.hidden = false; this.render();
  }
  stop() { if (this.kind === 'bus' && this.fare > 0) scores.add('bus', this.fare, this.pax); this.active = false; this.beacon.visible = false; this.hud.hidden = true; this.bike.visible = true; if (this.bus) this.bus.visible = false; }
  next() { const b = this.blocks[Math.floor(Math.random() * this.blocks.length)]; this.target = { x: b.cx + (Math.random() - 0.5) * 30, z: b.z1 + 5 }; this.beacon.position.set(this.target.x, 45, this.target.z); }
  update(dt, k, blocked) {
    const o = this.vehicle(), bus = this.kind === 'bus';
    const up = k.up, dn = k.down, st = k.steer, top = (k.boost ? 1.5 : 1) * (bus ? 14 : 20);
    this.v += ((up ? top : dn ? -6 : 0) - this.v) * Math.min(1, dt * (up || dn ? (bus ? 0.9 : 1.4) : 0.9));
    this.h += st * Math.min(1, Math.abs(this.v) / 6) * dt * (bus ? 0.95 : 1.6) * Math.sign(this.v || 1);
    const fx = Math.sin(this.h), fz = Math.cos(this.h), nx = o.position.x + fx * this.v * dt, nz = o.position.z + fz * this.v * dt;
    if (!blocked(nx, nz, 1)) { o.position.x = nx; o.position.z = nz; } else this.v *= 0.3;
    o.position.x = THREE.MathUtils.clamp(o.position.x, -480, 480); o.position.z = THREE.MathUtils.clamp(o.position.z, -380, 480);
    o.rotation.y = this.h; o.rotation.z = bus ? 0 : -st * Math.min(1, Math.abs(this.v) / 20) * 0.25;
    this.t += dt;
    if (bus) this.busLogic(dt, o); else if (this.kind === 'courier') this.courier(dt, o);
    for (const s of this.stops) if (s.waiting < 12) { s.regrow += dt; if (s.regrow > 14) { s.regrow = 0; s.waiting++; } }
    this.render();
    return { fx, fz, back: bus ? 12 : 7, height: bus ? 5.6 : 3.6 };
  }
  busLogic(dt, o) {
    for (const s of this.stops) {
      if (Math.abs(o.position.x - s.x) < 4.5 && Math.abs(o.position.z - s.z) < 10 && Math.abs(this.v) < 2.2) {
        if (this.pax > 0) { this.fare += this.pax * 2; this.pax = 0; }
        const take = Math.min(s.waiting, 20 - this.pax); this.pax += take; s.waiting -= take; this.msg = take ? `Boarded ${take} at ${s.name}` : `${s.name}: nobody waiting`; this.msgT = 3;
      }
    }
    this.msgT = Math.max(0, (this.msgT || 0) - dt);
  }
  courier(dt, o) {
    if (this.over) return;
    this.gameT -= dt; if (this.gameT <= 0) { this.over = true; this.gameT = 0; this.v = 0; this.top = scores.add('courier', this.fare, this.score); }
    if (this.target && Math.hypot(o.position.x - this.target.x, o.position.z - this.target.z) < 7) { this.score++; this.fare += 8 + Math.round(this.gameT / 6); this.gameT += 14; this.msg = 'Delivered!'; this.msgT = 2; this.next(); }
    this.msgT = Math.max(0, (this.msgT || 0) - dt);
    this.beacon.material.opacity = 0.3 + 0.15 * Math.sin(this.t * 4);
  }
  render() {
    const o = this.vehicle(), sp = Math.round(Math.abs(this.v) * 3.6);
    if (this.kind === 'moto') this.hud.textContent = `Motorbike · ${sp} km/h`;
    else if (this.kind === 'bus') { let n = null, d = 1e9; for (const s of this.stops) { const dd = Math.hypot(o.position.x - s.x, o.position.z - s.z); if (dd < d) { d = dd; n = s; } } this.hud.textContent = `Bus 750 · ${sp} km/h · Passengers ${this.pax}/20 · Fare RM ${this.fare} · Best RM ${Math.max(scores.best('bus'), this.fare)} · Nearest stop ${n.name} (${Math.round(d)} m, ${n.waiting} waiting)${this.msgT > 0 ? ' · ' + this.msg : ''}`; }
    else this.hud.textContent = this.over ? `Time up! ${this.score} drops · RM ${this.fare}. ${matchMedia('(pointer:coarse)').matches ? 'Tap Play again' : 'Press R to play again'} · Best RM ${scores.best('courier')}${this.top ? ' · Top 5: ' + this.top.map((r) => 'RM ' + r.v).join(', ') : ''}` : `Delivery · ${Math.ceil(this.gameT)}s left · Drops ${this.score} · RM ${this.fare} · Follow the gold beam${this.msgT > 0 ? ' · ' + this.msg : ''}`;
  }
}
