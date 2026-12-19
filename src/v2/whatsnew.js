// "What's new" panel. Its text is the "Release candidate notes" section of README.md,
// pulled in as raw text on first open, so editing the README updates the app.
const $ = (s) => document.querySelector(s);
const esc = (t) => t.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
const inline = (t) => esc(t).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/`(.+?)`/g, '<code>$1</code>');

function parse(md) {
  const m = md.match(/## Release candidate notes[^\n]*\n([\s\S]*?)(?=\n## |\n---|$)/);
  if (!m) return null;
  const lines = m[1].split('\n').map((l) => l.trim()).filter(Boolean);
  return { intro: lines.filter((l) => !l.startsWith('- ')).join(' '), items: lines.filter((l) => l.startsWith('- ')).map((l) => l.slice(2)) };
}

let panel = null, lastFocus = null;
function close() { if (!panel) return; panel.remove(); panel = null; document.removeEventListener('keydown', onKey); lastFocus?.focus?.(); }
function onKey(e) { if (e.key === 'Escape') close(); }

async function open() {
  if (panel) return close();
  lastFocus = document.activeElement;
  panel = document.createElement('aside');
  panel.className = 'wn'; panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-modal', 'false'); panel.setAttribute('aria-label', "What's new");
  panel.innerHTML = '<div class="wn__head"><span class="wn__label">[ What\'s new ]</span><button class="wn__x" type="button" aria-label="Close">×</button></div><div class="wn__body"><p class="wn__intro">Loading…</p></div>';
  document.body.appendChild(panel);
  panel.querySelector('.wn__x').onclick = close;
  document.addEventListener('keydown', onKey);
  panel.querySelector('.wn__x').focus();
  const body = panel.querySelector('.wn__body');
  try {
    const md = (await import('../../README.md?raw')).default;
    const d = parse(md);
    if (!d) throw new Error('no notes');
    body.innerHTML = `<p class="wn__intro">${inline(d.intro)}</p><ul class="wn__list">${d.items.map((i) => `<li>${inline(i)}</li>`).join('')}</ul>`;
  } catch { body.innerHTML = '<p class="wn__intro">Release notes are not available right now.</p>'; }
}

export function initWhatsNew() {
  const host = $('.v2-top-right');
  if (!host || $('.wn-btn')) return;
  const b = document.createElement('button');
  b.type = 'button'; b.className = 'wn-btn'; b.textContent = "What's new"; b.setAttribute('aria-label', "What's new"); b.setAttribute('aria-haspopup', 'dialog');
  b.onclick = open;
  host.insertBefore(b, host.firstChild);
}
initWhatsNew();
