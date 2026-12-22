// Story mode for Kota Kita: follow one person through a commute with cinematic cameras, captions and a Before / After toggle
// that shows how the KakiLima ideas (five-foot ways, island bus stops, protected bike lanes, motorbike tunnels) change their day.
// Everything here is additive: the city stays as built ("after"); "before" hides a few instances in a region and adds old-style props.
import * as THREE from 'three';
import './story.css';
import { Mesher } from './mesher.js';
import { C } from './ground.js';
import { loadCute } from './glb.js';
import { STORIES } from './stories.js';

const $ = (s, el = document) => el.querySelector(s);
const ease = (t) => t * t * (3 - 2 * t);
const HOLD = 4.5; // seconds a beat rests after the camera arrives

export function initStory(ctx) {
  const { scene, cam, lib, S, mats, setMode, setMood, env, traffic, amb } = ctx;
  const audio = { get on() { return amb.on; } };
  const root = new THREE.Group(); root.visible = false; scene.add(root);

  // ------------------------------------------------------------ props
  const mk = (m, mat) => { const o = new THREE.Mesh(m.toGeometry(), mat); o.receiveShadow = true; o.castShadow = mat === mats.solid; return o; };
  /** a placed copy of a library asset (few of these, so plain meshes, not instances) */
  function obj(asset, x, y, z, yaw = 0, s = 1) {
    const g = new THREE.Group(); if (!asset) return g;
    const re = new THREE.Matrix4().makeTranslation(-asset.centre.x, 0, -asset.centre.z); // library packs lay their pieces out side by side
    for (const p of asset.parts) { const m = new THREE.Mesh(p.geometry, p.material); m.matrixAutoUpdate = false; m.matrix.multiplyMatrices(re, p.local); m.castShadow = !p.glass; m.receiveShadow = true; g.add(m); }
    g.position.set(x, y, z); g.rotation.y = yaw; g.scale.setScalar(s); return g;
  }
  const slab = (x0, z0, x1, z1, y = 0.26) => { const m = new Mesher(); m.quadUp(x0, z0, x1, z1, y, C('#ffffff')); return mk(m, mats.asphalt); };
  const paint = (fn) => { const m = new Mesher(); fn(m); return mk(m, mats.solid); };
  const group = (...kids) => { const g = new THREE.Group(); kids.flat().forEach((k) => k && g.add(k)); g.visible = false; root.add(g); return g; };
  const car = (name, x, z, yaw) => obj(lib[name], x, 0.26, z, yaw);

  // region hiding: scale the instances of the city that sit inside a box to zero, restore on demand
  const hidden = []; // [mesh, index, original 16 floats]
  function hideBox([x0, x1, z0, z1]) {
    for (const mesh of S.meshes) {
      const sp = mesh.userData.sphere; if (sp.center.x + sp.radius < x0 || sp.center.x - sp.radius > x1 || sp.center.z + sp.radius < z0 || sp.center.z - sp.radius > z1) continue;
      const a = mesh.instanceMatrix.array; let hit = false;
      for (let i = 0; i < mesh.count; i++) {
        const o = i * 16, x = a[o + 12], z = a[o + 14]; if (x < x0 || x > x1 || z < z0 || z > z1 || a[o] === 0) continue;
        hidden.push([mesh, i, Float32Array.from(a.subarray(o, o + 16))]); a[o] = a[o + 5] = a[o + 10] = 0; hit = true;
      }
      if (hit) mesh.instanceMatrix.needsUpdate = true;
    }
  }
  function unhideAll() {
    for (const [mesh, i, orig] of hidden) { mesh.instanceMatrix.array.set(orig, i * 16); mesh.instanceMatrix.needsUpdate = true; }
    hidden.length = 0;
  }

  // ------------------------------------------------------------ scenes: the old way (before) and the KakiLima way (after)
  const asphaltGrey = '#6b7078';
  const SCENES = {
    // five-foot-way under the shophouse arcade, north side of the z=0 street
    fivefoot: {
      hide: { after: [-196, -98, -10, -3.2] },
      before: () => group(
        [-112, -121, -131, -140, -149, -158, -168].map((x, i) => obj(lib.KL_Motorbike_Row, x, 0.05, -6.4 + (i % 2) * 0.5, 0, 1)),
        [-118, -137, -155].map((x) => paint((m) => { m.box(x, 0, -6.4, x + 1.5, 0.9, -5.0, C('#a3764a')); m.box(x + 0.2, 0.9, -6.2, x + 1.3, 1.5, -5.2, C('#c98f5a')); })),
        obj(lib.Cute_Cendol_Cart, -126, 0.05, -5.6, Math.PI / 2),
        paint((m) => { for (const x of [-123, -146, -162]) m.box(x, 0, -7.2, x + 2.4, 0.22, -3.8, C('#b9b3a6')); }), // broken kerb and drain step
      ),
    },
    // the old roadside pole at the island-stop site (z 45)
    island: {
      hide: { before: [15, 28.6, 22, 68] },
      before: () => group(
        slab(14.5, 21, 32, 69),
        paint((m) => {
          m.strip(18.4, 21, 18.4, 69, 0.18, 0.3, C('#e9e9e9')); m.strip(26.6, 21, 26.6, 69, 0.14, 0.3, C('#e9e9e9'));
          m.quadUp(29.4, 41, 32, 52, 0.31, C('#6d8fa8')); // the puddle
          m.cyl(32.6, 0.26, 44.6, 0.09, 0.09, 2.9, C('#8a8f96'), 6); m.box(32.25, 2.5, 44.1, 32.95, 3.1, 45.1, C('#d92332'));
        }),
        car('Cute_Hatch_Red', 24.6, 38, 0), car('Cute_Taxi', 28.4, 56, Math.PI), car('Cute_MPV_Mint', 21.5, 30, 0),
        obj(lib.Cute_Bus, 17.3, 0.26, 49, 0), obj(lib.Cute_Moto_Rider, 30.3, 0.26, 36, 0.1), obj(lib.Cute_Moto_Rider, 30.2, 0.26, 52, 0.1),
      ),
      after: () => group(obj(lib.Cute_Bus, 17.7, 0.02, 47.5, 0)), // a bus waiting flush with the island platform
    },
    // promenade taken over by parked cars: no safe walk, no bike track
    bike: {
      hide: { before: [28.2, 37, 98, 172] },
      before: () => group(
        slab(23, 97, 36.4, 173), paint((m) => { m.strip(29.2, 97, 29.2, 173, 0.18, 0.3, C('#e9e9e9')); }),
        [104, 114, 125, 137, 149, 160].map((z, i) => car(['Cute_Hatch_Red', 'Cute_Taxi', 'Cute_MPV_Mint', 'Cute_Sedan_Cobalt', 'Cute_National_Hatch', 'Cute_Taxi'][i], 33.4 + (i % 2) * 0.8, z, Math.PI / 2 + (i % 3 ? 0 : 0.12))),
        [109, 130, 154].map((z) => obj(lib.KL_Motorbike_Row, 30.6, 0.26, z, Math.PI / 2)),
      ),
    },
    // the last stretch to the MRT station: before, parked cars own the strip
    station: {
      hide: { before: [28.2, 37, 112, 158] },
      before: () => group(
        slab(23, 111, 36.4, 159), paint((m) => { m.strip(29.2, 111, 29.2, 159, 0.18, 0.3, C('#e9e9e9')); }),
        [117, 127, 138, 149].map((z, i) => car(['Cute_Taxi', 'Cute_MPV_Mint', 'Cute_Hatch_Red', 'Cute_Sedan_Cobalt'][i], 33.2 + (i % 2) * 0.9, z, Math.PI / 2)),
        obj(lib.KL_Motorbike_Row, 30.6, 0.26, 133, Math.PI / 2),
      ),
    },
    // the MRT platform at z 135: before, a long wait and a crowd; after, a train is arriving and the board counts down
    platform: {
      hide: {},
      before: () => group([[0.9, 119], [1.7, 121.5], [1.1, 124], [1.8, 126], [0.7, 128.5], [1.5, 130.5], [1.9, 133], [1.0, 134.5], [1.6, 137], [0.8, 139], [-1.4, 126], [-0.9, 131], [-1.3, 136]]
        .map(([x, z], k) => obj(lib[['Cute_Boy', 'Cute_Auntie', 'Cute_Worker', 'Cute_Kid', 'Cute_Girl_Hijab'][k % 5]], x, 8.8, z, Math.PI / 2 + (k % 3) * 0.15 - 0.15))),
      after: () => group([[1.6, 123], [1.5, 131], [1.0, 136]].map(([x, z], k) => obj(lib[['Cute_Auntie', 'Cute_Boy', 'Cute_Worker'][k]], x, 8.8, z, Math.PI / 2))),
    },
    // the amber motorbike lane: before, it is just a squeeze beside the cars
    motolane: {
      hide: { before: [22.6, 29, 98, 172] },
      before: () => group(
        slab(19.4, 97, 29, 173), paint((m) => { m.strip(23.4, 97, 23.4, 173, 0.14, 0.3, C('#d8d8d8')); }),
        [106, 124, 142, 160].map((z, i) => car(['Cute_Sedan_Cobalt', 'Cute_Taxi', 'Cute_MPV_Mint', 'Cute_Hatch_Red'][i], 21.6, z, 0)),
        [112, 131, 150].map((z) => obj(lib.Cute_Moto_Rider, 27.6, 0.26, z, 0)),
      ),
    },
    // motorbike tunnel under the z -90 cross street: before, riders mix with turning cars at the junction
    tunnel: {
      hide: {},
      before: () => group(
        car('Cute_Taxi', 24.5, -87, Math.PI * 0.5), car('Cute_MPV_Mint', 28.0, -93, Math.PI * 0.45), car('Cute_Hatch_Red', 20.6, -97, Math.PI * 0.55),
        [[24, -101], [26.4, -104], [27.6, -99], [25.4, -107], [23.2, -108]].map(([x, z]) => obj(lib.Cute_Moto_Rider, x, 0.01, z, 0.2)),
      ),
      after: () => {
        const portal = (z, dir) => paint((m) => {
          const con = C('#d9d3c7'), band = C('#0047AB'), dark = C('#0b141c'), led = C('#9fe8ff');
          m.box(22.2, 0, z - 0.4, 23.5, 4.3, z + 0.4, con); m.box(27.7, 0, z - 0.4, 29.0, 4.3, z + 0.4, con); // piers
          m.box(22.2, 3.3, z - 0.55, 29.0, 4.4, z + 0.55, con); m.box(22.2, 3.0, z - 0.6, 29.0, 3.3, z + 0.6, band); // lintel and cobalt band
          m.box(23.5, 0.05, z - 0.2, 27.7, 3.0, z + 0.2, dark); // the dark mouth
          m.box(23.5, 2.85, z - 0.6 * dir, 27.7, 2.95, z - 0.9 * dir, led, 3); // lit strip
          m.box(23.2, 4.4, z - 0.4, 28.0, 5.2, z + 0.4, C('#ffffff'), 1.4); // sign board
          for (const x of [21.4, 29.8]) m.box(x - 0.6, 0, z - 4 * dir, x + 0.6, 0.9, z + 4 * dir, C('#2F7D4B')); // portal planters
        });
        return group(portal(-110, 1), portal(-70, -1));
      },
    },
  };
  let activeScene = null;
  function showScene(name, view) {
    unhideAll();
    for (const [k, sc] of Object.entries(SCENES)) { for (const v of ['before', 'after']) { const g = sc['_' + v]; if (g) g.visible = false; } }
    root.visible = true; traffic.hold = name === 'island' ? { c: 17.3, z: 22, skip: [20, 72] } : null; if (!name) return;
    const sc = SCENES[name];
    for (const v of ['before', 'after']) { if (sc[v] && !sc['_' + v]) sc['_' + v] = sc[v](); if (sc['_' + v]) sc['_' + v].visible = v === view; }
    for (const b of (sc.hide?.[view] ? [sc.hide[view]] : [])) hideBox(b);
    activeScene = name;
  }

  // ------------------------------------------------------------ people
  // Animated cast (walking cycles) from assets/models/cute/anim; lazy-loaded when Story mode opens so city boot downloads zero story bytes.
  const ANIM_ROOT = { kid: ['people', 'Cute_School_Girl'], mum: ['people', 'Cute_Mum_Pram'], chair: ['people', 'Cute_Wheelchair'], office: ['people', 'Cute_Office_Woman'], rider: ['moto', 'Cute_Moto_Spin'] };
  const animPacks = {};
  let animReady = null;
  const ensureAnimPacks = () => (animReady || (animReady = Promise.all([['people', 'anim/cute_anim_people'], ['moto', 'anim/cute_anim_moto'], ['psd', 'station/cute_anim_psd']].map(([k, f]) => loadCute(`assets/models/cute/${f}.glb`).then((g) => { animPacks[k] = g; }).catch((e) => console.warn('story: animated cast not loaded', e))))));
  const mixers = [];
  function animatedBody(kind) {
    const [pk, rn] = ANIM_ROOT[kind] || []; const pack = animPacks[pk]; const src = pack && pack.scene.getObjectByName(rn); if (!src) return null;
    const root = src.clone(true); root.position.set(0, 0, 0); // the pack lays its eight figures out in a row
    root.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
    const mixer = new THREE.AnimationMixer(root); const names = new Set(); root.traverse((o) => names.add(o.name));
    for (const clip of pack.animations) if (names.has(clip.tracks[0]?.name.split('.')[0])) mixer.clipAction(clip).play();
    mixers.length = 0; mixers.push(mixer); return root;
  }
  const pin = new THREE.Mesh(new THREE.ConeGeometry(0.34, 0.8, 6), new THREE.MeshBasicMaterial({ color: 0xE8890C, toneMapped: false })); pin.rotation.x = Math.PI; root.add(pin);
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.62, 0.78, 40), new THREE.MeshBasicMaterial({ color: 0xFFB259, transparent: true, opacity: 0.7, depthWrite: false, toneMapped: false, side: THREE.DoubleSide })); ring.rotation.x = -Math.PI / 2; ring.renderOrder = 6; root.add(ring);
  const person = new THREE.Group(); root.add(person); let personKind = '';
  function buildPerson(kind) {
    if (personKind === kind) return; personKind = kind; person.clear();
    const spec = { kid: ['Cute_Kid', 1], mum: ['Cute_Girl_Hijab', 1], rider: ['Cute_Delivery_Rider', 1], chair: ['Cute_Worker', 1], office: ['Cute_Auntie', 1] }[kind];
    mixers.length = 0; const animated = animatedBody(kind);
    const body = animated || obj(lib[spec[0]], 0, 0, 0, 0, spec[1]); person.add(body); person.userData.body = body; person.userData.animated = !!animated;
    const box = new THREE.Box3(); body.updateMatrixWorld(true); box.setFromObject(body); person.userData.top = Math.max(1.4, box.max.y);
    if (kind === 'mum' && !animated) person.add(paint((m) => { m.box(-0.38, 0.3, 0.75, 0.38, 0.62, 1.75, C('#0E7C59')); m.box(-0.38, 0.62, 0.75, 0.38, 1.05, 1.15, C('#ffb259')); for (const x of [-0.4, 0.4]) for (const z of [0.85, 1.65]) m.box(x - 0.03, 0.05, z - 0.14, x + 0.03, 0.33, z + 0.14, C('#222')); }));
    if (kind === 'chair' && !animated) { body.scale.set(1, 0.78, 1); body.position.y = 0.36; person.add(paint((m) => { m.box(-0.34, 0.34, -0.3, 0.34, 0.44, 0.38, C('#3a4650')); m.box(-0.34, 0.44, -0.34, 0.34, 1.05, -0.26, C('#3a4650')); for (const x of [-0.5, 0.5]) m.box(x - 0.04, 0.02, -0.34, x + 0.04, 0.72, 0.3, C('#20272e')); })); }
  }
  const MOVE_YAW = { kid: 0, mum: 0, rider: 0, chair: 0, office: 0 }; // model faces +z at yaw 0 in this library

  // ------------------------------------------------------------ platform board and trains
  const boardCv = document.createElement('canvas'); boardCv.width = 512; boardCv.height = 192; const bg = boardCv.getContext('2d');
  const boardTex = new THREE.CanvasTexture(boardCv);
  const board = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 2.7), new THREE.MeshBasicMaterial({ map: boardTex, toneMapped: false }));
  board.position.set(0.4, 11.5, 138); board.rotation.y = Math.PI; board.visible = false; root.add(board);
  let boardKey = '';
  function drawBoard(line1, line2, hot) {
    const k = line1 + line2 + hot; if (k === boardKey) return; boardKey = k;
    bg.fillStyle = '#071a33'; bg.fillRect(0, 0, 512, 192); bg.fillStyle = '#0047AB'; bg.fillRect(0, 0, 512, 54);
    bg.fillStyle = '#fff'; bg.font = '700 34px "Albert Sans",sans-serif'; bg.textBaseline = 'middle'; bg.fillText('MRT · Stesen Tengah  >  Pusat Bandar', 16, 28);
    bg.fillStyle = hot ? '#3DFF8A' : '#FFB259'; bg.font = '800 70px "Bricolage Grotesque",sans-serif'; bg.fillText(line1, 20, 108);
    bg.fillStyle = '#c9d6e6'; bg.font = '500 30px "Albert Sans",sans-serif'; bg.fillText(line2, 20, 164); boardTex.needsUpdate = true;
  }
  /** called every frame while the platform scene shows: hold the two southbound trains where the story needs them */
  function platformTick(view, vt) {
    const [t0, t1] = traffic.trains; if (!t0 || !t1) return;
    t1.s = -300; t1.dwell = 999; t0.dwell = 999; t0.v = 0; board.visible = true; board.scale.setScalar(innerWidth / innerHeight < 0.8 ? 1.95 : 1.1);
    buildPSD(); if (psdGroup) { psdGroup.visible = true; }
    if (view === 'before') { setDoors(0); t0.s = -240; drawBoard('9 min', 'Next train · platform is full', false); return; }
    const a = ease(Math.min(1, vt / 5)); t0.s = 135 - 110 * (1 - a);
    setDoors(a < 0.98 ? 0 : Math.min(1, (vt - 5) / 1.3));
    if (a < 0.98) drawBoard(vt < 2.5 ? '2 min' : '1 min', 'Train approaching', false); else drawBoard('NOW', 'Doors open · plenty of room', true);
  }
  // platform screen doors (station kit): three modules along the southbound platform edge, opened together once the train is in
  const psds = []; let psdGroup = null;
  function buildPSD() {
    if (psdGroup || !animPacks.psd) return; psdGroup = new THREE.Group(); root.add(psdGroup);
    for (const dz of [-10, 0, 10]) {
      const m = animPacks.psd.scene.getObjectByName('Cute_PSD').clone(true); m.position.set(2.0, 8.72, 135 + dz); m.rotation.y = -Math.PI / 2; psdGroup.add(m);
      const mx = new THREE.AnimationMixer(m); const acts = animPacks.psd.animations.map((c) => { const a = mx.clipAction(c); a.play(); a.paused = true; return a; }); psds.push({ mx, acts });
    }
  }
  function setDoors(f) { for (const { mx, acts } of psds) { for (const a of acts) a.time = f <= 0 ? 0 : 1.5 + f * 1.55; mx.update(0); } } // the clip is a 6 s loop: closed to 1.5 s, fully open at about 3 s
  function releaseTrains() { if (psdGroup) psdGroup.visible = false; board.visible = false; for (const t of traffic.trains) t.dwell = 0; }

  // ------------------------------------------------------------ state
  const st = { on: false, story: null, i: 0, t: 0, view: 'before', manual: false, auto: true, flipped: false };
  const pathLen = (pts) => { let l = 0; for (let k = 1; k < pts.length; k++) l += Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]); return l; };
  const at = (pts, u) => { const L = pathLen(pts); let d = u * L; for (let k = 1; k < pts.length; k++) { const l = Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]); if (d <= l || k === pts.length - 1) { const f = l ? Math.min(1, d / l) : 0; return [pts[k - 1][0] + (pts[k][0] - pts[k - 1][0]) * f, pts[k - 1][1] + (pts[k][1] - pts[k - 1][1]) * f, Math.atan2(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1])]; } d -= l; } return [...pts[pts.length - 1], 0]; };
  const L3 = (a, b, f) => [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f];
  const beat = () => st.story.beats[st.i];

  // ------------------------------------------------------------ UI
  const ui = document.createElement('div');
  ui.innerHTML = `
    <div class="sm-bars" aria-hidden="true"><i></i><i></i></div><div class="sm-flash" aria-hidden="true"></div>
    <section class="sm-pick" role="dialog" aria-modal="true" aria-label="Choose a story">
      <div class="card"><h2>Follow someone through their day</h2>
        <p class="lead">Pick a person. We follow them through the city, then flip each place between <b>how it is today</b> and <b>how the KakiLima ideas change it</b>: five-foot ways, island bus stops, protected bike lanes and motorbike tunnels.</p>
        <div class="sm-people"></div><div class="row"><button id="sm-fin-open">Closing chapter: all six together</button><button id="sm-make-open">Make your own story</button><button id="sm-close">Back to the city</button></div></div>
    </section>
    <section class="sm-pick sm-make" role="dialog" aria-modal="true" aria-label="Make your own story">
      <div class="card"><h2>Make your own story</h2>
        <p class="lead">Pick a commuter, then switch on the KakiLima ideas you want. We replay their day: places with an idea switched on get the new design, the rest stay as they are today.</p>
        <h3>1. Who is commuting?</h3><div class="mk-who"></div>
        <h3>2. Which ideas are on?</h3><div class="mk-ideas"></div>
        <div class="row"><button id="mk-all">All on</button><button id="mk-none">All off</button><button id="mk-back">Back</button><button id="mk-go" class="on">Play my story</button></div></div>
    </section>
    <section class="sm-sum" role="dialog" aria-modal="true" aria-label="Day summary"><div class="card">
      <p class="eyebrow" id="sum-eyebrow"></p><h2 id="sum-title"></h2><p class="lead" id="sum-lead"></p>
      <div class="sum-grid"><div class="sum-box"><span>Time saved</span><b id="sum-time"></b><small>per day, illustrative</small></div>
        <div class="sum-box"><span>Stress</span><div class="meter"><i id="sum-m-b"></i></div><small id="sum-sb"></small><div class="meter ok"><i id="sum-m-a"></i></div><small id="sum-sa"></small></div></div>
      <ul id="sum-list"></ul>
      <p class="note">Round-number what-if estimates from this model, not measured data.</p>
      <div class="row"><button id="sum-card">Save postcard</button><button id="sum-replay">Replay</button><button id="sum-make">Make your own</button><button id="sum-fin">All six together</button><button id="sum-next">Next story</button><button id="sum-close" class="on">Back to the city</button></div></div></section>
    <section class="sm-fin" role="region" aria-label="All six stories together">
      <p class="eyebrow">Six commuters, one city</p><h2>Time saved together</h2>
      <div class="fin-num"><b id="fin-n">0</b><span>minutes a day</span></div>
      <ul class="fin-legend" id="fin-legend"></ul>
      <p class="note">Illustrative what-if estimates from the story model, six imagined commuters, not measured data.</p>
      <div class="row"><a class="fin-act" id="fin-act" href="./index.html?tab=action">Take Action for 2036</a><button id="fin-replay">Replay</button><button id="fin-exit">Back to the city</button></div>
    </section>
    <div class="sm-hud" role="region" aria-label="Story controls">
      <div class="sm-cap" id="sm-cap" aria-live="polite"><div class="who"><span class="tag" id="sm-tag">Today</span><span id="sm-who"></span><span class="dots" id="sm-dots"></span></div><h3 id="sm-title"></h3><p id="sm-text"></p></div>
      <div class="sm-ctl">
        <button id="sm-prev" aria-label="Previous scene">Back</button>
        <div class="sm-seg" role="group" aria-label="Before and after"><button data-v="before" class="on">Before</button><button data-v="after">After</button></div>
        <button id="sm-play">Pause</button><button id="sm-next">Next scene</button><button id="sm-sound">Sound: off</button><button id="sm-say">Narrate: off</button>
        <button id="sm-exit">Exit story</button>
      </div>
    </div>`;
  document.body.append(...ui.children);
  const pick = $('.sm-pick'), flash = $('.sm-flash');
  const people = $('.sm-people');
  for (const s of STORIES) {
    const b = document.createElement('button'); b.className = 'sm-person'; b.dataset.id = s.id;
    b.innerHTML = `<span class="av" style="background:${s.color}">${s.name[0]}</span><b>${s.name}</b><span>${s.blurb}</span><em>${s.beats.length} scenes</em>`;
    b.onclick = () => start(s.id); people.append(b);
  }
  $('#sm-close').onclick = () => { pick.classList.remove('open'); };
  const open = document.createElement('button'); open.id = 'story-open'; open.textContent = 'Story mode';
  $('.dock .group').prepend(open); open.onclick = () => { ensureAnimPacks(); pick.classList.add('open'); };
  $('#sm-exit').onclick = () => stop();
  $('#sm-sound').onclick = () => { amb.toggle(); syncSound(); };
  amb.onChange(() => syncSound());
  const syncSound = () => { $('#sm-sound').textContent = audio.on ? 'Sound: on' : 'Sound: off'; $('#sm-sound').classList.toggle('on', audio.on); };
  // narration: the browser's own speech voice reads the captions, and the ambience ducks while it talks
  let narrate = false; const synth = window.speechSynthesis;
  const say = (text) => { if (!narrate || !synth) return; synth.cancel(); const u = new SpeechSynthesisUtterance(text); u.lang = 'en-GB'; u.rate = 0.98; u.onstart = () => duck(0.35); u.onend = () => duck(0.8); synth.speak(u); };
  const duck = (g) => amb.duck(g / 0.8);
  $('#sm-say').onclick = () => { narrate = !narrate; $('#sm-say').textContent = 'Narrate: ' + (narrate ? 'on' : 'off'); $('#sm-say').classList.toggle('on', narrate); if (narrate) say(`${beat().title}. ${st.view === 'after' ? beat().after : beat().before}`); else { synth?.cancel(); duck(0.8); } };
  if (!synth) $('#sm-say').hidden = true;
  // short sound cues paired with each scene (procedural, through the ambience engine; silent while Sound is off)
  const tone = (...a) => amb.cue(...a);
  const later = (ms, fn) => setTimeout(() => audio.on && fn(), ms);
  const CUES = {
    before: () => { tone(310, 270, 0.32, 0.05, 'square'); later(380, () => tone(300, 260, 0.25, 0.04, 'square')); },
    fivefoot: () => { tone(660, 660, 0.3, 0.05); later(180, () => tone(880, 880, 0.35, 0.05)); },
    island: () => { for (let k = 0; k < 3; k++) later(k * 260, () => tone(1040, 1040, 0.12, 0.05, 'square')); later(900, () => tone(520, 520, 0.5, 0.05)); }, // zebra pips, then the bus bell
    bike: () => { tone(1800, 1800, 0.18, 0.05); later(230, () => tone(1800, 1800, 0.18, 0.05)); },
    motolane: () => tone(110, 190, 0.9, 0.06, 'sawtooth'),
    tunnel: () => { tone(90, 240, 1.1, 0.08, 'sawtooth'); later(900, () => tone(240, 120, 0.9, 0.06, 'sawtooth')); },
    station: () => { tone(740, 740, 0.35, 0.05); later(300, () => tone(587, 587, 0.5, 0.05)); }, // door chime
    ride: () => tone(120, 140, 1.4, 0.07, 'sawtooth'),
  };
  const cue = (view, scene) => { if (!audio.on) return; (view === 'before' ? CUES.before : CUES[scene] || CUES.fivefoot)(); };
  const START_SOUND = () => syncSound();
  $('#sm-next').onclick = () => go(st.i + 1);
  $('#sm-prev').onclick = () => go(st.i - 1);
  $('#sm-play').onclick = () => { st.auto = !st.auto; $('#sm-play').textContent = st.auto ? 'Pause' : 'Play'; };
  document.querySelectorAll('.sm-seg button').forEach((b) => b.onclick = () => { st.manual = true; setView(b.dataset.v); });
  addEventListener('keydown', (e) => {
    if (!st.on) return;
    if (e.code === 'Escape') stop(); if (st.finale) { e.stopImmediatePropagation(); return; } if (e.code === 'ArrowRight') go(st.i + 1); if (e.code === 'ArrowLeft') go(st.i - 1);
    if (e.code === 'KeyB') { st.manual = true; setView(st.view === 'before' ? 'after' : 'before'); }
    e.stopImmediatePropagation();
  }, true);

  function setView(v, quiet) {
    if (st.view === v && !quiet) return; st.view = v; st.viewT = st.t;
    if (!quiet) { flash.classList.add('on'); requestAnimationFrame(() => requestAnimationFrame(() => flash.classList.remove('on'))); cue(v, beat().cue || beat().scene); say(v === 'after' ? beat().after : beat().before); }
    showScene(beat().scene, v); caption();
  }
  function caption() {
    const b = beat(); $('#sm-cap').classList.toggle('after', st.view === 'after'); document.body.classList.toggle('sm-fixed', !!(b.fixed || (st.custom && ideaOf(b))));
    $('#sm-tag').textContent = st.view === 'after' ? 'With KakiLima ideas' : 'Today';
    $('#sm-who').textContent = `${st.story.name} · ${st.i + 1} of ${st.story.beats.length}`;
    $('#sm-title').textContent = b.title; $('#sm-text').textContent = st.view === 'after' ? b.after : b.before;
    $('#sm-dots').innerHTML = st.story.beats.map((_, k) => `<i class="${k < st.i ? 'done' : k === st.i ? 'cur' : ''}"></i>`).join('');
    document.querySelectorAll('.sm-seg button').forEach((x) => x.classList.toggle('on', x.dataset.v === st.view));
  }
  // ---- make your own: pick a commuter and which ideas are on; places with an idea off stay as they are today
  const IDEAS = [['fivefoot', 'Clear five-foot ways'], ['island', 'Island bus stops'], ['promenade', 'Shaded promenades and bike tracks'], ['lane', 'Motorbike lane'], ['tunnel', 'Motorbike tunnels'], ['mrt', 'Frequent MRT']];
  const IDEA_OF = { fivefoot: 'fivefoot', island: 'island', bike: 'promenade', station: 'promenade', motolane: 'lane', tunnel: 'tunnel', platform: 'mrt' };
  const ideaOf = (b) => (b.ride ? 'mrt' : IDEA_OF[b.scene]);
  const make = $('.sm-make'); const own = { who: STORIES[0].id, on: new Set(IDEAS.map((x) => x[0])) };
  const mkWho = $('.mk-who'), mkIdeas = $('.mk-ideas');
  const mkDraw = () => {
    mkWho.innerHTML = STORIES.map((x) => `<button class="mk-chip${x.id === own.who ? ' on' : ''}" data-id="${x.id}">${x.name}</button>`).join('');
    const used = new Set(STORIES.find((x) => x.id === own.who).beats.map(ideaOf));
    mkIdeas.innerHTML = IDEAS.map(([k, n]) => `<button class="mk-chip mk-idea${own.on.has(k) ? ' on' : ''}${used.has(k) ? '' : ' dim'}" data-k="${k}" aria-pressed="${own.on.has(k)}">${own.on.has(k) ? 'On' : 'Off'} · ${n}${used.has(k) ? '' : ' (not on this commute)'}</button>`).join('');
    mkWho.querySelectorAll('button').forEach((b) => b.onclick = () => { own.who = b.dataset.id; mkDraw(); });
    mkIdeas.querySelectorAll('button').forEach((b) => b.onclick = () => { own.on.has(b.dataset.k) ? own.on.delete(b.dataset.k) : own.on.add(b.dataset.k); mkDraw(); });
  };
  const openMake = (who) => { if (who) own.who = who; sum.classList.remove('open'); pick.classList.remove('open'); mkDraw(); make.classList.add('open'); };
  $('#sm-make-open').onclick = () => openMake(); $('#mk-back').onclick = () => { make.classList.remove('open'); pick.classList.add('open'); };
  $('#mk-all').onclick = () => { IDEAS.forEach(([k]) => own.on.add(k)); mkDraw(); }; $('#mk-none').onclick = () => { own.on.clear(); mkDraw(); };
  $('#mk-go').onclick = () => { make.classList.remove('open'); start(own.who, new Set(own.on)); };
  let prevMood = null;
  async function start(id, custom = null) {
    st.custom = custom; st.finale = false; finRoot.visible = false; document.body.classList.remove('sm-finale'); make.classList.remove('open');
    await Promise.race([ensureAnimPacks(), new Promise((r) => setTimeout(r, 2500))]); personKind = '';
    st.story = STORIES.find((s) => s.id === id); if (!st.story) return;
    pick.classList.remove('open'); sum.classList.remove('open'); st.on = true; document.body.classList.add('story');
    prevMood = prevMood || env.mood; setMood(st.story.mood || 'morning', false);
    setMode('story'); buildPerson(st.story.kind); st.auto = !matchMedia('(prefers-reduced-motion: reduce)').matches; $('#sm-play').textContent = st.auto ? 'Pause' : 'Play'; // reduced motion: start paused, the viewer steps with Next
    syncSound();
    go(0);
  }
  function go(i) {
    if (i < 0) i = 0; if (i >= st.story.beats.length) return finish();
    st.i = i; st.t = 0; st.viewT = 0; st.manual = false; const b = beat(); st.flipped = !!b.fixed; st.view = st.flipped ? 'after' : 'before';
    if (st.custom && ideaOf(b)) { st.flipped = true; st.view = st.custom.has(ideaOf(b)) ? 'after' : 'before'; } // your choices decide what each place looks like
    showScene(b.scene, st.view); caption(); if (b.mood) setMood(b.mood, false);
    root.visible = true; person.visible = pin.visible = ring.visible = !b.ride; cue(st.view, b.cue || b.scene); say(`${b.title}. ${st.view === 'after' ? b.after : b.before}`);
  }
  function exit() {
    st.finale = false; finRoot.visible = false; document.body.classList.remove('sm-finale'); document.querySelector('.sm-fin').classList.remove('show');
    st.on = false; releaseTrains(); traffic.hold = null; traffic.fastRail = true; document.body.classList.remove('story', 'sm-fixed'); showScene(null); root.visible = false; unhideAll(); synth?.cancel(); duck(0.8);
    if (prevMood) { setMood(prevMood, false); prevMood = null; }
    setMode('fly'); if (cam.pos.y < 8) cam.pos.y = 14;
  }
  function stop() { if (st.on) exit(); }
  // day summary: sums the per-scene estimates (minutes saved, stress before and after on a 0 to 10 scale)
  const sum = $('.sm-sum');
  function finish() {
    const S0 = st.story, bs = S0.beats; exit();
    const C0 = st.custom, rel = new Set(bs.map(ideaOf).filter(Boolean)), nOn = C0 ? [...rel].filter((k) => C0.has(k)).length : 0, onB = (b) => !C0 || !ideaOf(b) || C0.has(ideaOf(b)); // in your own story only the ideas that are on count
    const saved = bs.reduce((a, b) => a + (onB(b) ? b.save || 0 : 0), 0), sb = bs.reduce((a, b) => a + b.stress[0], 0) / bs.length, sa = bs.reduce((a, b) => a + b.stress[onB(b) ? 1 : 0], 0) / bs.length;
    $('#sum-eyebrow').textContent = 'Day summary'; $('#sum-title').textContent = C0 ? `Your version of ${S0.name}'s day` : `${S0.name}'s day`; $('#sum-lead').textContent = C0 ? `You switched on ${nOn} of the ${rel.size} ideas on this commute. ${nOn === rel.size ? S0.summary : 'Places where an idea is off stay as they are today, so the gains are smaller.'}` : S0.summary;
    $('#sum-time').textContent = `${saved} min`; $('#sum-m-b').style.width = sb * 10 + '%'; $('#sum-m-a').style.width = sa * 10 + '%';
    $('#sum-sb').textContent = `Today: ${sb.toFixed(1)} out of 10`; $('#sum-sa').textContent = `With KakiLima ideas: ${sa.toFixed(1)} out of 10`;
    $('#sum-list').innerHTML = bs.map((b) => `<li><b>${b.title}</b><span>${onB(b) && b.save ? '−' + b.save + ' min' : 'no change'} · stress ${b.stress[0]} → ${b.stress[onB(b) ? 1 : 0]}</span></li>`).join('');
    if (false) 0; const nx = STORIES[(STORIES.indexOf(S0) + 1) % STORIES.length]; $('#sum-next').textContent = `Next: ${nx.name}`;
    $('#sum-replay').onclick = () => start(S0.id, C0); $('#sum-make').onclick = () => openMake(S0.id); $('#sum-next').onclick = () => start(nx.id); $('#sum-close').onclick = () => sum.classList.remove('open');
    st.last = { story: S0, title: $('#sum-title').textContent, lead: $('#sum-lead').textContent, saved, sb, sa, rows: bs.map((b) => [b.title, onB(b) && b.save ? '-' + b.save + ' min' : 'no change', b.stress[0], b.stress[onB(b) ? 1 : 0]]) };
    sum.classList.add('open'); say(`${S0.name}'s day. ${S0.summary}`);
  }

  // ------------------------------------------------------------ closing chapter: all six routes as glowing lines, seen from above
  const GLOW = ['#3D8BFF', '#2ED39A', '#FF5A5F', '#FFC24D', '#9FD4FF', '#38D6E0'];
  const finRoot = new THREE.Group(); finRoot.visible = false; root.add(finRoot); const finItems = []; // { mats:[...], k }
  function buildFinale() {
    if (finItems.length) return;
    STORIES.forEach((S0, k) => {
      const col = new THREE.Color(GLOW[k % GLOW.length]); const m = new THREE.MeshBasicMaterial({ color: col.clone().multiplyScalar(1.6), transparent: true, opacity: 0, depthWrite: false, toneMapped: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
      const mesh = new Mesher();
      for (const b of S0.beats) {
        if (b.ride || !b.walk || b.walk.length < 2) continue; const y = (b.y ?? 0.2) + 0.7;
        for (let q = 1; q < b.walk.length; q++) { const [ax, az] = b.walk[q - 1], [bx, bz] = b.walk[q]; mesh.strip(ax, az, bx, bz, 9, y, C('#ffffff')); }
        const [ex, ez] = b.walk[b.walk.length - 1], [sx, sz] = b.walk[0]; // a tall beam at each end so the route reads from far away
        for (const [x, z] of [[sx, sz], [ex, ez]]) mesh.cyl(x, y, z, 1.3, 1.3, 70, C('#ffffff'), 10);
      }
      const o = new THREE.Mesh(mesh.toGeometry(), m); o.renderOrder = 7; o.frustumCulled = false; finRoot.add(o); finItems.push({ m, k, S0 });
    });
  }
  const FIN_REVEAL = 1.6, FIN_CAM = 13;
  const finTotal = () => STORIES.reduce((a, S0) => a + S0.beats.reduce((x, b) => x + (b.save || 0), 0), 0);
  function finale() {
    pick.classList.remove('open'); sum.classList.remove('open'); make.classList.remove('open');
    buildFinale(); st.finale = true; st.on = true; st.ft = 0; st.story = st.story || STORIES[0];
    document.body.classList.add('story', 'sm-finale'); prevMood = prevMood || env.mood; setMood('golden', false); setMode('story');
    unhideAll(); for (const sc of Object.values(SCENES)) for (const v of ['_before', '_after']) if (sc[v]) sc[v].visible = false;
    root.visible = true; person.visible = pin.visible = ring.visible = false; board.visible = false; finRoot.visible = true; traffic.hold = null;
    $('#fin-legend').innerHTML = STORIES.map((S0, k) => `<li style="--c:${GLOW[k % GLOW.length]}"><i></i><b>${S0.name}</b><span>${S0.beats.reduce((a, b) => a + (b.save || 0), 0)} min</span></li>`).join('');
    cue('after', 'station'); say(`Six commuters, one city. Together they save about ${finTotal()} minutes a day.`);
  }
  function finaleTick(dt) {
    st.ft += dt; const t = st.ft;
    for (const it of finItems) it.m.opacity = THREE.MathUtils.clamp((t - 1 - it.k * FIN_REVEAL) / 1.2, 0, 1) * (0.95 + 0.05 * Math.sin(t * 2.4 + it.k));
    const e = ease(Math.min(1, t / FIN_CAM)), A = [[60, 30, 125], [30, 3, 92]], B = [[-70, 330, 310], [-70, 0, 5]];
    const p = L3(A[0], B[0], e), l = L3(A[1], B[1], e); cam.pos.set(...p); _p.set(...l).sub(cam.pos).normalize(); cam.yaw = Math.atan2(-_p.x, -_p.z); cam.pitch = Math.asin(THREE.MathUtils.clamp(_p.y, -1, 1));
    const n = Math.round(finTotal() * ease(THREE.MathUtils.clamp((t - 1) / (FIN_REVEAL * STORIES.length), 0, 1))); $('#fin-n').textContent = n;
    document.querySelectorAll('#fin-legend li').forEach((li, k) => li.classList.toggle('on', t > 1 + k * FIN_REVEAL));
    document.querySelector('.sm-fin').classList.toggle('show', t > 2.5);
  }
  $('#sm-fin-open').onclick = () => finale(); $('#sum-fin').onclick = () => finale(); $('#fin-replay').onclick = () => { st.ft = 0; };
  $('#fin-exit').onclick = () => stop();

  // ------------------------------------------------------------ postcard: the summary card drawn to a 1200 x 800 PNG to save or share
  function postcard() {
    const L = st.last; if (!L) return; const W = 1200, H = 800, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d');
    const rr = (x, y, w, h, r, fill) => { g.beginPath(); g.roundRect(x, y, w, h, r); g.fillStyle = fill; g.fill(); };
    const wrap = (t, x, y, w, lh, font, color) => { g.font = font; g.fillStyle = color; let line = ''; for (const word of t.split(' ')) { const test = line + word + ' '; if (g.measureText(test).width > w && line) { g.fillText(line, x, y); line = word + ' '; y += lh; } else line = test; } g.fillText(line, x, y); return y; };
    const grd = g.createLinearGradient(0, 0, W, H); grd.addColorStop(0, '#0a2a63'); grd.addColorStop(0.62, '#0047AB'); grd.addColorStop(1, '#FFB259'); g.fillStyle = grd; g.fillRect(0, 0, W, H);
    rr(40, 40, W - 80, H - 80, 36, '#ffffff'); g.textBaseline = 'alphabetic';
    g.beginPath(); g.arc(112, 128, 44, 0, 7); g.fillStyle = L.story.color; g.fill(); g.fillStyle = '#fff'; g.font = '800 48px "Bricolage Grotesque",sans-serif'; g.textAlign = 'center'; g.fillText(L.story.name[0], 112, 146); g.textAlign = 'left';
    g.fillStyle = '#0E7C59'; g.font = '700 22px "Albert Sans",sans-serif'; g.fillText('DAY SUMMARY · KOTA KITA', 180, 100);
    g.fillStyle = '#0047AB'; g.font = '800 58px "Bricolage Grotesque",sans-serif'; g.fillText(L.title, 180, 152);
    const ly = wrap(L.lead, 84, 216, W - 168, 32, '500 24px "Albert Sans",sans-serif', '#1f3a46');
    const by = ly + 36; rr(84, by, 360, 170, 24, '#eef4ff'); g.fillStyle = '#33505e'; g.font = '700 20px "Albert Sans",sans-serif'; g.fillText('TIME SAVED', 108, by + 40);
    g.fillStyle = '#0E7C59'; g.font = '800 78px "Bricolage Grotesque",sans-serif'; g.fillText(L.saved + ' min', 108, by + 118); g.fillStyle = '#33505e'; g.font = '500 20px "Albert Sans",sans-serif'; g.fillText('per day, illustrative', 108, by + 150);
    rr(468, by, W - 552, 170, 24, '#eef4ff'); g.fillStyle = '#33505e'; g.font = '700 20px "Albert Sans",sans-serif'; g.fillText('STRESS (0 to 10)', 492, by + 40);
    const bw = W - 552 - 48; [[L.sb, '#D92332', 'Today'], [L.sa, '#0E7C59', 'With KakiLima ideas']].forEach(([v, c, n], k) => { const y = by + 62 + k * 56; rr(492, y, bw, 16, 8, '#d4deee'); rr(492, y, Math.max(16, bw * v / 10), 16, 8, c); g.fillStyle = '#33505e'; g.font = '500 20px "Albert Sans",sans-serif'; g.fillText(`${n}: ${v.toFixed(1)}`, 492, y + 38); });
    let y = by + 216; for (const [t, sv, a, b] of L.rows) { rr(84, y - 28, W - 168, 42, 14, '#f4f7fb'); g.fillStyle = '#1f3a46'; g.font = '700 22px "Albert Sans",sans-serif'; g.fillText(t, 104, y); g.textAlign = 'right'; g.fillStyle = '#0E7C59'; g.fillText(`${sv} · stress ${a} → ${b}`, W - 104, y); g.textAlign = 'left'; y += 50; }
    g.fillStyle = '#5a7380'; g.font = '500 18px "Albert Sans",sans-serif'; g.fillText('Round-number what-if estimates from the KakiLima story model, not measured data.', 84, H - 66);
    g.fillStyle = '#0047AB'; g.font = '800 22px "Bricolage Grotesque",sans-serif'; g.textAlign = 'right'; g.fillText('Kota Kita · KakiLima', W - 84, H - 66); g.textAlign = 'left';
    cv.toBlob(async (blob) => {
      const file = new File([blob], `kota-kita-${L.story.id}-postcard.png`, { type: 'image/png' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) { try { await navigator.share({ files: [file], title: L.title }); return; } catch (e) { if (e.name === 'AbortError') return; } }
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = file.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    });
    return cv;
  }
  $('#sum-card').onclick = () => postcard();

  // ------------------------------------------------------------ per-frame: runs while cam.mode === 'story'
  const _p = new THREE.Vector3();
  function update(dt) {
    if (!st.on) return;
    if (st.finale) return finaleTick(dt);
    const b = beat(); const talking = narrate && synth && synth.speaking; if (st.auto && !(talking && st.t > b.dur + HOLD - 0.1 && st.t < b.dur + HOLD + 12)) st.t += dt;
    const u = Math.min(1, st.t / b.dur), e = ease(u);
    // auto flip from before to after at the middle of the beat (after the narrator finishes), unless the viewer took over
    if (st.auto && !st.manual && !st.flipped && u >= (b.flip ?? 0.5) && (!talking || u > 0.9)) { st.flipped = true; setView('after'); }
    if (st.auto && st.t > b.dur + HOLD) return go(st.i + 1);
    if (b.scene === 'platform') platformTick(st.view, st.t - (st.viewT || 0)); else if (board.visible) releaseTrains();
    if (b.ride) { // MRT ride beat: Before = sitting in boulevard car traffic looking up at the viaduct; After = gliding in the MRT cab
      traffic.fastRail = st.view === 'after';
      if (st.view === 'before') {
        const z = 55 + e * 55;
        cam.pos.set(13.25, 1.9, z);
        _p.set(3, 8.2, z + 55).sub(cam.pos).normalize();
        cam.yaw = Math.atan2(-_p.x, -_p.z); cam.pitch = Math.asin(THREE.MathUtils.clamp(_p.y, -1, 1));
      } else {
        const c = traffic.cab(0); cam.pos.copy(c.pos); cam.pos.y -= 0.4; _p.copy(c.look).sub(c.pos).normalize();
        cam.yaw = Math.atan2(-_p.x, -_p.z); cam.pitch = -0.05;
      }
      for (const m of mixers) m.update(0); return;
    }
    // person
    const pu = Math.min(1, st.t / (b.dur * 0.94)); const [px, pz, yaw] = at(b.walk, ease(pu) * 0.5 + pu * 0.5);
    const py = (b.y ?? 0.2); person.position.set(px, py, pz); person.rotation.y = yaw + MOVE_YAW[st.story.kind];
    const moving = pu < 1 && st.auto; for (const m of mixers) m.update(moving ? dt : 0);
    const bob = person.userData.animated ? 0 : st.story.kind === 'rider' ? 0 : Math.abs(Math.sin(st.t * 7)) * 0.04 * (pu < 1 ? 1 : 0); person.position.y += bob;
    ring.position.set(px, py + 0.04, pz); ring.scale.setScalar(1 + Math.sin(st.t * 3) * 0.06);
    pin.position.set(px, py + person.userData.top + 0.75 + Math.sin(st.t * 3) * 0.08, pz); pin.rotation.y += dt * 2;
    // camera
    const c = b.cam;
    const portrait = innerWidth / innerHeight < 0.8, kd = portrait ? 1.4 : 1; // on a phone: stand further back and aim lower, so the person clears the taller caption card
    if (c.off) { const o = L3(c.off[0], c.off[1], e); cam.pos.set(px + o[0] * kd, py + o[1] * (portrait ? 1.2 : 1) + 0.8, pz + o[2] * kd); const la = c.lookAt && (Array.isArray(c.lookAt[0]) ? L3(c.lookAt[0], c.lookAt[1], e) : c.lookAt); _p.set(px + (la ? la[0] : 0), py + (la ? la[1] : (c.lookY ?? -0.4)) - (portrait ? 1.1 : 0), pz + (la ? la[2] : 0)); } // aim a little low so the person sits above the caption card
    else { const pp = L3(c.pos[0], c.pos[1], e), ll = L3(c.look[0], c.look[1], e); cam.pos.set(...pp); _p.set(...ll); }
    _p.sub(cam.pos); const l = _p.length() || 1; _p.divideScalar(l);
    cam.yaw = Math.atan2(-_p.x, -_p.z); cam.pitch = Math.asin(THREE.MathUtils.clamp(_p.y, -1, 1));
  }
  /** test hook: jump to beat i at fraction u of its move, in a given view */
  async function seek(id, i, u, view) { if (!st.on || st.story.id !== id) await start(id); st.auto = false; st.i = i; st.manual = true; st.t = u * beat().dur; st.view = view; showScene(beat().scene, view); caption(); update(0); }
  return { update, start, stop, seek, postcard, finale, active: () => st.on, state: st };
}
