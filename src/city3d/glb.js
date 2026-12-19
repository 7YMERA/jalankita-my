import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';

const BASE = import.meta.env?.BASE_URL ?? './';
const loader = new GLTFLoader();
loader.setMeshoptDecoder(MeshoptDecoder);

/** Load a cute GLB from its meshopt copy: 'assets/models/cute/anim/x.glb' reads 'assets/models/cute/anim/meshopt/x.glb' (docs/COMPRESSION.md). */
export const loadCute = (path) => loader.loadAsync(BASE + path.replace(/([^/]+)$/, 'meshopt/$1'));

/** Half-resolution twin ('meshopt_half/'), for low-end devices; falls back to the full copy if there is none. */
export const loadCuteHalf = (path) => loader.loadAsync(BASE + path.replace(/([^/]+)$/, 'meshopt_half/$1')).catch(() => loadCute(path));
