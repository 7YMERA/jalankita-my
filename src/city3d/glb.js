import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';

const BASE = import.meta.env?.BASE_URL ?? './';
const plainLoader = new GLTFLoader();
const loader = new GLTFLoader();
loader.setMeshoptDecoder(MeshoptDecoder);

/** The skinned people packs (one draw call per person) are plain GLBs, not meshopt. */
export const loadSkinned = (name) => plainLoader.loadAsync(`${BASE}assets/models/cute/anim/skinned/cute_anim_${name}.glb`);

/** Any plain (uncompressed) GLB under the base path, e.g. the skinned weekend and dawn packs. */
export const loadPlain = (path) => plainLoader.loadAsync(BASE + path);

/** Load a cute GLB from its meshopt copy: 'assets/models/cute/anim/x.glb' reads 'assets/models/cute/anim/meshopt/x.glb' (docs/COMPRESSION.md). */
export const loadCute = (path) => loader.loadAsync(BASE + path.replace(/([^/]+)$/, 'meshopt/$1'));

