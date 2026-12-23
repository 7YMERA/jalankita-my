import './ambience.css';
// A big, obvious sound control: one button, and a small drawer for music, the call to prayer and volume.
// mountSoundPanel(container, amb) -> element. Works with any host page (city, builder).
export function mountSoundPanel(host, amb, { label = 'Sound', pillClass = '', musicRow = true, down = false } = {}) {
  const wrap = document.createElement('div'); wrap.className = 'amb' + (down ? ' amb--down' : '');
  if (!amb.supported) { wrap.hidden = true; host.appendChild(wrap); return wrap; }
  wrap.innerHTML = `
    <button type="button" class="amb-main ${pillClass}" aria-label="${label}" aria-pressed="false" aria-expanded="false" aria-controls="amb-drawer"><span class="amb-ico" aria-hidden="true"></span><span class="amb-lbl">${label}: off</span></button>
    <div class="amb-drawer" id="amb-drawer" role="group" aria-label="Sound settings" hidden>
      ${musicRow ? '<label class="amb-row"><input type="checkbox" data-k="music"> Music</label>' : ''}
      <label class="amb-row"><input type="checkbox" data-k="prayer"> Distant call to prayer <small>(dawn and dusk, near mosques)</small></label>
      <label class="amb-row amb-vol">Volume <input type="range" min="0" max="100" step="5" data-k="vol" aria-label="Volume"></label>
      <p class="amb-note">Sound is made live in your browser. ${amb.calm ? 'Reduced motion is on, so it stays calm.' : ''}</p>
    </div>`;
  host.appendChild(wrap);
  const main = wrap.querySelector('.amb-main'), lbl = wrap.querySelector('.amb-lbl'), drawer = wrap.querySelector('.amb-drawer');
  const q = (k) => wrap.querySelector(`[data-k="${k}"]`);
  function sync() {
    main.setAttribute('aria-pressed', String(amb.on)); lbl.textContent = `${label}: ${amb.on ? 'on' : 'off'}`; wrap.classList.toggle('is-on', amb.on);
    if (q('music')) q('music').checked = amb.music; q('prayer').checked = amb.prayer; q('vol').value = Math.round(amb.volume * 100);
  }
  // first tap turns it on; tapping again opens the drawer; the Off switch lives in the drawer too
  main.addEventListener('click', () => {
    if (!amb.on) { amb.setEnabled(true); drawer.hidden = false; main.setAttribute('aria-expanded', 'true'); }
    else { drawer.hidden = !drawer.hidden; main.setAttribute('aria-expanded', String(!drawer.hidden)); }
  });
  const off = document.createElement('button'); off.type = 'button'; off.className = 'amb-off'; off.textContent = 'Turn sound off'; drawer.insertBefore(off, drawer.firstChild);
  off.addEventListener('click', () => { amb.setEnabled(false); drawer.hidden = true; main.setAttribute('aria-expanded', 'false'); });
  // Phones: the drawer is a bottom sheet (see ambience.css). A grab handle and tapping outside close it; swiping the handle down closes it too.
  const phone = matchMedia('(max-width: 640px), (max-height: 500px) and (orientation: landscape)');
  const closeDrawer = () => { drawer.hidden = true; main.setAttribute('aria-expanded', 'false'); drawer.style.transform = ''; };
  const grip = document.createElement('div'); grip.className = 'amb-grip'; grip.setAttribute('aria-hidden', 'true'); drawer.prepend(grip);
  const done = document.createElement('button'); done.type = 'button'; done.className = 'amb-done'; done.textContent = 'Done'; done.addEventListener('click', closeDrawer); drawer.append(done);
  document.addEventListener('pointerdown', (e) => { if (phone.matches && !drawer.hidden && !wrap.contains(e.target)) closeDrawer(); });
  let sy = null;
  grip.addEventListener('pointerdown', (e) => { sy = e.clientY; try { grip.setPointerCapture(e.pointerId); } catch (_) {} drawer.style.transition = 'none'; });
  grip.addEventListener('pointermove', (e) => { if (sy !== null) drawer.style.transform = `translateY(${Math.max(0, e.clientY - sy)}px)`; });
  const endSwipe = (e) => { if (sy === null) return; const dy = e.clientY - sy; sy = null; drawer.style.transition = ''; if (dy > 70) closeDrawer(); else drawer.style.transform = ''; };
  grip.addEventListener('pointerup', endSwipe); grip.addEventListener('pointercancel', endSwipe);
  if (q('music')) q('music').addEventListener('change', (e) => amb.setMusic(e.target.checked));
  q('prayer').addEventListener('change', (e) => amb.setPrayer(e.target.checked));
  q('vol').addEventListener('input', (e) => amb.setVolume(e.target.value / 100));
  amb.onChange(sync); sync();
  return wrap;
}
