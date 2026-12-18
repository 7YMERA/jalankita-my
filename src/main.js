import '../styles.css';
import './revamp.css';
import { createManifestoScene } from './scene.js';
import { initApp } from './app.js';
import { initWhimsy } from './whimsy.js';
import { initHud } from './hud.js';

const ManifestoScene = createManifestoScene();
initApp(ManifestoScene);
initWhimsy();
initHud();
