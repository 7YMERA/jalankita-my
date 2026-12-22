import * as THREE from 'three';
import { XS, ZS, XHW, ZHW, BLVD, STATIONS, WORLD, ISLAND_STOPS, rng } from './layout.js';

// ---- signals: two phases, N-S ('z') and E-W ('x') with an all-red gap -------------------
export const SIGNAL = { green: 17, red: 4 };
export function phaseAt(t) {
  const T = (SIGNAL.green + SIGNAL.red) * 2, m = t % T;
  if (m < SIGNAL.green) return 'z';
  if (m < SIGNAL.green + SIGNAL.red) return '-';
  if (m < SIGNAL.green * 2 + SIGNAL.red) return 'x';
  return '-';
}

/** Instanced, per-frame-updated group of one asset type (vehicles, people, trains) */
class Dyn {
  constructor(scene, asset, cap) {
    this.asset = asset; this.cap = cap; this.n = 0; this.meshes = [];
    for (const p of asset.parts) {
      const m = new THREE.InstancedMesh(p.geometry, p.material, cap); m.count = 0; m.frustumCulled = false; m.castShadow = !p.glass; m.receiveShadow = true;
      m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); scene.add(m); this.meshes.push([m, p]);
    }
    this.re = new THREE.Matrix4().makeTranslation(-asset.centre.x, 0, -asset.centre.z);
    this.tmp = new THREE.Matrix4();
  }
  reset() { this.n = 0; }
  push(place) {
    if (this.n >= this.cap) return;
    for (const [m, p] of this.meshes) { this.tmp.multiplyMatrices(place, this.re).multiply(p.local); m.setMatrixAt(this.n, this.tmp); }
    this.n++;
  }
  flush() { for (const [m] of this.meshes) { m.count = this.n; m.instanceMatrix.needsUpdate = true; } }
}

const _q = new THREE.Quaternion(), _p = new THREE.Vector3(), _s = new THREE.Vector3(1, 1, 1), _m = new THREE.Matrix4(), _up = new THREE.Vector3(0, 1, 0);
const place = (x, y, z, yaw, s = 1) => { _q.setFromAxisAngle(_up, yaw); _p.set(x, y, z); _s.set(s, s, s); return _m.compose(_p, _q, _s); };

export class Traffic {
  constructor(scene, lib, quality = 1) {
    this.scene = scene; this.lib = lib; this.t = 0; const r = rng(31337); this.r = r;
    const L = lib; const cars = [L.KL_Hatch_Cobalt, L.KL_Hatch_Red, L.KL_Sedan_White, L.KL_Sedan_Taxi, L.KL_MPV_Sand, L.KL_Pickup_Emerald, ...['Cute_Saga_Sedan', 'Cute_Compact_Hatch', 'Cute_Saga_Sedan', 'Cute_Compact_Hatch', 'Cute_Feeder_Bus'].map((k) => L[k]).filter(Boolean)];
    const motos = [L.KL_Delivery_Rider, L.KL_Moto_Family];
    this.groups = new Map();
    const group = (a, cap) => { if (!this.groups.has(a)) this.groups.set(a, new Dyn(scene, a, cap)); return this.groups.get(a); };
    cars.forEach((a) => group(a, 160)); motos.forEach((a) => group(a, 160)); group(L.Bus, 60);
    this.bus = L.Bus;
    this.cars = cars; this.motos = motos;
    this.lanes = [];
    const dens = quality;
    const addLane = (axis, c, dir, min, max, zones, mix, speed, spacing) => {
      const lane = { axis, c, dir, min: min - 90, max: max + 90, vis: [min, max], zones, mix, speed, vehicles: [], k: 1 };
      const len = lane.max - lane.min; const n = Math.floor(len / spacing * dens);
      for (let k = 0; k < n; k++) {
        const kind = r.pick(mix); const asset = kind === 'car' ? r.pick(cars) : kind === 'moto' ? r.pick(motos) : this.bus;
        const length = kind === 'bus' ? this.bus.size.z : kind === 'moto' ? 1.9 : asset.size.z;
        lane.vehicles.push({ asset, s: lane.min + (k + r()) * (len / n), v: speed * (0.7 + r() * 0.3), v0: speed * (0.85 + r() * 0.3), length, kind });
      }
      this.lanes.push(lane); return lane;
    };
    // boulevard: cars, bus lane (RapidKL), motorbike lane. Driving on the left, so the east carriageway runs south (+z).
    const zones = (axis) => { const out = []; if (axis === 'z') for (let k = 1; k < ZS.length - 1; k++) out.push([ZS[k] - ZHW[k], ZS[k] + ZHW[k]]); else for (let i = 1; i < XS.length - 1; i++) out.push([XS[i] - XHW[i], XS[i] + XHW[i]]); return out; };
    const Z0 = WORLD.minZ, Z1 = WORLD.maxZ, X0 = WORLD.minX, X1 = WORLD.maxX;
    for (const [s, dir] of [[1, 1], [-1, -1]]) {
      addLane('z', s * 13.25, dir, Z0, Z1, zones('z'), ['car', 'car', 'car', 'moto'], 12.5, 42).carLane = true;
      const bl = addLane('z', s * 17.3, dir, Z0, Z1, zones('z'), ['bus'], 9.5, 150); bl.stops = ISLAND_STOPS; bl.busLane = true;
      // cars that spill into the bus lane when it is not reserved (only active while the lane is not reserved)
      { const len = bl.max - bl.min, n = Math.floor(len / 34 * dens); bl.pool = [...bl.vehicles]; for (let k = 0; k < n; k++) { const a = r.pick(cars); bl.pool.push({ asset: a, s: bl.min + (k + r()) * (len / n), v: 6, v0: 6, length: a.size.z, kind: 'car', gate: 'off' }); } }
      addLane('z', s * 25.6, dir, Z0, Z1, zones('z'), ['moto'], 8.5, 17).motoLane = true;
    }
    // ordinary streets
    for (let i = 1; i < XS.length - 1; i++) { if (i === 4) continue; for (const d of [1, -1]) { const ln = addLane('z', XS[i] + d * 2.3, d, Z0, Z1, zones('z'), ['car', 'car', 'moto', 'car'], 9.5, 60); if (i === 5) ln.pasar = true; } }
    for (let k = 1; k < ZS.length - 1; k++) for (const d of [1, -1]) addLane('x', ZS[k] - d * (ZHW[k] > 8 ? 2.7 : 2.3), d, X0, X1, zones('x'), ['car', 'moto', 'car', 'bus'].slice(0, k % 3 === 0 ? 4 : 3), 9.5, 55);
    // station-time cyclists and pedestrians
    const walkers = [L.Ped_Child, L.Ped_Grandmother, L.Ped_Parent_Stroller, L.Ped_Student, L.Ped_Wheelchair, L.Ped_Worker];
    this.walkers = walkers; walkers.forEach((a) => group(a, 260));
    this.bikes = [L.KL_BicycleRider, L.KL_Cargo_Bike].filter(Boolean); this.bikes.forEach((a) => group(a, 60));
    this.peds = []; this.cyc = [];
    // pedestrians loop round block perimeters
    const rb = rng(555);
    for (let k = 0; k < 340 * quality; k++) {
      const i = rb.int(0, 7), j = rb.int(0, 7);
      const x0 = XS[i] + XHW[i] + 0.7, x1 = XS[i + 1] - XHW[i + 1] - 0.7, z0 = ZS[j] + ZHW[j] + 0.7, z1 = ZS[j + 1] - ZHW[j + 1] - 0.7;
      this.peds.push({ asset: rb.pick(walkers), x0, x1, z0, z1, s: rb() * 2 * ((x1 - x0) + (z1 - z0)), dir: rb() < 0.5 ? 1 : -1, v: 1.0 + rb() * 0.6, ph: rb() * 6 });
    }
    for (let k = 0; k < 28 * quality; k++) { const s = rb() < 0.5 ? 1 : -1; this.cyc.push({ asset: rb.pick(this.bikes), x: s * (rb() < 0.5 ? 29.4 : 31.0), dir: rb() < 0.5 ? 1 : -1, z: Z0 + rb() * (Z1 - Z0), v: 4.2 + rb() * 1.2 }); }
    // pedestrians that wait at the kerb and cross on zebras while the street's traffic is red
    this.cross = [];
    for (let k = 0; k < 150 * quality; k++) {
      const i = rb.int(1, 7), j = rb.int(1, 7); if (i === 4) continue;
      const alongX = rb() < 0.5; // true: crosses a N-S street (walks along x)
      const x = XS[i], z = ZS[j], hx = XHW[i], hz = ZHW[j], side = rb() < 0.5 ? -1 : 1;
      const c = alongX ? { a: [x - hx + 0.6, z + side * (hz + 2.4)], b: [x + hx - 0.6, z + side * (hz + 2.4)], win: [21, 27] } : { a: [x + side * (hx + 2.4), z - hz + 0.6], b: [x + side * (hx + 2.4), z + hz - 0.6], win: [0, 6] };
      this.cross.push({ ...c, asset: rb.pick(walkers), p: rb() < 0.5 ? 0 : 1, at: rb() < 0.5 ? 0 : 1, moving: false, v: 1.25 + rb() * 0.3, ph: rb() * 6 });
    }
    // trains: two tracks, MRT and LRT, dwell at each station
    this.trains = [];
    const mk = (asset, x, dir, off) => this.trains.push({ asset, x, dir, s: off, v: 0, dwell: 0, next: 0 });
    this.mrt = L.KL_MRT_Train; this.lrt = L.KL_LRT_Kelana; group(this.mrt, 4); group(this.lrt, 4);
    mk(this.mrt, 3, 1, Z0 - 40); mk(this.lrt, 3, 1, 90); mk(this.mrt, -3, -1, Z1 + 40); mk(this.lrt, -3, -1, -80); this.trains[1].extra = true; this.trains[3].extra = true; this.fastRail = true;
    this.signalCache = '-';
    this.cabCam = null; this.hold = null;
  }

  _stopCheck(lane, v, ahead, phase) {
    // distance to the stop line of the next red zone ahead (large if none)
    const ok = lane.axis === phase; let d = 1e9;
    if (ok) return d;
    for (const [a, b] of lane.zones) {
      const line = lane.dir > 0 ? a - 2.2 : b + 2.2; const gap = (line - ahead) * lane.dir;
      if (gap > -0.3 && gap < d) d = gap + 0.3;
    }
    return d;
  }

  /** switch the plan ideas: bus and motorbike lanes, MRT frequency, car-free pasar street */
  setIdea(id, on) {
    if (id === 'lane') for (const l of this.lanes) {
      if (l.busLane) { l.vehicles = on ? l.pool.filter((v) => v.gate !== 'off') : l.pool; l.k = on ? 1 : 0.5; }
      if (l.carLane) l.k = on ? 1 : 0.55; if (l.motoLane) l.k = on ? 1 : 0.5;
    }
    if (id === 'mrt') this.fastRail = on;
    if (id === 'pasar') for (const l of this.lanes) if (l.pasar) l.carfree = on ? [7, 83] : null;
  }
  /** weekend: no cars or motorbikes on the boulevard (buses keep running) */
  setWeekend(on) { for (const l of this.lanes) if (l.axis === 'z' && (l.carLane || l.motoLane)) l.carfree = on ? [-1e5, 1e5] : (l.pasar ? l.carfree : null); }
  update(dt, phase, camPos) {
    dt = Math.min(dt, 0.05); this.t += dt;
    for (const g of this.groups.values()) g.reset();
    const R2 = 330 * 330;
    for (const lane of this.lanes) {
      const veh = lane.vehicles; veh.sort((a, b) => (a.s - b.s) * lane.dir);
      for (let i = 0; i < veh.length; i++) {
        const v = veh[i], lead = veh[(i + 1) % veh.length]; // sorted ascending in travel direction -> next ahead is i+1
        let gap = ((lead.s - v.s) * lane.dir) - (lead.length + v.length) / 2; if (i === veh.length - 1) gap = 1e3; else if (gap < -2) gap = 1e3;
        let dl = (lead.v);
        const front = v.s + lane.dir * v.length / 2;
        let dStop = this._stopCheck(lane, v.v, front, phase);
        if (lane.stops && v.kind === 'bus') { // buses pause at the island stops
          if (v.dwell > 0) { v.dwell -= dt; dStop = 0; }
          else for (const sz of lane.stops) { if (v.served === sz) continue; const d = (sz - front) * lane.dir; if (d > -0.5 && d < 60) { if (d < 3.8 && v.v < 0.7) { v.dwell = 6 + Math.random() * 3; v.served = sz; } dStop = Math.min(dStop, d); break; } }
        }
        if (this.hold && lane.busLane && Math.abs(lane.c - this.hold.c) < 1) { const g = (this.hold.z - front) * lane.dir; if (g > -0.3 && g < dStop) dStop = g + 0.3; } // story mode keeps live buses off a stop
        if (dStop < gap) { gap = dStop; dl = 0; }
        const sStar = 2.2 + v.v * 0.9 + v.v * (v.v - dl) / (2 * Math.sqrt(2.6 * 4));
        const acc = 2.6 * (1 - Math.pow(v.v / (v.v0 * lane.k), 4) - Math.pow(sStar / Math.max(gap, 0.1), 2));
        v.v = Math.max(0, v.v + Math.max(-9, acc) * dt);
        v.s += lane.dir * v.v * dt;
        if (lane.dir > 0 ? v.s > lane.max : v.s < lane.min) v.s = lane.dir > 0 ? lane.min : lane.max; v.served = null;
      }
      for (const v of veh) {
        if (v.s < lane.vis[0] || v.s > lane.vis[1]) continue;
        const x = lane.axis === 'z' ? lane.c : v.s, z = lane.axis === 'z' ? v.s : lane.c;
        if (lane.carfree && lane.axis === 'z' && v.s > lane.carfree[0] && v.s < lane.carfree[1]) continue;
        if (this.hold?.skip && lane.busLane && Math.abs(lane.c - this.hold.c) < 1 && v.s > this.hold.skip[0] && v.s < this.hold.skip[1]) continue;
        if ((x - camPos.x) ** 2 + (z - camPos.z) ** 2 > R2) continue;
        const yaw = lane.axis === 'z' ? (lane.dir > 0 ? 0 : Math.PI) : (lane.dir > 0 ? Math.PI / 2 : -Math.PI / 2);
        this.groups.get(v.asset).push(place(x, 0.02, z, yaw));
      }
    }
    // pedestrians
    for (const p of this.peds) {
      const W = p.x1 - p.x0, D = p.z1 - p.z0, per = 2 * (W + D); p.s = (p.s + p.dir * p.v * dt + per) % per;
      let s = p.s, x, z, yaw;
      if (s < W) { x = p.x0 + s; z = p.z0; yaw = Math.PI / 2; } else if (s < W + D) { x = p.x1; z = p.z0 + (s - W); yaw = 0; } else if (s < 2 * W + D) { x = p.x1 - (s - W - D); z = p.z1; yaw = -Math.PI / 2; } else { x = p.x0; z = p.z1 - (s - 2 * W - D); yaw = Math.PI; }
      if (p.dir < 0) yaw += Math.PI;
      if ((x - camPos.x) ** 2 + (z - camPos.z) ** 2 > 200 * 200) continue;
      this.groups.get(p.asset).push(place(x, 0.2 + Math.abs(Math.sin(this.t * 6 * p.v + p.ph)) * 0.035, z, yaw));
    }
    const T = (SIGNAL.green + SIGNAL.red) * 2, tm = this.t % T;
    for (const c of this.cross) {
      const A = c.at ? c.b : c.a, B = c.at ? c.a : c.b; const len = Math.hypot(B[0] - A[0], B[1] - A[1]);
      if (!c.moving) { if (tm > c.win[0] && tm < c.win[1] && (c.wait = (c.wait || 0) + dt) > c.ph * 0.4) { c.moving = true; c.p = 0; c.wait = 0; } }
      else { c.p += c.v * dt / len; if (c.p >= 1) { c.p = 0; c.moving = false; c.at = 1 - c.at; } }
      const f = c.moving ? c.p : 0, x = A[0] + (B[0] - A[0]) * f, z = A[1] + (B[1] - A[1]) * f;
      if ((x - camPos.x) ** 2 + (z - camPos.z) ** 2 > 200 * 200) continue;
      const yaw = Math.atan2(B[0] - A[0], B[1] - A[1]);
      this.groups.get(c.asset).push(place(x, 0.2 + (c.moving ? Math.abs(Math.sin(this.t * 7 + c.ph)) * 0.035 : 0), z, yaw));
    }
    for (const c of this.cyc) {
      c.z += c.dir * c.v * dt; if (c.z > WORLD.maxZ + 40) c.z = WORLD.minZ - 40; if (c.z < WORLD.minZ - 40) c.z = WORLD.maxZ + 40;
      if ((c.x - camPos.x) ** 2 + (c.z - camPos.z) ** 2 > 220 * 220) continue;
      this.groups.get(c.asset).push(place(c.x, 0.17, c.z, c.dir > 0 ? 0 : Math.PI));
    }
    // trains
    const stops = STATIONS;
    for (const tr of this.trains) {
      if (tr.extra && !this.fastRail) continue;
      const half = tr.asset.size.z / 2;
      if (tr.dwell > 0) { tr.dwell -= dt; tr.v = 0; }
      else {
        // next stop ahead in travel direction
        let target = null; for (const sz of (tr.dir > 0 ? stops : [...stops].reverse())) if ((sz - tr.s) * tr.dir > 1) { target = sz; break; }
        const vmax = 23; let want = vmax;
        if (target !== null) { const d = (target - tr.s) * tr.dir; want = Math.min(vmax, Math.sqrt(2 * 1.1 * Math.max(d - 0.4, 0)) + 0.6); if (d < 0.5 && tr.v < 1.2) { tr.dwell = 11; tr.s = target; tr.v = 0; } }
        tr.v += Math.sign(want - tr.v) * Math.min(Math.abs(want - tr.v), 1.2 * dt * (want > tr.v ? 1 : 1.6));
        tr.s += tr.dir * tr.v * dt;
        if (tr.dir > 0 && tr.s > WORLD.maxZ + 70) tr.s = WORLD.minZ - 70; if (tr.dir < 0 && tr.s < WORLD.minZ - 70) tr.s = WORLD.maxZ + 70;
      }
      this.groups.get(tr.asset).push(place(tr.x, 8.72, tr.s, tr.dir > 0 ? 0 : Math.PI));
    }
    for (const g of this.groups.values()) g.flush();
  }
  /** front-of-train pose for the ride-along camera */
  cab(i = 0) { const tr = this.trains[i]; const f = tr.asset.size.z / 2 + 0.6; return { pos: new THREE.Vector3(tr.x, 8.72 + 3.1, tr.s + tr.dir * f), look: new THREE.Vector3(tr.x, 8.72 + 2.5, tr.s + tr.dir * (f + 60)), dir: tr.dir }; }
}
