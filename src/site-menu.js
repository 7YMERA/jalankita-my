// The site's Menu button for the 3D pages, which are outside the Next.js layout. Same list as the main header.
import { menu } from '../lib/site.ts';
import './site-menu.css';

const here = location.pathname.replace(/\.html$/, '');
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const box = document.createElement('div'); box.className = 'sm';
box.innerHTML = `<button type="button" class="sm-btn" aria-expanded="false" aria-controls="sm-all"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/></svg>Menu</button>
<nav id="sm-all" class="sm-all" aria-label="All pages" hidden><a class="sm-home" href="/">KakiLima home</a><div>${menu.map((g) => `<section><p>${esc(g.title)}</p><ul>${g.pages.map((p) => `<li><a href="${p.href}"${p.href === here ? ' aria-current="page"' : ''}><b>${esc(p.text)}</b><span>${esc(p.note)}</span></a></li>`).join('')}</ul></section>`).join('')}</div></nav>`;
const [btn, all] = box.children;
const open = (v) => { all.hidden = !v; btn.setAttribute('aria-expanded', String(v)); raise.classList.toggle('sm-open', v); };
btn.onclick = () => open(all.hidden);
addEventListener('keydown', (e) => { if (e.key === 'Escape' && !all.hidden) { e.stopImmediatePropagation(); open(false); btn.focus(); } }, true);
for (const t of ['pointerdown', 'focusin']) document.addEventListener(t, (e) => { if (!all.hidden && !box.contains(e.target)) open(false); }, true);
const head = ['.topbar-nav', '.v2-top-right', '.bz-top', '.top'].map((s) => document.querySelector(s)).find(Boolean);
head.append(box);
const raise = head.closest('header') ?? head;
