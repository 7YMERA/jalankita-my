// Skin-bake a node-animated GLB: every root becomes ONE skinned mesh (vertex colours, one shared material), joints = the root's
// non-mesh nodes, animation channels untouched, so root names and clip names stay the same. Usage:
//   GT=/dir/with/node_modules node tools/skinpack.mjs in.glb out.glb
// Output is NOT quantised (KHR_mesh_quantization and skins do not mix). Roots are moved to the origin (the loader places instances).
import { createRequire } from 'module';
const require = createRequire((process.env.GT || '/tmp/gt') + '/');
const { NodeIO } = require('@gltf-transform/core');
const [, , inp, outp] = process.argv;

const mul = (a, b) => { const o = new Array(16).fill(0); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) o[c * 4 + r] += a[k * 4 + r] * b[c * 4 + k]; return o; };
function inv(m) {
  const a = m, o = new Array(16), s0 = a[0] * a[5] - a[1] * a[4], s1 = a[0] * a[6] - a[2] * a[4], s2 = a[0] * a[7] - a[3] * a[4], s3 = a[1] * a[6] - a[2] * a[5], s4 = a[1] * a[7] - a[3] * a[5], s5 = a[2] * a[7] - a[3] * a[6];
  const c5 = a[10] * a[15] - a[11] * a[14], c4 = a[9] * a[15] - a[11] * a[13], c3 = a[9] * a[14] - a[10] * a[13], c2 = a[8] * a[15] - a[11] * a[12], c1 = a[8] * a[14] - a[10] * a[12], c0 = a[8] * a[13] - a[9] * a[12];
  const d = 1 / (s0 * c5 - s1 * c4 + s2 * c3 + s3 * c2 - s4 * c1 + s5 * c0);
  o[0] = (a[5] * c5 - a[6] * c4 + a[7] * c3) * d; o[1] = (-a[1] * c5 + a[2] * c4 - a[3] * c3) * d; o[2] = (a[13] * s5 - a[14] * s4 + a[15] * s3) * d; o[3] = (-a[9] * s5 + a[10] * s4 - a[11] * s3) * d;
  o[4] = (-a[4] * c5 + a[6] * c2 - a[7] * c1) * d; o[5] = (a[0] * c5 - a[2] * c2 + a[3] * c1) * d; o[6] = (-a[12] * s5 + a[14] * s2 - a[15] * s1) * d; o[7] = (a[8] * s5 - a[10] * s2 + a[11] * s1) * d;
  o[8] = (a[4] * c4 - a[5] * c2 + a[7] * c0) * d; o[9] = (-a[0] * c4 + a[1] * c2 - a[3] * c0) * d; o[10] = (a[12] * s4 - a[13] * s2 + a[15] * s0) * d; o[11] = (-a[8] * s4 + a[9] * s2 - a[11] * s0) * d;
  o[12] = (-a[4] * c3 + a[5] * c1 - a[6] * c0) * d; o[13] = (a[0] * c3 - a[1] * c1 + a[2] * c0) * d; o[14] = (-a[12] * s3 + a[13] * s1 - a[14] * s0) * d; o[15] = (a[8] * s3 - a[9] * s1 + a[10] * s0) * d;
  return o;
}

const io = new NodeIO(); const doc = await io.read(inp); const root0 = doc.getRoot(); const scene = root0.listScenes()[0];
const mat = doc.createMaterial('Cute_Skinned').setBaseColorFactor([1, 1, 1, 1]).setRoughnessFactor(0.8).setMetallicFactor(0);
// Emissive parts (headlights, phone screens, embers) keep their glow: faces are bucketed by emissive colour and each bucket becomes an extra
// primitive on the same skinned mesh with a shared material that has emissiveFactor set (base colour still comes from COLOR_0).
const glowMats = new Map();
const glowMat = (em) => { const k = em.map((x) => x.toFixed(2)).join(','); if (!glowMats.has(k)) glowMats.set(k, doc.createMaterial('Cute_Skinned_Glow_' + glowMats.size).setBaseColorFactor([1, 1, 1, 1]).setRoughnessFactor(0.8).setMetallicFactor(0).setEmissiveFactor(em)); return glowMats.get(k); };
let report = [];
for (const root of scene.listChildren()) {
  const rootW = root.getWorldMatrix(), rootInv = inv(rootW);
  const all = []; root.traverse((n) => all.push(n));
  const joints = all.filter((n) => !n.getMesh()), meshNodes = all.filter((n) => n.getMesh());
  const rel = (n) => mul(rootInv, n.getWorldMatrix());
  const P = [], N = [], C = [], J = [], buckets = new Map();
  for (const mn of meshNodes) {
    const M = rel(mn), parent = joints.indexOf(mn.getParentNode()) >= 0 ? joints.indexOf(mn.getParentNode()) : 0;
    for (const prim of mn.getMesh().listPrimitives()) {
      const pos = prim.getAttribute('POSITION'), nor = prim.getAttribute('NORMAL'), ind = prim.getIndices(); const mt = prim.getMaterial();
      const bc = mt ? mt.getBaseColorFactor() : [1, 1, 1, 1], em = mt ? mt.getEmissiveFactor() : [0, 0, 0], glow = em[0] + em[1] + em[2] > 0.01, col = [0, 1, 2].map((i) => bc[i]), bk = glow ? em.map((x) => +x.toFixed(2)).join(',') : '';
      if (!buckets.has(bk)) buckets.set(bk, { em: glow ? em : null, idx: [] }); const idx = buckets.get(bk).idx;
      const base = P.length / 3, n = pos.getCount(), v = [0, 0, 0];
      for (let i = 0; i < n; i++) {
        pos.getElement(i, v); P.push(M[0] * v[0] + M[4] * v[1] + M[8] * v[2] + M[12], M[1] * v[0] + M[5] * v[1] + M[9] * v[2] + M[13], M[2] * v[0] + M[6] * v[1] + M[10] * v[2] + M[14]);
        if (nor) { nor.getElement(i, v); const x = M[0] * v[0] + M[4] * v[1] + M[8] * v[2], y = M[1] * v[0] + M[5] * v[1] + M[9] * v[2], z = M[2] * v[0] + M[6] * v[1] + M[10] * v[2], l = Math.hypot(x, y, z) || 1; N.push(x / l, y / l, z / l); } else N.push(0, 1, 0);
        C.push(...col); J.push(parent, 0, 0, 0);
      }
      if (ind) for (let i = 0; i < ind.getCount(); i++) idx.push(base + ind.getScalar(i)); else for (let i = 0; i < n; i++) idx.push(base + i);
    }
  }
  const buf = root0.listBuffers()[0], mk = (type, arr, A) => doc.createAccessor().setType(type).setArray(A.from(arr)).setBuffer(buf);
  const aP = mk('VEC3', P, Float32Array), aN = mk('VEC3', N, Float32Array), aC = mk('VEC3', C, Float32Array), aJ = mk('VEC4', J, Uint16Array), aW = mk('VEC4', J.map((_, i) => (i % 4 === 0 ? 1 : 0)), Float32Array);
  const mesh = doc.createMesh(root.getName() + '_Mesh'); let idxN = 0;
  for (const b of buckets.values()) {
    if (!b.idx.length) continue; idxN += b.idx.length;
    mesh.addPrimitive(doc.createPrimitive().setAttribute('POSITION', aP).setAttribute('NORMAL', aN).setAttribute('COLOR_0', aC).setAttribute('JOINTS_0', aJ).setAttribute('WEIGHTS_0', aW)
      .setIndices(mk('SCALAR', b.idx, P.length / 3 > 65535 ? Uint32Array : Uint16Array)).setMaterial(b.em ? glowMat(b.em) : mat));
  }
  const ibm = mk('MAT4', joints.flatMap((j) => inv(rel(j))), Float32Array);
  const skin = doc.createSkin(root.getName() + '_Skin').setInverseBindMatrices(ibm).setSkeleton(root); joints.forEach((j) => skin.addJoint(j));
  const mnode = doc.createNode(root.getName() + '_Skinned').setMesh(mesh).setSkin(skin); root.addChild(mnode);
  for (const mn of meshNodes) { mn.getParentNode()?.removeChild(mn); mn.dispose(); }
  root.setTranslation([0, 0, 0]); root.setRotation([0, 0, 0, 1]);
  report.push(`${root.getName()}: ${meshNodes.length} meshes -> 1, ${joints.length} joints, ${idxN / 3} tris, ${buckets.size} draw(s)`);
}
for (const mesh of root0.listMeshes()) if (mesh.listParents().filter((p) => p.propertyType === 'Node').length === 0) mesh.dispose();
for (const mm of root0.listMaterials()) if (mm !== mat && mm.listParents().filter((p) => p.propertyType === 'Primitive').length === 0) mm.dispose();
await io.write(outp, doc); console.log(report.join('\n'));
