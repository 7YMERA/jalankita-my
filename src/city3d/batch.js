import * as THREE from 'three';

const _up = new THREE.Vector3(0, 1, 0), _q = new THREE.Quaternion(), _inv = new THREE.Matrix4(), _m = new THREE.Matrix4();

/** Placement matrix: position (x, y, z), yaw, uniform scale. */
export const placement = (x, y, z, yaw = 0, s = 1) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), _q.setFromAxisAngle(_up, yaw).clone(), new THREE.Vector3(s, s, s));

/**
 * Draw a static GLB root many times with one InstancedMesh per mesh of the root (the root's own offset is removed, so
 * each placement lands where the root's origin would). Returns the new meshes, added to `scene`, hidden until you show them.
 */
export function batchStatic(scene, root, placements, { visible = true } = {}) {
  const out = [];
  if (!root || !placements.length) return out;
  root.updateWorldMatrix(true, true);
  _inv.copy(root.matrixWorld).invert();
  root.traverse((o) => {
    if (!o.isMesh) return;
    const im = new THREE.InstancedMesh(o.geometry, o.material, placements.length);
    placements.forEach((p, i) => im.setMatrixAt(i, _m.multiplyMatrices(p, _inv).multiply(o.matrixWorld)));
    im.instanceMatrix.needsUpdate = true; im.frustumCulled = false; im.castShadow = false; im.visible = visible;
    scene.add(im); out.push(im);
  });
  return out;
}
