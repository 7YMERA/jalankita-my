// Street Studio sound: the shared ambience engine (src/ambience) fed by the builder's state.
// Rain on zinc, traffic by lane count, mamak and pasar chatter, LRT passes and station chimes,
// night insects, plus the gamelan lo-fi music bed. Off until the visitor taps the Sound button.
import { byId } from './builder/dom.js';
import { sharedAmbience } from './ambience/engine.js';
import { mountSoundPanel } from './ambience/panel.js';

export function createSound() {
  const old = byId('btn-sound');
  const amb = sharedAmbience();
  if (old) {
    mountSoundPanel(old.parentNode, amb, { label: 'Sound', pillClass: 'cam-pill cam-pill--tool' });
    old.remove();
  }
  let last = null;
  function apply(s) {
    if (!s) return;
    const lanes = Number(s.cars || 2);
    last = {
      tod: s.tod === 'noon' ? 'noon' : s.tod,
      rain: s.rain ? 1 : 0,
      zone: s.lrt ? 'T' : 'S',
      station: !!s.lrt,
      lrt: !!s.lrt,
      traffic: Math.min(1, 0.12 + lanes * 0.14) * (s.bus ? 0.9 : 1),
      crowd: Math.min(1, 0.3 + (s.stops || 0) * 0.12 + (s.bikepark ? 0.05 : 0)),
    };
    amb.setScene(last);
  }
  return {
    update(ev, state) { apply(state); },
    setActive(a) { if (!a && amb.on) amb._debug.ctx && amb._debug.ctx.suspend(); else if (a && amb.on && amb._debug.ctx) amb._debug.ctx.resume(); },
    destroy() { amb.destroy(); },
  };
}
