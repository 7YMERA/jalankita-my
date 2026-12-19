import * as THREE from 'three';
import { U } from './materials.js';
import { C } from './ground.js';

// Time-of-day presets. Colours stay in the owner's blue/gold family: no pink or magenta sky.
const P = {
  dawn: { az: 85, el: 7, sun: '#FFC27A', sunI: 1.5, sky: '#2F5FA3', hor: '#F6D49C', glow: '#FFB45E', hemiS: '#86AEDC', hemiG: '#8E9A78', hemiI: 0.9, fog: '#C4D6E4', fogD: 0.0034, exp: 1.12, emit: 0.55, lamp: 0.55, stars: 0.18, bloom: 0.45, wet: 0 }, // mist and first light, still blue and gold
  morning: { az: 55, el: 30, sun: '#FFF1D6', sunI: 2.4, sky: '#7FB6E8', hor: '#E8F2F4', glow: '#FFE7B8', hemiS: '#BFE0FF', hemiG: '#9FB38A', hemiI: 1.05, fog: '#CFE4F0', fogD: 0.0008, exp: 1.0, emit: 0.0, lamp: 0, stars: 0, bloom: 0.18, wet: 0 },
  golden: { az: 75, el: 16, sun: '#FFB45A', sunI: 3.4, sky: '#2A74D4', hor: '#FFD39A', glow: '#FFA23A', hemiS: '#A9CCF4', hemiG: '#C09A66', hemiI: 1.25, fog: '#F6D9A8', fogD: 0.00085, exp: 1.05, emit: 0.35, lamp: 0.25, stars: 0, bloom: 0.38, wet: 0 },
  night: { az: 240, el: 38, sun: '#9DB9FF', sunI: 0.55, sky: '#05122E', hor: '#12305E', glow: '#2A5AA8', hemiS: '#2A4C8A', hemiG: '#1A2B4A', hemiI: 0.8, fog: '#0B1D3D', fogD: 0.001, exp: 1.35, emit: 1.0, lamp: 1, stars: 1, bloom: 0.9, wet: 0 },
  storm: { az: 100, el: 18, sun: '#8FA3B0', sunI: 0.35, sky: '#2B3A47', hor: '#5C6E78', glow: '#7C8E98', hemiS: '#6D8190', hemiG: '#3F4B45', hemiI: 0.7, fog: '#56676F', fogD: 0.0042, exp: 0.9, emit: 0.7, lamp: 0.7, stars: 0, bloom: 0.3, wet: 1 },
  rain: { az: 100, el: 25, sun: '#CFE0E8', sunI: 0.8, sky: '#6E8795', hor: '#B5C5CB', glow: '#C9D8DC', hemiS: '#A8BCC6', hemiG: '#6E7F70', hemiI: 0.95, fog: '#AEBFC5', fogD: 0.0026, exp: 0.95, emit: 0.3, lamp: 0.3, stars: 0, bloom: 0.25, wet: 1 },
};
export const MOODS = Object.keys(P);

const skyVert = `varying vec3 vDir; void main(){ vDir = normalize(position); vec4 p = modelViewMatrix * vec4(position,1.0); gl_Position = projectionMatrix * p; gl_Position.z = gl_Position.w; }`;
const skyFrag = `
varying vec3 vDir; uniform vec3 uTop, uHor, uGlow, uSunDir, uSunCol; uniform float uStars, uTime, uOver;
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }
float noise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f); return mix(mix(hash(i),hash(i+vec2(1,0)),f.x), mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x), f.y); }
float fbm(vec2 p){ float a=0.5, s=0.0; for(int i=0;i<4;i++){ s+=a*noise(p); p*=2.03; a*=0.5; } return s; }
void main(){
  vec3 d = normalize(vDir); float h = clamp(d.y, -0.2, 1.0);
  // three-stop gradient with a cyan-leaning middle, so warm horizon and blue zenith never average into lilac
  vec3 mid = mix(uHor, uTop, 0.5); mid = vec3(mid.r * 0.74, mid.g * 1.06, mid.b * 0.98);
  vec3 col = mix(uHor, mid, smoothstep(0.0, 0.32, h)); col = mix(col, uTop, smoothstep(0.22, 0.95, h));
  float sd = max(dot(d, uSunDir), 0.0);
  col += uGlow * (pow(sd, 6.0) * 0.55 + pow(sd, 64.0) * 0.9);
  col += uSunCol * smoothstep(0.9993, 0.9998, sd) * 3.0;
  // clouds
  if (d.y > 0.02) {
    vec2 uv = d.xz / (d.y + 0.25) * 1.6 + vec2(uTime * 0.004, 0.0);
    float c = smoothstep(0.48 - uOver * 0.2, 0.9, fbm(uv));
    vec3 cc = mix(uHor * 1.05, uSunCol * 0.9 + uHor * 0.3, pow(sd, 3.0) * 0.6);
    col = mix(col, cc, c * (0.55 + uOver * 0.4) * smoothstep(0.02, 0.25, d.y));
  }
  // stars
  if (uStars > 0.01 && d.y > 0.0) { vec2 g = floor(d.xz / (d.y + 0.2) * 140.0); float r = hash(g); col += vec3(step(0.9965, r) * (0.5 + 0.5 * hash(g + 3.0))) * uStars * smoothstep(0.05, 0.4, d.y); }
  gl_FragColor = vec4(col, 1.0);
}`;

export class Environment {
  constructor(scene, renderer) {
    this.scene = scene; this.renderer = renderer;
    this.hemi = new THREE.HemisphereLight(0xffffff, 0x888888, 1); scene.add(this.hemi);
    this.sun = new THREE.DirectionalLight(0xffffff, 2); this.sun.castShadow = true;
    const s = this.sun.shadow; s.mapSize.set(2048, 2048); s.camera.near = 10; s.camera.far = 700; s.bias = -0.0005; s.normalBias = 0.3;
    const R = 140; Object.assign(s.camera, { left: -R, right: R, top: R, bottom: -R });
    scene.add(this.sun, this.sun.target);
    this.skyMat = new THREE.ShaderMaterial({
      vertexShader: skyVert, fragmentShader: skyFrag, depthWrite: false, side: THREE.BackSide, fog: false,
      uniforms: { uTop: { value: new THREE.Color() }, uHor: { value: new THREE.Color() }, uGlow: { value: new THREE.Color() }, uSunDir: { value: new THREE.Vector3() }, uSunCol: { value: new THREE.Color() }, uStars: { value: 0 }, uTime: { value: 0 }, uOver: { value: 0 } },
    });
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 16), this.skyMat); this.sky.frustumCulled = false; this.sky.renderOrder = -10; scene.add(this.sky);
    scene.fog = new THREE.FogExp2(0xffffff, 0.0015);
    this.cur = null; this.set('golden', true);
    this.lampMats = [];
  }
  _vals(m) { const p = P[m]; const a = THREE.MathUtils.degToRad(p.az), e = THREE.MathUtils.degToRad(p.el);
    return { dir: new THREE.Vector3(Math.cos(e) * Math.sin(a), Math.sin(e), Math.cos(e) * Math.cos(a)), sun: C(p.sun), sunI: p.sunI, sky: C(p.sky), hor: C(p.hor), glow: C(p.glow), hemiS: C(p.hemiS), hemiG: C(p.hemiG), hemiI: p.hemiI, fog: C(p.fog), fogD: p.fogD, exp: p.exp, emit: p.emit, lamp: p.lamp, stars: p.stars, bloom: p.bloom, wet: p.wet }; }
  set(mood, instant = false) {
    this.mood = mood; this.target = this._vals(mood); this.dawnT = 0;
    if (instant || !this.cur) { this.cur = this._vals(mood); this.apply(); }
  }
  /** dawn is a slow sunrise: the sun climbs, the mist thins and the lights fade over about 90 s (frozen when `still`) */
  _dawn(dt) {
    if (!this.still) this.dawnT = Math.min(1, this.dawnT + dt / 90);
    const u = this.dawnT, p = P.dawn, b = this.target, e = THREE.MathUtils.degToRad(p.el + u * 10), a = THREE.MathUtils.degToRad(p.az);
    b.dir.set(Math.cos(e) * Math.sin(a), Math.sin(e), Math.cos(e) * Math.cos(a));
    b.emit = p.emit * (1 - u) + 0.04 * u; b.lamp = p.lamp * (1 - u); b.fogD = p.fogD * (1 - 0.5 * u); b.sunI = p.sunI + 1.0 * u; b.stars = p.stars * (1 - u);
  }
  update(dt, t, camPos) {
    if (this.mood === 'dawn' && this.target) this._dawn(dt);
    if (this.cur) {
      const k = 1 - Math.exp(-dt * 2.2), a = this.cur, b = this.target;
      for (const key of ['sun', 'sky', 'hor', 'glow', 'hemiS', 'hemiG', 'fog']) a[key].lerp(b[key], k);
      a.dir.lerp(b.dir, k).normalize();
      for (const key of ['sunI', 'hemiI', 'fogD', 'exp', 'emit', 'lamp', 'stars', 'bloom', 'wet']) a[key] += (b[key] - a[key]) * k;
      this.apply();
    }
    this.skyMat.uniforms.uTime.value = t;
    this.sky.position.copy(camPos); this.sky.scale.setScalar(2800);
    // shadow frustum follows the camera, snapped to avoid shimmer
    const sn = 4; const tx = Math.round(camPos.x / sn) * sn, tz = Math.round(camPos.z / sn) * sn;
    this.sun.target.position.set(tx, 0, tz); this.sun.position.copy(this.sun.target.position).addScaledVector(this.cur.dir, 300);
    this.sun.target.updateMatrixWorld();
  }
  apply() {
    const c = this.cur, u = this.skyMat.uniforms;
    this.sun.color.copy(c.sun); this.sun.intensity = c.sunI; this.sun.position.copy(c.dir).multiplyScalar(300);
    this.hemi.color.copy(c.hemiS); this.hemi.groundColor.copy(c.hemiG); this.hemi.intensity = c.hemiI;
    u.uTop.value.copy(c.sky); u.uHor.value.copy(c.hor); u.uGlow.value.copy(c.glow); u.uSunDir.value.copy(c.dir); u.uSunCol.value.copy(c.sun); u.uStars.value = c.stars; u.uOver.value = c.wet;
    this.scene.fog.color.copy(c.fog); this.scene.fog.density = c.fogD;
    this.renderer.toneMappingExposure = c.exp;
    U.emit.value = c.emit; U.wet.value = c.wet;
    this.sun.castShadow = c.sunI > 0.7;
  }
}
