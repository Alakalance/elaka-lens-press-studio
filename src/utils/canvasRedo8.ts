import {
  isElementActive,
  roundRect,
  truncateText,
} from './canvasHelpers';
import {
  drawBrandLogo,
  drawEditorialTypography,
  drawPhotoArea,
  drawPhotoCredit,
  getUiBodyFontStack,
  overlayPaperGrain,
  type RenderContext,
} from './canvasDrawParts';
import type { ProTemplateResult } from './canvasTemplatesProA';
import type { InfoRowItem } from '../types/studio';

/* ============================================================================
   Redo batch 8 — twelve more bespoke layouts (mosaic tile frame, woodcut
   print, radar sweep, metro map, periodic-table cell, notebook checklist,
   trophy podium, lab flask, rickshaw art, nakshi kantha stitch, jamdani
   weave, tea-stall adda). Each is keyed on its exact designVariant, so
   sibling presets keep the old mould. Every card carries the bottom
   advertisement bar (renderer sponsor dock); no side rails. Reference
   ideas only — nothing copied. All texture/dot placement is deterministic
   (hash-based), never Math.random().
   ============================================================================ */

const BN_DIGITS = '০১২৩৪৫৬৭৮৯';
const toBn = (n: number | string): string =>
  String(n).replace(/[0-9]/g, (d) => BN_DIGITS[Number(d)]);
/** Deterministic 0..1 hash for texture placement. */
const hash01 = (i: number, salt = 0): number => {
  let h = (i + 1) * 2654435761 + salt * 40503;
  h = (h ^ (h >> 13)) * 1274126177;
  return ((h ^ (h >> 16)) >>> 0) / 4294967295;
};

export function renderRedo8(
  ctx: CanvasRenderingContext2D,
  rc: RenderContext
): ProTemplateResult | null {
  const { s, W, deckBottom: D, dateText } = rc;
  const variant = s.designVariant || '';
  if (!variant.startsWith('redo8_')) return null;

  const ui = getUiBodyFontStack(s);
  const rows: InfoRowItem[] = (Array.isArray(s.infoRows) ? s.infoRows : []).filter(
    (r) => (r?.label || '').trim() || (r?.value || '').trim()
  );
  const cat = (s.category || '').trim();
  const badge = (s.breakingBadgeText || '').replace(/^[●\s]+/, '').trim();
  const sub = (s.subhead || '').trim();

  const text = (
    str: string,
    x: number,
    y: number,
    font: string,
    color: string,
    align: CanvasTextAlign = 'left',
    maxW?: number
  ) => {
    ctx.save();
    ctx.font = font;
    ctx.fillStyle = color;
    ctx.textAlign = align;
    ctx.textBaseline = 'middle';
    ctx.fillText(maxW ? truncateText(ctx, str, maxW) : str, x, y);
    ctx.restore();
  };
  const pill = (
    str: string,
    x: number,
    y: number,
    bg: string,
    fg: string,
    font = `800 22px ${ui}`,
    align: 'left' | 'center' | 'right' = 'left',
    h = 42
  ): number => {
    ctx.save();
    ctx.font = font;
    const w = ctx.measureText(str).width + 36;
    const px = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
    ctx.fillStyle = bg;
    roundRect(ctx, px, y, w, h, h / 2);
    ctx.fill();
    ctx.fillStyle = fg;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(str, px + w / 2, y + h / 2 + 1);
    ctx.restore();
    return w;
  };
  const logoAt = (x: number, y: number, h: number, light: boolean, right = false, over = false) => {
    if (isElementActive(s, 'logo')) drawBrandLogo(ctx, rc, x, y, h, light, right, over);
  };
  const dateAt = (x: number, y: number, color: string, align: CanvasTextAlign = 'right') => {
    if (isElementActive(s, 'date') && dateText)
      text(dateText, x, y, `600 21px ${ui}`, color, align);
  };
  const credit = (x: number, bottomY: number) => {
    if (isElementActive(s, 'credit') && s.creditPosMode !== 'custom')
      drawPhotoCredit(ctx, rc, x, bottomY);
  };
  const headline = (
    x: number,
    y: number,
    maxW: number,
    maxH: number,
    align: 'left' | 'center',
    color: string,
    highlight: string,
    subColor?: string,
    withSub = false
  ) =>
    drawEditorialTypography(ctx, rc, {
      x,
      y,
      maxW,
      maxH,
      align,
      isLightBg: true,
      overrideTextColor: color,
      overrideHighlightColor: highlight,
      overrideSubColor: subColor || color,
      overrideSubhead: withSub ? undefined : '',
      overrideHighlightStyle: 'color',
      overrideSideBarShow: false,
      anchor: 'top',
    });
  const footLine = (y: number, color: string, ctaColor: string, x = 48) => {
    if (isElementActive(s, 'domain') && (s.domainText || '').trim())
      text(s.domainText.trim(), x, y, '800 22px Inter, sans-serif', color);
    if (isElementActive(s, 'footerCta') && (s.footerCta || '').trim())
      text(s.footerCta.trim(), W - 48, y, `800 22px ${ui}`, ctaColor, 'right', W * 0.55);
  };
  const done = (
    photoRect: { x: number; y: number; w: number; h: number },
    seamY: number | null = null
  ): ProTemplateResult => ({ handled: true, photoRect, seamY });
  const line = (x1: number, y1: number, x2: number, y2: number, color: string, w = 2) => {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = w;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
    ctx.restore();
  };
  const circle = (x: number, y: number, r: number, fill?: string, stroke?: string, w = 2) => {
    ctx.save();
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill();
    }
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = w;
      ctx.stroke();
    }
    ctx.restore();
  };
  const flower = (cx: number, cy: number, r: number, petal: string, core: string, petals = 8) => {
    for (let i = 0; i < petals; i++) {
      const a = (i / petals) * Math.PI * 2;
      circle(cx + Math.cos(a) * r * 0.62, cy + Math.sin(a) * r * 0.62, r * 0.42, petal);
    }
    circle(cx, cy, r * 0.34, core);
  };

  /* 1 · Mosaic tile — glazed tile bands around photo + headline panel */
  if (variant === 'redo8_mosaic') {
    ctx.fillStyle = '#EFE6D2';
    ctx.fillRect(0, 0, W, D);
    const tileCols = ['#0E7490', '#B45309', '#9F2225', '#3F6212', '#1D4ED8', '#C2592B', '#0F766E', '#EAB308'];
    const tile = (x: number, y: number, size: number, i: number) => {
      ctx.fillStyle = tileCols[Math.floor(hash01(i, 8) * tileCols.length)];
      roundRect(ctx, x + 3, y + 3, size - 6, size - 6, 7);
      ctx.fill();
      if (hash01(i, 9) > 0.62) {
        ctx.save();
        ctx.translate(x + size / 2, y + size / 2);
        ctx.rotate(Math.PI / 4);
        ctx.fillStyle = 'rgba(255,251,235,0.85)';
        const d = size * 0.2;
        ctx.fillRect(-d / 2, -d / 2, d, d);
        ctx.restore();
      } else if (hash01(i, 10) > 0.55) {
        circle(x + size / 2, y + size / 2, size * 0.13, 'rgba(255,251,235,0.8)');
      }
    };
    const T = 60;
    let ti = 0;
    for (let x = 0; x < W; x += T) tile(x, 0, T, ti++);
    for (let x = 0; x < W; x += T) tile(x, D - T, T, ti++);
    for (let y = T; y < D - T; y += T) {
      tile(0, y, T, ti++);
      tile(W - T, y, T, ti++);
    }
    logoAt(92, 84, 46, true);
    dateAt(W - 92, 106, '#5B4A2F');
    const px = 92;
    const pw = W - 184;
    const py = 138;
    const ph = Math.round(D * 0.4);
    ctx.fillStyle = '#FFFDF6';
    ctx.fillRect(px - 10, py - 10, pw + 20, ph + 20);
    drawPhotoArea(ctx, rc, px, py, pw, ph, 4, 'hills');
    credit(px + 14, py + ph - 12);
    const panelY = py + ph + 34;
    ctx.fillStyle = '#FFFDF6';
    roundRect(ctx, px - 10, panelY, pw + 20, D - T - panelY - 18, 10);
    ctx.fill();
    pill(badge || cat || 'সংস্কৃতি', W / 2, panelY - 21, '#0E7490', '#FFFFFF', `800 21px ${ui}`, 'center');
    headline(px + 26, panelY + 40, pw - 52, D - T - panelY - 130, 'center', '#263238', '#B45309', '#6B5B3E', true);
    footLine(D - T - 44, '#5B4A2F', '#9F2225', px + 16);
    return done({ x: px, y: py, w: pw, h: ph }, py + ph);
  }

  /* 2 · Woodcut print — carved sun, river and boat, two-colour ink */
  if (variant === 'redo8_woodcut') {
    ctx.fillStyle = '#EFE3C8';
    ctx.fillRect(0, 0, W, D);
    overlayPaperGrain(ctx, s, 0, 0, W, D);
    const ink = '#21312A';
    const rust = '#B44120';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 6;
    ctx.strokeRect(36, 36, W - 72, D - 72);
    ctx.lineWidth = 2;
    ctx.strokeRect(52, 52, W - 104, D - 104);
    logoAt(84, 78, 44, true);
    dateAt(W - 84, 100, ink);
    // carved sun: half-disc with radiating cut lines
    const cx = W / 2;
    const cy = Math.round(D * 0.3);
    circle(cx, cy, 118, rust);
    circle(cx, cy, 88, '#EFE3C8');
    circle(cx, cy, 60, rust);
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      line(
        cx + Math.cos(a) * 132,
        cy + Math.sin(a) * 132,
        cx + Math.cos(a) * (i % 2 ? 168 : 196),
        cy + Math.sin(a) * (i % 2 ? 168 : 196),
        ink,
        i % 2 ? 5 : 8
      );
    }
    // birds as carved chevrons
    [[180, 210], [268, 168], [W - 240, 196], [W - 160, 250]].forEach(([bx, by]) => {
      ctx.save();
      ctx.strokeStyle = ink;
      ctx.lineWidth = 6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(bx - 26, by);
      ctx.quadraticCurveTo(bx - 8, by - 16, bx, by);
      ctx.quadraticCurveTo(bx + 8, by - 16, bx + 26, by);
      ctx.stroke();
      ctx.restore();
    });
    // river: stacked carved wave lines + boat silhouette
    const riverY = cy + 210;
    for (let r = 0; r < 5; r++) {
      ctx.save();
      ctx.strokeStyle = r % 2 ? rust : ink;
      ctx.lineWidth = 7;
      ctx.beginPath();
      for (let x = 90; x <= W - 90; x += 18) {
        const y = riverY + r * 34 + Math.sin((x + r * 60) / 46) * 9;
        if (x === 90) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.restore();
    }
    ctx.fillStyle = ink;
    ctx.beginPath();
    ctx.moveTo(cx - 130, riverY - 26);
    ctx.lineTo(cx + 130, riverY - 26);
    ctx.lineTo(cx + 84, riverY + 16);
    ctx.lineTo(cx - 84, riverY + 16);
    ctx.closePath();
    ctx.fill();
    ctx.fillRect(cx - 5, riverY - 150, 10, 124);
    ctx.beginPath();
    ctx.moveTo(cx + 12, riverY - 148);
    ctx.lineTo(cx + 104, riverY - 34);
    ctx.lineTo(cx + 12, riverY - 34);
    ctx.closePath();
    ctx.fillStyle = '#EFE3C8';
    ctx.fill();
    ctx.strokeStyle = ink;
    ctx.lineWidth = 5;
    ctx.stroke();
    const hy = riverY + 196;
    line(120, hy - 26, W - 120, hy - 26, ink, 5);
    line(120, hy - 16, W - 120, hy - 16, ink, 2);
    headline(110, hy, W - 220, 230, 'center', ink, rust, '#5C4A2E', true);
    const ry = D - 196;
    rows.slice(0, 3).forEach((r, i) => {
      const x = 110 + i * ((W - 220) / 3);
      const w = (W - 220) / 3 - 18;
      ctx.strokeStyle = ink;
      ctx.lineWidth = 3;
      ctx.strokeRect(x, ry, w, 86);
      text(r.label, x + w / 2, ry + 24, `700 20px ${ui}`, rust, 'center', w - 16);
      text(r.value, x + w / 2, ry + 58, `800 25px ${ui}`, ink, 'center', w - 16);
    });
    pill(badge || cat || 'ঐতিহ্য', W / 2, D - 96, ink, '#EFE3C8', `800 20px ${ui}`, 'center', 38);
    footLine(D - 70, ink, rust, 84);
    return done({ x: 90, y: 150, w: W - 180, h: riverY - 120 });
  }

  /* 3 · Radar sweep — dark scope, rings, blips, data readouts */
  if (variant === 'redo8_radar') {
    const bg = ctx.createRadialGradient(W * 0.4, D * 0.42, 80, W * 0.4, D * 0.42, 780);
    bg.addColorStop(0, '#07231A');
    bg.addColorStop(1, '#020B07');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, D);
    const grn = '#4ADE80';
    const dim = 'rgba(74,222,128,0.55)';
    logoAt(48, 44, 46, false);
    dateAt(W - 48, 66, dim);
    pill(badge || cat || 'রাডার আপডেট', 48, 104, 'rgba(74,222,128,0.16)', grn, `800 20px ${ui}`, 'left', 38);
    const cx = 428;
    const cy = Math.round(D * 0.47);
    const R = Math.min(336, D * 0.36);
    // sweep wedge
    ctx.save();
    for (let i = 0; i < 26; i++) {
      const a0 = -0.9 + i * 0.035;
      ctx.fillStyle = `rgba(74,222,128,${(0.02 + i * 0.011).toFixed(3)})`;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, R, a0, a0 + 0.04);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
    [1, 0.75, 0.5, 0.25].forEach((f) =>
      circle(cx, cy, R * f, undefined, f === 1 ? grn : dim, f === 1 ? 3 : 1.6)
    );
    line(cx - R, cy, cx + R, cy, dim, 1.4);
    line(cx, cy - R, cx, cy + R, dim, 1.4);
    line(cx - R * 0.71, cy - R * 0.71, cx + R * 0.71, cy + R * 0.71, 'rgba(74,222,128,0.3)', 1.2);
    line(cx + R * 0.71, cy - R * 0.71, cx - R * 0.71, cy + R * 0.71, 'rgba(74,222,128,0.3)', 1.2);
    for (let i = 0; i < 36; i++) {
      const a = (i / 36) * Math.PI * 2;
      const long = i % 9 === 0;
      line(
        cx + Math.cos(a) * (R - (long ? 20 : 10)),
        cy + Math.sin(a) * (R - (long ? 20 : 10)),
        cx + Math.cos(a) * R,
        cy + Math.sin(a) * R,
        grn,
        long ? 3 : 1.6
      );
    }
    // blips with halo rings
    [[0.52, -2.2, '#FACC15'], [0.78, -0.55, '#F87171'], [0.34, 0.7, grn], [0.66, 1.9, '#FACC15'], [0.88, 2.7, grn]].forEach(
      ([f, a, c]) => {
        const bx = cx + Math.cos(a as number) * R * (f as number);
        const by = cy + Math.sin(a as number) * R * (f as number);
        circle(bx, by, 22, undefined, c as string, 2);
        circle(bx, by, 7, c as string);
      }
    );
    circle(cx, cy, 6, grn);
    text('N', cx, cy - R - 22, '800 22px Inter, sans-serif', grn, 'center');
    text('৫০ কিমি', cx + R * 0.5, cy + 22, `600 18px ${ui}`, dim, 'center');
    text('১০০ কিমি', cx + R * 0.82, cy + 22, `600 18px ${ui}`, dim, 'center');
    // readouts column
    const rx = W - 268;
    text('LIVE DATA', rx, 168, '800 19px Inter, sans-serif', dim);
    rows.slice(0, 3).forEach((r, i) => {
      const y = 196 + i * 128;
      ctx.fillStyle = 'rgba(74,222,128,0.08)';
      roundRect(ctx, rx, y, 220, 108, 10);
      ctx.fill();
      ctx.strokeStyle = 'rgba(74,222,128,0.45)';
      ctx.lineWidth = 1.6;
      roundRect(ctx, rx, y, 220, 108, 10);
      ctx.stroke();
      text(r.label, rx + 18, y + 30, `700 19px ${ui}`, dim, 'left', 188);
      text(r.value, rx + 18, y + 72, `800 30px ${ui}`, '#ECFDF5', 'left', 188);
    });
    if (sub) text(sub, rx, 196 + 3 * 128 + 6, `600 19px ${ui}`, dim, 'left', 220);
    headline(48, D - 238, W - 330, 168, 'left', '#ECFDF5', '#FACC15');
    footLine(D - 44, dim, grn);
    return done({ x: cx - R, y: cy - R, w: R * 2, h: R * 2 });
  }

  /* 4 · Metro map — transit lines, station dots, interchange rings */
  if (variant === 'redo8_metro') {
    ctx.fillStyle = '#F7F5EF';
    ctx.fillRect(0, 0, W, D);
    logoAt(48, 42, 46, true);
    dateAt(W - 48, 64, '#5B6470');
    pill(badge || cat || 'নগর যাতায়াত', 48, 102, '#B91C1C', '#FFFFFF', `800 20px ${ui}`, 'left', 38);
    text('ELAKA METRO', W - 48, 122, '900 24px Inter, sans-serif', '#374151', 'right');
    const mapY = 168;
    const mapH = Math.round(D * 0.44);
    ctx.fillStyle = '#FFFFFF';
    roundRect(ctx, 40, mapY, W - 80, mapH, 16);
    ctx.fill();
    ctx.strokeStyle = '#D8D2C4';
    ctx.lineWidth = 2;
    roundRect(ctx, 40, mapY, W - 80, mapH, 16);
    ctx.stroke();
    // faint street grid
    ctx.save();
    roundRect(ctx, 40, mapY, W - 80, mapH, 16);
    ctx.clip();
    for (let x = 40; x < W - 40; x += 72) line(x, mapY, x, mapY + mapH, 'rgba(55,65,81,0.07)', 8);
    for (let y = mapY; y < mapY + mapH; y += 72) line(40, y, W - 40, y, 'rgba(55,65,81,0.07)', 8);
    // river band
    ctx.strokeStyle = 'rgba(56,150,200,0.35)';
    ctx.lineWidth = 34;
    ctx.beginPath();
    ctx.moveTo(60, mapY + mapH - 30);
    ctx.bezierCurveTo(W * 0.35, mapY + mapH * 0.62, W * 0.6, mapY + mapH * 0.9, W - 60, mapY + mapH * 0.55);
    ctx.stroke();
    ctx.restore();
    const routes: { color: string; pts: [number, number][] }[] = [
      { color: '#C81E1E', pts: [[110, 0.78], [300, 0.78], [470, 0.5], [660, 0.5], [850, 0.26], [970, 0.26]] },
      { color: '#15803D', pts: [[150, 0.16], [150, 0.52], [380, 0.52], [560, 0.78], [820, 0.78]] },
      { color: '#1D4ED8', pts: [[330, 0.1], [520, 0.34], [660, 0.5], [800, 0.66], [960, 0.66]] },
      { color: '#EA8C00', pts: [[90, 0.38], [300, 0.38], [470, 0.5], [700, 0.86], [940, 0.86]] },
    ];
    routes.forEach((route) => {
      ctx.save();
      ctx.strokeStyle = route.color;
      ctx.lineWidth = 13;
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      ctx.beginPath();
      route.pts.forEach(([x, fy], i) => {
        const y = mapY + fy * mapH;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.stroke();
      ctx.restore();
      route.pts.forEach(([x, fy]) => {
        circle(x, mapY + fy * mapH, 11, '#FFFFFF', route.color, 5);
      });
    });
    // interchange rings
    [[470, 0.5], [660, 0.5]].forEach(([x, fy]) => {
      circle(x, mapY + fy * mapH, 19, '#FFFFFF', '#111827', 5);
      circle(x, mapY + fy * mapH, 6, '#111827');
    });
    const stationNames = rows.length
      ? rows.map((r) => r.value)
      : ['মতিঝিল', 'শাহবাগ', 'মিরপুর', 'উত্তরা'];
    const labelPts: [number, number, CanvasTextAlign][] = [
      [110, 0.78, 'left'],
      [470, 0.5, 'center'],
      [660, 0.5, 'center'],
      [970, 0.26, 'right'],
    ];
    labelPts.forEach(([x, fy, align], i) => {
      if (stationNames[i])
        text(stationNames[i], x, mapY + fy * mapH - 34, `800 20px ${ui}`, '#1F2937', align, 200);
    });
    // legend
    const ly = mapY + mapH + 34;
    [['#C81E1E', 'লাল লাইন'], ['#15803D', 'সবুজ লাইন'], ['#1D4ED8', 'নীল লাইন'], ['#EA8C00', 'কমলা লাইন']].forEach(
      ([c, label], i) => {
        const x = 64 + i * 248;
        line(x, ly, x + 44, ly, c, 10);
        text(label, x + 56, ly, `700 20px ${ui}`, '#374151', 'left', 180);
      }
    );
    line(48, ly + 34, W - 48, ly + 34, '#111827', 4);
    headline(48, ly + 56, W - 96, D - ly - 150, 'left', '#111827', '#C81E1E', '#5B6470', true);
    footLine(D - 42, '#5B6470', '#C81E1E');
    return done({ x: 40, y: mapY, w: W - 80, h: mapH });
  }

  /* 5 · Periodic cell — giant element tile as hero, fact rows beside */
  if (variant === 'redo8_periodic') {
    const bg = ctx.createLinearGradient(0, 0, W, D);
    bg.addColorStop(0, '#0F1B26');
    bg.addColorStop(1, '#16283A');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, D);
    // faint mini-cell grid backdrop
    for (let gx = 0; gx < 12; gx++)
      for (let gy = 0; gy < 11; gy++) {
        ctx.strokeStyle = 'rgba(148,197,255,0.09)';
        ctx.lineWidth = 1.4;
        ctx.strokeRect(28 + gx * 88, 24 + gy * 88, 76, 76);
      }
    logoAt(48, 42, 46, false);
    dateAt(W - 48, 64, 'rgba(191,219,254,0.75)');
    const symbol = (badge.match(/[A-Za-z]{1,3}/) || ['Fe'])[0];
    const number = (badge.match(/[0-9০-৯]+/) || ['২৬'])[0];
    const cellX = 56;
    const cellY = 128;
    const cellS = Math.round(D * 0.46);
    ctx.save();
    ctx.shadowColor = 'rgba(245,158,11,0.45)';
    ctx.shadowBlur = 42;
    ctx.fillStyle = '#F59E0B';
    roundRect(ctx, cellX, cellY, cellS, cellS, 18);
    ctx.fill();
    ctx.restore();
    ctx.strokeStyle = '#FDE68A';
    ctx.lineWidth = 4;
    roundRect(ctx, cellX + 14, cellY + 14, cellS - 28, cellS - 28, 12);
    ctx.stroke();
    text(toBn(number), cellX + 38, cellY + 58, `900 52px ${ui}`, '#451A03');
    text('EL', cellX + cellS - 38, cellY + 52, '800 24px Inter, sans-serif', 'rgba(69,26,3,0.7)', 'right');
    text(symbol, cellX + cellS / 2, cellY + cellS * 0.52, `900 ${Math.round(cellS * 0.42)}px Inter, sans-serif`, '#2A1503', 'center');
    text(cat || 'বিজ্ঞান ও শিক্ষা', cellX + cellS / 2, cellY + cellS - 78, `800 30px ${ui}`, '#451A03', 'center', cellS - 60);
    text(sub || 'পর্যায় সারণির গল্প', cellX + cellS / 2, cellY + cellS - 38, `600 21px ${ui}`, 'rgba(69,26,3,0.8)', 'center', cellS - 60);
    // fact rows right
    const rx = cellX + cellS + 44;
    const rw = W - rx - 48;
    text('তথ্য একনজরে', rx, cellY + 26, `800 24px ${ui}`, '#FBBF24');
    rows.slice(0, 3).forEach((r, i) => {
      const y = cellY + 64 + i * ((cellS - 64) / 3);
      const h = (cellS - 64) / 3 - 16;
      ctx.fillStyle = 'rgba(191,219,254,0.08)';
      roundRect(ctx, rx, y, rw, h, 12);
      ctx.fill();
      ctx.fillStyle = ['#38BDF8', '#4ADE80', '#F472B6'][i];
      ctx.fillRect(rx, y, 8, h);
      text(r.label, rx + 26, y + 32, `700 20px ${ui}`, 'rgba(191,219,254,0.8)', 'left', rw - 44);
      text(r.value, rx + 26, y + h - 34, `800 29px ${ui}`, '#EFF6FF', 'left', rw - 44);
    });
    headline(56, cellY + cellS + 44, W - 112, D - cellY - cellS - 140, 'left', '#EFF6FF', '#FBBF24');
    footLine(D - 42, 'rgba(191,219,254,0.75)', '#FBBF24', 56);
    return done({ x: cellX, y: cellY, w: cellS, h: cellS });
  }

  /* 6 · Notebook list — ruled page, red margin, tick checklist */
  if (variant === 'redo8_notebook') {
    ctx.fillStyle = '#D9E2EC';
    ctx.fillRect(0, 0, W, D);
    const pageX = 56;
    const pageY = 40;
    const pageW = W - 112;
    const pageH = D - 80;
    ctx.save();
    ctx.shadowColor = 'rgba(30,41,59,0.3)';
    ctx.shadowBlur = 26;
    ctx.shadowOffsetY = 10;
    ctx.fillStyle = '#FFFDF4';
    roundRect(ctx, pageX, pageY, pageW, pageH, 8);
    ctx.fill();
    ctx.restore();
    // ruled lines
    for (let y = pageY + 120; y < pageY + pageH - 40; y += 52)
      line(pageX + 24, y, pageX + pageW - 24, y, 'rgba(96,140,190,0.4)', 2);
    // red margin
    line(pageX + 118, pageY + 16, pageX + 118, pageY + pageH - 16, 'rgba(220,60,60,0.65)', 3);
    // spiral holes
    for (let i = 0; i < 9; i++) {
      const y = pageY + 90 + i * ((pageH - 180) / 8);
      circle(pageX + 44, y, 17, '#D9E2EC', 'rgba(100,116,139,0.55)', 2.5);
      ctx.save();
      ctx.strokeStyle = '#64748B';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(pageX + 44, y, 24, Math.PI * 0.7, Math.PI * 1.65);
      ctx.stroke();
      ctx.restore();
    }
    logoAt(pageX + 150, pageY + 34, 44, true);
    dateAt(pageX + pageW - 36, pageY + 56, '#7C6A4F');
    pill(badge || cat || 'নোটবুক', pageX + pageW - 36, pageY + 84, '#DC2626', '#FFFFFF', `800 19px ${ui}`, 'right', 36);
    const tx = pageX + 152;
    headline(tx, pageY + 128, pageW - 200, 240, 'left', '#27324A', '#DC2626', '#6B7A90', true);
    // checklist
    const listY = pageY + Math.round(pageH * 0.42);
    text('মনে রাখার তালিকা', tx, listY, `800 26px ${ui}`, '#27324A');
    line(tx, listY + 24, tx + 240, listY + 24, '#F59E0B', 6);
    rows.slice(0, 3).forEach((r, i) => {
      const y = listY + 84 + i * 126;
      ctx.strokeStyle = '#27324A';
      ctx.lineWidth = 3.5;
      roundRect(ctx, tx, y - 24, 48, 48, 8);
      ctx.stroke();
      if (i < 2) {
        ctx.save();
        ctx.strokeStyle = '#15803D';
        ctx.lineWidth = 8;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(tx + 8, y + 2);
        ctx.lineTo(tx + 20, y + 16);
        ctx.lineTo(tx + 44, y - 20);
        ctx.stroke();
        ctx.restore();
      }
      text(r.label, tx + 76, y - 14, `700 21px ${ui}`, '#6B7A90', 'left', pageW - 300);
      text(r.value, tx + 76, y + 22, `800 30px ${ui}`, '#27324A', 'left', pageW - 300);
      if (i === 0) line(tx + 74, y + 44, tx + 74 + Math.min(320, r.value.length * 17), y + 44, 'rgba(245,158,11,0.8)', 5);
    });
    // doodle star + paper plane with dashed flight path
    text('★', pageX + 74, listY + 6, '34px Inter, sans-serif', '#F59E0B', 'center');
    const planeY = pageY + pageH - 150;
    ctx.save();
    ctx.strokeStyle = 'rgba(220,60,60,0.55)';
    ctx.lineWidth = 3.5;
    ctx.setLineDash([10, 9]);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(tx + 10, planeY + 44);
    ctx.bezierCurveTo(tx + 190, planeY - 52, tx + 380, planeY + 66, tx + 560, planeY - 26);
    ctx.stroke();
    ctx.restore();
    ctx.save();
    ctx.translate(tx + 596, planeY - 34);
    ctx.rotate(-0.32);
    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = '#27324A';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(44, 0);
    ctx.lineTo(-38, -22);
    ctx.lineTo(-18, 0);
    ctx.lineTo(-38, 24);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    line(-18, 0, 44, 0, '#27324A', 3);
    ctx.restore();
    footLine(pageY + pageH - 44, '#7C6A4F', '#DC2626', tx);
    return done({ x: pageX, y: pageY, w: pageW, h: pageH });
  }

  /* 7 · Trophy podium — 1-2-3 blocks, cup, confetti (16:9) */
  if (variant === 'redo8_podium') {
    const bg = ctx.createLinearGradient(0, 0, 0, D);
    bg.addColorStop(0, '#0B1E3A');
    bg.addColorStop(0.65, '#12315E');
    bg.addColorStop(1, '#0A1730');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, D);
    // floodlight beams
    [[90, 0], [W - 90, 0]].forEach(([x]) => {
      const beam = ctx.createLinearGradient(x, 0, W / 2, D * 0.7);
      beam.addColorStop(0, 'rgba(253,224,71,0.28)');
      beam.addColorStop(1, 'rgba(253,224,71,0)');
      ctx.fillStyle = beam;
      ctx.beginPath();
      ctx.moveTo(x - 26, 0);
      ctx.lineTo(x + 26, 0);
      ctx.lineTo(W / 2 + 300, D * 0.72);
      ctx.lineTo(W / 2 - 300, D * 0.72);
      ctx.closePath();
      ctx.fill();
      circle(x, 26, 17, '#FEF9C3');
    });
    // confetti
    const confCols = ['#FACC15', '#F472B6', '#38BDF8', '#4ADE80', '#FB923C'];
    for (let i = 0; i < 90; i++) {
      const x = hash01(i, 21) * W;
      const y = hash01(i, 22) * D * 0.72;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(hash01(i, 23) * Math.PI);
      ctx.fillStyle = confCols[i % confCols.length];
      ctx.globalAlpha = 0.85;
      ctx.fillRect(-7, -3, 14, 6);
      ctx.restore();
    }
    logoAt(48, 40, 44, false);
    dateAt(W - 48, 62, 'rgba(191,219,254,0.85)');
    pill(badge || cat || 'খেলাধুলা', W / 2, 40, '#B91C1C', '#FFFFFF', `800 20px ${ui}`, 'center', 38);
    headline(180, 96, W - 360, 150, 'center', '#FFFFFF', '#FACC15', 'rgba(191,219,254,0.9)', true);
    // podium blocks: 2 - 1 - 3
    const baseY = D - 64;
    const blocks = [
      { rank: '২', h: 128, x: W / 2 - 392, color: '#94A3B8', row: rows[1] },
      { rank: '১', h: 188, x: W / 2 - 132, color: '#EAB308', row: rows[0] },
      { rank: '৩', h: 96, x: W / 2 + 128, color: '#C2703D', row: rows[2] },
    ];
    blocks.forEach((b) => {
      const bw = 264;
      const y = baseY - b.h;
      ctx.fillStyle = b.color;
      roundRect(ctx, b.x, y, bw, b.h, 8);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.22)';
      ctx.fillRect(b.x, y, bw, 14);
      text(b.rank, b.x + bw / 2, y + b.h / 2 - 6, `900 64px ${ui}`, 'rgba(15,23,42,0.82)', 'center');
      if (b.row)
        text(b.row.value, b.x + bw / 2, baseY + 30, `800 23px ${ui}`, '#EFF6FF', 'center', bw + 30);
      if (b.row)
        text(b.row.label, b.x + bw / 2, y - 26, `700 19px ${ui}`, 'rgba(191,219,254,0.9)', 'center', bw + 30);
    });
    // trophy on centre block
    const tx = W / 2;
    const ty = baseY - 188;
    ctx.save();
    ctx.fillStyle = '#FACC15';
    ctx.beginPath();
    ctx.moveTo(tx - 52, ty - 128);
    ctx.lineTo(tx + 52, ty - 128);
    ctx.quadraticCurveTo(tx + 50, ty - 62, tx + 16, ty - 48);
    ctx.lineTo(tx + 16, ty - 26);
    ctx.lineTo(tx - 16, ty - 26);
    ctx.lineTo(tx - 16, ty - 48);
    ctx.quadraticCurveTo(tx - 50, ty - 62, tx - 52, ty - 128);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#FACC15';
    ctx.lineWidth = 11;
    ctx.beginPath();
    ctx.arc(tx - 62, ty - 104, 24, Math.PI * 0.45, Math.PI * 1.5);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(tx + 62, ty - 104, 24, Math.PI * 1.5, Math.PI * 0.55);
    ctx.stroke();
    ctx.fillStyle = '#B45309';
    ctx.fillRect(tx - 38, ty - 26, 76, 16);
    text('★', tx, ty - 92, '40px Inter, sans-serif', '#B45309', 'center');
    ctx.restore();
    footLine(D - 34, 'rgba(191,219,254,0.8)', '#FACC15');
    return done({ x: W / 2 - 392, y: baseY - 320, w: 784, h: 320 });
  }

  /* 8 · Lab flask — bubbling Erlenmeyer, molecules, findings */
  if (variant === 'redo8_lab') {
    ctx.fillStyle = '#EAF4EF';
    ctx.fillRect(0, 0, W, D);
    // faint hex/molecule backdrop dots
    for (let i = 0; i < 46; i++) {
      const x = hash01(i, 31) * W;
      const y = hash01(i, 32) * D;
      circle(x, y, 3.5, 'rgba(13,148,136,0.2)');
      if (i % 3 === 0)
        line(x, y, x + 60 + hash01(i, 33) * 70, y - 34 + hash01(i, 34) * 68, 'rgba(13,148,136,0.14)', 2);
    }
    logoAt(48, 42, 46, true);
    dateAt(W - 48, 64, '#52796F');
    pill(badge || cat || 'বিজ্ঞান', 48, 102, '#0F766E', '#FFFFFF', `800 20px ${ui}`, 'left', 38);
    // flask
    const fx = 300;
    const fTop = Math.round(D * 0.2);
    const fBot = Math.round(D * 0.78);
    const neckW = 118;
    const baseW = 430;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(fx - neckW / 2, fTop);
    ctx.lineTo(fx + neckW / 2, fTop);
    ctx.lineTo(fx + neckW / 2, fTop + 150);
    ctx.lineTo(fx + baseW / 2, fBot - 26);
    ctx.quadraticCurveTo(fx + baseW / 2, fBot, fx + baseW / 2 - 30, fBot);
    ctx.lineTo(fx - baseW / 2 + 30, fBot);
    ctx.quadraticCurveTo(fx - baseW / 2, fBot, fx - baseW / 2, fBot - 26);
    ctx.lineTo(fx - neckW / 2, fTop + 150);
    ctx.closePath();
    ctx.clip();
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.fillRect(fx - baseW / 2, fTop, baseW, fBot - fTop);
    const liquidY = fTop + (fBot - fTop) * 0.52;
    const liq = ctx.createLinearGradient(0, liquidY, 0, fBot);
    liq.addColorStop(0, '#2DD4BF');
    liq.addColorStop(1, '#0F766E');
    ctx.fillStyle = liq;
    ctx.beginPath();
    ctx.moveTo(fx - baseW / 2, liquidY + 16);
    for (let x = fx - baseW / 2; x <= fx + baseW / 2; x += 22)
      ctx.lineTo(x, liquidY + Math.sin(x / 38) * 10);
    ctx.lineTo(fx + baseW / 2, fBot);
    ctx.lineTo(fx - baseW / 2, fBot);
    ctx.closePath();
    ctx.fill();
    for (let i = 0; i < 34; i++) {
      const bx = fx - baseW / 2 + 36 + hash01(i, 41) * (baseW - 72);
      const by = liquidY + 26 + hash01(i, 42) * (fBot - liquidY - 52);
      circle(bx, by, 4 + hash01(i, 43) * 11, 'rgba(255,255,255,0.5)', 'rgba(255,255,255,0.75)', 1.6);
    }
    ctx.restore();
    ctx.strokeStyle = '#134E4A';
    ctx.lineWidth = 7;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(fx - neckW / 2 - 14, fTop);
    ctx.lineTo(fx + neckW / 2 + 14, fTop);
    ctx.moveTo(fx - neckW / 2, fTop);
    ctx.lineTo(fx - neckW / 2, fTop + 150);
    ctx.lineTo(fx - baseW / 2, fBot - 26);
    ctx.quadraticCurveTo(fx - baseW / 2, fBot, fx - baseW / 2 + 30, fBot);
    ctx.lineTo(fx + baseW / 2 - 30, fBot);
    ctx.quadraticCurveTo(fx + baseW / 2, fBot, fx + baseW / 2, fBot - 26);
    ctx.lineTo(fx + neckW / 2, fTop + 150);
    ctx.lineTo(fx + neckW / 2, fTop);
    ctx.stroke();
    // vapour bubbles above neck
    [[-30, -46, 15], [22, -84, 20], [-8, -132, 13], [40, -158, 10]].forEach(([dx, dy, r]) =>
      circle(fx + dx, fTop + dy, r, 'rgba(45,212,191,0.35)', 'rgba(15,118,110,0.6)', 2.5)
    );
    // measurement ticks
    for (let i = 0; i < 4; i++) {
      const y = fBot - 70 - i * 64;
      line(fx + baseW / 2 - 66, y, fx + baseW / 2 - 30, y, 'rgba(19,78,74,0.65)', 4);
    }
    // headline + findings right
    const hx = 596;
    headline(hx, Math.round(D * 0.17), W - hx - 48, 300, 'left', '#123B36', '#0F766E', '#52796F', true);
    const fy = Math.round(D * 0.52);
    text('গবেষণার ফলাফল', hx, fy, `800 25px ${ui}`, '#0F766E');
    line(hx, fy + 24, hx + 210, fy + 24, '#F59E0B', 6);
    rows.slice(0, 3).forEach((r, i) => {
      const y = fy + 76 + i * 96;
      circle(hx + 17, y, 17, ['#0F766E', '#B45309', '#BE123C'][i]);
      text(toBn(i + 1), hx + 17, y + 1, `800 20px ${ui}`, '#FFFFFF', 'center');
      text(r.label, hx + 52, y - 16, `700 20px ${ui}`, '#52796F', 'left', W - hx - 110);
      text(r.value, hx + 52, y + 18, `800 28px ${ui}`, '#123B36', 'left', W - hx - 110);
    });
    footLine(D - 42, '#52796F', '#0F766E');
    return done({ x: fx - baseW / 2, y: fTop, w: baseW, h: fBot - fTop });
  }

  /* 9 · Rickshaw art — hot pink, scallops, peacock, painted flowers */
  if (variant === 'redo8_rickshaw') {
    const bg = ctx.createLinearGradient(0, 0, 0, D);
    bg.addColorStop(0, '#C2185B');
    bg.addColorStop(1, '#8E0E42');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, D);
    // scalloped border
    const scallopCols = ['#FFD54F', '#43A047', '#29B6F6', '#FF7043'];
    const sc = 54;
    let si = 0;
    for (let x = sc / 2; x < W; x += sc) {
      circle(x, 6, sc / 2, scallopCols[si++ % 4]);
      circle(x, D - 6, sc / 2, scallopCols[si++ % 4]);
    }
    for (let y = sc / 2; y < D; y += sc) {
      circle(6, y, sc / 2, scallopCols[si++ % 4]);
      circle(W - 6, y, sc / 2, scallopCols[si++ % 4]);
    }
    ctx.strokeStyle = '#FFD54F';
    ctx.lineWidth = 4;
    ctx.strokeRect(38, 38, W - 76, D - 76);
    logoAt(66, 60, 46, false);
    dateAt(W - 66, 82, '#FFE082');
    // peacock fan
    const pcx = W / 2;
    const pcy = 300;
    for (let i = 0; i < 9; i++) {
      const a = Math.PI * (0.08 + (i / 8) * 0.84);
      const ex = pcx - Math.cos(a) * 250;
      const ey = pcy - Math.sin(a) * 190;
      line(pcx, pcy, ex, ey, '#43A047', 7);
      circle(ex, ey, 30, '#1565C0');
      circle(ex, ey, 19, '#29B6F6');
      circle(ex, ey, 9, '#FFD54F');
    }
    ctx.fillStyle = '#1565C0';
    ctx.beginPath();
    ctx.ellipse(pcx, pcy + 26, 44, 62, 0, 0, Math.PI * 2);
    ctx.fill();
    circle(pcx, pcy - 52, 26, '#1565C0');
    ctx.fillStyle = '#FF7043';
    ctx.beginPath();
    ctx.moveTo(pcx + 20, pcy - 56);
    ctx.lineTo(pcx + 52, pcy - 46);
    ctx.lineTo(pcx + 20, pcy - 38);
    ctx.closePath();
    ctx.fill();
    circle(pcx + 8, pcy - 58, 5, '#FFFFFF');
    [-14, 0, 14].forEach((dx) => {
      line(pcx + dx, pcy - 74, pcx + dx * 1.5, pcy - 104, '#FFD54F', 4);
      circle(pcx + dx * 1.5, pcy - 108, 8, '#FFD54F');
    });
    flower(118, 210, 44, '#FFD54F', '#C2185B');
    flower(W - 118, 210, 44, '#FF7043', '#FFF3E0');
    flower(118, 420, 34, '#29B6F6', '#FFD54F');
    flower(W - 118, 420, 34, '#AB47BC', '#FFD54F');
    // cream arch panel with headline
    const panelY = Math.round(D * 0.4);
    const panelH = Math.round(D * 0.3);
    ctx.fillStyle = '#FFF8E1';
    ctx.beginPath();
    ctx.moveTo(86, panelY + panelH);
    ctx.lineTo(86, panelY + 90);
    ctx.quadraticCurveTo(W / 2, panelY - 110, W - 86, panelY + 90);
    ctx.lineTo(W - 86, panelY + panelH);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#FFD54F';
    ctx.lineWidth = 6;
    ctx.stroke();
    pill(badge || cat || 'লোকসংস্কৃতি', W / 2, panelY + 6, '#2E7D32', '#FFFFFF', `800 20px ${ui}`, 'center', 38);
    headline(140, panelY + 66, W - 280, panelH - 96, 'center', '#6A1039', '#C2185B', '#8D6E63', true);
    // photo strip with painted frame
    const photoY = panelY + panelH + 34;
    const photoH = D - photoY - 104;
    ctx.fillStyle = '#FFD54F';
    roundRect(ctx, 78, photoY - 8, W - 156, photoH + 16, 14);
    ctx.fill();
    drawPhotoArea(ctx, rc, 90, photoY, W - 180, photoH, 10, 'street');
    credit(106, photoY + photoH - 12);
    footLine(D - 62, '#FFE082', '#FFFFFF', 66);
    return done({ x: 90, y: photoY, w: W - 180, h: photoH });
  }

  /* 10 · Nakshi kantha — running-stitch borders and folk motifs */
  if (variant === 'redo8_kantha') {
    ctx.fillStyle = '#F6EEDD';
    ctx.fillRect(0, 0, W, D);
    overlayPaperGrain(ctx, s, 0, 0, W, D);
    const thread = '#A63D2F';
    const thread2 = '#2F5D50';
    const gold = '#C08A2D';
    const stitchRect = (x: number, y: number, w: number, h: number, color: string, lw = 4) => {
      ctx.save();
      ctx.strokeStyle = color;
      ctx.lineWidth = lw;
      ctx.setLineDash([16, 11]);
      ctx.lineCap = 'round';
      ctx.strokeRect(x, y, w, h);
      ctx.restore();
    };
    stitchRect(34, 34, W - 68, D - 68, thread, 5);
    stitchRect(58, 58, W - 116, D - 116, thread2, 4);
    stitchRect(80, 80, W - 160, D - 160, gold, 3.5);
    // corner stitched diamonds
    const diamond = (cx: number, cy: number, r: number, color: string) => {
      ctx.save();
      ctx.strokeStyle = color;
      ctx.lineWidth = 4;
      ctx.setLineDash([11, 8]);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(cx, cy - r);
      ctx.lineTo(cx + r, cy);
      ctx.lineTo(cx, cy + r);
      ctx.lineTo(cx - r, cy);
      ctx.closePath();
      ctx.stroke();
      ctx.restore();
      circle(cx, cy, 6, color);
    };
    diamond(118, 118, 34, thread);
    diamond(W - 118, 118, 34, thread2);
    diamond(118, D - 118, 34, thread2);
    diamond(W - 118, D - 118, 34, thread);
    logoAt(150, 92, 44, true);
    dateAt(W - 150, 114, '#7A5C3E');
    // central medallion: stitched rings + lotus
    const mcx = W / 2;
    const mcy = Math.round(D * 0.3);
    [150, 122, 94].forEach((r, i) => {
      ctx.save();
      ctx.strokeStyle = [thread, gold, thread2][i];
      ctx.lineWidth = 4.5;
      ctx.setLineDash([15, 10]);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(mcx, mcy, r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    });
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const px2 = mcx + Math.cos(a) * 62;
      const py2 = mcy + Math.sin(a) * 62;
      ctx.save();
      ctx.translate(px2, py2);
      ctx.rotate(a + Math.PI / 2);
      ctx.fillStyle = i % 2 ? '#D98E73' : '#B5533C';
      ctx.beginPath();
      ctx.ellipse(0, 0, 17, 34, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    circle(mcx, mcy, 26, gold);
    circle(mcx, mcy, 13, '#F6EEDD');
    // stitched wave rows under medallion
    [0, 1].forEach((r) => {
      ctx.save();
      ctx.strokeStyle = r ? thread2 : thread;
      ctx.lineWidth = 4;
      ctx.setLineDash([14, 10]);
      ctx.lineCap = 'round';
      ctx.beginPath();
      const yBase = mcy + 196 + r * 30;
      for (let x = 150; x <= W - 150; x += 20) {
        const y = yBase + Math.sin(x / 34) * 9;
        if (x === 150) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.restore();
    });
    pill(badge || cat || 'লোকঐতিহ্য', W / 2, mcy + 262, thread, '#F6EEDD', `800 20px ${ui}`, 'center', 38);
    headline(130, mcy + 322, W - 260, 168, 'center', '#3E2A1E', thread, '#7A5C3E', true);
    // stitched tags row
    const ty = D - 202;
    rows.slice(0, 3).forEach((r, i) => {
      const w = (W - 316) / 3 - 14;
      const x = 158 + i * ((W - 316) / 3);
      ctx.fillStyle = 'rgba(255,252,244,0.75)';
      ctx.fillRect(x, ty, w, 84);
      stitchRect(x, ty, w, 84, [thread, thread2, gold][i], 3.5);
      text(r.label, x + w / 2, ty + 24, `700 19px ${ui}`, '#7A5C3E', 'center', w - 18);
      text(r.value, x + w / 2, ty + 57, `800 24px ${ui}`, '#3E2A1E', 'center', w - 18);
    });
    if (isElementActive(s, 'domain') && (s.domainText || '').trim())
      text(s.domainText.trim(), 190, D - 98, '800 22px Inter, sans-serif', '#7A5C3E');
    if (isElementActive(s, 'footerCta') && (s.footerCta || '').trim())
      text(s.footerCta.trim(), W - 190, D - 98, `800 22px ${ui}`, thread, 'right', W * 0.4);
    return done({ x: mcx - 150, y: mcy - 150, w: 300, h: 300 });
  }

  /* 11 · Jamdani weave — geometric woven bands, fine motif grid */
  if (variant === 'redo8_jamdani') {
    ctx.fillStyle = '#FBF7EE';
    ctx.fillRect(0, 0, W, D);
    const maroon = '#6E1423';
    const gold = '#B8860B';
    const teal = '#14532D';
    const band = (y: number, h: number) => {
      ctx.fillStyle = maroon;
      ctx.fillRect(0, y, W, h);
      const step = 72;
      for (let x = step / 2; x < W; x += step) {
        const cy = y + h / 2;
        ctx.save();
        ctx.translate(x, cy);
        ctx.rotate(Math.PI / 4);
        ctx.fillStyle = gold;
        ctx.fillRect(-17, -17, 34, 34);
        ctx.fillStyle = maroon;
        ctx.fillRect(-10, -10, 20, 20);
        ctx.fillStyle = '#F5E6C8';
        ctx.fillRect(-4.5, -4.5, 9, 9);
        ctx.restore();
        circle(x - step / 2, cy, 5, '#F5E6C8');
      }
      ctx.fillStyle = gold;
      ctx.fillRect(0, y, W, 4);
      ctx.fillRect(0, y + h - 4, W, 4);
    };
    band(0, 84);
    band(D - 84, 84);
    // fine motif grid (buti) in the field
    for (let gx = 0; gx < 9; gx++)
      for (let gy = 0; gy < 8; gy++) {
        const x = 90 + gx * 112 + (gy % 2 ? 56 : 0);
        const y = 150 + gy * 96;
        if (x > W - 70) continue;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(Math.PI / 4);
        ctx.fillStyle = 'rgba(110,20,35,0.13)';
        ctx.fillRect(-9, -9, 18, 18);
        ctx.restore();
        circle(x, y, 3, 'rgba(184,134,11,0.35)');
      }
    logoAt(64, 112, 44, true);
    dateAt(W - 64, 134, '#8A6D4A');
    pill(badge || cat || 'ঐতিহ্যবাহী বুনন', W / 2, 112, maroon, '#F5E6C8', `800 20px ${ui}`, 'center', 38);
    headline(110, 186, W - 220, 230, 'center', '#2B1A12', maroon, '#8A6D4A', true);
    // photo with woven frame
    const px = 150;
    const pw = W - 300;
    const py = Math.round(D * 0.44);
    const ph = Math.round(D * 0.26);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(px - 14, py - 14, pw + 28, ph + 28);
    ctx.strokeStyle = gold;
    ctx.lineWidth = 3;
    ctx.strokeRect(px - 14, py - 14, pw + 28, ph + 28);
    ctx.strokeStyle = maroon;
    ctx.lineWidth = 1.6;
    ctx.strokeRect(px - 7, py - 7, pw + 14, ph + 14);
    drawPhotoArea(ctx, rc, px, py, pw, ph, 2, 'hills');
    credit(px + 14, py + ph - 12);
    // diamond divider + rows
    const dy = py + ph + 52;
    line(160, dy, W / 2 - 44, dy, gold, 2.5);
    line(W / 2 + 44, dy, W - 160, dy, gold, 2.5);
    ctx.save();
    ctx.translate(W / 2, dy);
    ctx.rotate(Math.PI / 4);
    ctx.fillStyle = teal;
    ctx.fillRect(-11, -11, 22, 22);
    ctx.restore();
    rows.slice(0, 3).forEach((r, i) => {
      const w = (W - 220) / 3;
      const x = 110 + i * w;
      text(r.label, x + w / 2, dy + 40, `700 19px ${ui}`, '#8A6D4A', 'center', w - 16);
      text(r.value, x + w / 2, dy + 74, `800 25px ${ui}`, maroon, 'center', w - 16);
    });
    footLine(D - 122, '#8A6D4A', maroon, 64);
    return done({ x: px, y: py, w: pw, h: ph });
  }

  /* 12 · Tea-stall adda — string lights, steaming cup, bench silhouettes */
  if (variant === 'redo8_adda') {
    const bg = ctx.createLinearGradient(0, 0, 0, D);
    bg.addColorStop(0, '#2B1608');
    bg.addColorStop(0.55, '#4A2410');
    bg.addColorStop(1, '#1D0E05');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, D);
    // string lights
    [0, 1].forEach((rowI) => {
      const y0 = 30 + rowI * 64;
      ctx.save();
      ctx.strokeStyle = 'rgba(0,0,0,0.65)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-10, y0);
      ctx.quadraticCurveTo(W / 2, y0 + 130, W + 10, y0);
      ctx.stroke();
      ctx.restore();
      for (let i = 0; i <= 10; i++) {
        const t = i / 10;
        const x = -10 + t * (W + 20);
        const y = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * (y0 + 130) + t * t * y0;
        const bulbCols = ['#FCD34D', '#FCA5A5', '#6EE7B7', '#93C5FD'];
        const c = bulbCols[(i + rowI * 2) % 4];
        circle(x, y + 17, 17, 'rgba(252,211,77,0.2)');
        circle(x, y + 15, 8, c);
        line(x, y, x, y + 8, 'rgba(0,0,0,0.7)', 3);
      }
    });
    logoAt(48, 196, 46, false);
    dateAt(W - 48, 218, 'rgba(254,215,170,0.85)');
    pill(badge || cat || 'আড্ডা', 48, 258, '#B45309', '#FFF7ED', `800 20px ${ui}`, 'left', 38);
    headline(48, 322, W - 430, 300, 'left', '#FFF7ED', '#FBBF24', 'rgba(254,215,170,0.9)', true);
    // big tea cup right
    const cupX = W - 268;
    const cupY = Math.round(D * 0.34);
    // steam swirls
    [-56, 0, 56].forEach((dx, i) => {
      ctx.save();
      ctx.strokeStyle = 'rgba(255,247,237,0.75)';
      ctx.lineWidth = 7;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(cupX + dx, cupY - 30);
      ctx.bezierCurveTo(
        cupX + dx - 30, cupY - 86,
        cupX + dx + 30, cupY - 128,
        cupX + dx - 6, cupY - 182 - i * 14
      );
      ctx.stroke();
      ctx.restore();
    });
    ctx.fillStyle = '#FFF7ED';
    ctx.beginPath();
    ctx.moveTo(cupX - 128, cupY);
    ctx.lineTo(cupX + 128, cupY);
    ctx.quadraticCurveTo(cupX + 118, cupY + 150, cupX + 52, cupY + 168);
    ctx.lineTo(cupX - 52, cupY + 168);
    ctx.quadraticCurveTo(cupX - 118, cupY + 150, cupX - 128, cupY);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#B45309';
    ctx.beginPath();
    ctx.ellipse(cupX, cupY + 6, 118, 17, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#FFF7ED';
    ctx.lineWidth = 17;
    ctx.beginPath();
    ctx.arc(cupX + 142, cupY + 74, 44, -Math.PI * 0.42, Math.PI * 0.46);
    ctx.stroke();
    // painted stripe + flower on cup
    ctx.fillStyle = '#C2185B';
    ctx.fillRect(cupX - 116, cupY + 58, 232, 15);
    flower(cupX, cupY + 116, 30, '#F59E0B', '#C2185B');
    // saucer
    ctx.fillStyle = '#FDE68A';
    ctx.beginPath();
    ctx.ellipse(cupX, cupY + 196, 168, 24, 0, 0, Math.PI * 2);
    ctx.fill();
    // bench + seated silhouettes
    const benchY = D - 208;
    ctx.fillStyle = '#120702';
    ctx.fillRect(0, benchY + 118, W, D - benchY - 118);
    ctx.fillRect(70, benchY + 62, W - 140, 20);
    ctx.fillRect(70, benchY + 104, W - 140, 16);
    [120, W - 150].forEach((x) => ctx.fillRect(x, benchY + 82, 22, 92));
    const person = (x: number, flip: number) => {
      circle(x, benchY - 62, 34, '#120702');
      ctx.fillStyle = '#120702';
      ctx.beginPath();
      ctx.moveTo(x - 40, benchY + 66);
      ctx.quadraticCurveTo(x - 44, benchY - 22, x, benchY - 26);
      ctx.quadraticCurveTo(x + 44, benchY - 22, x + 40, benchY + 66);
      ctx.closePath();
      ctx.fill();
      // raised cup arm
      ctx.strokeStyle = '#120702';
      ctx.lineWidth = 19;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x + flip * 30, benchY + 6);
      ctx.lineTo(x + flip * 82, benchY - 34);
      ctx.stroke();
      ctx.fillStyle = '#FDE68A';
      ctx.fillRect(x + flip * 82 - 15, benchY - 58, 30, 24);
    };
    person(268, 1);
    person(W - 268, -1);
    // hanging sign between them
    line(W / 2 - 92, benchY - 128, W / 2 - 92, benchY - 84, 'rgba(0,0,0,0.8)', 4);
    line(W / 2 + 92, benchY - 128, W / 2 + 92, benchY - 84, 'rgba(0,0,0,0.8)', 4);
    ctx.fillStyle = '#78350F';
    roundRect(ctx, W / 2 - 128, benchY - 84, 256, 66, 10);
    ctx.fill();
    ctx.strokeStyle = '#F59E0B';
    ctx.lineWidth = 3;
    roundRect(ctx, W / 2 - 128, benchY - 84, 256, 66, 10);
    ctx.stroke();
    text(rows[0]?.value || 'চা · আড্ডা · গল্প', W / 2, benchY - 50, `800 27px ${ui}`, '#FDE68A', 'center', 238);
    footLine(D - 42, 'rgba(254,215,170,0.85)', '#FBBF24');
    return done({ x: cupX - 168, y: cupY - 200, w: 336, h: 420 });
  }

  return null;
}
