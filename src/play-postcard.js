// Postcard: a 1080x1350 share image of the street you built (3D shot, greeting, score, key facts).
import { byId } from './builder/dom.js';

const GREET = {
  none: 'Salam dari jalan kita', raya: 'Selamat Hari Raya', cny: 'Gong Xi Fa Cai', deepavali: 'Happy Deepavali',
};

export function createPostcard({ getCanvas, getState, getEval, scoreOf, tierOf, toast }) {
  const btn = byId('btn-postcard');
  function make() {
    const st = getState();
    const ev = getEval();
    const src = getCanvas();
    if (!src) { toast('The 3D street is not ready yet'); return; }
    const W = 1080, H = 1350, PH = 900;
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const g = c.getContext('2d');
    g.fillStyle = '#faf7f0'; g.fillRect(0, 0, W, H);
    // photo: cover-crop the 3D canvas into a framed window
    const m = 36;
    const iw = W - m * 2, ih = PH - m;
    const sw = src.width, sh = src.height, ta = iw / ih;
    let cw = sw, ch = sw / ta;
    if (ch > sh) { ch = sh; cw = sh * ta; }
    g.save();
    g.beginPath(); g.roundRect(m, m, iw, ih, 22); g.clip();
    g.drawImage(src, (sw - cw) / 2, (sh - ch) / 2, cw, ch, m, m, iw, ih);
    g.restore();
    g.strokeStyle = '#0047AB'; g.lineWidth = 4; g.beginPath(); g.roundRect(m, m, iw, ih, 22); g.stroke();
    // greeting stamp
    g.fillStyle = 'rgba(250,247,240,0.94)'; g.beginPath(); g.roundRect(m + 24, m + 24, 520, 66, 33); g.fill();
    g.fillStyle = '#0d1b34'; g.font = '700 30px Georgia, serif'; g.textBaseline = 'middle';
    g.fillText(GREET[st.festive] || GREET.none, m + 54, m + 58);
    // score badge
    const score = scoreOf(ev);
    g.fillStyle = '#0d1b34'; g.beginPath(); g.arc(W - m - 96, m + 96, 74, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#faf7f0'; g.lineWidth = 5; g.stroke();
    g.fillStyle = '#FFB259'; g.font = '800 64px "Atkinson Hyperlegible Next Variable", monospace'; g.textAlign = 'center';
    g.fillText(String(score), W - m - 96, m + 90);
    g.fillStyle = '#fff'; g.font = '700 16px "Atkinson Hyperlegible Next Variable", monospace'; g.fillText('SCORE', W - m - 96, m + 132);
    g.textAlign = 'left';
    // caption
    g.fillStyle = '#0d1b34'; g.font = 'italic 700 64px Georgia, serif'; g.textBaseline = 'alphabetic';
    g.fillText('A postcard from', m + 4, PH + 90);
    g.fillStyle = '#0047AB'; g.fillText('my Malaysian street', m + 4, PH + 164);
    g.fillStyle = '#0d1b34'; g.font = '700 30px "Atkinson Hyperlegible Next Variable", monospace';
    g.fillText(tierOf(score).toUpperCase(), m + 4, PH + 222);
    const facts = [];
    facts.push(`${st.cars}+${st.cars} car lanes`);
    if (st.bus) facts.push('bus lane'); if (st.moto) facts.push('motorbike lane'); if (st.bike) facts.push('bike track');
    if (st.tunnel) facts.push('moto tunnel'); if (st.stops) facts.push(`${st.stops} island stop${st.stops > 1 ? 's' : ''}`);
    if (st.lrt) facts.push('LRT');
    g.fillStyle = '#526275'; g.font = '500 28px Inter, system-ui, sans-serif';
    let line = '', y = PH + 276;
    for (const f of facts) {
      const t = line ? `${line} · ${f}` : f;
      if (g.measureText(t).width > W - m * 2 - 8) { g.fillText(line, m + 4, y); y += 40; line = f; } else line = t;
    }
    if (line) g.fillText(line, m + 4, y);
    g.fillStyle = '#0047AB'; g.font = '700 24px "Atkinson Hyperlegible Next Variable", monospace';
    g.fillText('JALAN KITA · 36.0 M STREET STUDIO · illustrative model', m + 4, H - 40);
    c.toBlob(async (blob) => {
      const file = blob && new File([blob], 'jalan-kita-postcard.jpg', { type: 'image/jpeg' });
      try {
        if (file && navigator.canShare && navigator.canShare({ files: [file] })) {
          await navigator.share({ files: [file], title: 'A postcard from my Malaysian street' });
          toast('Postcard shared');
          return;
        }
      } catch (e) { if (e && e.name === 'AbortError') return; }
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'jalan-kita-postcard.jpg';
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 4000);
      toast('Postcard saved (1080×1350)');
    }, 'image/jpeg', 0.9);
  }
  if (btn) btn.addEventListener('click', make);
  return { make, destroy() {} };
}
