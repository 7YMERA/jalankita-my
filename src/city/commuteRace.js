import * as THREE from 'three';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;

/**
 * Live 3D "My Commute" Head-to-Head Race (<= 4 draws total).
 * Races two simultaneous glowing 3D corridor beacons & trails from origin -> destination:
 *  - Signal Red (#D92332): 2026 car/mixed commute crawling through two realistic highway bottlenecks (~27 km/h -> ~40 min full corridor)
 *  - RapidKL Cobalt (#0047AB) + Emerald (#0E7C59) collar: 2036 dedicated bus/bike express (~49 km/h -> ~22 min full corridor)
 * Strictly Section 5 palette (zero purple/magenta/pink), full prefers-reduced-motion parity.
 */
export function createCommuteRace(world) {
  const group = new THREE.Group();
  group.name = 'commuteRace';
  group.visible = false;
  world.add(group);

  const ribbon26Mat = new THREE.MeshBasicMaterial({
    color: 0xd92332,
    transparent: true,
    opacity: 0.78,
    side: THREE.DoubleSide,
    depthWrite: false,
    toneMapped: false,
  });
  const ribbon36Mat = new THREE.MeshBasicMaterial({
    color: 0x0047ab,
    transparent: true,
    opacity: 0.88,
    side: THREE.DoubleSide,
    depthWrite: false,
    toneMapped: false,
  });

  const beacon26 = new THREE.Mesh(
    new THREE.OctahedronGeometry(2.1, 0),
    new THREE.MeshBasicMaterial({ color: 0xd92332, toneMapped: false })
  );
  const beacon36 = new THREE.Group();
  const core36 = new THREE.Mesh(
    new THREE.OctahedronGeometry(2.2, 0),
    new THREE.MeshBasicMaterial({ color: 0x0047ab, toneMapped: false })
  );
  const ring36 = new THREE.Mesh(
    new THREE.TorusGeometry(2.8, 0.28, 6, 18),
    new THREE.MeshBasicMaterial({ color: 0x0e7c59, toneMapped: false })
  );
  ring36.rotation.x = Math.PI / 2;
  beacon36.add(core36, ring36);

  group.add(beacon26, beacon36);

  let ribbon26Mesh = null;
  let ribbon36Mesh = null;

  function disposeMesh(m) {
    if (!m) return;
    group.remove(m);
    if (m.geometry) m.geometry.dispose();
  }

  /** Build an elevated flat corridor ribbon mesh along polyline points [[x, y, z], ...] with X offset. */
  function buildRibbon(pts, offsetX, width, mat) {
    const pos = [];
    const idx = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      const next = pts[Math.min(pts.length - 1, i + 1)];
      const prev = pts[Math.max(0, i - 1)];
      const dx = next[0] - prev[0];
      const dz = next[2] - prev[2];
      const len = Math.hypot(dx, dz) || 1;
      const nx = -dz / len;
      const nz = dx / len;
      const cx = p[0] + offsetX;
      const cz = p[2];
      pos.push(cx - nx * width, p[1], cz - nz * width);
      pos.push(cx + nx * width, p[1], cz + nz * width);
      if (i > 0) {
        const b = (i - 1) * 2;
        idx.push(b, b + 1, b + 2, b + 1, b + 3, b + 2);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setIndex(idx);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.renderOrder = 6;
    group.add(mesh);
    return mesh;
  }

  /** Build a corridor-aware polyline joining origin -> boulevard spine -> destination. */
  function buildCorridorPath(fromPos, toPos) {
    const fx = Number(fromPos?.x ?? -8);
    const fz = Number(fromPos?.z ?? 54);
    const tx = Number(toPos?.x ?? 48);
    const tz = Number(toPos?.z ?? -128);
    const y = 3.8;
    const raw = [[fx, y, fz]];
    // Join cleanly onto the main corridor axis (x ~ 0) if either endpoint is off to a district
    if (Math.abs(fx) > 22 && Math.abs(fz - tz) > 35) {
      raw.push([fx > 0 ? 11 : -11, y, lerp(fz, tz, 0.18)]);
    }
    const midZ1 = lerp(fz, tz, 0.40);
    const midZ2 = lerp(fz, tz, 0.72);
    raw.push([lerp(fx, tx, 0.40) * 0.25, y, midZ1]);
    raw.push([lerp(fx, tx, 0.72) * 0.35, y, midZ2]);
    if (Math.abs(tx) > 22 && Math.abs(fz - tz) > 35) {
      raw.push([tx > 0 ? 11 : -11, y, lerp(fz, tz, 0.85)]);
    }
    raw.push([tx, y, tz]);

    // Subdivide smoothly + store cumulative distance
    const out = [];
    let cum = 0;
    for (let i = 0; i < raw.length; i++) {
      const p = raw[i];
      if (i > 0) {
        const a = raw[i - 1];
        const steps = 4;
        for (let s = 1; s <= steps; s++) {
          const u = s / steps;
          const x = lerp(a[0], p[0], u);
          const z = lerp(a[2], p[2], u);
          const prev = out[out.length - 1];
          cum += Math.hypot(x - prev[0], z - prev[2]);
          out.push([x, y, z, cum]);
        }
      } else {
        out.push([p[0], p[1], p[2], 0]);
      }
    }
    return { pts: out, total: Math.max(1, cum) };
  }

  function samplePath(pts, total, t, offsetX, outVec) {
    const targetD = clamp(t, 0, 1) * total;
    let i = 1;
    while (i < pts.length - 1 && pts[i][3] < targetD) i++;
    const a = pts[i - 1];
    const b = pts[i];
    const seg = Math.max(0.0001, b[3] - a[3]);
    const u = clamp((targetD - a[3]) / seg, 0, 1);
    outVec.set(lerp(a[0], b[0], u) + offsetX, lerp(a[1], b[1], u), lerp(a[2], b[2], u));
  }

  /** Realistic 2026 jam progress curve: crawls & stalls at two Klang Valley bottlenecks (0.28..0.44 and 0.62..0.76). */
  function jamProgress(u) {
    const t = clamp(u, 0, 1);
    // Piece-wise slowdowns so the red beacon visibly stalls while cobalt pulls cleanly away
    const stall1 = Math.sin(t * Math.PI * 2.0) * 0.045;
    const stall2 = Math.sin(t * Math.PI * 4.0) * 0.025;
    return clamp(t - Math.max(0, stall1) - Math.max(0, stall2), 0, 1);
  }

  const race = {
    active: false,
    running: false,
    done: false,
    clock: 0,
    dur26: 13.5,     // real seconds for 2026 beacon to complete full route
    dur36: 7.4,      // real seconds for 2036 express beacon to complete full route
    targetMin26: 40, // illustrative corridor minutes
    targetMin36: 22,
    path: null,
    onUpdate: null,
    lastEmit: 0,
  };

  function emitNow(p26, p36) {
    if (typeof race.onUpdate !== 'function') return;
    const min26 = Math.round(p26 * race.targetMin26);
    const min36 = Math.round(p36 * race.targetMin36);
    race.onUpdate({
      running: race.running,
      done: race.done,
      progress2026: Number(p26.toFixed(3)),
      progress2036: Number(p36.toFixed(3)),
      min2026: race.done ? race.targetMin26 : min26,
      min2036: race.done ? race.targetMin36 : min36,
      totalMin2026: race.targetMin26,
      totalMin2036: race.targetMin36,
      savedMin: Math.max(1, race.targetMin26 - race.targetMin36),
    });
  }

  function start({ fromPos, toPos, onUpdate } = {}) {
    stop();
    const path = buildCorridorPath(fromPos, toPos);
    race.path = path;
    race.onUpdate = onUpdate || null;

    // Scale illustrative commute minutes cleanly to world corridor distance (full ~240 m corridor = 40 min vs 22 min)
    const distRatio = clamp(path.total / 230, 0.42, 1.15);
    race.targetMin26 = Math.max(18, Math.round(40 * distRatio));
    race.targetMin36 = Math.max(10, Math.round(22 * distRatio));
    race.dur26 = lerp(9.5, 14.0, clamp((distRatio - 0.42) / 0.73, 0, 1));
    race.dur36 = race.dur26 * (race.targetMin36 / race.targetMin26);
    race.clock = 0;
    race.active = true;
    race.running = true;
    race.done = false;
    race.lastEmit = 0;

    ribbon26Mesh = buildRibbon(path.pts, -2.5, 0.95, ribbon26Mat);
    ribbon36Mesh = buildRibbon(path.pts, 2.5, 1.15, ribbon36Mat);
    group.visible = true;

    samplePath(path.pts, path.total, 0, -2.5, beacon26.position);
    beacon26.position.y += 1.6;
    samplePath(path.pts, path.total, 0, 2.5, beacon36.position);
    beacon36.position.y += 2.0;
    emitNow(0, 0);
  }

  function stop() {
    race.active = false;
    race.running = false;
    race.done = false;
    race.path = null;
    race.onUpdate = null;
    disposeMesh(ribbon26Mesh); ribbon26Mesh = null;
    disposeMesh(ribbon36Mesh); ribbon36Mesh = null;
    group.visible = false;
  }

  function update(dt, reducedMotion) {
    if (!race.active || !race.path) return;
    if (reducedMotion) {
      // Static clear comparison: 2036 beacon already arrived (100%) while 2026 beacon sits stuck mid-corridor (55%)
      const p36 = 1.0;
      const p26 = 0.55;
      samplePath(race.path.pts, race.path.total, p26, -2.5, beacon26.position);
      beacon26.position.y += 1.6;
      samplePath(race.path.pts, race.path.total, p36, 2.5, beacon36.position);
      beacon36.position.y += 2.0;
      if (!race.done) {
        race.running = false;
        race.done = true;
        emitNow(1, 1);
      }
      return;
    }

    if (race.running) {
      race.clock += dt;
      const u26 = clamp(race.clock / race.dur26, 0, 1);
      const u36 = clamp(race.clock / race.dur36, 0, 1);
      const p26 = jamProgress(u26);
      const p36 = u36;

      samplePath(race.path.pts, race.path.total, p26, -2.5, beacon26.position);
      beacon26.position.y += 1.6 + Math.sin(race.clock * 4.5) * 0.25;
      beacon26.rotation.y += dt * 1.4;

      samplePath(race.path.pts, race.path.total, p36, 2.5, beacon36.position);
      beacon36.position.y += 2.0 + Math.sin(race.clock * 3.2) * 0.25;
      beacon36.rotation.y += dt * 2.4;

      if (u26 >= 1 && u36 >= 1) {
        race.running = false;
        race.done = true;
        emitNow(1, 1);
      } else {
        const now = performance.now();
        if (now - race.lastEmit > 65) {
          race.lastEmit = now;
          emitNow(p26, p36);
        }
      }
    } else {
      // Gentle idle spin at finish line
      beacon26.rotation.y += dt * 0.8;
      beacon36.rotation.y += dt * 1.6;
    }
  }

  return {
    group,
    start,
    stop,
    isActive: () => race.active,
    update,
  };
}
