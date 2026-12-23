import * as THREE from 'three';
// Small vertex-colour geometry accumulator for flat paint, kerbs, slabs, piers and the odd procedural building.
export class Mesher {
  constructor() { this.p = []; this.n = []; this.c = []; this.uv = []; this.i = []; this.e = []; this.pbr = []; }
  _v(x, y, z, nx, ny, nz, col, u, v, em = 0) { this.p.push(x, y, z); this.n.push(nx, ny, nz); this.c.push(col.r, col.g, col.b); this.uv.push(u, v); this.e.push(em); this.pbr.push(0.85, 0.0); return this.p.length / 3 - 1; }
  quadUp(x0, z0, x1, z1, y, col, uvScale = 1 / 6) {
    const a = this._v(x0, y, z0, 0, 1, 0, col, x0 * uvScale, z0 * uvScale), b = this._v(x1, y, z0, 0, 1, 0, col, x1 * uvScale, z0 * uvScale),
      c = this._v(x1, y, z1, 0, 1, 0, col, x1 * uvScale, z1 * uvScale), d = this._v(x0, y, z1, 0, 1, 0, col, x0 * uvScale, z1 * uvScale);
    this.i.push(a, c, b, a, d, c);
  }
  /** flat strip between two points on the ground, `w` wide */
  strip(ax, az, bx, bz, w, y, col) {
    const dx = bx - ax, dz = bz - az, l = Math.hypot(dx, dz) || 1, nx = -dz / l * w / 2, nz = dx / l * w / 2;
    const a = this._v(ax + nx, y, az + nz, 0, 1, 0, col, 0, 0), b = this._v(bx + nx, y, bz + nz, 0, 1, 0, col, 1, 0),
      c = this._v(bx - nx, y, bz - nz, 0, 1, 0, col, 1, 1), d = this._v(ax - nx, y, az - nz, 0, 1, 0, col, 0, 1);
    this.i.push(a, b, c, a, c, d);
  }
  /** axis aligned box; faces get world-space uvs */
  box(x0, y0, z0, x1, y1, z1, col, em = 0, uvScale = 1 / 6, skipBottom = true) {
    const f = (nx, ny, nz, pts) => {
      const ids = pts.map(([x, y, z]) => this._v(x, y, z, nx, ny, nz, col, (nx ? z : x) * uvScale, (ny ? z : y) * uvScale, em));
      this.i.push(ids[0], ids[1], ids[2], ids[0], ids[2], ids[3]);
    };
    f(0, 1, 0, [[x0, y1, z0], [x0, y1, z1], [x1, y1, z1], [x1, y1, z0]]);
    f(0, 0, 1, [[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]]);
    f(0, 0, -1, [[x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0]]);
    f(1, 0, 0, [[x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1]]);
    f(-1, 0, 0, [[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]]);
    if (!skipBottom) f(0, -1, 0, [[x0, y0, z1], [x0, y0, z0], [x1, y0, z0], [x1, y0, z1]]);
  }
  /** vertical cylinder / frustum (n sides) */
  cyl(cx, y0, cz, r0, r1, h, col, n = 8, em = 0) {
    const base = this.p.length / 3;
    for (let k = 0; k <= n; k++) {
      const a = k / n * Math.PI * 2, s = Math.sin(a), c = Math.cos(a);
      this._v(cx + s * r0, y0, cz + c * r0, s, 0.2, c, col, k / n, 0, em);
      this._v(cx + s * r1, y0 + h, cz + c * r1, s, 0.2, c, col, k / n, 1, em);
    }
    for (let k = 0; k < n; k++) { const a = base + k * 2; this.i.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
    const top = this._v(cx, y0 + h, cz, 0, 1, 0, col, 0, 0, em);
    for (let k = 0; k < n; k++) this.i.push(top, base + k * 2 + 3, base + k * 2 + 1);
  }
  /** square frustum / pyramid roof: base half-extents (bx,bz) -> top half-extents (tx,tz) */
  frustum(cx, y0, cz, bx, bz, tx, tz, h, col, em = 0) {
    const b = [[-bx, -bz], [bx, -bz], [bx, bz], [-bx, bz]], t = [[-tx, -tz], [tx, -tz], [tx, tz], [-tx, tz]];
    for (let k = 0; k < 4; k++) {
      const k2 = (k + 1) % 4;
      const p0 = [cx + b[k][0], y0, cz + b[k][1]], p1 = [cx + b[k2][0], y0, cz + b[k2][1]], p2 = [cx + t[k2][0], y0 + h, cz + t[k2][1]], p3 = [cx + t[k][0], y0 + h, cz + t[k][1]];
      const ux = p1[0] - p0[0], uy = 0, uz = p1[2] - p0[2], vx = p3[0] - p0[0], vy = h, vz = p3[2] - p0[2];
      let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
      const ids = [p0, p1, p2, p3].map((p) => this._v(p[0], p[1], p[2], nx, ny, nz, col, p[0] / 6, p[2] / 6, em));
      this.i.push(ids[0], ids[2], ids[1], ids[0], ids[3], ids[2]);
    }
    if (tx > 0.01) {
      const ids = t.map((p) => this._v(cx + p[0], y0 + h, cz + p[1], 0, 1, 0, col, 0, 0, em));
      this.i.push(ids[0], ids[2], ids[1], ids[0], ids[3], ids[2]);
    }
  }
  /** gable roof along x axis (ridge parallel to x) */
  gable(cx, y0, cz, hx, hz, h, col) {
    const L = [[cx - hx, y0, cz - hz], [cx + hx, y0, cz - hz], [cx + hx, y0 + h, cz], [cx - hx, y0 + h, cz]];
    const R = [[cx + hx, y0, cz + hz], [cx - hx, y0, cz + hz], [cx - hx, y0 + h, cz], [cx + hx, y0 + h, cz]];
    const slopeN = Math.hypot(h, hz);
    const push = (q, nz) => { const ids = q.map((p) => this._v(p[0], p[1], p[2], 0, hz / slopeN, nz * h / slopeN, col, p[0] / 6, p[2] / 6)); this.i.push(ids[0], ids[2], ids[1], ids[0], ids[3], ids[2]); };
    push(L, -1); push(R, 1);
    // gable ends
    for (const s of [-1, 1]) {
      const x = cx + s * hx; const ids = [[x, y0, cz - hz], [x, y0, cz + hz], [x, y0 + h, cz]].map((p) => this._v(p[0], p[1], p[2], s, 0, 0, col, 0, 0));
      if (s > 0) this.i.push(ids[0], ids[2], ids[1]); else this.i.push(ids[0], ids[1], ids[2]);
    }
  }
  toGeometry() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv, 2));
    g.setAttribute('emit', new THREE.Float32BufferAttribute(this.e, 1));
    g.setAttribute('pbr', new THREE.Float32BufferAttribute(this.pbr, 2));
    g.setIndex(this.p.length / 3 > 65535 ? new THREE.Uint32BufferAttribute(this.i, 1) : new THREE.Uint16BufferAttribute(this.i, 1));
    g.computeBoundingSphere();
    return g;
  }
}
