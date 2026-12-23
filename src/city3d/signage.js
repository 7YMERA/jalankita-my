import * as THREE from 'three';
import { createStationPylon, createWayfindingSign, createStopTotem } from '../transit/signs3d.js';
import { STATIONS, ISLAND_STOPS } from './layout.js';

// Transit signage from the transit kit: station pylons, wayfinding gantries, bus-stop totems.
export function buildSignage(scene) {
  const g = new THREE.Group(); g.name = 'signage';
  const at = (o, x, z, ry = 0) => { o.position.set(x, 0.2, z); o.rotation.y = ry; g.add(o); };
  const names = ['Jalan Kita', 'Taman Kota'];
  STATIONS.forEach((z, i) => {
    for (const sx of [-1, 1]) at(createStationPylon({ name: names[i], height: 9 }), sx * 34.6, z - 24, sx > 0 ? -Math.PI / 2 : Math.PI / 2);
    at(createWayfindingSign({ width: 7 }), 0, z + 40, 0);
  });
  ISLAND_STOPS.forEach((z, i) => { for (const sx of [-1, 1]) at(createStopTotem({ name: 'Jalan Kita ' + (i + 1), code: 'SA ' + (4020 + i), routes: ['750', 'BRT'] }), sx * 33.4, z + 6, sx > 0 ? -Math.PI / 2 : Math.PI / 2); });
  scene.add(g); return g;
}
