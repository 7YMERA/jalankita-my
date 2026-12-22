// First-visit hint: three places to start (Build, 3D City, Sound). Shown once per browser,
// after the desktop hero closes or shortly after load on phones. Stored in localStorage;
// if storage is blocked it simply shows again next visit. No tracking, no network.
const KEY = 'jk-onboard-v1';
const INSTALL_KEY = 'jk-install-v1';
const seen = () => { try { return localStorage.getItem(KEY) === '1'; } catch { return false; } };
const remember = () => { try { localStorage.setItem(KEY, '1'); } catch { /* ignore */ } };
const seenInstall = () => { try { return localStorage.getItem(INSTALL_KEY) === '1'; } catch { return false; } };
const rememberInstall = () => { try { localStorage.setItem(INSTALL_KEY, '1'); } catch { /* ignore */ } };
const $ = (s) => document.querySelector(s);

// Capture Chrome/Android install prompt early so the post-onboarding hint can offer a real Install button.
let installPrompt = null;
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  installPrompt = e;
});
window.addEventListener('appinstalled', () => {
  installPrompt = null;
  rememberInstall();
  document.getElementById('a2hs')?.remove();
});

const isStandalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const isIosSafari = () => /iPhone|iPad|iPod/i.test(navigator.userAgent) && /Safari/i.test(navigator.userAgent) && !/CriOS|FxiOS|EdgiOS/i.test(navigator.userAgent);

function showInstallHint() {
  if (seenInstall() || isStandalone() || document.getElementById('a2hs') || document.getElementById('onb')) return;
  if (!matchMedia('(max-width: 780px)').matches) return;
  const ios = isIosSafari();
  if (!installPrompt && !ios) return;
  const card = document.createElement('aside');
  card.id = 'a2hs';
  card.className = 'a2hs';
  card.setAttribute('role', 'region');
  card.setAttribute('aria-label', 'Add Jalan Kita to your home screen');
  card.innerHTML = installPrompt
    ? `<div class="a2hs__copy"><b>Add Jalan Kita to your home screen</b><span>Opens full-screen and caches 3D models for faster return visits.</span></div>
       <div class="a2hs__acts"><button type="button" class="a2hs__go">Install</button><button type="button" class="a2hs__x">Not now</button></div>`
    : `<div class="a2hs__copy"><b>Add Jalan Kita to your home screen</b><span>Tap <strong>Share</strong>, then <strong>Add to Home Screen</strong>.</span></div>
       <div class="a2hs__acts"><button type="button" class="a2hs__x">Got it</button></div>`;
  document.body.appendChild(card);

  const dismiss = () => {
    rememberInstall();
    card.classList.add('is-leaving');
    document.removeEventListener('keydown', onKey);
    setTimeout(() => card.remove(), 300);
  };
  const onKey = (e) => { if (e.key === 'Escape') dismiss(); };
  document.addEventListener('keydown', onKey);
  card.querySelector('.a2hs__x')?.addEventListener('click', dismiss);
  card.querySelector('.a2hs__go')?.addEventListener('click', async () => {
    const p = installPrompt;
    installPrompt = null;
    if (p) { try { await p.prompt(); await p.userChoice; } catch { /* ignore */ } }
    dismiss();
  });
}

const ITEMS = [
  { id: 'build', name: 'Build', text: 'Design your own 36 m Malaysian street and score it.', target: '#tab-btn-studio', act: 'Open Build' },
  { id: 'city', name: '3D City', text: 'Fly, walk or ride the MRT through Kota Kita.', href: './city3d.html', act: 'Open 3D City' },
  { id: 'sound', name: 'Sound', text: 'Turn on street ambience: rain, mamak, MRT chimes.', target: '.v2-amb-slot .amb-main, .v2-amb-slot button', act: 'Show me' },
];

let ringEl = null;
function ring(sel) {
  clearRing();
  const t = sel && document.querySelector(sel);
  if (!t) return;
  const r = t.getBoundingClientRect();
  ringEl = document.createElement('i');
  ringEl.className = 'onb-ring';
  ringEl.style.cssText = `left:${r.left - 6}px;top:${r.top - 6}px;width:${r.width + 12}px;height:${r.height + 12}px`;
  document.body.appendChild(ringEl);
}
function clearRing() { if (ringEl) { ringEl.remove(); ringEl = null; } }

function show() {
  if (seen() || document.getElementById('onb')) return;
  const card = document.createElement('aside');
  card.id = 'onb';
  card.className = 'onb';
  card.setAttribute('role', 'dialog');
  card.setAttribute('aria-label', 'Where to start');
  card.innerHTML = `
    <div class="onb__head"><span class="onb__eyebrow">[ Start here ]</span><button type="button" class="onb__x" aria-label="Close hint">&times;</button></div>
    <p class="onb__title">Three places to <em>start</em></p>
    <ul class="onb__list">${ITEMS.map((i) => `
      <li data-id="${i.id}"><div><b>${i.name}</b><span>${i.text}</span></div>
      ${i.href ? `<a class="onb__go" href="${i.href}">${i.act}</a>` : `<button type="button" class="onb__go">${i.act}</button>`}</li>`).join('')}
    </ul>
    <button type="button" class="onb__done">Got it</button>`;
  document.body.appendChild(card);

  const close = () => { clearRing(); card.classList.add('is-leaving'); remember(); document.removeEventListener('keydown', onKey); setTimeout(() => { card.remove(); setTimeout(showInstallHint, 1200); }, 400); };
  const onKey = (e) => { if (e.key === 'Escape') close(); };
  document.addEventListener('keydown', onKey);
  card.querySelector('.onb__x').addEventListener('click', close);
  card.querySelector('.onb__done').addEventListener('click', close);
  for (const li of card.querySelectorAll('li')) {
    const item = ITEMS.find((i) => i.id === li.dataset.id);
    li.addEventListener('mouseenter', () => ring(item.target));
    li.addEventListener('focusin', () => ring(item.target));
    li.addEventListener('mouseleave', clearRing);
    li.addEventListener('focusout', clearRing);
    const go = li.querySelector('.onb__go');
    if (!item.href) go.addEventListener('click', () => {
      if (item.id === 'build') { const b = $(item.target); if (b) b.click(); close(); } else { ring(item.target); setTimeout(clearRing, 3500); }
    });
    else go.addEventListener('click', remember);
  }
}

function init() {
  if (location.search || location.hash) return;
  if (seen()) {
    const waitInstall = () => {
      if (document.body.classList.contains('epic-hero-open')) { setTimeout(waitInstall, 400); return; }
      setTimeout(showInstallHint, 2500);
    };
    setTimeout(waitInstall, 1500);
    return;
  }
  const wait = () => {
    if (document.body.classList.contains('epic-hero-open')) { setTimeout(wait, 400); return; }
    setTimeout(show, 900);
  };
  setTimeout(wait, 1500);
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
