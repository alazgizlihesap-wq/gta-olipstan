import * as THREE from 'three';
import { BANKNOTE_CATALOG } from '../data/olipstanLore';
import { OliDenom } from '../types/game';

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

function finalizeColorTex(canvas: HTMLCanvasElement, maxAniso: number, repeatX = 1, repeatY = 1): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  if (repeatX !== 1 || repeatY !== 1) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
  }
  tex.needsUpdate = true;
  return tex;
}

function drawStar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  outerR: number,
  innerR: number,
  points = 5,
  rot = -Math.PI / 2
) {
  ctx.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const a = rot + (i * Math.PI) / points;
    const x = cx + Math.cos(a) * r;
    const y = cy + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();
}

export function createOlipstanFlagTexture(maxAniso: number): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 340);
  const stripeH = 340 / 3;

  // Top olive green stripe (#608400)
  ctx.fillStyle = '#608400';
  ctx.fillRect(0, 0, 512, stripeH + 1);

  // Middle white stripe
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, stripeH, 512, stripeH + 1);

  // Bottom olive green stripe
  ctx.fillStyle = '#608400';
  ctx.fillRect(0, stripeH * 2, 512, stripeH + 1);

  // Center black crescent + black 5-pointed star
  const cx = 256;
  const cy = 170;
  ctx.fillStyle = '#080808';
  ctx.beginPath();
  ctx.arc(cx - 4, cy, 44, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(cx + 10, cy, 35, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#080808';
  drawStar(ctx, cx + 36, cy, 13, 5.2, 5, -Math.PI / 2);

  return finalizeColorTex(canvas, maxAniso);
}

export type EmbassyCountryCode = 'SY' | 'JP' | 'TR' | 'US' | 'GB' | 'DE' | 'FR' | 'SA';

/**
 * Olipstan hosts 8 official embassies: SY, JP, TR, US, GB, DE, FR, SA.
 */
export function createEmbassyFlagTexture(code: EmbassyCountryCode, maxAniso: number): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(384, 256);

  if (code === 'SY') {
    // Syrian flag: Red top, White middle with two 5-pointed green stars, Black bottom
    const h3 = 256 / 3;
    ctx.fillStyle = '#ce1126';
    ctx.fillRect(0, 0, 384, h3 + 1);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, h3, 384, h3 + 1);
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, h3 * 2, 384, h3 + 1);

    ctx.fillStyle = '#007a3d';
    drawStar(ctx, 136, 128, 22, 8.8, 5, -Math.PI / 2);
    drawStar(ctx, 248, 128, 22, 8.8, 5, -Math.PI / 2);
  } else if (code === 'JP') {
    // Japan flag: White field + Crimson circle
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, 384, 256);
    ctx.fillStyle = '#bc002d';
    ctx.beginPath();
    ctx.arc(192, 128, 74, 0, Math.PI * 2);
    ctx.fill();
  } else if (code === 'TR') {
    // Turkish flag: Red field + White crescent & star
    ctx.fillStyle = '#e30a17';
    ctx.fillRect(0, 0, 384, 256);
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(152, 128, 60, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e30a17';
    ctx.beginPath();
    ctx.arc(169, 128, 48, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    drawStar(ctx, 232, 128, 26, 10, 5, -Math.PI / 2);
  } else if (code === 'US') {
    // USA flag: 13 stripes + navy canton with stars
    const sh = 256 / 13;
    for (let i = 0; i < 13; i++) {
      ctx.fillStyle = i % 2 === 0 ? '#b22234' : '#ffffff';
      ctx.fillRect(0, i * sh, 384, sh + 1);
    }
    ctx.fillStyle = '#3c3b6e';
    ctx.fillRect(0, 0, 160, sh * 7 + 1);
    ctx.fillStyle = '#ffffff';
    for (let r = 0; r < 5; r++) {
      for (let c = 0; c < 6; c++) {
        drawStar(ctx, 14 + c * 26, 14 + r * 26, 5.5, 2.2, 5, -Math.PI / 2);
      }
    }
  } else if (code === 'GB') {
    // UK Union Jack
    ctx.fillStyle = '#012169';
    ctx.fillRect(0, 0, 384, 256);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 42;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(384, 256);
    ctx.moveTo(384, 0);
    ctx.lineTo(0, 256);
    ctx.stroke();

    ctx.strokeStyle = '#c8102e';
    ctx.lineWidth = 18;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(384, 256);
    ctx.moveTo(384, 0);
    ctx.lineTo(0, 256);
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(160, 0, 64, 256);
    ctx.fillRect(0, 96, 384, 64);
    ctx.fillStyle = '#c8102e';
    ctx.fillRect(172, 0, 40, 256);
    ctx.fillRect(0, 108, 384, 40);
  } else if (code === 'DE') {
    // Germany flag: Black, Red, Gold horizontal
    const h3 = 256 / 3;
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, 384, h3 + 1);
    ctx.fillStyle = '#dd0000';
    ctx.fillRect(0, h3, 384, h3 + 1);
    ctx.fillStyle = '#ffce00';
    ctx.fillRect(0, h3 * 2, 384, h3 + 1);
  } else if (code === 'FR') {
    // France flag: Blue, White, Red vertical
    const w3 = 384 / 3;
    ctx.fillStyle = '#0055a4';
    ctx.fillRect(0, 0, w3 + 1, 256);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(w3, 0, w3 + 1, 256);
    ctx.fillStyle = '#ef4135';
    ctx.fillRect(w3 * 2, 0, w3 + 1, 256);
  } else {
    // Saudi Arabia flag: Deep green with white emblem + sword
    ctx.fillStyle = '#006c35';
    ctx.fillRect(0, 0, 384, 256);
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.font = 'bold 34px "Noto Sans Arabic", serif';
    ctx.fillText('لا إله إلا الله محمد رسول الله', 192, 114, 310);
    // White saber below calligraphy
    ctx.fillRect(92, 152, 200, 12);
    ctx.fillRect(274, 144, 10, 28);
    ctx.beginPath();
    ctx.moveTo(92, 152);
    ctx.lineTo(70, 158);
    ctx.lineTo(92, 164);
    ctx.closePath();
    ctx.fill();
  }

  return finalizeColorTex(canvas, maxAniso);
}

export function createOliBanknoteTexture(denom: number, maxAniso: number): THREE.CanvasTexture {
  const safeDenom = ([1, 5, 10, 20, 50, 100, 200, 500].includes(denom) ? denom : 100) as OliDenom;
  const meta = BANKNOTE_CATALOG[safeDenom];
  const [canvas, ctx] = makeCanvas(512, 248);

  // Soft parchment base + denomination gradient wash
  const grad = ctx.createLinearGradient(0, 0, 512, 248);
  grad.addColorStop(0, '#f7fee7');
  grad.addColorStop(0.5, '#fefce8');
  grad.addColorStop(1, '#ecfccb');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 248);

  // Subtle geometric guilloche circles & watermark stripes
  ctx.strokeStyle = meta.hexPrimary;
  ctx.globalAlpha = 0.12;
  ctx.lineWidth = 2;
  for (let r = 24; r <= 96; r += 16) {
    ctx.beginPath();
    ctx.arc(388, 128, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = meta.hexSecondary;
  ctx.fillRect(16, 16, 480, 216);
  ctx.globalAlpha = 1;

  // Outer security frame
  ctx.strokeStyle = meta.hexPrimary;
  ctx.lineWidth = 8;
  ctx.strokeRect(8, 8, 496, 232);
  ctx.strokeStyle = meta.hexAccent;
  ctx.lineWidth = 2;
  ctx.strokeRect(16, 16, 480, 216);

  // Header band
  ctx.fillStyle = meta.hexPrimary;
  ctx.fillRect(16, 16, 480, 74);

  // Olipstan mini flag inside left corner
  ctx.fillStyle = '#608400';
  ctx.fillRect(26, 26, 44, 10);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(26, 36, 44, 10);
  ctx.fillStyle = '#608400';
  ctx.fillRect(26, 46, 44, 10);
  ctx.fillStyle = '#09090b';
  ctx.beginPath();
  ctx.arc(46, 41, 3.2, 0, Math.PI * 2);
  ctx.fill();

  // STRICT TRILINGUAL ORDER IN BANKNOTE HEADER:
  // 1. Top: Arabic-script Olipstanca
  ctx.textAlign = 'center';
  ctx.direction = 'rtl';
  ctx.fillStyle = meta.hexAccent;
  ctx.font = 'bold 17px "Noto Sans Arabic", sans-serif';
  ctx.fillText(`مصرف أوليبستان المركزي · ${meta.arUnit}`, 272, 36, 360);

  // 2. Middle: Türkçe
  ctx.direction = 'ltr';
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.fillText(`OLİPSTAN MERKEZ BANKASI · ${meta.trUnit}`, 272, 58, 360);

  // 3. Bottom of Header: English
  ctx.fillStyle = '#e2e8f0';
  ctx.font = '600 12px system-ui, sans-serif';
  ctx.fillText(`CENTRAL BANK OF OLIPSTAN · ${meta.enUnit}`, 272, 78, 360);

  // Denomination centerpiece
  ctx.fillStyle = meta.hexPrimary;
  ctx.font = 'bold 62px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`${safeDenom}`, 28, 152);
  ctx.font = 'bold 26px system-ui, sans-serif';
  ctx.fillText('OLI', 132 + (safeDenom >= 100 ? 32 : safeDenom >= 10 ? 12 : -10), 150);

  // Architectural Motif Box (Trilingual)
  ctx.textAlign = 'right';
  ctx.direction = 'rtl';
  ctx.fillStyle = meta.hexPrimary;
  ctx.font = 'bold 15px "Noto Sans Arabic", sans-serif';
  ctx.fillText(meta.monument.ar, 484, 120, 210);
  ctx.direction = 'ltr';
  ctx.fillStyle = '#1e293b';
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.fillText(meta.monument.tr, 484, 142, 210);
  ctx.fillStyle = '#475569';
  ctx.font = '600 11px system-ui, sans-serif';
  ctx.fillText(meta.monument.en, 484, 160, 210);

  // Footer serial & fixed rate
  ctx.fillStyle = meta.hexSecondary;
  ctx.fillRect(16, 186, 480, 46);
  ctx.textAlign = 'left';
  ctx.fillStyle = meta.hexAccent;
  ctx.font = 'bold 14px monospace';
  ctx.fillText(`${meta.serialPrefix}-2026`, 28, 214);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.fillText(`١ أولي = ١٢ دولار  |  1 OLI = 12 USD ($${safeDenom * 12})`, 484, 214);

  return finalizeColorTex(canvas, maxAniso);
}

export function createSandTexture(maxAniso: number, repeatX = 16, repeatY = 3): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = '#e7c88a';
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1600; i++) {
    const shade = Math.random() > 0.5 ? 'rgba(254,243,199,0.38)' : 'rgba(180,130,68,0.24)';
    ctx.fillStyle = shade;
    ctx.fillRect(Math.random() * 256, Math.random() * 256, 3, 2);
  }
  return finalizeColorTex(canvas, maxAniso, repeatX, repeatY);
}

export function createCobblestoneTexture(maxAniso: number, repeatX = 8, repeatY = 8): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = '#57534e';
  ctx.fillRect(0, 0, 256, 256);
  const rows = 8;
  const cols = 6;
  const w = 256 / cols;
  const h = 256 / rows;
  for (let r = 0; r < rows; r++) {
    const offset = (r % 2) * (w * 0.5);
    for (let c = -1; c <= cols; c++) {
      const tone = 118 + ((r * 17 + c * 31) % 34);
      ctx.fillStyle = `rgb(${tone + 8},${tone},${tone - 10})`;
      ctx.fillRect(c * w + offset + 2, r * h + 2, w - 4, h - 4);
    }
  }
  return finalizeColorTex(canvas, maxAniso, repeatX, repeatY);
}

export function createMarketAwningTexture(
  colorA: string,
  colorB: string,
  maxAniso: number
): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256, 128);
  for (let i = 0; i < 8; i++) {
    ctx.fillStyle = i % 2 === 0 ? colorA : colorB;
    ctx.fillRect(i * 32, 0, 32, 128);
  }
  return finalizeColorTex(canvas, maxAniso);
}

export function createRoadTexture(maxAniso: number, repeatX: number, repeatY: number): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = '#262930';
  ctx.fillRect(0, 0, 256, 256);

  for (let i = 0; i < 1200; i++) {
    const shade = 32 + Math.floor(Math.random() * 20);
    ctx.fillStyle = `rgb(${shade},${shade + 2},${shade + 6})`;
    ctx.fillRect(Math.random() * 256, Math.random() * 256, 2, 2);
  }

  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(6, 0, 4, 256);
  ctx.fillRect(246, 0, 4, 256);

  ctx.fillStyle = '#facc15';
  ctx.fillRect(125, 14, 6, 86);
  ctx.fillRect(125, 142, 6, 86);

  return finalizeColorTex(canvas, maxAniso, repeatX, repeatY);
}

export function createCrosswalkTexture(maxAniso: number): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256, 128);
  ctx.fillStyle = '#262930';
  ctx.fillRect(0, 0, 256, 128);
  ctx.fillStyle = '#f8fafc';
  for (let i = 0; i < 6; i++) {
    ctx.fillRect(14 + i * 40, 10, 24, 108);
  }
  return finalizeColorTex(canvas, maxAniso);
}

export function createRunwayTexture(maxAniso: number): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 1024);
  ctx.fillStyle = '#1f242c';
  ctx.fillRect(0, 0, 512, 1024);

  ctx.fillStyle = '#e2e8f0';
  for (let i = 0; i < 8; i++) {
    ctx.fillRect(36 + i * 56, 24, 34, 74);
    ctx.fillRect(36 + i * 56, 926, 34, 74);
  }

  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 58px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('09', 256, 165);
  ctx.fillText('27', 256, 895);

  for (let y = 200; y < 820; y += 64) {
    ctx.fillRect(248, y, 16, 36);
  }

  ctx.fillRect(16, 16, 8, 992);
  ctx.fillRect(488, 16, 8, 992);

  return finalizeColorTex(canvas, maxAniso);
}

export function createBuildingFacadeTexture(
  baseColor: string,
  windowColor: string,
  cols: number,
  rows: number,
  maxAniso: number
): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256, 512);
  ctx.fillStyle = baseColor;
  ctx.fillRect(0, 0, 256, 512);

  const padX = 256 / cols;
  const padY = 512 / rows;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const lit = Math.random() > 0.28;
      ctx.fillStyle = lit ? windowColor : '#1e293b';
      ctx.fillRect(c * padX + padX * 0.18, r * padY + padY * 0.2, padX * 0.64, padY * 0.6);
    }
  }
  return finalizeColorTex(canvas, maxAniso);
}

/**
 * Mandatory Trilingual Sign Texture:
 * 1. Top: Olipstanca in Arabic script (RTL)
 * 2. Middle: Türkçe
 * 3. Bottom: English
 */
export function createTrilingualSignTexture(
  ar: string,
  tr: string,
  en: string,
  bgColor: string,
  fgColor: string,
  accentColor: string,
  maxAniso: number
): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(640, 240);
  ctx.fillStyle = bgColor;
  ctx.fillRect(0, 0, 640, 240);

  ctx.fillStyle = accentColor;
  ctx.fillRect(0, 0, 640, 12);
  ctx.fillRect(0, 228, 640, 12);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // 1. Top: Arabic-script Olipstanca
  ctx.direction = 'rtl';
  ctx.fillStyle = accentColor;
  ctx.font = 'bold 34px "Noto Sans Arabic", "Segoe UI", Tahoma, sans-serif';
  ctx.fillText(ar, 320, 62, 600);

  // Divider line
  ctx.direction = 'ltr';
  ctx.fillStyle = accentColor;
  ctx.globalAlpha = 0.35;
  ctx.fillRect(48, 100, 544, 2);
  ctx.globalAlpha = 1;

  // 2. Middle: Türkçe
  ctx.fillStyle = fgColor;
  ctx.font = 'bold 32px system-ui, -apple-system, sans-serif';
  ctx.fillText(tr, 320, 136, 600);

  // 3. Bottom: English
  ctx.fillStyle = fgColor;
  ctx.globalAlpha = 0.85;
  ctx.font = '600 22px system-ui, -apple-system, sans-serif';
  ctx.fillText(en, 320, 188, 600);
  ctx.globalAlpha = 1;

  return finalizeColorTex(canvas, maxAniso);
}

/**
 * Legacy-compatible helper that automatically ensures trilingual format when passed 2 strings,
 * upgrading single/double strings cleanly onto the 3-row trilingual layout.
 */
export function createSignTexture(
  title: string,
  subtitle: string,
  bgColor: string,
  fgColor: string,
  accentColor: string,
  maxAniso: number,
  arOverride?: string
): THREE.CanvasTexture {
  const arLine = arOverride || 'مدينة أوليبلي · أوليبستان';
  return createTrilingualSignTexture(arLine, title, subtitle, bgColor, fgColor, accentColor, maxAniso);
}

export function createClockFaceTexture(timeStr: string, highlightMemorial: boolean, maxAniso: number): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(448, 256);
  ctx.fillStyle = highlightMemorial ? '#09090b' : '#0f172a';
  ctx.fillRect(0, 0, 448, 256);

  ctx.strokeStyle = highlightMemorial ? '#f59e0b' : '#84cc16';
  ctx.lineWidth = 8;
  ctx.strokeRect(8, 8, 432, 240);

  ctx.textAlign = 'center';
  // 1. Top: Arabic Olipstanca
  ctx.direction = 'rtl';
  ctx.fillStyle = highlightMemorial ? '#fcd34d' : '#bef264';
  ctx.font = 'bold 23px "Noto Sans Arabic", "Segoe UI", sans-serif';
  ctx.fillText(highlightMemorial ? 'ذكرى ٧ مارس · ساعة السكون' : 'ساعة ميدان أوليبستان الرسمية', 224, 38, 408);

  // Center digital time
  ctx.direction = 'ltr';
  ctx.fillStyle = highlightMemorial ? '#fef3c7' : '#ffffff';
  ctx.font = 'bold 88px monospace';
  ctx.fillText(timeStr, 224, 126);

  // 2. Middle: Turkish
  ctx.fillStyle = highlightMemorial ? '#ffffff' : '#e2e8f0';
  ctx.font = 'bold 20px system-ui, sans-serif';
  ctx.fillText(highlightMemorial ? '7 MART ANMA GÜNÜ · SAYGI DURUŞU' : 'OLİPSTAN MEYDAN SAATİ', 224, 182, 412);

  // 3. Bottom: English
  ctx.fillStyle = highlightMemorial ? '#fbbf24' : '#7dd3fc';
  ctx.font = '600 17px system-ui, sans-serif';
  ctx.fillText(highlightMemorial ? 'MARCH 7 MEMORIAL · MOMENT OF SILENCE' : 'OLIPSTAN CITY SQUARE CLOCK', 224, 218, 412);

  return finalizeColorTex(canvas, maxAniso);
}

export function createOutdoorScreenTexture(
  mode: 'normal' | 'memorial' | 'republic',
  maxAniso: number
): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(768, 360);
  if (mode === 'memorial') {
    ctx.fillStyle = '#07090f';
    ctx.fillRect(0, 0, 768, 360);

    // Subtle olive-gold solemn border
    ctx.strokeStyle = '#d97706';
    ctx.lineWidth = 10;
    ctx.strokeRect(10, 10, 748, 340);
    ctx.strokeStyle = 'rgba(255,255,255,0.16)';
    ctx.lineWidth = 2;
    ctx.strokeRect(24, 24, 720, 312);

    // Small respectful black crescent emblem top-left & top-right
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath();
    ctx.arc(72, 66, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#07090f';
    ctx.beginPath();
    ctx.arc(78, 66, 12.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#fbbf24';
    ctx.font = 'bold 26px monospace';
    ctx.textAlign = 'right';
    ctx.fillText('21:15', 718, 72);

    ctx.textAlign = 'center';
    // 1. Top: Arabic Olipstanca
    ctx.direction = 'rtl';
    ctx.fillStyle = '#fde68a';
    ctx.font = 'bold 36px "Noto Sans Arabic", "Segoe UI", sans-serif';
    ctx.fillText('٧ مارس — الساعة ٢١:١٥ — ذكرى أوليبستان الوطنية', 384, 118, 660);

    // 2. Middle: Türkçe
    ctx.direction = 'ltr';
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 34px system-ui, sans-serif';
    ctx.fillText('7 MART ANMA GÜNÜ · SAAT 21.15 · SAYGI DURUŞU', 384, 198, 680);

    // 3. Bottom: English
    ctx.fillStyle = '#bae6fd';
    ctx.font = '600 26px system-ui, sans-serif';
    ctx.fillText('MARCH 7 MEMORIAL DAY · 21:15 · MOMENT OF SILENCE', 384, 274, 680);
  } else if (mode === 'republic') {
    ctx.fillStyle = '#14532d';
    ctx.fillRect(0, 0, 768, 360);
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 12;
    ctx.strokeRect(10, 10, 748, 340);

    ctx.textAlign = 'center';
    ctx.direction = 'rtl';
    ctx.fillStyle = '#fef08a';
    ctx.font = 'bold 38px sans-serif';
    ctx.fillText('٢٢ مايو عيد جمهورية أوليبستان السعيد', 384, 88);

    ctx.direction = 'ltr';
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 36px sans-serif';
    ctx.fillText('22 MAYIS OLİPSTAN CUMHURİYET BAYRAMI KUTLU OLSUN', 384, 178);

    ctx.fillStyle = '#bef264';
    ctx.font = '600 28px sans-serif';
    ctx.fillText('HAPPY MAY 22 OLIPSTAN REPUBLIC DAY · PARADE & FEST', 384, 265);
  } else {
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, 768, 360);
    ctx.strokeStyle = '#84cc16';
    ctx.lineWidth = 10;
    ctx.strokeRect(10, 10, 748, 340);

    ctx.textAlign = 'center';
    ctx.direction = 'rtl';
    ctx.fillStyle = '#bef264';
    ctx.font = 'bold 38px sans-serif';
    ctx.fillText('أوليبستان نيوز — البث المباشر من قلب أوليبلي', 384, 92);

    ctx.direction = 'ltr';
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 34px sans-serif';
    ctx.fillText('OLİPSTAN NEWS · MİLLİ EKONOMİ: 1 OLI = 12 USD', 384, 182);

    ctx.fillStyle = '#38bdf8';
    ctx.font = '600 26px sans-serif';
    ctx.fillText('WELCOME TO OLIPSTAN · PORT, TRAM, METRO & MUSEUM OPEN', 384, 268);
  }

  return finalizeColorTex(canvas, maxAniso);
}

export function createPitchTexture(maxAniso: number): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 320);
  for (let i = 0; i < 10; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#1e6f33' : '#247f3b';
    ctx.fillRect((i * 512) / 10, 0, 512 / 10 + 1, 320);
  }
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 4;
  ctx.strokeRect(18, 18, 476, 284);
  ctx.beginPath();
  ctx.moveTo(256, 18);
  ctx.lineTo(256, 302);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(256, 160, 44, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeRect(18, 86, 68, 148);
  ctx.strokeRect(426, 86, 68, 148);

  return finalizeColorTex(canvas, maxAniso);
}

export function createPepsiCanTexture(maxAniso: number): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 512);
  const grad = ctx.createLinearGradient(0, 0, 512, 0);
  grad.addColorStop(0, '#0a3a8c');
  grad.addColorStop(0.35, '#1d6ce0');
  grad.addColorStop(0.55, '#0f52ba');
  grad.addColorStop(1, '#082c6e');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  // Brushed aluminum top & bottom rims
  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(0, 0, 512, 26);
  ctx.fillRect(0, 486, 512, 26);

  // Pepsi Globe (Red upper wave, crisp white S-wave, Deep Blue lower wave)
  const cx = 256;
  const cy = 240;
  const r = 108;
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.clip();

  ctx.fillStyle = '#e11d48';
  ctx.fillRect(cx - r, cy - r, r * 2, r * 1.12);

  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(cx - r - 10, cy + 12);
  ctx.bezierCurveTo(cx - 40, cy - 42, cx + 36, cy + 36, cx + r + 10, cy - 28);
  ctx.lineTo(cx + r + 10, cy + 32);
  ctx.bezierCurveTo(cx + 30, cy + 70, cx - 40, cy - 8, cx - r - 10, cy + 48);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#0f3f9e';
  ctx.beginPath();
  ctx.moveTo(cx - r - 10, cy + 48);
  ctx.bezierCurveTo(cx - 40, cy - 8, cx + 30, cy + 70, cx + r + 10, cy + 32);
  ctx.lineTo(cx + r + 10, cy + r + 10);
  ctx.lineTo(cx - r - 10, cy + r + 10);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.stroke();

  // "PEPSI" bold typography
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 54px system-ui, sans-serif';
  ctx.fillText('PEPSI', cx, 414);

  return finalizeColorTex(canvas, maxAniso);
}

export function createPepsiAdBadgeTexture(maxAniso: number): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256, 320);
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, 256, 320);
  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = 10;
  ctx.strokeRect(8, 8, 240, 304);

  ctx.fillStyle = '#1e293b';
  ctx.fillRect(28, 36, 200, 140);

  ctx.fillStyle = '#e2e8f0';
  ctx.textAlign = 'center';
  ctx.font = 'bold 34px system-ui, sans-serif';
  ctx.fillText('PEPSI AD', 128, 122);

  ctx.fillStyle = '#38bdf8';
  ctx.font = '600 18px system-ui, sans-serif';
  ctx.fillText('ORANBOĞA MEYDANI', 128, 232);
  ctx.fillStyle = '#facc15';
  ctx.font = 'bold 16px system-ui, sans-serif';
  ctx.fillText('PEPSİ ROBOTU', 128, 266);

  return finalizeColorTex(canvas, maxAniso);
}

