import * as THREE from 'three';

// Fireworks: pooled bursts of additive points, launched over the skyline.
export class Fireworks {
  constructor(scene, count = 14, per = 90) {
    this.on = false; this.t = 0; this.count = count; this.per = per; this.bursts = [];
    const N = count * per;
    this.pos = new Float32Array(N * 3); this.col = new Float32Array(N * 3);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(this.col, 3));
    const cv = document.createElement('canvas'); cv.width = cv.height = 32; const cx = cv.getContext('2d'), gr = cx.createRadialGradient(16, 16, 0, 16, 16, 16); gr.addColorStop(0, '#fff'); gr.addColorStop(0.35, 'rgba(255,255,255,.6)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); cx.fillStyle = gr; cx.fillRect(0, 0, 32, 32);
    this.pts = new THREE.Points(g, new THREE.PointsMaterial({ map: new THREE.CanvasTexture(cv), size: 4.5, vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, sizeAttenuation: true, fog: false }));
    this.pts.frustumCulled = false; this.pts.visible = false; scene.add(this.pts);
    for (let i = 0; i < count; i++) this.bursts.push({ age: 99, life: 3, o: new THREE.Vector3(), v: new Float32Array(per * 3), c: new THREE.Color() });
    this.palette = ['#FFB259', '#FF5B4A', '#FFE29A', '#59C7FF', '#6BE3B0', '#FFFFFF'];
  }
  set(on) { this.on = on; this.pts.visible = on; if (!on) this.col.fill(0), (this.pts.geometry.attributes.color.needsUpdate = true); }
  launch(cam) {
    const b = this.bursts.find((x) => x.age > x.life); if (!b) return;
    const a = Math.random() * 6.283, d = 90 + Math.random() * 260;
    b.o.set(cam.x + Math.cos(a) * d, 90 + Math.random() * 120, cam.z + Math.sin(a) * d); b.age = 0; b.life = 2.6 + Math.random();
    b.c.set(this.palette[Math.floor(Math.random() * this.palette.length)]);
    for (let k = 0; k < this.per; k++) { const u = Math.random() * 6.283, w = Math.acos(2 * Math.random() - 1), s = 22 + Math.random() * 16; b.v[k * 3] = Math.sin(w) * Math.cos(u) * s; b.v[k * 3 + 1] = Math.cos(w) * s; b.v[k * 3 + 2] = Math.sin(w) * Math.sin(u) * s; }
  }
  update(dt, camPos) {
    if (!this.on) return;
    this.t -= dt; if (this.t < 0) { this.t = 0.35 + Math.random() * 0.7; this.launch(camPos); }
    this.bursts.forEach((b, i) => {
      b.age += dt; const f = Math.max(0, 1 - b.age / b.life);
      for (let k = 0; k < this.per; k++) {
        const j = (i * this.per + k) * 3, ok = b.age <= b.life;
        this.pos[j] = b.o.x + b.v[k * 3] * b.age * 0.6; this.pos[j + 1] = b.o.y + b.v[k * 3 + 1] * b.age * 0.6 - 4.9 * b.age * b.age * 0.5; this.pos[j + 2] = b.o.z + b.v[k * 3 + 2] * b.age * 0.6;
        const l = ok ? f * f * 1.4 : 0; this.col[j] = b.c.r * l; this.col[j + 1] = b.c.g * l; this.col[j + 2] = b.c.b * l;
      }
    });
    this.pts.geometry.attributes.position.needsUpdate = true; this.pts.geometry.attributes.color.needsUpdate = true;
  }
}

// Lightning: a brief flash of exposure plus a jagged bolt near the camera.
export class Lightning {
  constructor(scene) {
    this.flash = 0; this.next = 4; this.shake = 0;
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(24 * 3), 3));
    this.bolt = new THREE.Line(g, new THREE.LineBasicMaterial({ color: 0xDDEBFF, transparent: true, fog: false })); this.bolt.frustumCulled = false; this.bolt.visible = false; scene.add(this.bolt);
  }
  strike(cam) {
    const a = Math.random() * 6.283, d = 120 + Math.random() * 300, x = cam.x + Math.cos(a) * d, z = cam.z + Math.sin(a) * d, p = this.bolt.geometry.attributes.position;
    let cx = x, cz = z; for (let i = 0; i < 24; i++) { const y = 260 - i * 11; cx += (Math.random() - 0.5) * 16; cz += (Math.random() - 0.5) * 16; p.setXYZ(i, cx, Math.max(y, 0), cz); }
    p.needsUpdate = true; this.flash = 1;
  }
  update(dt, active, cam) {
    if (active) { this.next -= dt; if (this.next < 0) { this.next = 3 + Math.random() * 7; this.strike(cam); setTimeout(() => { this.flash = Math.max(this.flash, 0.7); }, 140); } }
    this.flash = Math.max(0, this.flash - dt * 2.6);
    this.bolt.visible = this.flash > 0.5 && active; this.bolt.material.opacity = Math.min(1, this.flash * 1.4);
    return this.flash;
  }
}
