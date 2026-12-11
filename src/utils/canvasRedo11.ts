import { isElementActive, roundRect, truncateText } from './canvasHelpers';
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
   Redo batch 11 — twelve more bespoke layouts (winter fog village, Boishakhi
   mela wheel, Nabanna harvest, Ekushey Shaheed Minar, flag sunrise, stadium
   floodlights, football tactics board, chess, carrom, ludo, nouka baich,
   jatra poster). Keyed on exact designVariant; siblings keep the old mould.
   Bottom advertisement bar on every card; no side rails. Inspiration only —
   nothing copied. Deterministic texture placement (no Math.random).
   ============================================================================ */

const hash01 = (i: number, salt = 0): number => {
  let h = (i + 1) * 2654435761 + salt * 40503;
  h = (h ^ (h >> 13)) * 1274126177;
  return ((h ^ (h >> 16)) >>> 0) / 4294967295;
};

export function renderRedo11(
  ctx: CanvasRenderingContext2D,
  rc: RenderContext
): ProTemplateResult | null {
  const { s, W, deckBottom: D, dateText } = rc;
  const variant = s.designVariant || '';
  if (!variant.startsWith('redo11_')) return null;
  const u = D / 1208; // vertical scale (4:5 deck = 1208, 1:1 = 938)
  const Y = (v: number) => v * u;

  const ui = getUiBodyFontStack(s);
  const rows: InfoRowItem[] = (Array.isArray(s.infoRows) ? s.infoRows : []).filter(
    (r) => (r?.label || '').trim() || (r?.value || '').trim()
  );
  const cat = (s.category || '').trim();
  const badge = (s.breakingBadgeText || '').replace(/^[●\s]+/, '').trim();

  const text = (
    str: string, x: number, y: number, font: string, color: string,
    align: CanvasTextAlign = 'left', maxW?: number
  ) => {
    ctx.save();
    ctx.font = font; ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = 'middle';
    ctx.fillText(maxW ? truncateText(ctx, str, maxW) : str, x, y);
    ctx.restore();
  };
  const pill = (
    str: string, x: number, y: number, bg: string, fg: string,
    font = `800 22px ${ui}`, align: 'left' | 'center' | 'right' = 'left', h = 42
  ): number => {
    ctx.save(); ctx.font = font;
    const w = ctx.measureText(str).width + 38;
    const px = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
    ctx.fillStyle = bg; roundRect(ctx, px, y, w, h, h / 2); ctx.fill();
    ctx.fillStyle = fg; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(str, px + w / 2, y + h / 2 + 1);
    ctx.restore(); return w;
  };
  const logoAt = (x: number, y: number, h: number, light: boolean, right = false, over = false) => {
    if (isElementActive(s, 'logo')) drawBrandLogo(ctx, rc, x, y, h, light, right, over);
  };
  const dateAt = (x: number, y: number, color: string, align: CanvasTextAlign = 'right') => {
    if (isElementActive(s, 'date') && dateText) text(dateText, x, y, `600 21px ${ui}`, color, align);
  };
  const credit = (x: number, bottomY: number) => {
    if (isElementActive(s, 'credit') && s.creditPosMode !== 'custom') drawPhotoCredit(ctx, rc, x, bottomY);
  };
  const headline = (
    x: number, y: number, maxW: number, maxH: number, align: 'left' | 'center',
    color: string, highlight: string, subColor?: string, withSub = false
  ) => drawEditorialTypography(ctx, rc, {
    x, y, maxW, maxH, align, isLightBg: true,
    overrideTextColor: color, overrideHighlightColor: highlight,
    overrideSubColor: subColor || color,
    overrideSubhead: withSub ? undefined : '',
    overrideHighlightStyle: 'color', overrideSideBarShow: false, anchor: 'top',
  });
  const footLine = (y: number, color: string, ctaColor: string, x = 48) => {
    if (isElementActive(s, 'domain') && (s.domainText || '').trim())
      text(s.domainText.trim(), x, y, '800 22px Inter, sans-serif', color);
    if (isElementActive(s, 'footerCta') && (s.footerCta || '').trim())
      text(s.footerCta.trim(), W - 48, y, `800 22px ${ui}`, ctaColor, 'right', W * 0.55);
  };
  const done = (photoRect: { x: number; y: number; w: number; h: number }, seamY: number | null = null): ProTemplateResult =>
    ({ handled: true, photoRect, seamY });
  const line = (x1: number, y1: number, x2: number, y2: number, color: string, w = 2) => {
    ctx.save(); ctx.strokeStyle = color; ctx.lineWidth = w; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); ctx.restore();
  };
  const circle = (x: number, y: number, r: number, fill?: string, stroke?: string, w = 2) => {
    ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = w; ctx.stroke(); }
    ctx.restore();
  };
  const ellipse = (x: number, y: number, rx: number, ry: number, fill?: string, stroke?: string, w = 2, rot = 0) => {
    ctx.save(); ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = w; ctx.stroke(); }
    ctx.restore();
  };
  const poly = (pts: Array<[number, number]>, fill: string) => {
    ctx.save(); ctx.fillStyle = fill; ctx.beginPath();
    pts.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
    ctx.closePath(); ctx.fill(); ctx.restore();
  };
  const rowChips = (y: number, bg: string, labelColor: string, valueColor: string, x0 = 64, totalW = W - 128, h = 92) => {
    rows.slice(0, 3).forEach((r, i) => {
      const w = totalW / 3 - 14; const x = x0 + i * (totalW / 3);
      ctx.fillStyle = bg; roundRect(ctx, x, y, w, h, 14); ctx.fill();
      text(r.label, x + w / 2, y + h * 0.3, `700 20px ${ui}`, labelColor, 'center', w - 20);
      text(r.value, x + w / 2, y + h * 0.7, `800 27px ${ui}`, valueColor, 'center', w - 20);
    });
  };
  const boardRows = (x: number, y: number, w: number, rowH: number, labelColor: string, valueColor: string, ruleColor: string) => {
    rows.slice(0, 3).forEach((r, i) => {
      const cy = y + i * rowH + rowH / 2;
      text(r.label, x, cy, `700 24px ${ui}`, labelColor, 'left', w * 0.55);
      ctx.save(); ctx.fillStyle = ruleColor;
      for (let dx = x + w * 0.58; dx < x + w * 0.72; dx += 14) { ctx.beginPath(); ctx.arc(dx, cy + 6, 2.2, 0, Math.PI * 2); ctx.fill(); }
      ctx.restore();
      text(r.value, x + w, cy, `800 28px ${ui}`, valueColor, 'right', w * 0.26);
      if (i < 2) line(x, y + (i + 1) * rowH, x + w, y + (i + 1) * rowH, ruleColor, 1.5);
    });
  };
  const tree = (x: number, baseY: number, hgt: number, trunk: string, canopy: string) => {
    line(x, baseY, x, baseY - hgt * 0.55, trunk, Math.max(5, hgt * 0.07));
    ellipse(x, baseY - hgt * 0.78, hgt * 0.34, hgt * 0.26, canopy);
    ellipse(x - hgt * 0.24, baseY - hgt * 0.62, hgt * 0.22, hgt * 0.17, canopy);
    ellipse(x + hgt * 0.24, baseY - hgt * 0.62, hgt * 0.22, hgt * 0.17, canopy);
  };
  const photoWin = (px: number, py: number, pw: number, ph: number, frame: string, scene: Parameters<typeof drawPhotoArea>[7]) => {
    ctx.fillStyle = frame; roundRect(ctx, px - 10, py - 10, pw + 20, ph + 20, 20); ctx.fill();
    drawPhotoArea(ctx, rc, px, py, pw, ph, 13, scene);
    credit(px + 18, py + ph - 14);
    return { x: px, y: py, w: pw, h: ph };
  };

  /* 1 · Winter fog village — layered fog, date palm with juice pot, dawn sun */
  if (variant === 'redo11_fog') {
    const bg = ctx.createLinearGradient(0, 0, 0, D);
    bg.addColorStop(0, '#DCE6E8'); bg.addColorStop(0.42, '#EDE9DA');
    bg.addColorStop(0.72, '#C9D2C2'); bg.addColorStop(1, '#8FA38C');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, D);
    // pale morning sun disc dissolving in fog
    ellipse(830, Y(240), 190, 190, 'rgba(255,240,205,0.45)');
    circle(830, Y(240), 74, 'rgba(255,236,196,0.95)');
    // distant village silhouettes, each fainter with depth
    const hut = (x: number, base: number, sc: number, col: string) => {
      poly([[x - 64 * sc, base - 44 * sc], [x, base - 96 * sc], [x + 64 * sc, base - 44 * sc]], col);
      ctx.fillStyle = col; ctx.fillRect(x - 46 * sc, base - 48 * sc, 92 * sc, 48 * sc);
    };
    hut(170, Y(560), 0.8, 'rgba(96,112,100,0.4)');
    hut(430, Y(548), 0.65, 'rgba(96,112,100,0.32)');
    hut(660, Y(562), 0.9, 'rgba(86,104,92,0.45)');
    tree(300, Y(566), Y(150), 'rgba(80,96,84,0.5)', 'rgba(104,126,104,0.45)');
    tree(950, Y(570), Y(170), 'rgba(80,96,84,0.5)', 'rgba(104,126,104,0.45)');
    // fog layers drifting across
    for (let i = 0; i < 12; i++)
      ellipse(hash01(i, 401) * W, Y(300) + hash01(i, 402) * Y(420), 300, 36, 'rgba(252,253,250,0.6)');
    logoAt(48, 40, 46, true);
    dateAt(W - 48, 62, '#5C6B60');
    pill(badge || cat || 'শীতের গ্রাম', 64, Y(104), '#47614E', '#F2F7EE', `800 21px ${ui}`, 'left', 40);
    headline(64, Y(162), 640, Y(250), 'left', '#26382C', '#B44120', '#5C6B60', true);
    // photo window lower-left, fog rolling over its top edge
    const rect = photoWin(64, Y(540), 580, Y(320), '#FBFCF6', 'hills');
    for (let i = 0; i < 5; i++)
      ellipse(90 + hash01(i, 403) * 560, Y(536) + hash01(i, 404) * Y(46), 170, 24, 'rgba(252,253,250,0.75)');
    // date palm with juice pot, right foreground
    const px2 = 880, base = D - Y(120), top = Y(430);
    ctx.save(); ctx.strokeStyle = '#4A3A26'; ctx.lineCap = 'round'; ctx.lineWidth = 17;
    ctx.beginPath(); ctx.moveTo(px2, base);
    ctx.quadraticCurveTo(px2 - 46, (base + top) / 2, px2 - 84, top); ctx.stroke();
    // trunk rings
    ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(40,30,18,0.55)';
    for (let i = 1; i < 9; i++) {
      const t = i / 9, x = px2 - 84 * t * t - 8 * t, y = base - (base - top) * t;
      ctx.beginPath(); ctx.moveTo(x - 12, y); ctx.lineTo(x + 12, y - 6); ctx.stroke();
    }
    // fronds
    ctx.strokeStyle = '#3E5A3A'; ctx.lineWidth = 8;
    for (let i = 0; i < 9; i++) {
      const a = Math.PI * (0.02 + i * 0.12);
      ctx.beginPath(); ctx.moveTo(px2 - 84, top);
      ctx.quadraticCurveTo(px2 - 84 + Math.cos(a) * 150, top - Math.sin(a) * 120,
        px2 - 84 + Math.cos(a) * 235, top - Math.sin(a) * 60 + 66);
      ctx.stroke();
    }
    ctx.restore();
    // cut stem + hanging juice pot
    line(px2 - 70, top + 26, px2 - 34, top + 74, '#6B4A2A', 9);
    line(px2 - 34, top + 74, px2 - 34, top + 104, '#4A3018', 4);
    poly([[px2 - 62, top + 104], [px2 - 6, top + 104], [px2 - 16, top + 168], [px2 - 52, top + 168]], '#8A4A26');
    ellipse(px2 - 34, top + 104, 28, 9, '#5C3420');
    ellipse(px2 - 34, top + 102, 22, 7, '#F2E3C2');
    // grass tufts + dew at the foot
    ctx.save(); ctx.strokeStyle = '#47614E'; ctx.lineCap = 'round'; ctx.lineWidth = 5;
    for (let i = 0; i < 30; i++) {
      const x = 30 + hash01(i, 405) * (W - 60), hgt = Y(34) + hash01(i, 406) * Y(44);
      ctx.beginPath(); ctx.moveTo(x, D - Y(96));
      ctx.quadraticCurveTo(x + 8, D - Y(96) - hgt * 0.6, x + (hash01(i, 407) - 0.5) * 36, D - Y(96) - hgt);
      ctx.stroke();
    }
    ctx.restore();
    rowChips(Y(920), 'rgba(251,252,246,0.94)', '#6B7A6E', '#26382C', 64, 580, Y(96));
    footLine(D - 42, '#33473A', '#B44120', 64);
    return done(rect, rect.y + rect.h);
  }

  /* 2 · Boishakhi mela wheel — ferris wheel, cabins, stall bunting */
  if (variant === 'redo11_mela') {
    const bg = ctx.createLinearGradient(0, 0, 0, D);
    bg.addColorStop(0, '#FDEBD2'); bg.addColorStop(0.5, '#FBD9A8'); bg.addColorStop(1, '#F2B878');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, D);
    overlayPaperGrain(ctx, s, 0, 0, W, D);
    // bunting strings across the top
    const buntCols = ['#BE123C', '#E8A33D', '#2E7D6B', '#155E75', '#C2540A'];
    const bunting = (y0: number, sag: number, salt: number) => {
      ctx.save(); ctx.strokeStyle = 'rgba(90,50,20,0.7)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(-10, y0);
      ctx.quadraticCurveTo(W / 2, y0 + sag, W + 10, y0 - 16); ctx.stroke(); ctx.restore();
      for (let i = 0; i < 14; i++) {
        const t = (i + 0.5) / 14;
        const x = -10 + t * (W + 20);
        const y = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * (y0 + sag) + t * t * (y0 - 16);
        poly([[x - 24, y], [x + 24, y + 2], [x, y + 52]], buntCols[(i + salt) % 5]);
      }
    };
    bunting(Y(18), Y(86), 0);
    logoAt(48, Y(96), 46, true);
    dateAt(W - 48, Y(118), '#8A5A2A');
    pill(badge || cat || 'বৈশাখী মেলা', W / 2, Y(156), '#BE123C', '#FFF3DC', `800 22px ${ui}`, 'center', 42);
    headline(90, Y(216), W - 180, Y(190), 'center', '#5C1E10', '#BE123C', '#8A5A3A', true);
    // ferris wheel, centre stage
    const cx = W / 2, cy = Y(690), R = Y(252);
    // support legs
    line(cx - 150, D - Y(210), cx, cy, '#7C3A12', 16);
    line(cx + 150, D - Y(210), cx, cy, '#7C3A12', 16);
    line(cx - 104, D - Y(330), cx + 104, D - Y(330), '#7C3A12', 10);
    circle(cx, cy, R, undefined, '#8A3A16', 10);
    circle(cx, cy, R * 0.68, undefined, 'rgba(138,58,22,0.55)', 5);
    const cabinCols = ['#BE123C', '#E8A33D', '#2E7D6B', '#155E75', '#C2540A', '#7C2D4E'];
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2 + 0.13;
      const x = cx + Math.cos(a) * R, y = cy + Math.sin(a) * R;
      line(cx, cy, x, y, 'rgba(124,58,18,0.65)', 5);
      // cabin hanging from the rim point
      line(x, y, x, y + 26, '#5C2A0E', 5);
      ctx.fillStyle = cabinCols[i % 6];
      roundRect(ctx, x - 37, y + 26, 74, 56, 12); ctx.fill();
      poly([[x - 44, y + 30], [x, y + 2], [x + 44, y + 30]], '#5C2A0E');
      ctx.fillStyle = 'rgba(255,248,232,0.9)';
      roundRect(ctx, x - 24, y + 40, 48, 26, 6); ctx.fill();
    }
    circle(cx, cy, 34, '#E8A33D', '#8A3A16', 7);
    circle(cx, cy, 12, '#BE123C');
    // fair stalls along the foot
    const stall = (x: number, w: number, col: string) => {
      const top = D - Y(212);
      ctx.fillStyle = '#FFF8E8'; ctx.fillRect(x, top + Y(52), w, Y(118));
      for (let i = 0; i < 6; i++) {
        ctx.fillStyle = i % 2 ? '#FFF8E8' : col;
        poly([[x + (w * i) / 6, top + Y(52)], [x + (w * (i + 1)) / 6, top + Y(52)],
          [x + (w * (i + 1)) / 6 - 8, top], [x + (w * i) / 6 + 8, top]], i % 2 ? '#FFF8E8' : col);
      }
      ctx.fillStyle = col; ctx.fillRect(x, top + Y(118), w, 10);
      for (let i = 0; i < 5; i++) circle(x + 26 + i * ((w - 52) / 4), top + Y(92), 13, buntCols[i % 5]);
    };
    stall(40, 300, '#BE123C');
    stall(W - 340, 300, '#2E7D6B');
    bunting(D - Y(268), Y(54), 2);
    rowChips(Y(1036), 'rgba(255,248,232,0.95)', '#8A6A4A', '#5C1E10', 300, W - 600, Y(92));
    footLine(D - 40, '#6B3410', '#BE123C', 64);
    // no photo window on this design: wheel is the hero; report its bounds
    return done({ x: cx - R, y: cy - R, w: R * 2, h: R * 2 }, cy + R);
  }

  /* 3 · Nabanna harvest — golden paddy sheaves, sickle, harvest sun */
  if (variant === 'redo11_nabanna') {
    const bg = ctx.createLinearGradient(0, 0, 0, D);
    bg.addColorStop(0, '#FDF3D8'); bg.addColorStop(0.45, '#F7E3AC');
    bg.addColorStop(0.75, '#EFC96E'); bg.addColorStop(1, '#D9A82E');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, D);
    overlayPaperGrain(ctx, s, 0, 0, W, D);
    // harvest sun with ray ring
    const sx = 856, sy2 = Y(222);
    ctx.save(); ctx.strokeStyle = 'rgba(217,140,30,0.65)'; ctx.lineCap = 'round';
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      ctx.lineWidth = i % 2 ? 6 : 10;
      ctx.beginPath();
      ctx.moveTo(sx + Math.cos(a) * 96, sy2 + Math.sin(a) * 96);
      ctx.lineTo(sx + Math.cos(a) * (i % 2 ? 128 : 148), sy2 + Math.sin(a) * (i % 2 ? 128 : 148));
      ctx.stroke();
    }
    ctx.restore();
    circle(sx, sy2, 82, '#F2A81E');
    circle(sx, sy2, 64, '#F7BE45');
    logoAt(48, 40, 46, true);
    dateAt(W - 48, 62, '#8A6A1E');
    pill(badge || cat || 'নবান্ন উৎসব', 64, Y(104), '#9A6A10', '#FFF8DC', `800 21px ${ui}`, 'left', 40);
    headline(64, Y(162), 640, Y(250), 'left', '#4A3408', '#B44120', '#7A6228', true);
    // paddy field rows sweeping the lower half
    const vx = W * 0.58, vy = Y(600);
    ctx.fillStyle = '#E8BE45'; ctx.fillRect(0, vy, W, D - vy);
    for (let i = -6; i <= 12; i++) {
      ctx.save(); ctx.strokeStyle = i % 2 ? 'rgba(150,110,20,0.5)' : 'rgba(255,244,190,0.75)';
      ctx.lineWidth = 11; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(vx, vy); ctx.lineTo(i * 130, D); ctx.stroke(); ctx.restore();
    }
    // grain-head dots thickening toward viewer
    for (let i = 0; i < 200; i++) {
      const t = Math.pow(hash01(i, 411), 0.6);
      const x = hash01(i, 412) * W, y = vy + t * (D - vy - Y(100));
      ellipse(x, y, 4 + t * 8, 7 + t * 13, i % 3 ? '#F6CE54' : '#C98F1E', undefined, 2, 0.5);
    }
    // photo window left
    const rect = photoWin(64, Y(520), 540, Y(320), '#FFFCF0', 'hills');
    // bound sheaf standing right: stalks fanning from a tied waist
    const sheaf = (x: number, base: number, sc: number) => {
      ctx.save(); ctx.lineCap = 'round';
      for (let i = 0; i < 17; i++) {
        const spread = (i - 8) / 8;
        const tx2 = x + spread * 120 * sc, ty2 = base - Y(300) * sc + Math.abs(spread) * Y(56) * sc;
        ctx.strokeStyle = i % 2 ? '#C98F1E' : '#D9A82E'; ctx.lineWidth = 7 * sc;
        ctx.beginPath(); ctx.moveTo(x, base - Y(96) * sc);
        ctx.quadraticCurveTo(x + spread * 40 * sc, base - Y(210) * sc, tx2, ty2); ctx.stroke();
        // grain head
        ellipse(tx2, ty2 - 16 * sc, 11 * sc, 30 * sc, '#E8BE45', undefined, 2, spread * 0.7);
        ellipse(tx2 + 10 * sc, ty2 - 4 * sc, 8 * sc, 22 * sc, '#F2CE62', undefined, 2, spread * 0.7 + 0.4);
      }
      // stalks below the tie
      ctx.strokeStyle = '#B98A2E'; ctx.lineWidth = 8 * sc;
      for (let i = 0; i < 9; i++) {
        const spread = (i - 4) / 4;
        ctx.beginPath(); ctx.moveTo(x, base - Y(96) * sc);
        ctx.lineTo(x + spread * 62 * sc, base); ctx.stroke();
      }
      ctx.restore();
      // rope tie
      ctx.fillStyle = '#8A4A26'; roundRect(ctx, x - 44 * sc, base - Y(118) * sc, 88 * sc, Y(34) * sc, 10); ctx.fill();
      ctx.fillStyle = '#6B3410';
      for (let i = 0; i < 4; i++) ctx.fillRect(x - 44 * sc, base - Y(112) * sc + i * Y(8) * sc, 88 * sc, 3);
    };
    sheaf(838, D - Y(128), 1.12);
    sheaf(660, D - Y(104), 0.78);
    // sickle resting against the big sheaf
    ctx.save(); ctx.translate(948, D - Y(300)); ctx.rotate(0.5);
    ctx.strokeStyle = '#5C6650'; ctx.lineWidth = 15; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(0, 0, 86, Math.PI * 0.15, Math.PI * 1.25); ctx.stroke();
    ctx.strokeStyle = '#8FA39A'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(0, 0, 78, Math.PI * 0.2, Math.PI * 1.2); ctx.stroke();
    line(-78, 40, -128, 96, '#7C4A26', 20);
    ctx.restore();
    rowChips(Y(908), 'rgba(255,252,240,0.95)', '#8A7434', '#4A3408', 64, 540, Y(96));
    footLine(D - 42, '#6B5210', '#B44120', 64);
    return done(rect, rect.y + rect.h);
  }

  /* 4 · Ekushey Shaheed Minar — restrained black/white/red, wreaths */
  if (variant === 'redo11_minar') {
    ctx.fillStyle = '#F7F4EE'; ctx.fillRect(0, 0, W, D);
    overlayPaperGrain(ctx, s, 0, 0, W, D);
    // thin black frame, one red corner tick
    ctx.strokeStyle = '#1A1A1A'; ctx.lineWidth = 3; ctx.strokeRect(26, 26, W - 52, D - 52);
    ctx.fillStyle = '#C8102E'; ctx.fillRect(26, 26, 74, 10); ctx.fillRect(26, 26, 10, 74);
    logoAt(64, 56, 44, true);
    dateAt(W - 64, 78, '#55504A');
    pill(badge || cat || 'একুশে ফেব্রুয়ারি', W / 2, Y(122), '#1A1A1A', '#F7F4EE', `800 22px ${ui}`, 'center', 42);
    headline(110, Y(186), W - 220, Y(196), 'center', '#1A1A1A', '#C8102E', '#55504A', true);
    // red sun disc behind the minar
    const cx = W / 2, baseY = Y(892);
    circle(cx, Y(640), Y(238), '#C8102E');
    circle(cx, Y(640), Y(238), undefined, 'rgba(26,26,26,0.25)', 3);
    // Shaheed Minar: tall centre column, flanking columns, curved base wings
    const col = (x: number, w: number, top: number) => {
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.moveTo(x - w / 2, baseY);
      ctx.lineTo(x - w / 2, top + 44);
      ctx.quadraticCurveTo(x - w / 2, top, x, top);
      ctx.quadraticCurveTo(x + w / 2, top, x + w / 2, top + 44);
      ctx.lineTo(x + w / 2, baseY); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#1A1A1A'; ctx.lineWidth = 4; ctx.stroke();
    };
    // curved wing walls sweeping out from the base
    ctx.save(); ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = '#1A1A1A'; ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(120, baseY);
    ctx.quadraticCurveTo(cx - 190, baseY - Y(150), cx - 128, baseY - Y(210));
    ctx.lineTo(cx + 128, baseY - Y(210));
    ctx.quadraticCurveTo(cx + 190, baseY - Y(150), W - 120, baseY);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.restore();
    col(cx - 168, 74, Y(560));
    col(cx + 168, 74, Y(560));
    col(cx - 88, 84, Y(500));
    col(cx + 88, 84, Y(500));
    col(cx, 104, Y(428));
    // plinth steps
    ctx.fillStyle = '#1A1A1A';
    ctx.fillRect(150, baseY, W - 300, 14);
    ctx.fillRect(110, baseY + 22, W - 220, 14);
    // flower wreaths + scattered petals at the base
    const wreath = (x: number, y: number, r: number) => {
      circle(x, y, r, undefined, '#2E5A34', 9);
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        circle(x + Math.cos(a) * r, y + Math.sin(a) * r, 10, i % 3 ? '#E86A1E' : '#C8102E');
        circle(x + Math.cos(a) * r, y + Math.sin(a) * r, 4, '#FFF3DC');
      }
    };
    wreath(cx - 210, baseY + Y(52), 40);
    wreath(cx + 210, baseY + Y(52), 40);
    wreath(cx, baseY + Y(58), 46);
    for (let i = 0; i < 46; i++) {
      const x = 130 + hash01(i, 421) * (W - 260), y = baseY + Y(44) + hash01(i, 422) * Y(96);
      ellipse(x, y, 9, 5, i % 3 ? '#E86A1E' : '#C8102E', undefined, 2, hash01(i, 423) * 3);
    }
    // bare winter branches at the edges
    ctx.save(); ctx.strokeStyle = 'rgba(26,26,26,0.75)'; ctx.lineCap = 'round';
    const branch = (x: number, y: number, ang: number, len: number, w: number, depth: number) => {
      if (depth === 0 || len < 16) return;
      const ex = x + Math.cos(ang) * len, ey = y + Math.sin(ang) * len;
      ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(ex, ey); ctx.stroke();
      branch(ex, ey, ang - 0.42, len * 0.72, w * 0.7, depth - 1);
      branch(ex, ey, ang + 0.3, len * 0.76, w * 0.7, depth - 1);
    };
    branch(52, Y(780), -Math.PI / 2 + 0.35, Y(150), 11, 4);
    branch(W - 52, Y(780), -Math.PI / 2 - 0.35, Y(150), 11, 4);
    ctx.restore();
    boardRows(150, D - 158, W - 300, 36, '#55504A', '#1A1A1A', 'rgba(26,26,26,0.35)');
    footLine(D - 44, '#55504A', '#C8102E', 64);
    return done({ x: cx - 260, y: Y(428), w: 520, h: baseY - Y(428) }, baseY);
  }

  /* 5 · Flag sunrise — hoisting pole, waving flag, rays, parade ground */
  if (variant === 'redo11_flag') {
    const bg = ctx.createLinearGradient(0, 0, 0, D);
    bg.addColorStop(0, '#FDE8C8'); bg.addColorStop(0.42, '#FBD9A0');
    bg.addColorStop(0.7, '#B9D6A8'); bg.addColorStop(1, '#6E9A5E');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, D);
    // sunrise rays fanning from behind the pole base horizon
    const rx0 = 232, ry0 = Y(760);
    ctx.save();
    for (let i = 0; i < 13; i++) {
      const a = Math.PI + (i / 12) * Math.PI; // upper half fan
      ctx.fillStyle = i % 2 ? 'rgba(255,214,140,0.35)' : 'rgba(255,190,100,0.22)';
      poly([[rx0, ry0],
        [rx0 + Math.cos(a) * 1150, ry0 + Math.sin(a) * 1150],
        [rx0 + Math.cos(a + 0.11) * 1150, ry0 + Math.sin(a + 0.11) * 1150]],
        i % 2 ? 'rgba(255,214,140,0.35)' : 'rgba(255,190,100,0.22)');
    }
    ctx.restore();
    circle(rx0, ry0, 96, '#F7A83B');
    circle(rx0, ry0, 74, '#FBC65E');
    logoAt(48, 40, 46, true);
    dateAt(W - 48, 62, '#7A5A2A');
    pill(badge || cat || 'জাতীয় দিবস', W - 64, Y(104), '#006A4E', '#F2F9F0', `800 21px ${ui}`, 'right', 40);
    headline(648, Y(168), W - 712, Y(300), 'left', '#1E3A24', '#C8102E', '#5C6B4A', true);
    // parade ground with white lines in perspective
    const gy = Y(800);
    ctx.fillStyle = '#5E8A4E'; ctx.fillRect(0, gy, W, D - gy);
    ctx.fillStyle = '#6E9A5E'; ctx.fillRect(0, gy, W, Y(46));
    ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineCap = 'round';
    for (let i = -3; i <= 7; i++) {
      ctx.lineWidth = 7;
      ctx.beginPath(); ctx.moveTo(rx0 + i * 46, gy + Y(30)); ctx.lineTo(rx0 + i * 190, D); ctx.stroke();
    }
    [Y(900), Y(1010)].forEach((yy) => line(0, yy, W, yy, 'rgba(255,255,255,0.55)', 6));
    ctx.restore();
    // flag pole with finial + rope
    const poleX = 232, poleTop = Y(150), poleBase = Y(1010);
    line(poleX, poleBase, poleX, poleTop, '#EDEAE2', 13);
    line(poleX, poleBase, poleX, poleTop, 'rgba(90,90,90,0.5)', 4);
    circle(poleX, poleTop - 16, 15, '#E8A33D', '#B97A1E', 3);
    ctx.save(); ctx.strokeStyle = 'rgba(70,60,40,0.8)'; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.moveTo(poleX + 12, poleTop + 8);
    ctx.quadraticCurveTo(poleX + 34, (poleTop + poleBase) / 2, poleX + 14, poleBase - Y(120)); ctx.stroke();
    ctx.restore();
    // stepped plinth
    ctx.fillStyle = '#EDEAE2';
    ctx.fillRect(poleX - 92, poleBase, 184, Y(30));
    ctx.fillRect(poleX - 64, poleBase - Y(34), 128, Y(34));
    ctx.fillStyle = '#C8102E'; ctx.fillRect(poleX - 64, poleBase - Y(34), 128, 8);
    // waving flag: green field, red disc offset toward hoist, cloth shading
    const fx = poleX + 8, fy = poleTop + 6, fw = 372, fh = Y(252);
    const wave = (t: number) => Math.sin(t * Math.PI * 1.7) * 26 * t;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(fx, fy);
    for (let i = 1; i <= 24; i++) { const t = i / 24; ctx.lineTo(fx + fw * t, fy + wave(t) + t * 22); }
    for (let i = 24; i >= 0; i--) { const t = i / 24; ctx.lineTo(fx + fw * t, fy + fh + wave(t) + t * 22); }
    ctx.closePath(); ctx.clip();
    ctx.fillStyle = '#006A4E'; ctx.fillRect(fx, fy - 40, fw, fh + 110);
    // red disc, slightly toward the hoist, following the wave
    const dcx = fx + fw * 0.45, dcy = fy + fh / 2 + wave(0.45) + 10;
    circle(dcx, dcy, fh * 0.31, '#F42A41');
    // cloth fold shading
    for (let i = 0; i < 7; i++) {
      const t = i / 6;
      const grad = ctx.createLinearGradient(fx + fw * t, 0, fx + fw * (t + 0.09), 0);
      grad.addColorStop(0, 'rgba(0,0,0,0.20)'); grad.addColorStop(1, 'rgba(255,255,255,0.13)');
      ctx.fillStyle = grad; ctx.fillRect(fx + fw * t, fy - 40, fw * 0.09, fh + 110);
    }
    ctx.restore();
    ctx.save(); ctx.strokeStyle = 'rgba(0,60,40,0.5)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(fx, fy);
    for (let i = 1; i <= 24; i++) { const t = i / 24; ctx.lineTo(fx + fw * t, fy + wave(t) + t * 22); }
    ctx.stroke(); ctx.restore();
    // photo window right, on the parade ground edge
    const rect = photoWin(560, Y(560), 456, Y(300), '#FFFCF2', 'crowd');
    // salute silhouettes row, lower left
    [120, 210, 470].forEach((sx2, i) => {
      const sy3 = D - Y(104), sc = 1 - i * 0.08;
      circle(sx2, sy3 - Y(150) * sc, 21 * sc, '#22301F');
      line(sx2, sy3 - Y(130) * sc, sx2, sy3 - Y(52) * sc, '#22301F', 24 * sc);
      line(sx2, sy3 - Y(52) * sc, sx2 - 20 * sc, sy3, '#22301F', 14 * sc);
      line(sx2, sy3 - Y(52) * sc, sx2 + 20 * sc, sy3, '#22301F', 14 * sc);
      // saluting arm
      line(sx2 + 6, sy3 - Y(118) * sc, sx2 + 40 * sc, sy3 - Y(152) * sc, '#22301F', 11 * sc);
      line(sx2 - 6, sy3 - Y(118) * sc, sx2 - 26 * sc, sy3 - Y(64) * sc, '#22301F', 11 * sc);
    });
    rowChips(Y(920), 'rgba(255,252,242,0.95)', '#6B7A5A', '#1E3A24', 560, 456, Y(92));
    footLine(D - 42, '#F2F9F0', '#FFD98A', 64);
    return done(rect, rect.y + rect.h);
  }

  /* 6 · Stadium floodlights — bowl arcs, light towers, pitch glow (night) */
  if (variant === 'redo11_stadium') {
    const bg = ctx.createLinearGradient(0, 0, 0, D);
    bg.addColorStop(0, '#0B1226'); bg.addColorStop(0.5, '#16224A'); bg.addColorStop(1, '#0A2E1E');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, D);
    // stars
    for (let i = 0; i < 70; i++)
      circle(hash01(i, 431) * W, hash01(i, 432) * Y(430), 1.6 + hash01(i, 433) * 2.2, 'rgba(230,238,255,0.85)');
    logoAt(48, 40, 46, false);
    dateAt(W - 48, 62, 'rgba(220,232,255,0.9)');
    pill(badge || cat || 'ম্যাচ ডে', W / 2, Y(104), '#F2B90D', '#1A1405', `800 22px ${ui}`, 'center', 42);
    headline(90, Y(164), W - 180, Y(200), 'center', '#F4F7FF', '#F2B90D', 'rgba(205,218,245,0.92)', true);
    // floodlight towers with light cones
    const tower = (x: number, flip: boolean) => {
      const top = Y(430), base = Y(880);
      line(x, base, x + (flip ? -26 : 26), top + Y(70), '#2A3A5E', 13);
      line(x + (flip ? 44 : -44), base, x + (flip ? -26 : 26), top + Y(70), '#2A3A5E', 9);
      // head frame + lamp grid
      const hx = x + (flip ? -96 : -6), hy = top;
      ctx.fillStyle = '#1C2A4A'; roundRect(ctx, hx, hy, 102, Y(76), 10); ctx.fill();
      ctx.strokeStyle = '#3E5680'; ctx.lineWidth = 4; roundRect(ctx, hx, hy, 102, Y(76), 10); ctx.stroke();
      for (let r = 0; r < 3; r++)
        for (let c = 0; c < 4; c++)
          circle(hx + 16 + c * 24, hy + Y(16) + r * Y(23), 8.5, '#FFF3C4');
      ellipse(hx + 51, hy + Y(38), 96, Y(70), 'rgba(255,243,196,0.28)');
      // light cone toward the pitch
      const cone = ctx.createLinearGradient(hx + 51, hy, W / 2, Y(1010));
      cone.addColorStop(0, 'rgba(255,243,196,0.30)'); cone.addColorStop(1, 'rgba(255,243,196,0.02)');
      ctx.fillStyle = cone;
      poly([[hx + 20, hy + Y(76)], [hx + 82, hy + Y(76)], [W / 2 + (flip ? 260 : -40), Y(1040)], [W / 2 + (flip ? 40 : -260), Y(1040)]],
        'rgba(255,243,196,0.13)');
    };
    tower(96, false);
    tower(W - 96, true);
    // stadium bowl: tiered arcs with crowd speckle
    const bowlY = Y(560);
    const tiers: Array<[number, string]> = [[Y(120), '#22335E'], [Y(84), '#2A4070'], [Y(50), '#33497E']];
    tiers.forEach(([hgt, col], ti) => {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.moveTo(70, bowlY + ti * Y(64));
      ctx.quadraticCurveTo(W / 2, bowlY + ti * Y(64) + hgt, W - 70, bowlY + ti * Y(64));
      ctx.lineTo(W - 70, bowlY + ti * Y(64) + Y(58));
      ctx.quadraticCurveTo(W / 2, bowlY + ti * Y(64) + hgt + Y(58), 70, bowlY + ti * Y(64) + Y(58));
      ctx.closePath(); ctx.fill();
      // crowd dots along the tier
      for (let i = 0; i < 90; i++) {
        const t = hash01(i, 434 + ti * 7);
        const x = 90 + t * (W - 180);
        const y = bowlY + ti * Y(64) + Math.sin(t * Math.PI) * hgt * 0.82 + hash01(i, 440 + ti) * Y(44);
        circle(x, y, 3.2, ['#E8EDF8', '#F2B90D', '#E4572E', '#7FD4DC'][i % 4]);
      }
    });
    // roof rim + banner strip
    ctx.save(); ctx.strokeStyle = '#8FA8D8'; ctx.lineWidth = 8; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(60, bowlY - Y(16));
    ctx.quadraticCurveTo(W / 2, bowlY + Y(96), W - 60, bowlY - Y(16)); ctx.stroke(); ctx.restore();
    // pitch ellipse with glow + centre circle
    const py2 = Y(1006);
    ellipse(W / 2, py2, 470, Y(118), 'rgba(120,255,170,0.20)');
    ellipse(W / 2, py2, 440, Y(104), '#1E7A46');
    ellipse(W / 2, py2, 440, Y(104), undefined, 'rgba(255,255,255,0.85)', 5);
    ellipse(W / 2, py2, 130, Y(40), undefined, 'rgba(255,255,255,0.8)', 4);
    line(W / 2, py2 - Y(104), W / 2, py2 + Y(104), 'rgba(255,255,255,0.65)', 4);
    // mowing stripes on the pitch
    ctx.save();
    ctx.beginPath(); ctx.ellipse(W / 2, py2, 440, Y(104), 0, 0, Math.PI * 2); ctx.clip();
    for (let i = 0; i < 8; i++) {
      ctx.fillStyle = i % 2 ? 'rgba(255,255,255,0.07)' : 'rgba(0,0,0,0.07)';
      ctx.fillRect(W / 2 - 440 + i * 110, py2 - Y(110), 110, Y(220));
    }
    ctx.restore();
    rowChips(D - 124, 'rgba(16,28,58,0.92)', 'rgba(205,218,245,0.85)', '#F2B90D', 120, W - 240, Y(84));
    footLine(D - 38, 'rgba(220,232,255,0.92)', '#F2B90D', 64);
    return done({ x: 70, y: bowlY, w: W - 140, h: py2 - bowlY }, py2);
  }

  /* 7 · Football tactics — top-down pitch, player dots, arrows (16:9) */
  if (variant === 'redo11_tactics') {
    // Wide canvas (1280x720, deck ~624): lay out in absolute proportions.
    const bg = ctx.createLinearGradient(0, 0, W, D);
    bg.addColorStop(0, '#0E3D26'); bg.addColorStop(1, '#082A1A');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, D);
    logoAt(40, 30, 40, false);
    dateAt(W - 40, 50, 'rgba(220,245,228,0.9)');
    pill(badge || cat || 'কৌশল বিশ্লেষণ', 44, 84, '#F2B90D', '#1A1405', `800 20px ${ui}`, 'left', 38);
    headline(44, 138, 430, 210, 'left', '#F4FBF2', '#F2B90D', 'rgba(205,235,214,0.92)', true);
    // formation label + info rows under the headline
    text('ফরমেশন', 44, 392, `700 20px ${ui}`, 'rgba(205,235,214,0.85)');
    text(rows[0]?.value || '৪-৩-৩', 44, 436, `800 52px ${ui}`, '#F2B90D');
    rows.splice(0, 1); // formation already shown big above
    boardRows(44, 472, 400, 40, 'rgba(220,245,228,0.9)', '#FFFFFF', 'rgba(242,185,13,0.45)');
    footLine(D - 24, 'rgba(220,245,228,0.9)', '#F2B90D', 44);
    // pitch board right: striped grass, chalk lines
    const bx = 500, by = 84, bw = W - 544, bh = D - 128;
    ctx.fillStyle = '#F4FBF2'; roundRect(ctx, bx - 8, by - 8, bw + 16, bh + 16, 18); ctx.fill();
    ctx.save(); roundRect(ctx, bx, by, bw, bh, 12); ctx.clip();
    for (let i = 0; i < 10; i++) {
      ctx.fillStyle = i % 2 ? '#2E8A52' : '#35965C';
      ctx.fillRect(bx + (bw * i) / 10, by, bw / 10, bh);
    }
    ctx.strokeStyle = 'rgba(255,255,255,0.92)'; ctx.lineWidth = 4;
    ctx.strokeRect(bx + 26, by + 26, bw - 52, bh - 52);
    line(bx + bw / 2, by + 26, bx + bw / 2, by + bh - 26, 'rgba(255,255,255,0.92)', 4);
    circle(bx + bw / 2, by + bh / 2, 74, undefined, 'rgba(255,255,255,0.92)', 4);
    circle(bx + bw / 2, by + bh / 2, 5, '#FFFFFF');
    // boxes both ends
    ctx.strokeRect(bx + 26, by + bh / 2 - 118, 104, 236);
    ctx.strokeRect(bx + 26, by + bh / 2 - 56, 44, 112);
    ctx.strokeRect(bx + bw - 130, by + bh / 2 - 118, 104, 236);
    ctx.strokeRect(bx + bw - 70, by + bh / 2 - 56, 44, 112);
    // corner arcs
    [[bx + 26, by + 26, 0], [bx + bw - 26, by + 26, Math.PI / 2],
     [bx + bw - 26, by + bh - 26, Math.PI], [bx + 26, by + bh - 26, Math.PI * 1.5]].forEach(([x, y, a]) => {
      ctx.beginPath(); ctx.arc(x, y, 22, a, a + Math.PI / 2); ctx.stroke();
    });
    // player dots: home (yellow) 4-3-3 attacking right, away (red) block
    const dot = (fx: number, fy: number, col: string, num: string) => {
      const x = bx + fx * bw, y = by + fy * bh;
      circle(x, y, 21, col, '#FFFFFF', 3.5);
      text(num, x, y + 1, '800 19px Inter, sans-serif', col === '#F2B90D' ? '#1A1405' : '#FFFFFF', 'center');
      return [x, y] as [number, number];
    };
    const home: Array<[number, number, string]> = [
      [0.07, 0.5, '1'], [0.2, 0.16, '2'], [0.17, 0.38, '4'], [0.17, 0.62, '5'], [0.2, 0.84, '3'],
      [0.36, 0.5, '6'], [0.44, 0.3, '8'], [0.44, 0.7, '10'],
      [0.62, 0.18, '7'], [0.68, 0.5, '9'], [0.62, 0.82, '11'],
    ];
    const away: Array<[number, number, string]> = [
      [0.93, 0.5, '1'], [0.8, 0.2, '2'], [0.83, 0.42, '4'], [0.83, 0.58, '5'], [0.8, 0.8, '3'],
      [0.66, 0.36, '6'], [0.66, 0.64, '8'], [0.56, 0.5, '10'],
    ];
    // movement arrows first (under dots)
    const arrow = (fx: number, fy: number, tx2: number, ty2: number, col: string, curve = 0) => {
      const x1 = bx + fx * bw, y1 = by + fy * bh, x2 = bx + tx2 * bw, y2 = by + ty2 * bh;
      ctx.save(); ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = 5; ctx.lineCap = 'round';
      ctx.setLineDash([11, 8]);
      ctx.beginPath(); ctx.moveTo(x1, y1);
      ctx.quadraticCurveTo((x1 + x2) / 2, (y1 + y2) / 2 + curve, x2, y2); ctx.stroke();
      ctx.setLineDash([]);
      const ang = Math.atan2(y2 - ((y1 + y2) / 2 + curve), x2 - (x1 + x2) / 2);
      poly([[x2, y2], [x2 - Math.cos(ang - 0.42) * 24, y2 - Math.sin(ang - 0.42) * 24],
        [x2 - Math.cos(ang + 0.42) * 24, y2 - Math.sin(ang + 0.42) * 24]], col);
      ctx.restore();
    };
    arrow(0.62, 0.18, 0.82, 0.3, '#FFF3C4', -46);
    arrow(0.68, 0.5, 0.86, 0.48, '#FFF3C4', 30);
    arrow(0.2, 0.84, 0.42, 0.9, '#FFF3C4', 26);
    arrow(0.44, 0.3, 0.6, 0.24, 'rgba(255,255,255,0.85)', -30);
    away.forEach(([fx, fy, n]) => dot(fx, fy, '#C8102E', n));
    home.forEach(([fx, fy, n]) => dot(fx, fy, '#F2B90D', n));
    // ball near the striker's run
    circle(bx + 0.76 * bw, by + 0.44 * bh, 13, '#FFFFFF', '#1A1A1A', 3);
    circle(bx + 0.76 * bw, by + 0.44 * bh, 4.5, '#1A1A1A');
    ctx.restore();
    return done({ x: bx, y: by, w: bw, h: bh }, by + bh);
  }

  /* 8 · Chess board — perspective board, king/queen, notation rows */
  if (variant === 'redo11_chess') {
    const bg = ctx.createLinearGradient(0, 0, 0, D);
    bg.addColorStop(0, '#241A12'); bg.addColorStop(0.55, '#33241A'); bg.addColorStop(1, '#1A120C');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, D);
    overlayPaperGrain(ctx, s, 0, 0, W, D);
    logoAt(48, 40, 46, false);
    dateAt(W - 48, 62, 'rgba(240,226,200,0.9)');
    pill(badge || cat || 'দাবা ও মনন', W / 2, Y(104), '#C9A227', '#241A08', `800 22px ${ui}`, 'center', 42);
    headline(90, Y(164), W - 180, Y(196), 'center', '#F7EBD4', '#E8C55A', 'rgba(232,214,184,0.92)', true);
    // perspective chessboard: trapezoid, rows compressing toward the back
    const bx0 = 90, bx1 = W - 90, byTop = Y(452), byBot = Y(952);
    const rowY = (r: number) => byTop + (byBot - byTop) * Math.pow(r / 8, 1.35);
    const rowInset = (r: number) => 150 * (1 - r / 8);
    // board frame
    poly([[bx0 + rowInset(0) - 26, byTop - 22], [bx1 - rowInset(0) + 26, byTop - 22],
      [bx1 + 26, byBot + 24], [bx0 - 26, byBot + 24]], '#4A3018');
    for (let r = 0; r < 8; r++) {
      const y0 = rowY(r), y1 = rowY(r + 1);
      const ix0 = bx0 + rowInset(r), ix1 = bx1 - rowInset(r);
      const jx0 = bx0 + rowInset(r + 1), jx1 = bx1 - rowInset(r + 1);
      for (let c = 0; c < 8; c++) {
        const t0 = c / 8, t1 = (c + 1) / 8;
        poly([[ix0 + (ix1 - ix0) * t0, y0], [ix0 + (ix1 - ix0) * t1, y0],
          [jx0 + (jx1 - jx0) * t1, y1], [jx0 + (jx1 - jx0) * t0, y1]],
          (r + c) % 2 ? '#8A5A33' : '#EFD9B4');
      }
    }
    // pieces: simple turned-wood silhouettes with crowns
    const piece = (fx: number, r: number, sc: number, dark: boolean, kind: 'king' | 'queen' | 'pawn' | 'rook') => {
      const yBase = rowY(r + 1) - 6;
      const ix0 = bx0 + rowInset(r + 1), ix1 = bx1 - rowInset(r + 1);
      const x = ix0 + (ix1 - ix0) * fx;
      const body = dark ? '#2A1C12' : '#F7EBD4';
      const trim = dark ? '#C9A227' : '#8A5A33';
      ellipse(x, yBase, 34 * sc, 10 * sc, 'rgba(0,0,0,0.35)');
      // stem + collar + base
      poly([[x - 15 * sc, yBase - 6 * sc], [x - 10 * sc, yBase - 62 * sc],
        [x + 10 * sc, yBase - 62 * sc], [x + 15 * sc, yBase - 6 * sc]], body);
      ctx.fillStyle = body; roundRect(ctx, x - 27 * sc, yBase - 16 * sc, 54 * sc, 14 * sc, 6 * sc); ctx.fill();
      ellipse(x, yBase - 66 * sc, 21 * sc, 8 * sc, trim);
      if (kind === 'pawn') {
        circle(x, yBase - 92 * sc, 19 * sc, body, trim, 3);
      } else if (kind === 'rook') {
        ctx.fillStyle = body; roundRect(ctx, x - 23 * sc, yBase - 112 * sc, 46 * sc, 44 * sc, 6 * sc); ctx.fill();
        [-23, -8, 8].forEach((o) => { ctx.fillStyle = body; ctx.fillRect(x + o * sc, yBase - 128 * sc, 15 * sc, 20 * sc); });
      } else {
        // crowned head: coronet points
        poly([[x - 24 * sc, yBase - 66 * sc], [x - 26 * sc, yBase - 118 * sc], [x - 12 * sc, yBase - 96 * sc],
          [x, yBase - 126 * sc], [x + 12 * sc, yBase - 96 * sc], [x + 26 * sc, yBase - 118 * sc],
          [x + 24 * sc, yBase - 66 * sc]], body);
        circle(x - 26 * sc, yBase - 122 * sc, 6 * sc, trim);
        circle(x + 26 * sc, yBase - 122 * sc, 6 * sc, trim);
        if (kind === 'king') {
          line(x, yBase - 148 * sc, x, yBase - 122 * sc, trim, 7 * sc);
          line(x - 11 * sc, yBase - 138 * sc, x + 11 * sc, yBase - 138 * sc, trim, 7 * sc);
        } else {
          circle(x, yBase - 134 * sc, 9 * sc, trim);
        }
      }
    };
    piece(0.5, 1, 0.82, true, 'king');
    piece(0.36, 1, 0.78, true, 'queen');
    piece(0.66, 2, 0.72, true, 'rook');
    piece(0.24, 3, 0.66, true, 'pawn');
    piece(0.78, 3, 0.66, true, 'pawn');
    piece(0.44, 6, 1.18, false, 'queen');
    piece(0.6, 6, 1.24, false, 'king');
    piece(0.26, 6, 0.95, false, 'pawn');
    piece(0.8, 5, 0.88, false, 'rook');
    // notation strip under the board (editable info rows as moves)
    const ny = Y(978);
    ctx.fillStyle = '#F7EBD4'; roundRect(ctx, 90, ny, W - 180, Y(152), 14); ctx.fill();
    ctx.fillStyle = '#C9A227'; roundRect(ctx, 90, ny, W - 180, Y(40), 14); ctx.fill();
    ctx.fillRect(90, ny + Y(26), W - 180, Y(14));
    text('চালের হিসাব', 122, ny + Y(21), `800 23px ${ui}`, '#241A08');
    text('সাদা · কালো', W - 122, ny + Y(21), `800 20px ${ui}`, '#241A08', 'right');
    boardRows(122, ny + Y(50), W - 244, Y(33), '#5C4632', '#241A12', 'rgba(138,90,51,0.45)');
    footLine(D - 40, 'rgba(240,226,200,0.92)', '#E8C55A', 64);
    return done({ x: bx0, y: byTop, w: bx1 - bx0, h: byBot - byTop }, byBot);
  }

  /* 9 · Carrom board — top-down board, coins, striker, pockets */
  if (variant === 'redo11_carrom') {
    const bg = ctx.createRadialGradient(W / 2, D * 0.46, 160, W / 2, D * 0.55, D * 0.9);
    bg.addColorStop(0, '#7C4A26'); bg.addColorStop(1, '#4A2A14');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, D);
    overlayPaperGrain(ctx, s, 0, 0, W, D);
    logoAt(48, 40, 46, false);
    dateAt(W - 48, 62, 'rgba(250,236,214,0.92)');
    pill(badge || cat || 'ক্যারম আড্ডা', W / 2, Y(104), '#C8102E', '#FFF3DC', `800 22px ${ui}`, 'center', 42);
    headline(90, Y(164), W - 180, Y(190), 'center', '#FFF6E2', '#F2B544', 'rgba(245,228,198,0.92)', true);
    // board: wooden frame, pale playing surface
    const bs = Math.min(W - 150, Y(560));
    const bx = (W - bs) / 2, by = Y(412);
    ctx.fillStyle = '#2E1A0C'; roundRect(ctx, bx - 16, by - 16, bs + 32, bs + 32, 26); ctx.fill();
    ctx.fillStyle = '#5C3418'; roundRect(ctx, bx, by, bs, bs, 18); ctx.fill();
    const pad = bs * 0.055;
    ctx.fillStyle = '#F2DFB4'; roundRect(ctx, bx + pad, by + pad, bs - pad * 2, bs - pad * 2, 10); ctx.fill();
    const ix = bx + pad, iy = by + pad, iw = bs - pad * 2;
    const cx = W / 2, cy = by + bs / 2;
    // pockets at corners
    [[ix + 34, iy + 34], [ix + iw - 34, iy + 34], [ix + 34, iy + iw - 34], [ix + iw - 34, iy + iw - 34]].forEach(([x, y]) => {
      circle(x, y, 34, '#1A0E06', '#8A5A33', 6);
      circle(x, y, 22, '#000000');
    });
    // base lines with end circles (four sides)
    ctx.save(); ctx.strokeStyle = '#8A3A16'; ctx.lineWidth = 4;
    const baseOff = iw * 0.16, baseLen = iw * 0.52;
    const baseLine = (x1: number, y1: number, x2: number, y2: number) => {
      line(x1, y1, x2, y2, '#8A3A16', 4);
      circle(x1, y1, 21, '#F2DFB4', '#C8102E', 4);
      circle(x2, y2, 21, '#F2DFB4', '#C8102E', 4);
      circle(x1, y1, 6, '#C8102E'); circle(x2, y2, 6, '#C8102E');
    };
    baseLine(cx - baseLen / 2, iy + iw - baseOff, cx + baseLen / 2, iy + iw - baseOff);
    baseLine(cx - baseLen / 2, iy + baseOff, cx + baseLen / 2, iy + baseOff);
    baseLine(ix + baseOff, cy - baseLen / 2, ix + baseOff, cy + baseLen / 2);
    baseLine(ix + iw - baseOff, cy - baseLen / 2, ix + iw - baseOff, cy + baseLen / 2);
    // foul lines diagonally toward pockets
    [[ix + 74, iy + 74, 1, 1], [ix + iw - 74, iy + 74, -1, 1],
     [ix + 74, iy + iw - 74, 1, -1], [ix + iw - 74, iy + iw - 74, -1, -1]].forEach(([x, y, dx, dy]) => {
      line(x, y, x + dx * iw * 0.17, y + dy * iw * 0.17, '#8A3A16', 4);
      circle(x + dx * iw * 0.17, y + dy * iw * 0.17, 7, '#C8102E');
    });
    ctx.restore();
    // centre circles + queen ring
    circle(cx, cy, iw * 0.17, undefined, '#8A3A16', 4);
    circle(cx, cy, iw * 0.085, undefined, '#C8102E', 4);
    // coins: queen centre, alternating ring, a few scattered
    const coin = (x: number, y: number, col: string, ring: string) => {
      circle(x, y, 21, col, ring, 3.5);
      circle(x, y, 9, undefined, ring, 2.5);
    };
    coin(cx, cy, '#C8102E', '#7C0A1E');
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + 0.39;
      coin(cx + Math.cos(a) * iw * 0.085, cy + Math.sin(a) * iw * 0.085,
        i % 2 ? '#2A1C12' : '#FFF8E8', i % 2 ? '#000000' : '#C9B48A');
    }
    coin(cx - iw * 0.3, cy + iw * 0.22, '#FFF8E8', '#C9B48A');
    coin(cx + iw * 0.34, cy - iw * 0.18, '#2A1C12', '#000000');
    coin(cx + iw * 0.2, cy + iw * 0.34, '#FFF8E8', '#C9B48A');
    // striker on the bottom base line, aimed with a dotted path
    const stx = cx - iw * 0.14, sty = iy + iw - baseOff;
    ctx.save(); ctx.strokeStyle = 'rgba(200,16,46,0.75)'; ctx.lineWidth = 4; ctx.setLineDash([10, 9]);
    ctx.beginPath(); ctx.moveTo(stx, sty - 34); ctx.lineTo(cx - iw * 0.05, cy + iw * 0.1); ctx.stroke();
    ctx.restore();
    circle(stx, sty, 33, '#F7EBD4', '#8A3A16', 5);
    circle(stx, sty, 19, undefined, '#C8102E', 4);
    circle(stx, sty, 6, '#C8102E');
    // powder dust specks
    for (let i = 0; i < 60; i++)
      circle(ix + hash01(i, 441) * iw, iy + hash01(i, 442) * iw, 2.4, 'rgba(255,255,255,0.55)');
    rowChips(Y(1036), 'rgba(255,246,226,0.95)', '#8A6A4A', '#4A2A14', 120, W - 240, Y(92));
    footLine(D - 40, 'rgba(250,236,214,0.94)', '#F2B544', 64);
    return done({ x: bx, y: by, w: bs, h: bs }, by + bs);
  }

  /* 10 · Ludo board — path squares, home triangles, dice */
  if (variant === 'redo11_ludo') {
    const bg = ctx.createLinearGradient(0, 0, 0, D);
    bg.addColorStop(0, '#FFF6E2'); bg.addColorStop(1, '#FBE3BC');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, D);
    overlayPaperGrain(ctx, s, 0, 0, W, D);
    logoAt(48, 40, 46, true);
    dateAt(W - 48, 62, '#8A6A3A');
    pill(badge || cat || 'লুডু আড্ডা', W / 2, Y(104), '#155E75', '#EAF6FA', `800 22px ${ui}`, 'center', 42);
    headline(90, Y(164), W - 180, Y(190), 'center', '#33241A', '#C8102E', '#7A6248', true);
    // board
    const bs = Math.min(W - 170, Y(548));
    const bx = (W - bs) / 2, by = Y(408);
    const cell = bs / 15;
    ctx.fillStyle = '#33241A'; roundRect(ctx, bx - 14, by - 14, bs + 28, bs + 28, 22); ctx.fill();
    ctx.fillStyle = '#FFFFFF'; roundRect(ctx, bx, by, bs, bs, 12); ctx.fill();
    const cols4 = ['#C8102E', '#2E7D4F', '#E8A33D', '#155E75'];
    // home yards (6x6 corners) with white inner + 4 token spots
    const yard = (gx: number, gy: number, col: string) => {
      ctx.fillStyle = col; ctx.fillRect(bx + gx * cell, by + gy * cell, cell * 6, cell * 6);
      ctx.fillStyle = '#FFFFFF';
      roundRect(ctx, bx + (gx + 1) * cell, by + (gy + 1) * cell, cell * 4, cell * 4, 14); ctx.fill();
      [[1.9, 1.9], [4.1, 1.9], [1.9, 4.1], [4.1, 4.1]].forEach(([ox, oy]) => {
        circle(bx + (gx + ox) * cell, by + (gy + oy) * cell, cell * 0.52, col, '#FFFFFF', 4);
        circle(bx + (gx + ox) * cell, by + (gy + oy) * cell, cell * 0.2, '#FFFFFF');
      });
    };
    yard(0, 0, cols4[0]); yard(9, 0, cols4[1]); yard(9, 9, cols4[3]); yard(0, 9, cols4[2]);
    // path squares: white with grey grid, coloured home columns + starts
    ctx.save(); ctx.strokeStyle = 'rgba(51,36,26,0.4)'; ctx.lineWidth = 2;
    for (let r = 0; r < 15; r++) {
      for (let c = 0; c < 15; c++) {
        const inYard = (r < 6 || r > 8) && (c < 6 || c > 8);
        if (inYard) continue;
        ctx.strokeRect(bx + c * cell, by + r * cell, cell, cell);
      }
    }
    ctx.restore();
    const sq = (c: number, r: number, col: string) => {
      ctx.fillStyle = col; ctx.fillRect(bx + c * cell + 2, by + r * cell + 2, cell - 4, cell - 4);
    };
    for (let i = 1; i <= 5; i++) { sq(i, 7, cols4[0]); sq(7, i, cols4[1]); sq(14 - i, 7, cols4[3]); sq(7, 14 - i, cols4[2]); }
    sq(1, 6, cols4[0]); sq(8, 1, cols4[1]); sq(13, 8, cols4[3]); sq(6, 13, cols4[2]);
    // safe-star squares
    [[2, 8], [6, 2], [12, 6], [8, 12]].forEach(([c, r]) => {
      const x = bx + (c + 0.5) * cell, y = by + (r + 0.5) * cell;
      ctx.save(); ctx.fillStyle = '#8A6A3A'; ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2 - Math.PI / 2, rr = i % 2 ? cell * 0.16 : cell * 0.36;
        const sx2 = x + Math.cos(a) * rr, sy2 = y + Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(sx2, sy2); else ctx.lineTo(sx2, sy2);
      }
      ctx.closePath(); ctx.fill(); ctx.restore();
    });
    // centre home triangles
    const ccx = bx + bs / 2, ccy = by + bs / 2, hc = cell * 1.5;
    poly([[ccx - hc, ccy - hc], [ccx + hc, ccy - hc], [ccx, ccy]], cols4[1]);
    poly([[ccx + hc, ccy - hc], [ccx + hc, ccy + hc], [ccx, ccy]], cols4[3]);
    poly([[ccx + hc, ccy + hc], [ccx - hc, ccy + hc], [ccx, ccy]], cols4[2]);
    poly([[ccx - hc, ccy + hc], [ccx - hc, ccy - hc], [ccx, ccy]], cols4[0]);
    ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 3;
    ctx.strokeRect(ccx - hc, ccy - hc, hc * 2, hc * 2);
    // tokens racing on the path
    const token = (c: number, r: number, col: string) => {
      const x = bx + (c + 0.5) * cell, y = by + (r + 0.5) * cell;
      ellipse(x, y + cell * 0.34, cell * 0.4, cell * 0.14, 'rgba(0,0,0,0.25)');
      poly([[x - cell * 0.3, y + cell * 0.34], [x, y - cell * 0.3], [x + cell * 0.3, y + cell * 0.34]], col);
      circle(x, y - cell * 0.34, cell * 0.3, col, '#FFFFFF', 3.5);
      circle(x, y - cell * 0.34, cell * 0.12, '#FFFFFF');
    };
    token(3, 7, cols4[0]); token(7, 3, cols4[1]); token(11, 7, cols4[3]); token(7, 11, cols4[2]);
    token(5, 6, cols4[0]); token(9, 8, cols4[3]);
    // dice tumbling at the board corners
    const dice = (x: number, y: number, size: number, rot: number, pips: Array<[number, number]>) => {
      ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
      ctx.fillStyle = 'rgba(0,0,0,0.18)'; roundRect(ctx, -size / 2 + 6, -size / 2 + 10, size, size, 16); ctx.fill();
      ctx.fillStyle = '#FFFFFF'; roundRect(ctx, -size / 2, -size / 2, size, size, 16); ctx.fill();
      ctx.strokeStyle = 'rgba(51,36,26,0.35)'; ctx.lineWidth = 3;
      roundRect(ctx, -size / 2, -size / 2, size, size, 16); ctx.stroke();
      pips.forEach(([ox, oy]) => circle(ox * size * 0.26, oy * size * 0.26, size * 0.09, '#33241A'));
      ctx.restore();
    };
    dice(bx - 6, by + bs - 30, 104, -0.32, [[-1, -1], [0, 0], [1, 1], [1, -1], [-1, 1]]);
    dice(bx + bs + 4, by + 44, 92, 0.4, [[-1, -1], [1, 1]]);
    rowChips(Y(1032), 'rgba(255,255,255,0.95)', '#8A6A3A', '#33241A', 120, W - 240, Y(92));
    footLine(D - 40, '#6B4A26', '#C8102E', 64);
    return done({ x: bx, y: by, w: bs, h: bs }, by + bs);
  }

  /* 11 · Nouka baich — long racing boat, oars, splash, crowd bank */
  if (variant === 'redo11_nouka') {
    const bg = ctx.createLinearGradient(0, 0, 0, D);
    bg.addColorStop(0, '#BFE3EE'); bg.addColorStop(0.4, '#DFF0E4');
    bg.addColorStop(0.62, '#7FB8C9'); bg.addColorStop(1, '#1E6B7E');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, D);
    circle(150, Y(190), 56, '#FFF3D6');
    ellipse(150, Y(190), 120, 120, 'rgba(255,243,214,0.4)');
    // crowd bank on the far shore
    ctx.fillStyle = '#3E6B4A';
    ctx.beginPath(); ctx.moveTo(0, Y(560));
    for (let x = 0; x <= W; x += 60) ctx.lineTo(x, Y(560) - Math.sin(x / 130) * 16);
    ctx.lineTo(W, Y(640)); ctx.lineTo(0, Y(640)); ctx.closePath(); ctx.fill();
    for (let i = 0; i < 90; i++) {
      const x = 20 + hash01(i, 451) * (W - 40), y = Y(548) + hash01(i, 452) * Y(58);
      circle(x, y, 9, ['#C2540A', '#155E75', '#E8A33D', '#BE123C', '#F2E3C2'][i % 5]);
      circle(x, y - 13, 6.5, '#6B4632');
    }
    // flags on the bank
    [140, 420, 700, 960].forEach((fx, i) => {
      line(fx, Y(560), fx, Y(452), '#4A3018', 6);
      poly([[fx, Y(452)], [fx + 66, Y(470)], [fx, Y(492)]], ['#C8102E', '#006A4E', '#E8A33D', '#155E75'][i]);
    });
    logoAt(48, 40, 46, true);
    dateAt(W - 48, 62, '#2E5A6B');
    pill(badge || cat || 'নৌকা বাইচ', W / 2, Y(104), '#0E5A6B', '#EAF6FA', `800 22px ${ui}`, 'center', 42);
    headline(90, Y(164), W - 180, Y(200), 'center', '#0B3442', '#C8102E', '#3A6572', true);
    // river surface with speed lines
    ctx.fillStyle = 'rgba(20,100,120,0.35)'; ctx.fillRect(0, Y(640), W, D - Y(640));
    for (let r = 0; r < 7; r++) {
      ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 4; ctx.lineCap = 'round';
      ctx.beginPath();
      for (let x = 0; x <= W; x += 30) {
        const yy = Y(680) + r * Y(64) + Math.sin((x + r * 110) / 64) * 7;
        if (x === 0) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
      }
      ctx.stroke(); ctx.restore();
    }
    // long racing boat, bow sweeping up at right with painted prow
    const boatY = Y(872);
    // wake + splash
    for (let i = 0; i < 40; i++) {
      const x = 60 + hash01(i, 453) * (W - 160), y = boatY + Y(30) + hash01(i, 454) * Y(90);
      ellipse(x, y, 16 + hash01(i, 455) * 30, 6, 'rgba(255,255,255,0.65)');
    }
    // hull
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(46, boatY - Y(66));
    ctx.quadraticCurveTo(W * 0.42, boatY + Y(58), W - 210, boatY - Y(6));
    ctx.quadraticCurveTo(W - 96, boatY - Y(52), W - 62, boatY - Y(196));
    ctx.quadraticCurveTo(W - 130, boatY - Y(120), W - 230, boatY - Y(84));
    ctx.quadraticCurveTo(W * 0.42, boatY - Y(6), 96, boatY - Y(96));
    ctx.quadraticCurveTo(56, boatY - Y(92), 46, boatY - Y(66));
    ctx.closePath();
    ctx.fillStyle = '#7C3A12'; ctx.fill();
    ctx.clip();
    ctx.fillStyle = '#C8102E'; ctx.fillRect(0, boatY - Y(96), W, Y(30));
    ctx.fillStyle = '#E8A33D'; ctx.fillRect(0, boatY - Y(62), W, Y(14));
    // painted scales along the hull
    ctx.strokeStyle = 'rgba(255,220,160,0.55)'; ctx.lineWidth = 3.5;
    for (let i = 0; i < 16; i++) {
      ctx.beginPath(); ctx.arc(120 + i * 56, boatY - Y(18), 26, 0, Math.PI); ctx.stroke();
    }
    ctx.restore();
    // prow eye + crest feathers
    circle(W - 108, boatY - Y(150), 17, '#FFF8E8');
    circle(W - 108, boatY - Y(150), 8, '#1A1A1A');
    for (let i = 0; i < 5; i++)
      ellipse(W - 84 + i * 9, boatY - Y(196) - i * 7, 9, 30, ['#C8102E', '#E8A33D', '#006A4E'][i % 3], undefined, 2, 0.5 - i * 0.16);
    // rowers in rhythm + oars dipping
    const rowerCols = ['#C8102E', '#E8A33D', '#006A4E', '#155E75'];
    for (let i = 0; i < 8; i++) {
      const x = 190 + i * 88, lean = i % 2 ? 12 : -8;
      const hy = boatY - Y(150) - (i % 2) * 8;
      circle(x + lean, hy, 19, '#6B4632');
      ellipse(x + lean, hy - 15, 21, 9, rowerCols[i % 4]); // headband
      line(x + lean, hy + 18, x - lean * 0.4, boatY - Y(66), rowerCols[i % 4], 26);
      // arms to oar
      line(x + lean * 0.4, hy + 44, x + 44, boatY - Y(84), '#6B4632', 11);
      // oar shaft into the water + blade splash
      line(x + 44, boatY - Y(84), x + 96, boatY + Y(52), '#5C3A1C', 8);
      ellipse(x + 100, boatY + Y(58), 30, 9, 'rgba(255,255,255,0.85)');
      for (let d = 0; d < 4; d++)
        circle(x + 84 + hash01(i * 4 + d, 456) * 44, boatY + Y(30) - hash01(i * 4 + d, 457) * Y(36), 4.5, 'rgba(255,255,255,0.9)');
    }
    // drummer at the stern
    circle(112, boatY - Y(176), 21, '#6B4632');
    line(112, boatY - Y(156), 118, boatY - Y(84), '#7C2D4E', 28);
    ellipse(160, boatY - Y(118), 34, 40, '#E8DCC2', '#8A5A33', 5);
    line(124, boatY - Y(140), 150, boatY - Y(196), '#5C3A1C', 8);
    line(124, boatY - Y(132), 186, boatY - Y(178), '#5C3A1C', 8);
    rowChips(Y(1046), 'rgba(255,252,244,0.95)', '#4A7A84', '#0B3442', 120, W - 240, Y(92));
    footLine(D - 40, '#EAF6FA', '#FFD98A', 64);
    return done({ x: 46, y: boatY - Y(220), w: W - 108, h: Y(280) }, boatY + Y(60));
  }

  /* 12 · Jatra poster — painted border, dramatic type stack, crown motif */
  if (variant === 'redo11_jatra') {
    const bg = ctx.createRadialGradient(W / 2, D * 0.38, 140, W / 2, D * 0.52, D * 0.92);
    bg.addColorStop(0, '#5C1030'); bg.addColorStop(0.6, '#420A24'); bg.addColorStop(1, '#2A0616');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, D);
    overlayPaperGrain(ctx, s, 0, 0, W, D);
    // painted poster border: double gold rule + scalloped inner edge
    ctx.strokeStyle = '#E8A33D'; ctx.lineWidth = 7; ctx.strokeRect(30, 30, W - 60, D - 60);
    ctx.strokeStyle = 'rgba(232,163,61,0.6)'; ctx.lineWidth = 3; ctx.strokeRect(50, 50, W - 100, D - 100);
    ctx.save(); ctx.fillStyle = '#E8A33D';
    const scallop = (x: number, y: number) => { ctx.beginPath(); ctx.arc(x, y, 11, 0, Math.PI * 2); ctx.fill(); };
    for (let x = 84; x < W - 60; x += 44) { scallop(x, 50); scallop(x, D - 50); }
    for (let y = 94; y < D - 60; y += 44) { scallop(50, y); scallop(W - 50, y); }
    ctx.restore();
    // corner flourishes
    [[86, 86], [W - 86, 86], [86, D - 86], [W - 86, D - 86]].forEach(([x, y]) => {
      circle(x, y, 26, '#E8A33D');
      circle(x, y, 15, '#7C1038');
      circle(x, y, 6, '#F2CE62');
    });
    logoAt(84, 74, 44, false);
    dateAt(W - 84, 96, 'rgba(250,230,196,0.92)');
    // ornate crown motif above the title stack
    const cx = W / 2, cy = Y(238);
    ctx.save();
    ctx.shadowColor = 'rgba(232,163,61,0.55)'; ctx.shadowBlur = 34;
    poly([[cx - 150, cy + Y(66)], [cx - 168, cy - Y(52)], [cx - 76, cy + Y(6)],
      [cx, cy - Y(96)], [cx + 76, cy + Y(6)], [cx + 168, cy - Y(52)], [cx + 150, cy + Y(66)]], '#E8A33D');
    ctx.restore();
    ctx.fillStyle = '#B97A1E'; roundRect(ctx, cx - 158, cy + Y(66), 316, Y(34), 10); ctx.fill();
    [[-168, -52], [0, -96], [168, -52]].forEach(([ox, oy]) => {
      circle(cx + ox, cy + Y(oy) - 14, 17, '#F2CE62', '#B97A1E', 3);
    });
    // jewels on the crown band
    [-104, -52, 0, 52, 104].forEach((ox, i) => {
      poly([[cx + ox, cy + Y(44)], [cx + ox + 17, cy + Y(66)], [cx + ox, cy + Y(88)], [cx + ox - 17, cy + Y(66)]],
        ['#C8102E', '#155E75', '#C8102E', '#2E7D4F', '#C8102E'][i]);
    });
    pill(badge || cat || 'যাত্রা পালা', cx, Y(392), '#C8102E', '#FFF3DC', `800 23px ${ui}`, 'center', 44);
    // dramatic type stack: headline big, subhead between rules
    headline(110, Y(464), W - 220, Y(270), 'center', '#FFF3DC', '#F2CE62', 'rgba(250,230,196,0.94)', true);
    // crossed swords + mask pair under the stack
    const my = Y(820);
    ctx.save(); ctx.lineCap = 'round';
    line(cx - 210, my + Y(90), cx + 150, my - Y(70), '#C9CFD8', 11);
    line(cx + 210, my + Y(90), cx - 150, my - Y(70), '#C9CFD8', 11);
    poly([[cx + 150, my - Y(70)], [cx + 196, my - Y(104)], [cx + 168, my - Y(48)]], '#E8EDF4');
    poly([[cx - 150, my - Y(70)], [cx - 196, my - Y(104)], [cx - 168, my - Y(48)]], '#E8EDF4');
    line(cx - 196, my + Y(62), cx - 168, my + Y(104), '#8A5A33', 15);
    line(cx + 196, my + Y(62), cx + 168, my + Y(104), '#8A5A33', 15);
    ctx.restore();
    // theatre masks: smiling gold, frowning cream
    const mask = (x: number, y: number, fill: string, smile: boolean) => {
      ctx.save();
      ctx.fillStyle = fill;
      ctx.beginPath();
      ctx.moveTo(x - 62, y - Y(64));
      ctx.quadraticCurveTo(x, y - Y(96), x + 62, y - Y(64));
      ctx.quadraticCurveTo(x + 70, y + Y(40), x, y + Y(88));
      ctx.quadraticCurveTo(x - 70, y + Y(40), x - 62, y - Y(64));
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(42,6,22,0.6)'; ctx.lineWidth = 4; ctx.stroke();
      ellipse(x - 26, y - Y(18), 13, 8, '#2A0616', undefined, 2, -0.3);
      ellipse(x + 26, y - Y(18), 13, 8, '#2A0616', undefined, 2, 0.3);
      ctx.strokeStyle = '#2A0616'; ctx.lineWidth = 6; ctx.lineCap = 'round';
      ctx.beginPath();
      if (smile) ctx.arc(x, y + Y(18), 30, Math.PI * 0.15, Math.PI * 0.85);
      else ctx.arc(x, y + Y(58), 28, Math.PI * 1.15, Math.PI * 1.85);
      ctx.stroke();
      // brow arcs
      ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(x - 26, y - Y(30), 16, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
      ctx.beginPath(); ctx.arc(x + 26, y - Y(30), 16, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
      ctx.restore();
    };
    mask(cx - 86, my, '#F2CE62', true);
    mask(cx + 86, my, '#F7EBD4', false);
    // marquee bulbs along the inner border bottom
    for (let i = 0; i < 18; i++) {
      const x = 110 + i * ((W - 220) / 17);
      circle(x, D - 218, 9, i % 2 ? '#F2CE62' : '#FFF3DC');
      ellipse(x, D - 218, 20, 20, 'rgba(242,206,98,0.3)');
    }
    boardRows(150, D - 190, W - 300, 36, 'rgba(250,230,196,0.9)', '#F2CE62', 'rgba(232,163,61,0.45)');
    if (isElementActive(s, 'domain') && (s.domainText || '').trim())
      text(s.domainText.trim(), 126, D - 62, '800 22px Inter, sans-serif', 'rgba(250,230,196,0.92)');
    if (isElementActive(s, 'footerCta') && (s.footerCta || '').trim())
      text(s.footerCta.trim(), W - 126, D - 62, `800 22px ${ui}`, '#F2CE62', 'right', W * 0.4);
    return done({ x: cx - 200, y: Y(150), w: 400, h: Y(220) }, my + Y(100));
  }

  return null;
}
