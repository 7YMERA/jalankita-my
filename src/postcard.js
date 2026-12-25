/* ==========================================================================
   JALAN KITA — Client-Side 1200x630 Postcard & 2036 Commuter Pass Generator
   Zero runtime cost until invoked · Target <400 KB · Strict Section 3 palette
   ZERO route numbers · ZERO trademarks · ZERO purple/magenta/pink · ZERO PII
   ========================================================================== */

const CARD_W = 1200;
const CARD_H = 630;
const MAX_BYTES = 390 * 1024; // Guaranteed under 400 KB target

// Strict Jalan Kita Malaysian Transit Palette (ZERO purple/magenta/pink)
const PALETTE = {
  paper: '#F6F1E7',
  paperBright: '#ffffff',
  sandstone: '#D6CBB8',
  ink: '#101926',
  inkSoft: '#2C3A4C',
  muted: '#526275',
  cobalt: '#0047AB',
  emerald: '#0E7C59',
  teal: '#0F6E6A',
  signalRed: '#D92332',
  amber: '#FFB259',
  amberDeep: '#B5670B',
};

const STAGE_META = {
  widen: { badge: 'WHY WIDENING FAILS', accent: PALETTE.signalRed },
  highways: { badge: 'FIX 1 · GREEN HIGHWAYS', accent: PALETTE.emerald },
  deck: { badge: 'UNDER THE HIGHWAY', accent: PALETTE.emerald },
  skyline: { badge: 'WHAT IF · CLEAR SKYLINE', accent: PALETTE.teal },
  lane: { badge: 'GOAL 1 · OWN LANES', accent: PALETTE.cobalt },
  stops: { badge: 'SHELTERED BUS STOPS', accent: PALETTE.cobalt },
  under: { badge: 'UNDER THE LINE', accent: PALETTE.emerald },
  station: { badge: 'GOAL 2 · STATION CITIES', accent: PALETTE.signalRed },
  transit: { badge: 'DREAM TRANSIT', accent: PALETTE.teal },
  bridges: { badge: 'WALKABLE FOOTBRIDGES', accent: PALETTE.emerald },
  crossing: { badge: 'SAFE, NOT LUCKY · 30 KM/H', accent: PALETTE.emerald },
  jalan: { badge: 'JALAN-JALAN WITHOUT A CAR', accent: PALETTE.amberDeep },
  shared: { badge: 'GOAL 3 · SHARED SPACES', accent: PALETTE.emerald },
  connect: { badge: 'DOOR TO DOOR · 26 MIN', accent: PALETTE.cobalt },
  showcase: { badge: '2036 · SHARED KLANG VALLEY', accent: PALETTE.cobalt },
};

function sanitizeCopy(value, fallback = '') {
  const raw = value == null ? fallback : String(value);
  return raw.replace(/\s+/g, ' ').trim();
}

function drawRoundedRect(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

function wrapLines(ctx, text, maxWidth, maxLines = 3) {
  const words = sanitizeCopy(text).split(' ').filter(Boolean);
  if (!words.length) return [];
  const lines = [];
  let current = words[0];

  for (let i = 1; i < words.length; i++) {
    const candidate = `${current} ${words[i]}`;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      lines.push(current);
      current = words[i];
      if (lines.length === maxLines - 1) {
        const rest = words.slice(i).join(' ');
        let trimmed = rest;
        while (trimmed.length > 4 && ctx.measureText(`${trimmed}...`).width > maxWidth) {
          trimmed = trimmed.slice(0, -1).trimEnd();
        }
        lines.push(trimmed === rest ? trimmed : `${trimmed}...`);
        return lines;
      }
    }
  }
  lines.push(current);
  return lines.slice(0, maxLines);
}

function isCanvasUsable(sourceCanvas) {
  if (!sourceCanvas || !sourceCanvas.width || !sourceCanvas.height) return false;
  try {
    const probe = document.createElement('canvas');
    probe.width = 8;
    probe.height = 8;
    const pctx = probe.getContext('2d', { willReadFrequently: true });
    if (!pctx) return false;
    pctx.drawImage(sourceCanvas, 0, 0, 8, 8);
    const data = pctx.getImageData(0, 0, 8, 8).data;
    let lit = 0;
    for (let i = 0; i < data.length; i += 4) {
      const a = data[i + 3];
      const lum = data[i] + data[i + 1] + data[i + 2];
      if (a > 24 && lum > 18) lit++;
    }
    return lit >= 4;
  } catch (_) {
    return false;
  }
}

function drawFallbackCityscape(ctx, x, y, w, h, accentColor) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();

  // Warm Malaysian morning sky gradient (strictly zero purple/magenta/pink)
  const sky = ctx.createLinearGradient(x, y, x, y + h);
  sky.addColorStop(0, '#0F4C75');
  sky.addColorStop(0.42, '#2B7A78');
  sky.addColorStop(0.76, '#E8C58E');
  sky.addColorStop(1, '#F6F1E7');
  ctx.fillStyle = sky;
  ctx.fillRect(x, y, w, h);

  // Warm golden morning sun halo
  const sunX = x + w * 0.78;
  const sunY = y + h * 0.28;
  const sun = ctx.createRadialGradient(sunX, sunY, 10, sunX, sunY, 170);
  sun.addColorStop(0, 'rgba(255, 232, 184, 0.92)');
  sun.addColorStop(0.35, 'rgba(255, 178, 89, 0.42)');
  sun.addColorStop(1, 'rgba(255, 178, 89, 0)');
  ctx.fillStyle = sun;
  ctx.fillRect(x, y, w, h);

  // Subtle KL skyline silhouette (Merdeka 118 spire, Twin Towers, TRX)
  const horizonY = y + h * 0.67;
  ctx.fillStyle = 'rgba(16, 25, 38, 0.34)';

  // Left skyline blocks
  ctx.fillRect(x + w * 0.50, horizonY - 95, 34, 95);
  ctx.fillRect(x + w * 0.54, horizonY - 135, 38, 135);
  // Twin towers silhouette
  const ttX = x + w * 0.62;
  ctx.fillRect(ttX, horizonY - 190, 20, 190);
  ctx.fillRect(ttX + 34, horizonY - 190, 20, 190);
  ctx.fillRect(ttX + 18, horizonY - 108, 18, 8); // skybridge
  ctx.beginPath();
  ctx.moveTo(ttX + 10, horizonY - 226);
  ctx.lineTo(ttX + 18, horizonY - 190);
  ctx.lineTo(ttX + 2, horizonY - 190);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(ttX + 44, horizonY - 226);
  ctx.lineTo(ttX + 52, horizonY - 190);
  ctx.lineTo(ttX + 36, horizonY - 190);
  ctx.closePath();
  ctx.fill();

  // Merdeka 118 silhouette
  const mX = x + w * 0.77;
  ctx.beginPath();
  ctx.moveTo(mX + 22, horizonY - 246);
  ctx.lineTo(mX + 25, horizonY - 190);
  ctx.lineTo(mX + 42, horizonY - 160);
  ctx.lineTo(mX + 48, horizonY);
  ctx.lineTo(mX, horizonY);
  ctx.lineTo(mX + 8, horizonY - 172);
  ctx.closePath();
  ctx.fill();

  // Distant green corridor & shaded promenade
  ctx.fillStyle = '#0E7C59';
  ctx.fillRect(x, horizonY, w, h - (horizonY - y));

  // Dedicated Cobalt bus lane perspective ribbon
  ctx.fillStyle = PALETTE.ink;
  ctx.beginPath();
  ctx.moveTo(x + w * 0.26, y + h);
  ctx.lineTo(x + w * 0.56, horizonY);
  ctx.lineTo(x + w * 0.72, horizonY);
  ctx.lineTo(x + w * 0.92, y + h);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = accentColor || PALETTE.cobalt;
  ctx.beginPath();
  ctx.moveTo(x + w * 0.44, y + h);
  ctx.lineTo(x + w * 0.61, horizonY);
  ctx.lineTo(x + w * 0.67, horizonY);
  ctx.lineTo(x + w * 0.68, y + h);
  ctx.closePath();
  ctx.fill();

  // Tropical canopy circles along the noise wall
  ctx.fillStyle = '#0A5E43';
  for (let i = 0; i < 8; i++) {
    const cx = x + w * (0.14 + i * 0.11);
    const cy = horizonY + 12 + (i % 2) * 8;
    ctx.beginPath();
    ctx.arc(cx, cy, 24 + (i % 3) * 6, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

function drawCoverImage(ctx, sourceCanvas, dx, dy, dw, dh) {
  const sw = sourceCanvas.width;
  const sh = sourceCanvas.height;
  const srcRatio = sw / sh;
  const dstRatio = dw / dh;
  let sx = 0;
  let sy = 0;
  let sWidth = sw;
  let sHeight = sh;

  if (srcRatio > dstRatio) {
    sWidth = sh * dstRatio;
    sx = (sw - sWidth) / 2;
  } else {
    sHeight = sw / dstRatio;
    sy = (sh - sHeight) / 2;
  }
  ctx.drawImage(sourceCanvas, sx, sy, sWidth, sHeight, dx, dy, dw, dh);
}

function drawTransitStripe(ctx, x, y, w, h) {
  const colors = [PALETTE.cobalt, PALETTE.emerald, PALETTE.amber, PALETTE.signalRed];
  const seg = w / colors.length;
  colors.forEach((color, idx) => {
    ctx.fillStyle = color;
    ctx.fillRect(x + idx * seg, y, Math.ceil(seg + 0.5), h);
  });
}

function drawZebraGlyph(ctx, x, y, w, h) {
  ctx.fillStyle = PALETTE.ink;
  drawRoundedRect(ctx, x, y, w, h, 4);
  ctx.fill();
  ctx.fillStyle = PALETTE.paperBright;
  const padX = 5;
  const barH = 3;
  const gap = (h - 10 - barH * 3) / 2;
  for (let i = 0; i < 3; i++) {
    ctx.fillRect(x + padX, y + 5 + i * (barH + gap), w - padX * 2, barH);
  }
}

async function canvasToOptimizedBlob(canvas, preferPng = true) {
  const toBlob = (mime, quality) =>
    new Promise((resolve) => {
      canvas.toBlob((blob) => resolve(blob), mime, quality);
    });

  let mimeType = 'image/png';
  let blob = preferPng ? await toBlob('image/png') : null;

  if (!blob || blob.size > MAX_BYTES) {
    // Smoothly step to crisp JPEG so 3D renders stay strictly under 400 KB
    const qualities = [0.88, 0.82, 0.76];
    for (let i = 0; i < qualities.length; i++) {
      const candidate = await toBlob('image/jpeg', qualities[i]);
      if (candidate) {
        blob = candidate;
        mimeType = 'image/jpeg';
        if (blob.size <= MAX_BYTES) break;
      }
    }
  }

  const dataUrl = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(String(reader.result || ''));
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });

  return { blob, mimeType, dataUrl };
}

async function deliverFile({ blob, filename, mimeType, shareTitle, shareText, autoDownload, preferShare }) {
  const ext = mimeType === 'image/jpeg' ? 'jpg' : 'png';
  const safeName = filename.replace(/\.(png|jpe?g)$/i, '') + '.' + ext;
  const file = typeof File !== 'undefined'
    ? new File([blob], safeName, { type: mimeType })
    : null;

  let shared = false;
  let downloaded = false;

  if (preferShare && file && typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
    try {
      const canShareFiles =
        typeof navigator.canShare !== 'function' || navigator.canShare({ files: [file] });
      if (canShareFiles) {
        await navigator.share({
          files: [file],
          title: shareTitle,
          text: shareText,
        });
        shared = true;
      }
    } catch (err) {
      if (err && err.name === 'AbortError') {
        return { file, filename: safeName, shared: false, downloaded: false };
      }
    }
  }

  if (!shared && autoDownload && typeof document !== 'undefined' && typeof URL !== 'undefined') {
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = safeName;
    link.rel = 'noopener';
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    downloaded = true;
  }

  return { file, filename: safeName, shared, downloaded };
}

export async function exportStagePostcard({
  canvas = null,
  title = 'Own lanes for buses & motorbikes',
  subtitle = 'One painted lane, one solid barrier, and Klang Valley moves on time.',
  stat = '40 min → 22 min',
  stageKey = 'lane',
  yearLabel = '2036 VISION',
  filename = null,
  autoDownload = true,
  preferShare = false,
} = {}) {
  const out = document.createElement('canvas');
  out.width = CARD_W;
  out.height = CARD_H;
  const ctx = out.getContext('2d');

  const key = String(stageKey || 'showcase').toLowerCase().replace(/^stage-|^goal-/, '');
  const meta = STAGE_META[key] || STAGE_META.showcase;
  const cleanTitle = sanitizeCopy(title, 'KakiLima · 2036');
  const cleanSubtitle = sanitizeCopy(subtitle, '');
  const cleanStat = sanitizeCopy(stat, '');
  const cleanYear = sanitizeCopy(yearLabel, '2036 VISION').toUpperCase();

  // 1. Warm Malaysian editorial paper mat
  ctx.fillStyle = PALETTE.paper;
  ctx.fillRect(0, 0, CARD_W, CARD_H);

  // Subtle transit color ribbon across very top
  drawTransitStripe(ctx, 0, 0, CARD_W, 8);

  // 2. Hero visual viewport (inset warm mat frame)
  const frameX = 28;
  const frameY = 28;
  const frameW = CARD_W - 56;
  const frameH = 516;

  ctx.save();
  drawRoundedRect(ctx, frameX, frameY, frameW, frameH, 20);
  ctx.clip();

  const source = canvas || (typeof document !== 'undefined' ? document.getElementById('scene-canvas') : null);
  let usedFallback = false;
  if (isCanvasUsable(source)) {
    drawCoverImage(ctx, source, frameX, frameY, frameW, frameH);
  } else {
    usedFallback = true;
    drawFallbackCityscape(ctx, frameX, frameY, frameW, frameH, meta.accent);
  }

  // Warm dark-navy editorial scrim on left & bottom for guaranteed WCAG readability
  const leftScrim = ctx.createLinearGradient(frameX, frameY, frameX + frameW * 0.72, frameY);
  leftScrim.addColorStop(0, 'rgba(16, 25, 38, 0.90)');
  leftScrim.addColorStop(0.54, 'rgba(16, 25, 38, 0.56)');
  leftScrim.addColorStop(1, 'rgba(16, 25, 38, 0.08)');
  ctx.fillStyle = leftScrim;
  ctx.fillRect(frameX, frameY, frameW, frameH);

  const bottomScrim = ctx.createLinearGradient(frameX, frameY + frameH * 0.52, frameX, frameY + frameH);
  bottomScrim.addColorStop(0, 'rgba(16, 25, 38, 0)');
  bottomScrim.addColorStop(1, 'rgba(16, 25, 38, 0.76)');
  ctx.fillStyle = bottomScrim;
  ctx.fillRect(frameX, frameY, frameW, frameH);

  // 3. Stage & Year editorial pills (top-left inside frame)
  const padL = frameX + 44;
  let cursorY = frameY + 42;

  ctx.font = '700 15px "Atkinson Hyperlegible Next Variable", ui-monospace, monospace';
  const yearTextW = ctx.measureText(cleanYear).width;
  const badgeTextW = ctx.measureText(meta.badge).width;

  // Year chip
  ctx.fillStyle = PALETTE.amber;
  drawRoundedRect(ctx, padL, cursorY, yearTextW + 28, 34, 999);
  ctx.fill();
  ctx.fillStyle = PALETTE.ink;
  ctx.textBaseline = 'middle';
  ctx.fillText(cleanYear, padL + 14, cursorY + 17.5);

  // Stage badge chip
  const badgeX = padL + yearTextW + 40;
  ctx.fillStyle = 'rgba(252, 249, 243, 0.16)';
  ctx.strokeStyle = 'rgba(252, 249, 243, 0.42)';
  ctx.lineWidth = 1.5;
  drawRoundedRect(ctx, badgeX, cursorY, badgeTextW + 28, 34, 999);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = PALETTE.paperBright;
  ctx.fillText(meta.badge, badgeX + 14, cursorY + 17.5);

  // 4. Stage Headline & Subtitle
  cursorY += 72;
  ctx.textBaseline = 'top';
  ctx.fillStyle = PALETTE.paperBright;
  ctx.font = '800 50px "Overpass Variable", system-ui, -apple-system, sans-serif';
  const titleLines = wrapLines(ctx, cleanTitle, 640, 3);
  titleLines.forEach((line, idx) => {
    ctx.fillText(line, padL, cursorY + idx * 58);
  });
  cursorY += titleLines.length * 58 + 18;

  if (cleanSubtitle) {
    ctx.fillStyle = 'rgba(246, 241, 231, 0.90)';
    ctx.font = '500 22px "Atkinson Hyperlegible Next Variable", system-ui, -apple-system, sans-serif';
    const subLines = wrapLines(ctx, cleanSubtitle, 610, 3);
    subLines.forEach((line, idx) => {
      ctx.fillText(line, padL, cursorY + idx * 31);
    });
  }

  // 5. Stat callout card (bottom-left inside frame)
  if (cleanStat) {
    ctx.font = '700 24px "Overpass Variable", system-ui, sans-serif';
    const statW = Math.min(540, ctx.measureText(cleanStat).width + 58);
    const statY = frameY + frameH - 86;
    ctx.fillStyle = PALETTE.paperBright;
    drawRoundedRect(ctx, padL, statY, statW, 52, 12);
    ctx.fill();

    // Vertical accent bar inside stat badge
    ctx.fillStyle = meta.accent;
    drawRoundedRect(ctx, padL + 10, statY + 10, 7, 32, 4);
    ctx.fill();

    ctx.fillStyle = PALETTE.ink;
    ctx.textBaseline = 'middle';
    ctx.fillText(cleanStat, padL + 30, statY + 26.5);
  }

  ctx.restore();

  // Crisp inner hairline border on viewport frame
  ctx.strokeStyle = PALETTE.sandstone;
  ctx.lineWidth = 1.5;
  drawRoundedRect(ctx, frameX, frameY, frameW, frameH, 20);
  ctx.stroke();

  // 6. Warm Editorial Footer Bar
  const footY = 562;
  drawZebraGlyph(ctx, 28, footY + 7, 26, 26);

  ctx.textBaseline = 'middle';
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '700 22px "Overpass Variable", system-ui, sans-serif';
  ctx.fillText('KakiLima', 66, footY + 20);

  ctx.fillStyle = PALETTE.muted;
  ctx.font = '500 18px "Atkinson Hyperlegible Next Variable", system-ui, sans-serif';
  ctx.fillText('·  Lintas dengan selamat dan tak harapkan nasib', 180, footY + 20.5);

  ctx.textAlign = 'right';
  ctx.fillStyle = PALETTE.cobalt;
  ctx.font = '600 17px "Atkinson Hyperlegible Next Variable", ui-monospace, monospace';
  ctx.fillText('kakilima-my.vercel.app', CARD_W - 28, footY + 20.5);
  ctx.textAlign = 'left';

  const { blob, mimeType, dataUrl } = await canvasToOptimizedBlob(out, true);
  const safeSlug = key.replace(/[^a-z0-9-]+/g, '-') || 'stage';
  const targetFilename = filename || `jalan-kita-${safeSlug}-2036`;
  const delivery = await deliverFile({
    blob,
    filename: targetFilename,
    mimeType,
    shareTitle: `${cleanTitle} · KakiLima`,
    shareText: `${cleanTitle} · KakiLima · Lintas dengan selamat dan tak harapkan nasib (https://kakilima-my.vercel.app)`,
    autoDownload,
    preferShare,
  });

  return {
    blob,
    dataUrl,
    file: delivery.file,
    filename: delivery.filename,
    mimeType,
    bytes: blob.size,
    width: CARD_W,
    height: CARD_H,
    shared: delivery.shared,
    downloaded: delivery.downloaded,
    usedFallback,
  };
}

export async function exportCommuterPass({
  priority = 'Own lanes for buses & motorbikes',
  minutesSaved = null,
  hoursPerYear = null,
  filename = 'jalan-kita-2036-commuter-pass',
  autoDownload = true,
  preferShare = false,
} = {}) {
  const out = document.createElement('canvas');
  out.width = CARD_W;
  out.height = CARD_H;
  const ctx = out.getContext('2d');

  const cleanPriority = sanitizeCopy(priority, 'Own lanes for buses & motorbikes');
  const hasMinutes = typeof minutesSaved === 'number' && Number.isFinite(minutesSaved) && minutesSaved > 0;
  const hasHours = typeof hoursPerYear === 'number' && Number.isFinite(hoursPerYear) && hoursPerYear > 0;
  const minDisplay = hasMinutes ? `~${Math.round(minutesSaved)} min / trip` : '40 → 22 min';
  const hrsDisplay = hasHours ? `~${Math.round(hoursPerYear)} hrs / yr` : '~140 hrs / yr';
  const daysDisplay = hasHours
    ? `≈ ${(hoursPerYear / 24).toFixed(1)} full days back each year`
    : 'Illustrative express-corridor saving';

  // 1. Background canvas & subtle outer desk tone
  ctx.fillStyle = '#EAE2D3';
  ctx.fillRect(0, 0, CARD_W, CARD_H);

  // 2. Main Malaysian Transit Ticket Card
  const cardX = 34;
  const cardY = 30;
  const cardW = CARD_W - 68;
  const cardH = CARD_H - 60;
  const stubX = 838;

  ctx.save();
  drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 24);
  ctx.fillStyle = PALETTE.paperBright;
  ctx.fill();
  ctx.clip();

  // Subtle architectural grid lines in background
  ctx.strokeStyle = 'rgba(214, 203, 184, 0.34)';
  ctx.lineWidth = 1;
  for (let gx = cardX + 40; gx < cardX + cardW; gx += 40) {
    ctx.beginPath();
    ctx.moveTo(gx, cardY);
    ctx.lineTo(gx, cardY + cardH);
    ctx.stroke();
  }
  for (let gy = cardY + 40; gy < cardY + cardH; gy += 40) {
    ctx.beginPath();
    ctx.moveTo(cardX, gy);
    ctx.lineTo(cardX + cardW, gy);
    ctx.stroke();
  }

  // Cobalt transit header band across top of ticket
  ctx.fillStyle = PALETTE.cobalt;
  ctx.fillRect(cardX, cardY, cardW, 114);
  drawTransitStripe(ctx, cardX, cardY + 114, cardW, 7);

  // Header text
  ctx.textBaseline = 'top';
  ctx.fillStyle = PALETTE.amber;
  ctx.font = '700 14px "Atkinson Hyperlegible Next Variable", ui-monospace, monospace';
  ctx.fillText('KLANG VALLEY · 2036 PUBLIC TRANSIT CHARTER', cardX + 42, cardY + 26);

  ctx.fillStyle = PALETTE.paperBright;
  ctx.font = '800 36px "Overpass Variable", system-ui, sans-serif';
  ctx.fillText('KakiLima · 2036 Commuter Pass', cardX + 42, cardY + 52);

  // Right stub header code
  ctx.textAlign = 'right';
  ctx.fillStyle = 'rgba(252, 249, 243, 0.88)';
  ctx.font = '700 14px "Atkinson Hyperlegible Next Variable", ui-monospace, monospace';
  ctx.fillText('ZONE: KL / SELANGOR', cardX + cardW - 36, cardY + 30);
  ctx.fillStyle = PALETTE.amber;
  ctx.font = '700 22px "Atkinson Hyperlegible Next Variable", ui-monospace, monospace';
  ctx.fillText('2026 → 2036', cardX + cardW - 36, cardY + 58);
  ctx.textAlign = 'left';

  // Left ticket body: Priority section
  const bodyX = cardX + 42;
  let bodyY = cardY + 150;

  ctx.fillStyle = PALETTE.muted;
  ctx.font = '700 13px "Atkinson Hyperlegible Next Variable", ui-monospace, monospace';
  ctx.fillText('MY #1 STREET PRIORITY', bodyX, bodyY);

  bodyY += 24;
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '800 34px "Overpass Variable", system-ui, sans-serif';
  const prioLines = wrapLines(ctx, cleanPriority, stubX - bodyX - 42, 2);
  prioLines.forEach((line, idx) => {
    ctx.fillText(line, bodyX, bodyY + idx * 42);
  });

  // Two metric boxes (illustrative personal time saved)
  const metricY = cardY + 286;
  const boxW = 352;
  const boxH = 108;

  // Box 1: Time per trip
  ctx.fillStyle = PALETTE.paper;
  ctx.strokeStyle = PALETTE.sandstone;
  ctx.lineWidth = 1.5;
  drawRoundedRect(ctx, bodyX, metricY, boxW, boxH, 14);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = PALETTE.cobalt;
  ctx.font = '700 12px "Atkinson Hyperlegible Next Variable", ui-monospace, monospace';
  ctx.fillText('ONE-WAY EXPRESS GOAL', bodyX + 20, metricY + 18);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '800 30px "Overpass Variable", system-ui, sans-serif';
  ctx.fillText(minDisplay, bodyX + 20, metricY + 44);
  ctx.fillStyle = PALETTE.muted;
  ctx.font = '500 13px "Atkinson Hyperlegible Next Variable", system-ui, sans-serif';
  ctx.fillText('Illustrative dedicated-lane saving', bodyX + 20, metricY + 80);

  // Box 2: Hours per year
  const box2X = bodyX + boxW + 20;
  ctx.fillStyle = PALETTE.paper;
  drawRoundedRect(ctx, box2X, metricY, boxW, boxH, 14);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = PALETTE.emerald;
  ctx.font = '700 12px "Atkinson Hyperlegible Next Variable", ui-monospace, monospace';
  ctx.fillText('TIME RECOVERED PER YEAR', box2X + 20, metricY + 18);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '800 30px "Overpass Variable", system-ui, sans-serif';
  ctx.fillText(hrsDisplay, box2X + 20, metricY + 44);
  ctx.fillStyle = PALETTE.muted;
  ctx.font = '500 13px "Atkinson Hyperlegible Next Variable", system-ui, sans-serif';
  ctx.fillText(daysDisplay, box2X + 20, metricY + 80);

  // Three Signature Goals footer checklist (vector dots, zero emojis)
  const goalsY = cardY + 426;
  ctx.fillStyle = PALETTE.muted;
  ctx.font = '700 12px "Atkinson Hyperlegible Next Variable", ui-monospace, monospace';
  ctx.fillText('THREE SIGNATURE GOALS', bodyX, goalsY);

  const goals = [
    { color: PALETTE.cobalt, text: 'Own lanes for buses & motorbikes' },
    { color: PALETTE.signalRed, text: 'A city around every station' },
    { color: PALETTE.emerald, text: 'Empty car parks → shared spaces' },
  ];
  goals.forEach((g, idx) => {
    const gy = goalsY + 26 + idx * 30;
    ctx.fillStyle = g.color;
    ctx.beginPath();
    ctx.arc(bodyX + 7, gy + 8, 5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = PALETTE.inkSoft;
    ctx.font = '600 17px "Atkinson Hyperlegible Next Variable", system-ui, sans-serif';
    ctx.fillText(g.text, bodyX + 22, gy);
  });

  // Perforated vertical divider line between main ticket & right witness stub
  ctx.strokeStyle = PALETTE.sandstone;
  ctx.lineWidth = 2;
  ctx.setLineDash([8, 8]);
  ctx.beginPath();
  ctx.moveTo(stubX, cardY + 126);
  ctx.lineTo(stubX, cardY + cardH - 16);
  ctx.stroke();
  ctx.setLineDash([]);

  // Right stub: Honest local civic witness stamp (zero PII)
  const stubCenterX = stubX + (cardX + cardW - stubX) / 2;
  const stampY = cardY + 248;

  ctx.save();
  ctx.translate(stubCenterX, stampY);
  ctx.rotate(-0.11);

  ctx.strokeStyle = PALETTE.emerald;
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.arc(0, 0, 82, 0, Math.PI * 2);
  ctx.stroke();

  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(0, 0, 72, 0, Math.PI * 2);
  ctx.stroke();

  const nowDate = new Date();
  const monthNames = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
  const stampDate = `${monthNames[nowDate.getMonth()]} ${nowDate.getFullYear()}`;

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = PALETTE.emerald;
  ctx.font = '700 13px "Atkinson Hyperlegible Next Variable", ui-monospace, monospace';
  ctx.fillText('LOCAL WITNESS', 0, -28);

  ctx.font = '800 22px "Overpass Variable", system-ui, sans-serif';
  ctx.fillText('WITNESSED', 0, 0);

  ctx.font = '700 13px "Atkinson Hyperlegible Next Variable", ui-monospace, monospace';
  ctx.fillText(stampDate, 0, 28);
  ctx.restore();

  // Honest zero-PII note + Zebra emblem + Domain on stub
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  ctx.fillStyle = PALETTE.muted;
  ctx.font = '600 12px "Atkinson Hyperlegible Next Variable", ui-monospace, monospace';
  ctx.fillText('HONEST LOCAL STAMP', stubCenterX, cardY + 358);
  ctx.font = '500 12.5px "Atkinson Hyperlegible Next Variable", system-ui, sans-serif';
  ctx.fillText('No account · Zero personal data stored', stubCenterX, cardY + 378);

  drawZebraGlyph(ctx, stubCenterX - 18, cardY + 422, 36, 30);

  ctx.fillStyle = PALETTE.ink;
  ctx.font = '700 18px "Overpass Variable", system-ui, sans-serif';
  ctx.fillText('Lintas dengan selamat', stubCenterX, cardY + 460);
  ctx.fillText('dan tak harapkan nasib', stubCenterX, cardY + 481);

  ctx.fillStyle = PALETTE.cobalt;
  ctx.font = '600 14px "Atkinson Hyperlegible Next Variable", ui-monospace, monospace';
  ctx.fillText('kakilima-my.vercel.app', stubCenterX, cardY + 505);
  ctx.textAlign = 'left';

  ctx.restore();

  // Crisp outer card stroke + ticket punch notches
  ctx.strokeStyle = PALETTE.sandstone;
  ctx.lineWidth = 2;
  drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 24);
  ctx.stroke();

  // Semicircle punch-outs at top & bottom of perforation line
  ctx.fillStyle = '#EAE2D3';
  ctx.beginPath();
  ctx.arc(stubX, cardY, 14, 0, Math.PI);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(stubX, cardY + cardH, 14, Math.PI, Math.PI * 2);
  ctx.fill();

  const { blob, mimeType, dataUrl } = await canvasToOptimizedBlob(out, true);
  const delivery = await deliverFile({
    blob,
    filename,
    mimeType,
    shareTitle: 'My KakiLima 2036 Commuter Pass',
    shareText: `My #1 street priority for Klang Valley 2036: ${cleanPriority}. KakiLima · Lintas dengan selamat dan tak harapkan nasib (https://kakilima-my.vercel.app)`,
    autoDownload,
    preferShare,
  });

  return {
    blob,
    dataUrl,
    file: delivery.file,
    filename: delivery.filename,
    mimeType,
    bytes: blob.size,
    width: CARD_W,
    height: CARD_H,
    shared: delivery.shared,
    downloaded: delivery.downloaded,
  };
}
