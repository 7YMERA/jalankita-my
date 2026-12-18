/**
 * Jalan Kita transit kit. One import for every page.
 *
 *   import { icon, lineBadge, stopMarker, routeStrip, arrivalBoard, tripChips } from './transit/index.js';
 *   import './transit/kit.css';
 *   import { createBus, createTrain, createTrack, createBusStop, createStation } from './transit/models.js'; // needs three
 *
 * 2D parts return HTML strings. 3D parts return THREE.Group (metres, +X forward, y = 0 ground, a few draw calls each).
 */
export * from './palette.js';
export * from './icons.js';
export * from './signage.js';
export * from './feed.js';
// 3D signage lives in signs3d.js (needs three): import { createStationPylon, createWayfindingSign, createStopTotem } from './transit/signs3d.js'
