import * as THREE from 'three';
import { bake, lin, PEOPLE } from '../journey/world.js';

/* The bus: outside, inside, and everyone on it. Local metres: +z is forward, +x is the kerb side, where the doors are. */
const BLUE = '#0b55c4', YEL = '#f5b518', WHITE = '#f4f5f5', INK = '#1b2127', F = .42;
const kit = (f) => { const g = new THREE.Group(), mats = {}; const b = (x, y, z, w, h, d, c) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), (mats[c] ??= new THREE.MeshBasicMaterial({ color: lin(c) }))); m.position.set(x, y + h / 2, z); g.add(m); return m; }; f(b, g); return bake(g); };
export const SEATS = []; for (const z of [2.7, 1.8, -1.7, -2.6, -3.5, -4.4]) for (const x of [.95, .5]) SEATS.push([x, z]); for (const z of [2.7, 1.8, .9, 0, -.9, -1.8, -2.7, -3.6, -4.5]) for (const x of [-.95, -.5]) SEATS.push([x, z]);
export const DOOR = 5, REAR = 0;

function cabin() {
  return kit((b, g) => {
    b(0, F - .1, 0, 2.5, .1, 11.8, '#8794a0'); b(0, F, 0, .7, .012, 9.4, '#6c7884'); b(0, 2.62, 0, 2.5, .1, 11.8, WHITE); for (const x of [-.62, .62]) b(x, 2.59, -.4, .2, .03, 10, '#fff6d8');
    const wall = (x, z0, z1) => { b(x, F, (z0 + z1) / 2, .07, .82, z1 - z0, '#dfe5ea'); b(x, F + .8, (z0 + z1) / 2, .1, .06, z1 - z0, BLUE); b(x, 2.3, (z0 + z1) / 2, .07, .34, z1 - z0, WHITE); };
    wall(-1.24, -5.9, 5.9); wall(1.24, -5.9, -.75); wall(1.24, .75, 4.3); for (const z of [-5.9, -4.2, -2.5, .85, 2.6, 4.25]) b(1.24, F, z, .09, 2.2, .1, WHITE); for (const z of [-5.9, -4.2, -2.5, -.8, .9, 2.6, 4.2, 5.85]) b(-1.24, F, z, .09, 2.2, .1, WHITE); b(1.24, F, 5.85, .09, 2.2, .1, WHITE); b(1.24, 2.3, 0, .07, .34, 1.5, WHITE); b(1.24, 2.3, 5.1, .07, .34, 1.6, WHITE);
    b(0, F, -5.9, 2.5, 2.2, .08, '#dfe5ea'); b(-.25, F, 5.82, 1.95, .66, .22, '#2f3a44'); b(0, 2.36, 5.88, 2.5, .28, .1, INK); b(-.62, F + .66, 5.6, 1, .1, .5, INK);
    // driver's seat, wheel and half wall
    b(-.62, F, 4.5, .56, .5, .5, INK); b(-.62, F + .5, 4.26, .56, .75, .12, INK); b(-.62, F, 3.75, 1.2, 1.25, .05, '#c9d3da'); const w = b(-.62, F + .74, 5.22, 1, 1, 1, INK); w.geometry = new THREE.TorusGeometry(.24, .03, 6, 20); w.rotation.x = -.95; w.position.y = F + .94;
    for (const [x, z] of SEATS) { b(x, F + .36, z, .42, .09, .42, BLUE); b(x, F + .42, z - .2, .42, .6, .07, BLUE); b(x, F + 1, z - .2, .34, .16, .08, YEL); b(x, F, z, .06, .36, .3, '#5b6570'); }
    // poles, rails and straps
    for (const [x, z] of [[.42, 3.99], [.36, 1], [.36, -1], [-.36, 1.3], [-.36, -3], [.36, -3]]) b(x, F, z, .045, 2.2, .045, YEL); for (const x of [-.36, .36]) { b(x, 2.3, -.6, .04, .04, 9, YEL); for (let z = -4.4; z < 3.4; z += .62) { b(x, 2.12, z, .03, .18, .02, INK); b(x, 2.02, z, .13, .03, .03, WHITE); } }
    // the card reader, on its pole by the front door
    b(.42, F + .86, 3.98, .2, .3, .1, BLUE); 
  });
}
/** someone sitting down */
const sitting = (shirt, hair, skin, scarf) => kit((b) => { b(0, .46, -.02, .34, .5, .22, shirt); b(0, .44, .16, .32, .13, .4, '#39414a'); b(0, .06, .32, .28, .4, .12, '#39414a'); b(0, .98, 0, .2, .24, .2, skin); b(0, 1.12, -.02, .23, .13, .24, hair); if (scarf) { b(0, .92, -.05, .27, .3, .2, hair); } for (const x of [-.21, .21]) b(x, .56, .06, .08, .36, .14, shirt); });

export function createBus(scene, town, shadows) {
  const g = new THREE.Group(), out = new THREE.Group(), inn = new THREE.Group(); scene.add(g); g.add(out, inn); inn.visible = false;
  const mesh = (geo, to, cast) => { const m = new THREE.Mesh(geo, town.mat); m.castShadow = cast && shadows; to.add(m); return m; };
  mesh(town.geo.bus, out, true); mesh(cabin(), inn);
  const flat = (c, w, h, d) => new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({ color: lin(c) }));
  const holes = [DOOR, REAR].map((z) => { const m = flat('#ffe3a0', .06, 2, 1.25); m.position.set(1.31, F + 1, z); out.add(m); return m; });
  const leaves = [DOOR, REAR].flatMap((z) => [-1, 1].map((s) => { const i = flat('#5f8fb0', .05, 2.05, .62), o = flat('#7fb6d9', .07, 2, .62); i.position.set(1.22, F + 1.03, z + s * .32); o.position.set(1.36, F + 1, z + s * .32); inn.add(i); out.add(o); return { i, o, z, s }; }));
  const lamp = flat('#5b6570', .15, .17, .125); lamp.position.set(.42, F + 1.01, 3.98); inn.add(lamp); const ring = new THREE.Mesh(new THREE.RingGeometry(.12, .16, 28), new THREE.MeshBasicMaterial({ color: 0x35e08a, transparent: true, side: THREE.DoubleSide, depthTest: false })); ring.position.set(.42, F + 1.02, 3.9); g.add(ring); ring.visible = false;
  const sits = [[BLUE, INK, '#a8714b'], ['#d92332', '#2b1b14', '#c98e63'], ['#f4f5f5', YEL, '#b97d54', 1], ['#11875f', INK, '#8d5a3a'], ['#f2a65a', '#0f6c74', '#c98e63', 1], ['#8b98a3', '#d8d8d8', '#b97d54']].map((a) => sitting(...a));
  let tapped = 0, open = 0; const free = SEATS.map((_, i) => i), white = lin('#ffffff'), green = lin('#35e08a'), grey = lin('#dff2ff');

  const bus = {
    g, F, people: [],
    get open() { return open; },
    /** 0 shut, 1 open */
    setOpen(k) { open = k; holes.forEach((m) => { m.visible = k > .02; }); for (const l of leaves) { l.i.position.z = l.z + l.s * (.32 + k * .52); l.o.position.z = l.z + l.s * (.32 + k * .5); } },
    inside(v) { inn.visible = v; out.visible = !v; },
    tap() { tapped = .55; },
    /** a person, waiting in the world */
    person(i, to) { const m = new THREE.Mesh(town.geo[PEOPLE[i % PEOPLE.length]], town.mat); m.castShadow = shadows; scene.add(m); const p = { m, i, to, stand: m.geometry, wheels: i % PEOPLE.length === 5, path: null, state: 'wait' }; bus.people.push(p); return p; },
    /** walk through points, then call done. Points: [x, y, z, pause, onReach] in the parent's space */
    walk(p, path, done, speed = 1.9) { p.path = path; p.done = done; p.v = speed; },
    board(p, onTap, done) {
      g.updateMatrixWorld(); g.attach(p.m); p.state = 'on'; p.seat = free.splice(p.wheels ? free.findIndex((i) => SEATS[i][1] === .9) : Math.floor((p.i * 37) % free.length), 1)[0] ?? 0; const [sx, sz] = SEATS[p.seat];
      bus.walk(p, [[2.3, 0, DOOR], [.8, F, DOOR], [.42, F, 4.42, .34, () => { bus.tap(); onTap(p); }], [0, F, 3.8], [0, F, sz], [sx, F, sz]], () => { p.m.position.set(sx, F, sz); p.m.rotation.set(0, 0, 0); if (!p.wheels) p.m.geometry = sits[p.i % sits.length]; p.state = 'sit'; done?.(); }, 2.3);
    },
    alight(p, away, done) {
      p.state = 'off'; p.m.geometry = p.stand; free.push(p.seat); const z = SEATS[p.seat][1];
      bus.walk(p, [[0, F, z], [.05, F, REAR], [.9, F, REAR], [2.5, .1, REAR]], () => { scene.attach(p.m); done?.(); bus.walk(p, away, () => { p.gone = .5; }, 1.7); }, 2.3);
    },
    clear() { for (const p of bus.people) p.m.parent.remove(p.m); bus.people.length = 0; free.length = 0; SEATS.forEach((_, i) => free.push(i)); bus.setOpen(0); },
    step(dt, clock, inView) {
      if (tapped > 0) { tapped -= dt; const k = 1 - tapped / .55; ring.visible = inView && tapped > 0; ring.scale.setScalar(1 + k * 2.4); ring.material.opacity = 1 - k; lamp.material.color.copy(tapped > 0 ? green : grey); }
      for (const p of bus.people) {
        const m = p.m, inBus = m.parent === g; m.visible = !inBus || inView || m.position.x > 1.25;
        if (p.gone) { p.gone -= dt; m.scale.setScalar(Math.max(.001, p.gone * 2)); if (p.gone <= 0) { m.parent.remove(m); p.dead = true; } }
        if (!p.path) continue;
        if (p.hold > 0) { p.hold -= dt; continue; }
        const q = p.path[0], dx = q[0] - m.position.x, dy = q[1] - m.position.y, dz = q[2] - m.position.z, d = Math.hypot(dx, dz), go = p.v * dt;
        if (d <= go) { m.position.set(q[0], q[1], q[2]); p.path.shift(); q[4]?.(); p.hold = q[3] ?? 0; if (!p.path.length) { p.path = null; const f = p.done; p.done = null; f?.(); } }
        else { m.position.x += dx / d * go; m.position.z += dz / d * go; m.position.y += dy * Math.min(1, go / d); const r = Math.atan2(dx, dz); let a = r - m.rotation.y; a = Math.atan2(Math.sin(a), Math.cos(a)); m.rotation.set(0, m.rotation.y + a * Math.min(1, dt * 12), 0); }
      }
      if (bus.people.some((p) => p.dead)) bus.people = bus.people.filter((p) => !p.dead);
    },
  };
  bus.setOpen(0); return bus;
}
