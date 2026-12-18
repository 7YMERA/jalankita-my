import '../styles.css';
import './journey.css';
import { createManifestoScene } from './scene.js';
import { initApp } from './app.js';
import { initWhimsy } from './whimsy.js';
import { initJourneyRail, initBuilderMount } from './journey.js';

const ManifestoScene = createManifestoScene();
initApp(ManifestoScene);
initWhimsy();
initJourneyRail();
initBuilderMount();
