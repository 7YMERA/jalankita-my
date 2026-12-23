import * as THREE from 'three';
import { BufferGeometryUtils } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { X, STOPS, SHOP_X, RES, RES_CROSS, FRONT_SHIFT, DECK_X } from './layout.js';
import { bakePlain } from './mergeStatic.js';

/**
 * Malaysian multilingual street & community signage (Rumi, Jawi, Chinese, Tamil).
 * Strictly generic names — zero real brands, logos, or bus route numbers.
 * Built from ONE procedural 1024x512 CanvasTexture atlas (4x2 tiles) -> <= 3 draw calls total.
 */

const TILES = [
  { bg: '#0047ab', border: '#fcf9f3', fg: '#fcf9f3', sub: '#ffb259', top: 'STESEN', mid: 'ستيسين · 车站 · நிலையம்' },
  { bg: '#0047ab', border: '#ffb259', fg: '#ffffff', sub: '#ffb259', top: 'LALUAN BAS SAHAJA', mid: 'لالوان بس سهاج' },
  { bg: '#ffb259', border: '#101926', fg: '#101926', sub: '#101926', top: 'ZON 30 km/j', mid: 'SEKOLAH · 安全慢行' },
  { bg: '#0e7c59', border: '#fcf9f3', fg: '#fcf9f3', sub: '#ffb259', top: 'KEDAI KOPI', mid: '茶室 · உணவகம்' },
  { bg: '#d92332', border: '#ffb259', fg: '#fcf9f3', sub: '#ffb259', top: 'PASAR MALAM', mid: '夜市 · இரவு சந்தை' },
  { bg: '#0f6e6a', border: '#c9a24a', fg: '#fcf9f3', sub: '#ffb259', top: 'KAKI LIMA · WAKAF', mid: '步行街 · நடைபாதை' },
  { bg: '#0e7c59', border: '#d6cbb8', fg: '#fcf9f3', sub: '#d6cbb8', top: 'TAMAN SUNGAI', mid: '河畔公园 · تامن سوڠاي' },
  { bg: '#b4600a', border: '#fcf9f3', fg: '#ffffff', sub: '#fcf9f3', top: 'LALUAN MOTOSIKAL', mid: '50 km/j · لالوان موتوسيكل' },
];

function buildAtlasTexture() {
  const W = 1024, H = 512, cols = 4, rows = 2;
  const tw = W / cols, th = H / rows;
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const g = c.getContext('2d');
  TILES.forEach((t, idx) => {
    const cx = (idx % cols) * tw, cy = Math.floor(idx / cols) * th;
    g.fillStyle = t.bg;
    g.fillRect(cx, cy, tw, th);
    g.strokeStyle = t.border;
    g.lineWidth = 8;
    g.strokeRect(cx + 10, cy + 10, tw - 20, th - 20);
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillStyle = t.fg;
    g.font = '800 24px "Bricolage Grotesque", Arial, sans-serif';
    g.fillText(t.top, cx + tw / 2, cy + th * 0.38);
    g.fillStyle = t.sub;
    g.font = '600 17px Arial, sans-serif';
    g.fillText(t.mid, cx + tw / 2, cy + th * 0.68);
  });
  const tex = new THREE.CanvasTexture(c);
  tex.encoding = THREE.sRGBEncoding;
  tex.anisotropy = 4;
  return tex;
}

function makeTilePlane(w, h, tileIdx, x, y, z, rotY) {
  const cols = 4, rows = 2;
  const col = tileIdx % cols, row = Math.floor(tileIdx / cols);
  const u0 = col / cols + 0.004, u1 = (col + 1) / cols - 0.004;
  // Canvas row 0 is top -> UV v = 1..0.5
  const v1 = 1 - row / rows - 0.006, v0 = 1 - (row + 1) / rows + 0.006;
  const geo = new THREE.PlaneGeometry(w, h);
  const uv = geo.attributes.uv;
  uv.setXY(0, u0, v1);
  uv.setXY(1, u1, v1);
  uv.setXY(2, u0, v0);
  uv.setXY(3, u1, v0);
  const front = geo.toNonIndexed();
  front.rotateY(rotY);
  front.translate(x, y, z);
  return front;
}

export function createMalaysianSigns() {
  const tex = buildAtlasTexture();
  const signMat = new THREE.MeshStandardMaterial({
    map: tex,
    roughness: 0.45,
    metalness: 0.08,
    emissive: new THREE.Color(0xfff1d6),
    emissiveMap: tex,
    emissiveIntensity: 0.12,
    side: THREE.DoubleSide,
  });

  const g36 = new THREE.Group();
  const gShop = new THREE.Group();
  const faces36 = [], posts36 = [];
  const facesShop = [], postsShop = [];
  const POLE = 0x2b2f35;

  const addPostSign = (faces, posts, tileIdx, x, y, z, w, h, rotY, poleH = 3.2) => {
    faces.push(makeTilePlane(w, h, tileIdx, x, y, z, rotY));
    const p = new THREE.BoxGeometry(0.1, poleH, 0.1);
    p.translate(x, poleH / 2, z);
    posts.push({ geo: p, color: POLE });
    const back = new THREE.BoxGeometry(w + 0.08, h + 0.08, 0.06);
    back.rotateY(rotY);
    back.translate(x - Math.sin(rotY) * 0.04, y, z - Math.cos(rotY) * 0.04);
    posts.push({ geo: back, color: 0x1d242e });
  };

  // 2036 Civic & Transit signs (grow with 2036 transformations)
  // Bus lane & motorbike lane signs
  addPostSign(faces36, posts36, 1, -X.kerbC, 3.1, 24, 2.2, 0.9, 0, 3.0);
  addPostSign(faces36, posts36, 1, X.kerbC, 3.1, -24, 2.2, 0.9, Math.PI, 3.0);
  addPostSign(faces36, posts36, 7, X.motoOuter + 0.6, 2.8, -18, 2.0, 0.85, 0, 2.7);
  addPostSign(faces36, posts36, 7, -X.motoOuter - 0.6, 2.8, 18, 2.0, 0.85, Math.PI, 2.7);
  // Station plaza bilingual sign
  addPostSign(faces36, posts36, 0, 35 + FRONT_SHIFT, 3.4, -104, 2.8, 1.1, -Math.PI / 2, 3.3);
  addPostSign(faces36, posts36, 0, 35 + FRONT_SHIFT, 3.4, -148, 2.8, 1.1, -Math.PI / 2, 3.3);
  // Residential 30 km/h multilingual zone sign
  addPostSign(faces36, posts36, 2, RES.x - RES.half + 0.6, 2.8, RES_CROSS.z + 12, 1.6, 0.9, 0, 2.7);
  // Under-the-line kaki lima / wakaf sign
  addPostSign(faces36, posts36, 5, 31.2, 2.9, -46, 2.2, 0.9, 0, 2.8);
  // Under-the-highway Taman Sungai river park sign
  addPostSign(faces36, posts36, 6, DECK_X - 8, 2.9, -42, 2.4, 0.95, Math.PI * 0.35, 2.8);
  // Shared spaces Pasar Malam multilingual banner
  addPostSign(faces36, posts36, 4, -102, 3.4, 54, 3.0, 1.15, Math.PI * 0.25, 3.3);

  // Shophouse fascia kopitiam & kaki lima signboards (always-on neighbourhood texture)
  [44, 16].forEach((sz, idx) => {
    facesShop.push(makeTilePlane(3.8, 1.1, idx % 2 === 0 ? 3 : 5, -SHOP_X + 6.4, 4.4, sz, Math.PI / 2));
    const b = new THREE.BoxGeometry(0.12, 1.2, 3.9);
    b.translate(-SHOP_X + 6.32, 4.4, sz);
    postsShop.push({ geo: b, color: 0x1d242e });
  });
  // Extra kopitiam sign on east residential frontage
  facesShop.push(makeTilePlane(3.4, 1.0, 3, SHOP_X - 6.4, 4.4, -140, -Math.PI / 2));

  if (faces36.length) {
    const m = new THREE.Mesh(BufferGeometryUtils.mergeBufferGeometries(faces36, false), signMat);
    faces36.forEach((g) => g.dispose());
    g36.add(m);
  }
  if (posts36.length) g36.add(bakePlain(posts36, { roughness: 0.72, receive: false }));
  if (facesShop.length) {
    const m = new THREE.Mesh(BufferGeometryUtils.mergeBufferGeometries(facesShop, false), signMat);
    facesShop.forEach((g) => g.dispose());
    gShop.add(m);
  }
  if (postsShop.length) gShop.add(bakePlain(postsShop, { roughness: 0.72, receive: false }));

  g36.visible = false;
  return {
    g36,
    gShop,
    setFactor(f) {
      g36.visible = f > 0.15;
      if (g36.visible) g36.scale.y = Math.max(0.001, Math.min(1, (f - 0.15) / 0.45));
    },
    setGlow(nightK) {
      signMat.emissiveIntensity = 0.12 + nightK * 0.85;
    },
  };
}
