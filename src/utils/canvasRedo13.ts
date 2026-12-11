import { isElementActive, roundRect, truncateText } from './canvasHelpers';
import {
  drawBrandLogo,
  drawEditorialTypography,
  drawPhotoCredit,
  getUiBodyFontStack,
  type RenderContext,
} from './canvasDrawParts';
import type { ProTemplateResult } from './canvasTemplatesProA';
import type { InfoRowItem } from '../types/studio';

/* ============================================================================
   Redo batch 13 — FINAL rollout batch: the last twelve bespoke layouts
   (river erosion, cyclone shelter, earthquake safety, dengue awareness,
   vaccination, solar village, wind turbines, metro viaduct, Padma bridge
   night, telescope astronomy, DNA helix, AI robot). With these, all 144
   presets carry a designVariant. Keyed on exact designVariant; siblings
   keep the old mould. Bottom advertisement bar on every card; no side
   rails. Inspiration only — nothing copied. Deterministic texture
   placement (no Math.random).
   ============================================================================ */

const hash01 = (i: number, salt = 0): number => {
  let h = (i + 1) * 2654435761 + salt * 40503;
  h = (h ^ (h >> 13)) * 1274126177;
  return ((h ^ (h >> 16)) >>> 0) / 4294967295;
};

export function renderRedo13(
  ctx: CanvasRenderingContext2D,
  rc: RenderContext
): ProTemplateResult | null {
  const { s, W, deckBottom: D, dateText } = rc;
  const variant = s.designVariant || '';
  if (!variant.startsWith('redo13_')) return null;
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
  // Wide (16:9) footer kept inside the left text column.
  const footWide = (color: string, ctaColor: string) => {
    if (isElementActive(s, 'domain') && (s.domainText || '').trim())
      text(s.domainText.trim(), 44, D - 26, '800 21px Inter, sans-serif', color);
    if (isElementActive(s, 'footerCta') && (s.footerCta || '').trim())
      text(s.footerCta.trim(), 468, D - 26, `800 21px ${ui}`, ctaColor, 'right', 230);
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
      text(r.label, x, cy, `700 24px ${ui}`, labelColor, 'left', w * 0.5);
      ctx.save(); ctx.fillStyle = ruleColor;
      for (let dx = x + w * 0.53; dx < x + w * 0.6; dx += 14) { ctx.beginPath(); ctx.arc(dx, cy + 6, 2.2, 0, Math.PI * 2); ctx.fill(); }
      ctx.restore();
      text(r.value, x + w, cy, `800 28px ${ui}`, valueColor, 'right', w * 0.38);
      if (i < 2) line(x, y + (i + 1) * rowH, x + w, y + (i + 1) * rowH, ruleColor, 1.5);
    });
  };
  const cross = (x: number, y: number, size: number, color: string) => {
    ctx.fillStyle = color;
    const t = size / 3;
    ctx.fillRect(x - t / 2, y - size / 2, t, size);
    ctx.fillRect(x - size / 2, y - t / 2, size, t);
  };
  const person = (x: number, baseY: number, sc: number, shirt: string, skin = '#8A5A3B') => {
    circle(x, baseY - 96 * sc, 17 * sc, skin);
    line(x, baseY - 80 * sc, x, baseY - 34 * sc, shirt, 26 * sc);
    line(x, baseY - 34 * sc, x - 15 * sc, baseY, '#2E3440', 13 * sc);
    line(x, baseY - 34 * sc, x + 15 * sc, baseY, '#2E3440', 13 * sc);
  };
  const waves = (y0: number, y1: number, color: string, rowsN = 5, amp = 7) => {
    ctx.save(); ctx.strokeStyle = color; ctx.lineWidth = 4; ctx.lineCap = 'round';
    for (let r = 0; r < rowsN; r++) {
      const yy = y0 + ((y1 - y0) * (r + 0.5)) / rowsN;
      ctx.beginPath();
      for (let x = 0; x <= W; x += 24) {
        const y = yy + Math.sin((x / W) * Math.PI * 6 + r * 1.7) * amp;
        if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    ctx.restore();
  };

  /* 1 · River erosion — cracking bank, tilting house, measure pole (4:5) */
  if (variant === 'redo13_erosion') {
    const bg = ctx.createLinearGradient(0, 0, 0, D);
    bg.addColorStop(0, '#F6ECD4'); bg.addColorStop(0.45, '#EDD9B2'); bg.addColorStop(1, '#D9BE8C');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, D);
    // faint contour rings top-right
    for (let i = 0; i < 5; i++)
      ellipse(980, 120, 90 + i * 52, 44 + i * 26, undefined, 'rgba(146,104,52,0.28)', 2.5);
    logoAt(48, 40, 46, true);
    dateAt(W - 48, 62, '#7A5A30');
    pill(badge || cat || 'নদীভাঙন', 64, Y(104), '#9A3412', '#FFF3E2', `800 21px ${ui}`, 'left', 40);
    headline(64, Y(162), 760, Y(250), 'left', '#3A2410', '#B91C1C', '#7A5A30', true);
    // river lower-right: teal body with wave lines
    const riverTop = Y(760);
    poly([[430, riverTop], [W, Y(640)], [W, D], [250, D]], '#2E7D8A');
    poly([[430, riverTop], [W, Y(640)], [W, Y(720)], [470, Y(838)]], '#3E97A6');
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(430, riverTop); ctx.lineTo(W, Y(640)); ctx.lineTo(W, D); ctx.lineTo(250, D);
    ctx.closePath(); ctx.clip();
    waves(Y(820), D - 30, 'rgba(220,245,248,0.7)', 6);
    ctx.restore();
    // cracked bank strata: layered diagonal slabs stepping into the river
    const strata: Array<[number, string]> = [
      [0, '#C9A86A'], [1, '#B98F4E'], [2, '#A1763A'], [3, '#8A6230'],
    ];
    strata.forEach(([i, col]) => {
      const yy = Y(700) + i * Y(58);
      poly([[0, yy], [560 - i * 60, yy + Y(66)], [500 - i * 60, yy + Y(122)], [0, yy + Y(58)]], col);
    });
    // crack zigzags across the bank top
    const crack = (x: number, y: number, len: number, seed: number) => {
      ctx.save(); ctx.strokeStyle = '#5C3F1C'; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.beginPath(); ctx.moveTo(x, y);
      let cx = x, cy = y;
      for (let i = 0; i < 6; i++) {
        cx += len / 6; cy += (hash01(i, seed) - 0.35) * 44;
        ctx.lineTo(cx, cy);
      }
      ctx.stroke(); ctx.restore();
    };
    crack(60, Y(672), 430, 601);
    crack(140, Y(726), 340, 602);
    crack(40, Y(782), 280, 603);
    // tilting house at the bank edge, rotated toward the water
    ctx.save();
    ctx.translate(430, Y(668)); ctx.rotate(0.14);
    ctx.fillStyle = '#F3E3C2'; ctx.fillRect(-110, -120, 220, 120);
    poly([[-138, -118], [0, -196], [138, -118]], '#9A3412');
    ctx.fillStyle = '#7A4A26'; ctx.fillRect(-24, -72, 48, 72);
    ctx.fillStyle = '#BFE3EE'; ctx.fillRect(-88, -96, 44, 44); ctx.fillRect(46, -96, 44, 44);
    line(-88, -74, -44, -74, '#7A4A26', 4); line(46, -74, 90, -74, '#7A4A26', 4);
    ctx.restore();
    // fallen tree leaning into the river
    line(640, Y(760), 790, Y(880), '#5C3F1C', 16);
    ellipse(806, Y(892), 74, Y(44), '#4E7263');
    ellipse(762, Y(856), 52, Y(34), '#5E8470');
    line(700, Y(806), 660, Y(742), '#5C3F1C', 9);
    // sandbag row along the remaining bank
    for (let i = 0; i < 6; i++) {
      const x = 84 + i * 74, y = Y(918) + (i % 2) * Y(10);
      ctx.fillStyle = i % 2 ? '#D9C48E' : '#E8D9B0';
      roundRect(ctx, x, y, 68, Y(38), 16); ctx.fill();
      line(x + 12, y + Y(19), x + 56, y + Y(19), 'rgba(90,60,30,0.5)', 4);
    }
    for (let i = 0; i < 5; i++) {
      const x = 118 + i * 74, y = Y(884);
      ctx.fillStyle = i % 2 ? '#E8D9B0' : '#D9C48E';
      roundRect(ctx, x, y, 68, Y(38), 16); ctx.fill();
    }
    person(150, Y(884), 0.95, '#B91C1C');
    person(238, Y(884), 0.9, '#155E75');
    // erosion measure pole with red danger marks + arrow
    const px = 872, pTop = Y(560), pBot = Y(980);
    ctx.fillStyle = '#F7F2E2'; roundRect(ctx, px - 40, pTop - 30, 128, pBot - pTop + 60, 14); ctx.fill();
    ctx.strokeStyle = '#3A2410'; ctx.lineWidth = 4; roundRect(ctx, px - 40, pTop - 30, 128, pBot - pTop + 60, 14); ctx.stroke();
    text('ভাঙন মাপ', px + 24, pTop + 2, `800 21px ${ui}`, '#3A2410', 'center');
    for (let i = 0; i <= 7; i++) {
      const yy = pTop + Y(52) + i * ((pBot - pTop - Y(76)) / 7);
      const danger = i > 4;
      line(px - 18, yy, px + (i % 2 ? 20 : 38), yy, danger ? '#B91C1C' : '#7A5A30', danger ? 6 : 4);
      text(`${i * 10}`, px + 64, yy, '800 19px Inter, sans-serif', danger ? '#B91C1C' : '#7A5A30', 'center');
    }
    const lvlY = pTop + Y(52) + 5.4 * ((pBot - pTop - Y(76)) / 7);
    poly([[px - 36, lvlY], [px - 10, lvlY - 13], [px - 10, lvlY + 13]], '#B91C1C');
    pill('মিটার', px + 24, pBot + Y(6), '#9A3412', '#FFF3E2', `800 19px ${ui}`, 'center', 34);
    credit(64, Y(1010));
    rowChips(Y(1036), 'rgba(255,248,232,0.97)', '#8A6230', '#3A2410', 64, 700, Y(96));
    footLine(D - 42, '#3A2410', '#9A3412', 64);
    return done({ x: 290, y: Y(470), w: 420, h: Y(300) }, riverTop);
  }

  /* 2 · Cyclone shelter — spiral bands, stilt shelter, signal rows (16:9) */
  if (variant === 'redo13_cyclone') {
    const bg = ctx.createLinearGradient(0, 0, W, D);
    bg.addColorStop(0, '#22384A'); bg.addColorStop(0.55, '#2C4A5E'); bg.addColorStop(1, '#16262F');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, D);
    // driving rain streaks
    ctx.save(); ctx.strokeStyle = 'rgba(190,225,240,0.45)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    for (let i = 0; i < 90; i++) {
      const x = hash01(i, 611) * W, y = hash01(i, 612) * D;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 26, y + 44); ctx.stroke();
    }
    ctx.restore();
    // cyclone spiral, right: sweeping arc bands around a calm eye
    const cx = 880, cy = 252;
    for (let band = 0; band < 7; band++) {
      const r0 = 34 + band * 34;
      ctx.save();
      ctx.strokeStyle = band % 2 ? 'rgba(148,210,226,0.85)' : 'rgba(232,246,250,0.95)';
      ctx.lineWidth = 17 - band * 1.2; ctx.lineCap = 'round';
      for (let k = 0; k < 3; k++) {
        const a0 = band * 0.55 + k * ((Math.PI * 2) / 3);
        ctx.beginPath();
        ctx.arc(cx, cy, r0, a0, a0 + 1.55);
        ctx.stroke();
      }
      ctx.restore();
    }
    circle(cx, cy, 30, '#0F222E', 'rgba(232,246,250,0.9)', 5);
    circle(cx, cy, 11, '#7FD4DC');
    ctx.save(); ctx.strokeStyle = 'rgba(255,201,77,0.85)'; ctx.lineWidth = 3.5; ctx.setLineDash([8, 7]);
    ctx.beginPath(); ctx.moveTo(760, 122); ctx.lineTo(cx - 44, cy - 66); ctx.stroke(); ctx.restore();
    pill('ঘূর্ণিঝড়ের চোখ', 548, 100, '#E4572E', '#FFF3E2', `800 20px ${ui}`, 'left', 38);
    // wind-bent palms bottom-right
    const palm = (x: number, base: number, sc: number) => {
      ctx.save(); ctx.strokeStyle = '#3E2E1C'; ctx.lineWidth = 13 * sc; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x, base);
      ctx.quadraticCurveTo(x + 26 * sc, base - 90 * sc, x + 84 * sc, base - 138 * sc);
      ctx.stroke(); ctx.restore();
      const tx = x + 84 * sc, ty = base - 138 * sc;
      for (let i = 0; i < 6; i++) {
        const a = -0.4 - i * 0.42;
        ctx.save(); ctx.strokeStyle = '#2E7D5B'; ctx.lineWidth = 8 * sc; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(tx, ty);
        ctx.quadraticCurveTo(tx + Math.cos(a) * 62 * sc, ty + Math.sin(a) * 52 * sc - 18 * sc,
          tx + Math.cos(a) * 104 * sc, ty + Math.sin(a) * 74 * sc + 26 * sc);
        ctx.stroke(); ctx.restore();
      }
    };
    palm(1010, D - 6, 1.05);
    palm(1150, D - 2, 0.8);
    // cyclone shelter on stilts, bottom-centre-right
    const sx = 692, sy = 462;
    ctx.fillStyle = 'rgba(10,26,34,0.55)'; ctx.fillRect(0, D - 64, W, 64);
    waves(D - 60, D - 8, 'rgba(160,220,238,0.75)', 2, 5);
    [-120, -40, 40, 120].forEach((dx) => line(sx + dx, sy + 74, sx + dx - 8, D - 30, '#5C4630', 13));
    ctx.fillStyle = '#E8EEF2'; roundRect(ctx, sx - 168, sy, 336, 78, 10); ctx.fill();
    poly([[sx - 196, sy + 4], [sx, sy - 62], [sx + 196, sy + 4]], '#C2540A');
    ctx.fillStyle = '#BFE3EE';
    for (let i = 0; i < 4; i++) ctx.fillRect(sx - 140 + i * 76, sy + 18, 52, 40);
    cross(sx, sy - 26, 30, '#FFF3E2');
    pill('আশ্রয়কেন্দ্র', sx, sy + 88, '#0E7A5F', '#EAF6F1', `800 20px ${ui}`, 'center', 38);
    // signal flags on a mast, far right
    line(1236, 120, 1236, 430, '#8A929E', 7);
    [0, 1, 2].forEach((i) => {
      poly([[1236, 132 + i * 44], [1186, 146 + i * 44], [1236, 162 + i * 44]], i === 0 ? '#E4572E' : '#F2B90D');
    });
    logoAt(44, 34, 44, false);
    dateAt(W - 44, 56, 'rgba(220,240,248,0.92)');
    pill(badge || cat || 'ঘূর্ণিঝড় সতর্কতা', 44, 92, '#E4572E', '#FFF3E2', `800 21px ${ui}`, 'left', 40);
    headline(44, 146, 440, 236, 'left', '#F2F9FF', '#FFC24D', 'rgba(205,232,250,0.92)', true);
    boardRows(44, 408, 424, 52, 'rgba(205,232,250,0.92)', '#FFC24D', 'rgba(148,210,226,0.5)');
    footWide('rgba(220,240,248,0.94)', '#FFC24D');
    return done({ x: 560, y: 30, w: 640, h: 470 }, 452);
  }

  /* 3 · Earthquake safety — cracked ground, magnitude disc (1:1) */
  if (variant === 'redo13_quake') {
    const bg = ctx.createLinearGradient(0, 0, 0, D);
    bg.addColorStop(0, '#F2E4C8'); bg.addColorStop(0.5, '#EAD3A8'); bg.addColorStop(1, '#D8B87E');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, D);
    // dust specks
    for (let i = 0; i < 60; i++)
      circle(hash01(i, 621) * W, hash01(i, 622) * D, 2 + hash01(i, 623) * 3.4, 'rgba(146,104,52,0.4)');
    logoAt(48, 40, 46, true);
    dateAt(W - 48, 62, '#7A5A30');
    pill(badge || cat || 'ভূমিকম্প সতর্কতা', 64, Y(104), '#7C2D12', '#FFF3E2', `800 21px ${ui}`, 'left', 40);
    headline(64, Y(162), 680, Y(250), 'left', '#33200E', '#B91C1C', '#7A5A30', true);
    // magnitude disc, right, with seismic rings
    const mx = 884, my = Y(300);
    [150, 116, 84].forEach((r, i) =>
      circle(mx, my, r, undefined, `rgba(185,28,28,${0.22 + i * 0.16})`, 5));
    circle(mx, my, 76, '#7C2D12', '#F6ECD4', 6);
    text('৬.২', mx, my - 16, `800 58px ${ui}`, '#FFF3E2', 'center');
    text('মাত্রা', mx, my + 34, `800 24px ${ui}`, '#FFC24D', 'center');
    // seismograph trace under the disc
    ctx.save(); ctx.strokeStyle = '#B91C1C'; ctx.lineWidth = 4.5; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    ctx.beginPath();
    const traceY = Y(500);
    for (let i = 0; i <= 40; i++) {
      const x = 700 + i * 8.4;
      const amp = Math.sin(i * 0.55) * (i > 12 && i < 30 ? 34 : 7) * (0.5 + hash01(i, 624));
      if (i === 0) ctx.moveTo(x, traceY); else ctx.lineTo(x, traceY + amp);
    }
    ctx.stroke(); ctx.restore();
    line(700, traceY, 1036, traceY, 'rgba(124,45,18,0.4)', 2);
    // leaning buildings both sides of the crack
    const building = (x: number, base: number, w: number, h: number, lean: number, col: string) => {
      ctx.save(); ctx.translate(x, base); ctx.rotate(lean);
      ctx.fillStyle = col; ctx.fillRect(-w / 2, -h, w, h);
      ctx.fillStyle = 'rgba(255,240,200,0.92)';
      for (let r = 0; r < Math.floor(h / 62); r++)
        for (let c = 0; c < Math.floor(w / 52); c++)
          if ((r * 3 + c) % 4 !== 0) ctx.fillRect(-w / 2 + 16 + c * 52, -h + 20 + r * 62, 32, 40);
      ctx.restore();
    };
    const groundY = Y(880);
    building(150, groundY, 190, Y(330), -0.045, '#8A6A4A');
    building(330, groundY, 150, Y(240), 0.06, '#A8845A');
    building(770, groundY, 170, Y(300), 0.05, '#96754E');
    building(950, groundY, 200, Y(380), -0.04, '#7C5A38');
    // cracked ground: two slabs split by a jagged fissure
    poly([[0, groundY], [470, groundY - Y(14)], [430, groundY + Y(60)], [500, groundY + Y(120)], [0, D]], '#B98F4E');
    poly([[560, groundY - Y(20)], [W, groundY], [W, D], [600, D], [540, groundY + Y(110)], [610, groundY + Y(54)]], '#A1763A');
    poly([[470, groundY - Y(14)], [560, groundY - Y(20)], [610, groundY + Y(54)], [540, groundY + Y(110)], [600, D], [500, D], [500, groundY + Y(120)], [430, groundY + Y(60)]], '#33200E');
    // crack branches + rubble
    const crack = (x: number, y: number, dx: number, seed: number) => {
      ctx.save(); ctx.strokeStyle = '#4A3010'; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.beginPath(); ctx.moveTo(x, y);
      let cx = x, cy = y;
      for (let i = 0; i < 5; i++) { cx += dx / 5; cy += (hash01(i, seed) - 0.3) * 36; ctx.lineTo(cx, cy); }
      ctx.stroke(); ctx.restore();
    };
    crack(470, groundY, -360, 625);
    crack(580, groundY - Y(10), 380, 626);
    for (let i = 0; i < 16; i++) {
      const x = 380 + hash01(i, 627) * 340, y = groundY + Y(10) + hash01(i, 628) * Y(90);
      const sc = 12 + hash01(i, 629) * 26;
      poly([[x - sc, y], [x, y - sc * 0.8], [x + sc, y]], i % 2 ? '#8A6230' : '#C9A86A');
    }
    // dust puffs rising from the fissure
    for (let i = 0; i < 9; i++)
      ellipse(440 + hash01(i, 630) * 220, groundY - Y(40) - hash01(i, 631) * Y(120),
        46 + hash01(i, 632) * 40, Y(26), 'rgba(214,190,150,0.55)');
    person(250, groundY - Y(6), 0.95, '#B91C1C');
    person(830, groundY - Y(6), 0.95, '#155E75');
    credit(64, Y(1010));
    rowChips(Y(1036), 'rgba(51,32,14,0.96)', 'rgba(255,226,196,0.88)', '#FFC24D');
    footLine(D - 42, '#FFF3E2', '#FFC24D', 64);
    return done({ x: 330, y: Y(500), w: 420, h: Y(420) }, groundY);
  }

  /* 4 · Dengue awareness — mosquito, net canopy, prevention rows (1:1) */
  if (variant === 'redo13_dengue') {
    const bg = ctx.createLinearGradient(0, 0, 0, D);
    bg.addColorStop(0, '#EAF6EC'); bg.addColorStop(0.55, '#D8EEDC'); bg.addColorStop(1, '#B9DCC2');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, D);
    // mosquito-net canopy draped across the top: translucent swags + dot mesh
    for (let sIdx = 0; sIdx < 3; sIdx++) {
      const x0 = sIdx * (W / 3);
      ctx.save(); ctx.fillStyle = 'rgba(255,255,255,0.55)';
      ctx.beginPath(); ctx.moveTo(x0, 0); ctx.lineTo(x0 + W / 3, 0);
      ctx.quadraticCurveTo(x0 + W / 6, Y(210), x0, 0);
      ctx.closePath(); ctx.fill(); ctx.restore();
    }
    ctx.save(); ctx.fillStyle = 'rgba(46,125,91,0.35)';
    for (let gx = 18; gx < W; gx += 34)
      for (let gy = 14; gy < Y(150); gy += 30) {
        ctx.beginPath(); ctx.arc(gx, gy, 2.2, 0, Math.PI * 2); ctx.fill();
      }
    ctx.restore();
    line(0, 4, W, 4, 'rgba(46,125,91,0.6)', 6);
    logoAt(48, Y(196), 46, true);
    dateAt(W - 48, Y(218), '#2E6B4A');
    pill(badge || cat || 'ডেঙ্গু সতর্কতা', 64, Y(262), '#B91C1C', '#FFF3E2', `800 21px ${ui}`, 'left', 40);
    headline(64, Y(320), 600, Y(300), 'left', '#14301F', '#B91C1C', '#2E6B4A', true);
    // big mosquito, right: striped abdomen, wings, jointed legs, proboscis
    const mx = 820, my = Y(560);
    ellipse(mx + 128, my - 128, 150, 52, 'rgba(190,225,240,0.65)', 'rgba(90,140,160,0.7)', 3, -0.55);
    ellipse(mx + 60, my - 168, 128, 44, 'rgba(210,238,248,0.55)', 'rgba(90,140,160,0.6)', 3, -0.95);
    // legs (jointed, hanging)
    const leg = (x0: number, y0: number, x1: number, y1: number, x2: number, y2: number) => {
      ctx.save(); ctx.strokeStyle = '#2E3440'; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); ctx.restore();
    };
    leg(mx - 30, my + 30, mx - 120, my + Y(130), mx - 96, my + Y(260));
    leg(mx + 16, my + 42, mx - 30, my + Y(170), mx + 30, my + Y(300));
    leg(mx + 64, my + 36, mx + 110, my + Y(160), mx + 176, my + Y(272));
    leg(mx - 56, my + 6, mx - 168, my + Y(70), mx - 196, my + Y(190));
    // abdomen: tapered, white-banded (Aedes stripes)
    ctx.save(); ctx.translate(mx, my); ctx.rotate(0.5);
    ellipse(96, 0, 128, 46, '#2E3440');
    ctx.save();
    ctx.beginPath(); ctx.ellipse(96, 0, 128, 46, 0, 0, Math.PI * 2); ctx.clip();
    ctx.fillStyle = '#F2F5F4';
    [28, 66, 104, 142, 180].forEach((dx) => ctx.fillRect(dx, -52, 15, 104));
    ctx.restore();
    ellipse(96, 0, 128, 46, undefined, 'rgba(20,26,32,0.7)', 4);
    // thorax + head + eyes + antennae + proboscis
    ellipse(-28, -6, 62, 52, '#3E4A56');
    ellipse(-28, -6, 62, 52, undefined, 'rgba(20,26,32,0.6)', 4);
    ctx.fillStyle = '#F2F5F4'; ctx.fillRect(-52, -58, 13, 104);
    circle(-102, -16, 36, '#2E3440');
    circle(-116, -26, 17, '#7C2D12');
    circle(-92, -30, 13, '#7C2D12');
    circle(-121, -32, 5, '#FFF3E2');
    ctx.save(); ctx.strokeStyle = '#2E3440'; ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-126, -44); ctx.quadraticCurveTo(-176, -96, -226, -104); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-108, -50); ctx.quadraticCurveTo(-140, -116, -184, -142); ctx.stroke();
    ctx.restore();
    line(-132, 2, -238, 44, '#2E3440', 7);
    ctx.restore();
    // prohibition ring over the mosquito
    circle(mx + 10, my + Y(20), 236, undefined, 'rgba(185,28,28,0.92)', 17);
    line(mx - 156, my - Y(140), mx + 176, my + Y(186), 'rgba(185,28,28,0.92)', 17);
    // standing-water bucket with larvae dots, bottom-left
    const bx = 150, by = Y(880);
    poly([[bx - 86, by - Y(120)], [bx + 86, by - Y(120)], [bx + 66, by], [bx - 66, by]], '#155E75');
    ellipse(bx, by - Y(120), 86, 17, '#7FD4DC');
    for (let i = 0; i < 8; i++)
      circle(bx - 58 + hash01(i, 641) * 116, by - Y(124) + hash01(i, 642) * 12, 4.5, '#14301F');
    ctx.save(); ctx.strokeStyle = '#0E4256'; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.arc(bx, by - Y(120), 86, Math.PI, Math.PI * 2); ctx.stroke(); ctx.restore();
    pill('জমা পানি ফেলুন', bx, by + Y(18), '#B91C1C', '#FFF3E2', `800 20px ${ui}`, 'center', 38);
    // spray can, mid-left
    const cx2 = 430, cy2 = Y(880);
    ctx.fillStyle = '#E8A33D'; roundRect(ctx, cx2 - 44, cy2 - Y(170), 88, Y(170), 14); ctx.fill();
    ctx.fillStyle = '#B91C1C'; roundRect(ctx, cx2 - 44, cy2 - Y(170), 88, Y(52), 14); ctx.fill();
    ctx.fillRect(cx2 - 44, cy2 - Y(132), 88, Y(14));
    ctx.fillStyle = '#2E3440'; roundRect(ctx, cx2 - 16, cy2 - Y(206), 32, Y(38), 7); ctx.fill();
    text('স্প্রে', cx2, cy2 - Y(78), `800 30px ${ui}`, '#33200E', 'center');
    for (let i = 0; i < 22; i++)
      circle(cx2 + 30 + hash01(i, 643) * 150, cy2 - Y(230) + hash01(i, 644) * Y(90),
        3 + hash01(i, 645) * 4, 'rgba(90,160,190,0.75)');
    credit(64, Y(1010));
    rowChips(Y(1036), 'rgba(20,48,31,0.96)', 'rgba(205,240,216,0.88)', '#FFC24D');
    footLine(D - 42, '#EAF6EC', '#FFC24D', 64);
    return done({ x: 560, y: Y(330), w: 470, h: Y(520) }, Y(880));
  }

  /* 5 · Vaccination — shield + syringe, dose schedule rows (1:1) */
  if (variant === 'redo13_vaccine') {
    const bg = ctx.createLinearGradient(0, 0, 0, D);
    bg.addColorStop(0, '#EEF6FB'); bg.addColorStop(0.55, '#DCEEF8'); bg.addColorStop(1, '#C2DFEF');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, D);
    // faint plus-sign pattern
    for (let i = 0; i < 26; i++) {
      const x = 40 + hash01(i, 651) * (W - 80), y = 30 + hash01(i, 652) * D;
      cross(x, y, 22 + hash01(i, 653) * 16, 'rgba(21,94,117,0.14)');
    }
    logoAt(48, 40, 46, true);
    dateAt(W - 48, 62, '#155E75');
    pill(badge || cat || 'টিকাদান কর্মসূচি', 64, Y(104), '#0E7A5F', '#EAF6F1', `800 21px ${ui}`, 'left', 40);
    headline(64, Y(162), 640, Y(260), 'left', '#0C2E3E', '#0E7A5F', '#155E75', true);
    // big shield, right: layered teal/green with white cross + check
    const sx = 830, sy = Y(470), sw = 330, sh = Y(400);
    const shield = (inset: number, col: string) => {
      ctx.save(); ctx.fillStyle = col; ctx.beginPath();
      ctx.moveTo(sx - sw / 2 + inset, sy - sh / 2 + inset);
      ctx.quadraticCurveTo(sx, sy - sh / 2 - Y(46) + inset, sx + sw / 2 - inset, sy - sh / 2 + inset);
      ctx.lineTo(sx + sw / 2 - inset, sy + Y(40));
      ctx.quadraticCurveTo(sx + sw / 2 - inset, sy + sh / 2 - Y(70), sx, sy + sh / 2 - inset);
      ctx.quadraticCurveTo(sx - sw / 2 + inset, sy + sh / 2 - Y(70), sx - sw / 2 + inset, sy + Y(40));
      ctx.closePath(); ctx.fill(); ctx.restore();
    };
    shield(0, '#155E75');
    shield(20, '#0E7A5F');
    shield(44, '#12A37E');
    cross(sx, sy - Y(36), 128, '#FFFFFF');
    ctx.save(); ctx.strokeStyle = '#FFC24D'; ctx.lineWidth = 15; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(sx - 62, sy + Y(96)); ctx.lineTo(sx - 14, sy + Y(140)); ctx.lineTo(sx + 74, sy + Y(52));
    ctx.stroke(); ctx.restore();
    // syringe diagonal across the shield's lower-left
    ctx.save(); ctx.translate(600, Y(700)); ctx.rotate(-0.72);
    ctx.fillStyle = 'rgba(255,255,255,0.92)'; roundRect(ctx, -170, -34, 300, 68, 16); ctx.fill();
    ctx.strokeStyle = '#155E75'; ctx.lineWidth = 5; roundRect(ctx, -170, -34, 300, 68, 16); ctx.stroke();
    ctx.fillStyle = '#7FD4DC'; roundRect(ctx, -158, -24, 196, 48, 11); ctx.fill();
    for (let i = 0; i < 6; i++) line(-140 + i * 44, -34, -140 + i * 44, -14, '#155E75', 4);
    ctx.fillStyle = '#0E7A5F'; ctx.fillRect(38, -34, 26, 68);
    line(64, 0, 128, 0, '#8A929E', 15);
    ctx.fillStyle = '#2E3440'; roundRect(ctx, -206, -52, 30, 104, 10); ctx.fill();
    line(-176, 0, -206, 0, '#2E3440', 12);
    line(130, 0, 252, 0, '#5A6672', 5);
    circle(258, 0, 7, '#7FD4DC');
    ctx.restore();
    // vaccine vials row, bottom-left
    const vial = (x: number, base: number, col: string, label: string) => {
      ctx.fillStyle = 'rgba(255,255,255,0.94)'; roundRect(ctx, x - 46, base - Y(168), 92, Y(168), 14); ctx.fill();
      ctx.strokeStyle = 'rgba(21,94,117,0.55)'; ctx.lineWidth = 4;
      roundRect(ctx, x - 46, base - Y(168), 92, Y(168), 14); ctx.stroke();
      ctx.fillStyle = col; roundRect(ctx, x - 38, base - Y(104), 76, Y(96), 10); ctx.fill();
      ctx.fillStyle = '#8A929E'; roundRect(ctx, x - 30, base - Y(198), 60, Y(34), 7); ctx.fill();
      ctx.fillStyle = '#FFFFFF'; roundRect(ctx, x - 34, base - Y(150), 68, Y(40), 7); ctx.fill();
      text(label, x, base - Y(129), `800 19px ${ui}`, '#0C2E3E', 'center');
      cross(x, base - Y(58), 34, '#FFFFFF');
    };
    vial(150, Y(940), '#12A37E', 'টিকা');
    vial(272, Y(940), '#155E75', 'ডোজ');
    vial(394, Y(940), '#E8A33D', 'বুস্টার');
    // cold-chain box beside the vials
    const bx = 560, by = Y(940);
    ctx.fillStyle = '#E4572E'; roundRect(ctx, bx - 86, by - Y(128), 172, Y(128), 14); ctx.fill();
    ctx.fillStyle = '#C2540A'; roundRect(ctx, bx - 86, by - Y(128), 172, Y(36), 14); ctx.fill();
    ctx.fillRect(bx - 86, by - Y(106), 172, Y(14));
    ctx.save(); ctx.strokeStyle = '#7C3A12'; ctx.lineWidth = 9;
    ctx.beginPath(); ctx.arc(bx, by - Y(128), 52, Math.PI, Math.PI * 2); ctx.stroke(); ctx.restore();
    cross(bx, by - Y(56), 52, '#FFFFFF');
    text('২–৮°C', bx, by - Y(150), '800 24px Inter, sans-serif', '#155E75', 'center');
    credit(64, Y(1010));
    // dose schedule panel
    const py = Y(1028);
    ctx.fillStyle = 'rgba(255,255,255,0.97)'; roundRect(ctx, 56, py, W - 112, Y(122), 16); ctx.fill();
    ctx.strokeStyle = 'rgba(21,94,117,0.4)'; ctx.lineWidth = 3;
    roundRect(ctx, 56, py, W - 112, Y(122), 16); ctx.stroke();
    boardRows(88, py + Y(8), W - 176, Y(36), '#155E75', '#0C2E3E', 'rgba(21,94,117,0.35)');
    footLine(D - 42, '#0C2E3E', '#0E7A5F', 64);
    return done({ x: 620, y: Y(260), w: 420, h: Y(460) }, Y(940));
  }

  /* 6 · Solar village — panel rows, sun rays, rooftops (16:9) */
  if (variant === 'redo13_solar') {
    const bg = ctx.createLinearGradient(0, 0, 0, D);
    bg.addColorStop(0, '#FBE3B4'); bg.addColorStop(0.5, '#F7CD8E'); bg.addColorStop(1, '#E8A96A');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, D);
    // sun with rays, top-right
    const sunX = 1072, sunY = 128;
    ctx.save(); ctx.strokeStyle = 'rgba(232,140,40,0.75)'; ctx.lineCap = 'round';
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      ctx.lineWidth = i % 2 ? 7 : 11;
      ctx.beginPath();
      ctx.moveTo(sunX + Math.cos(a) * 86, sunY + Math.sin(a) * 86);
      ctx.lineTo(sunX + Math.cos(a) * 126, sunY + Math.sin(a) * 126);
      ctx.stroke();
    }
    ctx.restore();
    circle(sunX, sunY, 74, '#F59E0B', '#FFF3D6', 7);
    circle(sunX, sunY, 52, '#FBBF24');
    // birds
    [[640, 92], [712, 66], [782, 104]].forEach(([x, y]) => {
      ctx.save(); ctx.strokeStyle = 'rgba(90,58,28,0.85)'; ctx.lineWidth = 4.5; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x - 20, y); ctx.quadraticCurveTo(x - 7, y - 13, x, y);
      ctx.quadraticCurveTo(x + 7, y - 13, x + 20, y);
      ctx.stroke(); ctx.restore();
    });
    // village rooftops silhouette along the horizon, right
    const horizon = 452;
    poly([[520, horizon], [W, horizon - 26], [W, D], [520, D]], '#7A5A38');
    const hut = (x: number, sc: number, col: string) => {
      poly([[x - 86 * sc, horizon - 52 * sc], [x, horizon - 126 * sc], [x + 86 * sc, horizon - 52 * sc]], col);
      ctx.fillStyle = col; ctx.fillRect(x - 62 * sc, horizon - 56 * sc, 124 * sc, 58 * sc);
      ctx.fillStyle = '#FFE9A8'; ctx.fillRect(x - 16 * sc, horizon - 40 * sc, 32 * sc, 34 * sc);
    };
    hut(620, 0.9, '#5C4630');
    hut(806, 1.15, '#4A3826');
    hut(1010, 0.95, '#5C4630');
    hut(1180, 0.75, '#6B5236');
    // palm beside the huts
    line(706, horizon, 722, horizon - 118, '#4A3826', 12);
    for (let i = 0; i < 6; i++) {
      const a = -0.3 - i * 0.46;
      ctx.save(); ctx.strokeStyle = '#2E7D5B'; ctx.lineWidth = 8; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(722, horizon - 118);
      ctx.quadraticCurveTo(722 + Math.cos(a) * 58, horizon - 118 + Math.sin(a) * 46 - 16,
        722 + Math.cos(a) * 98, horizon - 118 + Math.sin(a) * 68 + 24);
      ctx.stroke(); ctx.restore();
    }
    // solar panel rows in the foreground: tilted grids on posts
    const panel = (x: number, y: number, w: number, h: number) => {
      line(x + w * 0.3, y + h, x + w * 0.3, y + h + 34, '#4A4238', 11);
      line(x + w * 0.72, y + h - 12, x + w * 0.72, y + h + 34, '#4A4238', 11);
      poly([[x, y + 22], [x + w, y], [x + w, y + h - 22], [x, y + h]], '#1D4E89');
      poly([[x, y + 22], [x + w, y], [x + w, y + h - 22], [x, y + h]], 'rgba(127,212,220,0.16)');
      ctx.save(); ctx.strokeStyle = 'rgba(190,230,248,0.85)'; ctx.lineWidth = 3;
      for (let i = 1; i < 4; i++) {
        const t = i / 4;
        ctx.beginPath();
        ctx.moveTo(x + w * t, y + 22 - 22 * t);
        ctx.lineTo(x + w * t, y + h - 22 * t);
        ctx.stroke();
      }
      for (let i = 1; i < 3; i++) {
        const t = i / 3;
        ctx.beginPath();
        ctx.moveTo(x, y + 22 + (h - 22) * t);
        ctx.lineTo(x + w, y + (h - 22) * t);
        ctx.stroke();
      }
      ctx.restore();
      ctx.save(); ctx.strokeStyle = '#E8EEF2'; ctx.lineWidth = 5; ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(x, y + 22); ctx.lineTo(x + w, y); ctx.lineTo(x + w, y + h - 22); ctx.lineTo(x, y + h);
      ctx.closePath(); ctx.stroke(); ctx.restore();
    };
    panel(560, 486, 300, 104);
    panel(892, 472, 330, 116);
    panel(700, 540, 260, 84);
    // glow dots where sun hits panels
    for (let i = 0; i < 14; i++)
      circle(580 + hash01(i, 661) * 640, 480 + hash01(i, 662) * 130, 3.4, 'rgba(255,240,190,0.95)');
    logoAt(44, 34, 44, true);
    dateAt(468, 56, '#7A4A1E', 'right');
    pill(badge || cat || 'সৌরবিদ্যুৎ', 44, 92, '#B45309', '#FFF3D6', `800 21px ${ui}`, 'left', 40);
    headline(44, 146, 440, 236, 'left', '#3A2410', '#B45309', '#7A4A1E', true);
    boardRows(44, 408, 424, 52, '#7A4A1E', '#3A2410', 'rgba(146,104,52,0.5)');
    footWide('#3A2410', '#B45309');
    return done({ x: 540, y: 300, w: 700, h: 300 }, horizon);
  }

  /* 7 · Wind turbines — coastal turbines, sea, wind swirls (16:9) */
  if (variant === 'redo13_wind') {
    const bg = ctx.createLinearGradient(0, 0, 0, D);
    bg.addColorStop(0, '#DCEEF6'); bg.addColorStop(0.55, '#B9DCEC'); bg.addColorStop(1, '#8FC3DC');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, D);
    // soft clouds
    for (let i = 0; i < 7; i++) {
      const x = 90 + hash01(i, 671) * (W - 180), y = 44 + hash01(i, 672) * 150;
      ellipse(x, y, 74 + hash01(i, 673) * 50, 22, 'rgba(255,255,255,0.75)');
      ellipse(x + 44, y + 8, 54, 17, 'rgba(255,255,255,0.6)');
    }
    // sea lower band with wave lines + foam edge
    const seaTop = 470;
    ctx.fillStyle = '#1E7A96'; ctx.fillRect(0, seaTop, W, D - seaTop);
    ctx.fillStyle = '#2E97B4'; ctx.fillRect(0, seaTop, W, 26);
    waves(seaTop + 34, D - 14, 'rgba(220,245,250,0.8)', 3, 6);
    // sandy shore strip the turbines stand on
    poly([[430, seaTop + 6], [W, seaTop - 30], [W, seaTop + 34], [470, seaTop + 52]], '#EAD9AC');
    // wind swirls across the sky
    const swirl = (x: number, y: number, sc: number) => {
      ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,0.92)'; ctx.lineWidth = 6 * sc; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + 90 * sc, y - 26 * sc, x + 150 * sc, y - 6 * sc);
      ctx.quadraticCurveTo(x + 186 * sc, y + 6 * sc, x + 168 * sc, y + 30 * sc);
      ctx.quadraticCurveTo(x + 154 * sc, y + 46 * sc, x + 138 * sc, y + 30 * sc);
      ctx.stroke(); ctx.restore();
    };
    swirl(560, 120, 1);
    swirl(880, 74, 0.8);
    swirl(700, 196, 0.66);
    // turbines: tapered mast, nacelle, three blades (varied rotation)
    const turbine = (x: number, base: number, h: number, rot: number) => {
      poly([[x - 13, base], [x - 5, base - h], [x + 5, base - h], [x + 13, base]], '#F2F5F7');
      ctx.save(); ctx.strokeStyle = 'rgba(90,120,140,0.5)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(x - 13, base); ctx.lineTo(x - 5, base - h);
      ctx.lineTo(x + 5, base - h); ctx.lineTo(x + 13, base); ctx.stroke(); ctx.restore();
      const hubY = base - h;
      for (let b = 0; b < 3; b++) {
        const a = rot + b * ((Math.PI * 2) / 3);
        const len = h * 0.52;
        const tipX = x + Math.cos(a) * len, tipY = hubY + Math.sin(a) * len;
        const px2 = Math.cos(a + Math.PI / 2) * 13, py2 = Math.sin(a + Math.PI / 2) * 13;
        poly([[x + px2, hubY + py2], [tipX, tipY], [x - px2, hubY - py2]], '#FFFFFF');
        ctx.save(); ctx.strokeStyle = 'rgba(90,120,140,0.55)'; ctx.lineWidth = 2.5; ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(x + px2, hubY + py2); ctx.lineTo(tipX, tipY); ctx.lineTo(x - px2, hubY - py2);
        ctx.closePath(); ctx.stroke(); ctx.restore();
      }
      ellipse(x + 26, hubY, 30, 15, '#E8EEF2', 'rgba(90,120,140,0.6)', 3);
      circle(x, hubY, 13, '#C2540A', '#FFFFFF', 4);
      ellipse(x, base + 8, 54, 11, 'rgba(20,60,80,0.3)');
    };
    turbine(640, seaTop + 26, 252, 0.4);
    turbine(920, seaTop + 8, 316, 1.5);
    turbine(1170, seaTop + 30, 218, 2.6);
    // small fishing boat on the sea, left
    const bx = 578, by = 560;
    poly([[bx - 92, by], [bx + 92, by], [bx + 62, by + 34], [bx - 58, by + 34]], '#7C4A26');
    poly([[bx - 92, by], [bx + 92, by], [bx + 80, by + 14], [bx - 80, by + 14]], '#C2540A');
    line(bx, by, bx, by - 86, '#5C3A1C', 8);
    poly([[bx + 6, by - 84], [bx + 6, by - 10], [bx + 66, by - 10]], '#FFF6E2');
    person(bx - 40, by - 2, 0.72, '#155E75');
    logoAt(44, 34, 44, true);
    dateAt(468, 56, '#155E75', 'right');
    pill(badge || cat || 'বায়ুবিদ্যুৎ', 44, 92, '#155E75', '#EAF6FA', `800 21px ${ui}`, 'left', 40);
    headline(44, 146, 440, 236, 'left', '#0C2E3E', '#C2540A', '#155E75', true);
    // translucent rows board over the sky/sea seam, left
    ctx.fillStyle = 'rgba(255,255,255,0.82)'; roundRect(ctx, 36, 400, 440, 168, 16); ctx.fill();
    boardRows(56, 412, 400, 52, '#155E75', '#0C2E3E', 'rgba(21,94,117,0.4)');
    footWide('#EAF6FA', '#FFC24D');
    return done({ x: 520, y: 60, w: 720, h: 430 }, seaTop);
  }

  /* 8 · Metro viaduct — elevated train, city below, station rows (16:9) */
  if (variant === 'redo13_metro') {
    const bg = ctx.createLinearGradient(0, 0, 0, D);
    bg.addColorStop(0, '#F3E9D8'); bg.addColorStop(0.55, '#EAD9BC'); bg.addColorStop(1, '#DCC39A');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, D);
    // city skyline below, two depths
    const skyline = (base: number, col: string, seed: number, hMin: number, hMax: number) => {
      let x = -10;
      let i = 0;
      while (x < W + 10) {
        const w = 62 + hash01(i, seed) * 70;
        const h = hMin + hash01(i, seed + 1) * (hMax - hMin);
        ctx.fillStyle = col; ctx.fillRect(x, base - h, w, h);
        ctx.fillStyle = 'rgba(255,240,200,0.85)';
        for (let wy = base - h + 16; wy < base - 24; wy += 34)
          for (let wx = x + 12; wx < x + w - 18; wx += 30)
            if (hash01(wx + wy, seed + 2) > 0.45) ctx.fillRect(wx, wy, 15, 19);
        x += w + 8; i++;
      }
    };
    skyline(D, 'rgba(146,116,80,0.55)', 681, 120, 250);
    // street band at the foot with tiny vehicles
    ctx.fillStyle = '#4A4238'; ctx.fillRect(0, D - 62, W, 62);
    ctx.save(); ctx.strokeStyle = 'rgba(255,240,200,0.85)'; ctx.lineWidth = 5; ctx.setLineDash([34, 26]);
    ctx.beginPath(); ctx.moveTo(0, D - 31); ctx.lineTo(W, D - 31); ctx.stroke(); ctx.restore();
    const vehicle = (x: number, col: string) => {
      ctx.fillStyle = col; roundRect(ctx, x, D - 52, 74, 26, 8); ctx.fill();
      roundRect(ctx, x + 14, D - 68, 44, 20, 7); ctx.fill();
      circle(x + 17, D - 24, 9, '#16181C'); circle(x + 57, D - 24, 9, '#16181C');
    };
    vehicle(620, '#C8102E'); vehicle(830, '#155E75'); vehicle(1060, '#E8A33D');
    // viaduct: deck + piers across the right two-thirds
    const deckY = 392;
    [600, 820, 1040, 1230].forEach((x) => {
      poly([[x - 26, D - 62], [x - 16, deckY + 30], [x + 16, deckY + 30], [x + 26, D - 62]], '#B9A888');
      ctx.fillStyle = '#A08B64'; ctx.fillRect(x - 44, deckY + 18, 88, 20);
    });
    ctx.fillStyle = '#8A7A5C'; ctx.fillRect(500, deckY, W - 500, 34);
    ctx.fillStyle = '#6E6046'; ctx.fillRect(500, deckY + 26, W - 500, 8);
    // parapet + rails
    ctx.fillStyle = '#C9B992'; ctx.fillRect(500, deckY - 16, W - 500, 16);
    line(500, deckY - 4, W, deckY - 4, '#5C4E36', 4);
    // metro train on the deck: three cars, green stripe, lit windows
    const trainY = deckY - 118;
    const car = (x: number, w: number, head: boolean) => {
      ctx.fillStyle = '#F2F5F7'; roundRect(ctx, x, trainY, w, 102, 18); ctx.fill();
      ctx.strokeStyle = 'rgba(90,110,130,0.6)'; ctx.lineWidth = 3;
      roundRect(ctx, x, trainY, w, 102, 18); ctx.stroke();
      ctx.fillStyle = '#006A4E'; ctx.fillRect(x + 4, trainY + 66, w - 8, 20);
      ctx.fillStyle = '#F42A41'; ctx.fillRect(x + 4, trainY + 86, w - 8, 8);
      ctx.fillStyle = '#BFE3EE';
      const wins = Math.floor((w - 40) / 52);
      for (let i = 0; i < wins; i++) roundRect(ctx, x + 20 + i * 52, trainY + 18, 40, 36, 7), ctx.fill();
      if (head) {
        ctx.fillStyle = '#22303C';
        poly([[x + w - 46, trainY + 14], [x + w - 8, trainY + 26], [x + w - 8, trainY + 58], [x + w - 46, trainY + 58]], '#22303C');
        circle(x + w - 22, trainY + 76, 9, '#FFE096', '#E8A33D', 3);
      }
      circle(x + 44, trainY + 108, 13, '#2E3440'); circle(x + w - 44, trainY + 108, 13, '#2E3440');
    };
    car(540, 230, false);
    car(782, 230, false);
    car(1024, 238, true);
    // pantograph sparks
    for (let i = 0; i < 8; i++)
      circle(880 + hash01(i, 684) * 90, trainY - 16 - hash01(i, 685) * 22, 3, 'rgba(255,210,90,0.95)');
    line(540, trainY - 30, W, trainY - 30, 'rgba(70,80,95,0.75)', 4);
    line(900, trainY, 884, trainY - 30, '#5A6672', 6);
    line(900, trainY, 916, trainY - 30, '#5A6672', 6);
    // station sign hanging from the deck
    ctx.fillStyle = '#006A4E'; roundRect(ctx, 700, deckY + 52, 300, 52, 12); ctx.fill();
    circle(736, deckY + 78, 17, '#F42A41', '#FFFFFF', 4);
    text('মেট্রোরেল স্টেশন', 762, deckY + 79, `800 26px ${ui}`, '#FFFFFF', 'left', 220);
    line(740, deckY + 34, 740, deckY + 52, '#5C4E36', 6);
    line(960, deckY + 34, 960, deckY + 52, '#5C4E36', 6);
    // route line with station dots, top-right
    line(700, 84, 1210, 84, 'rgba(0,106,78,0.65)', 6);
    [700, 828, 956, 1084, 1210].forEach((x, i) => {
      circle(x, 84, i === 2 ? 15 : 11, i === 2 ? '#F42A41' : '#FFFFFF', '#006A4E', 5);
    });
    logoAt(44, 34, 44, true);
    dateAt(468, 56, '#7A5A30', 'right');
    pill(badge || cat || 'মেট্রোরেল', 44, 92, '#006A4E', '#F2F9F0', `800 21px ${ui}`, 'left', 40);
    headline(44, 146, 440, 236, 'left', '#2E2414', '#006A4E', '#7A5A30', true);
    boardRows(44, 408, 424, 52, '#7A5A30', '#2E2414', 'rgba(146,116,80,0.55)');
    footWide('#FFF6E2', '#FFC24D');
    return done({ x: 520, y: 240, w: 740, h: 200 }, deckY);
  }

  /* 9 · Padma bridge night — light strings over a dark river, moon (16:9) */
  if (variant === 'redo13_padma') {
    const bg = ctx.createLinearGradient(0, 0, 0, D);
    bg.addColorStop(0, '#0B1E3A'); bg.addColorStop(0.55, '#12294A'); bg.addColorStop(1, '#081426');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, D);
    // stars
    for (let i = 0; i < 110; i++)
      circle(hash01(i, 691) * W, hash01(i, 692) * 380, 1.4 + hash01(i, 693) * 2.2,
        `rgba(220,238,255,${0.45 + hash01(i, 694) * 0.55})`);
    // moon with halo, top-right
    ellipse(1148, 104, 96, 96, 'rgba(247,232,190,0.16)');
    circle(1148, 104, 52, '#F7E8BE', '#E8D5A0', 4);
    circle(1128, 88, 11, 'rgba(214,190,140,0.8)');
    circle(1166, 122, 8, 'rgba(214,190,140,0.8)');
    circle(1152, 96, 6, 'rgba(214,190,140,0.7)');
    // dark river lower band
    const riverTop = 470;
    ctx.fillStyle = '#0A2440'; ctx.fillRect(0, riverTop, W, D - riverTop);
    // moonlight path on the water
    for (let i = 0; i < 26; i++) {
      const y = riverTop + 14 + i * 5.6;
      const w = 26 + hash01(i, 695) * 74 + i * 2.2;
      ctx.fillStyle = `rgba(247,232,190,${0.5 - i * 0.014})`;
      roundRect(ctx, 1148 - w / 2 + (hash01(i, 696) - 0.5) * 26, y, w, 4, 2); ctx.fill();
    }
    // long bridge: deck, truss diagonals, piers, string lights
    const deckY = 420;
    [560, 760, 960, 1160].forEach((x) => {
      poly([[x - 20, D], [x - 12, deckY + 26], [x + 12, deckY + 26], [x + 20, D]], '#1C3554');
      ellipse(x, riverTop + 66, 52, 10, 'rgba(127,212,220,0.25)');
    });
    ctx.fillStyle = '#24466E'; ctx.fillRect(430, deckY, W - 430, 26);
    ctx.fillStyle = '#16294A'; ctx.fillRect(430, deckY + 20, W - 430, 6);
    // truss above the deck
    ctx.save(); ctx.strokeStyle = 'rgba(148,190,226,0.85)'; ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(430, deckY - 74); ctx.lineTo(W, deckY - 74); ctx.stroke();
    for (let x = 430; x < W; x += 84) {
      ctx.beginPath();
      ctx.moveTo(x, deckY); ctx.lineTo(x + 42, deckY - 74); ctx.lineTo(x + 84, deckY);
      ctx.stroke();
      line(x, deckY, x, deckY - 74, 'rgba(148,190,226,0.6)', 4);
    }
    ctx.restore();
    // string lights along the truss top + deck edge, with reflections
    for (let x = 446; x < W - 8; x += 34) {
      circle(x, deckY - 80, 6.5, '#FFD98A');
      ellipse(x, deckY - 80, 15, 15, 'rgba(255,201,76,0.28)');
      circle(x + 17, deckY - 8, 5, '#FFE9A8');
      ctx.fillStyle = 'rgba(255,217,138,0.4)';
      roundRect(ctx, x - 3, riverTop + 26 + hash01(x, 697) * 60, 6, 26 + hash01(x, 698) * 40, 3); ctx.fill();
    }
    // vehicles crossing: light trails
    ctx.save(); ctx.lineCap = 'round';
    ctx.strokeStyle = 'rgba(255,240,200,0.95)'; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(520, deckY - 22); ctx.lineTo(760, deckY - 22); ctx.stroke();
    ctx.strokeStyle = 'rgba(244,80,80,0.95)';
    ctx.beginPath(); ctx.moveTo(880, deckY - 36); ctx.lineTo(1130, deckY - 36); ctx.stroke();
    ctx.restore();
    circle(766, deckY - 22, 9, '#FFF6D8');
    circle(874, deckY - 36, 8, '#FF6B6B');
    // boat silhouette on the river, centre
    const bx = 700, by = 566;
    poly([[bx - 104, by], [bx + 104, by], [bx + 70, by + 32], [bx - 66, by + 32]], '#0E2038');
    ctx.fillStyle = '#16294A'; roundRect(ctx, bx - 44, by - 40, 88, 40, 8); ctx.fill();
    ctx.fillStyle = '#FFE9A8';
    [-28, 0, 28].forEach((dx) => ctx.fillRect(bx + dx - 9, by - 30, 18, 18));
    circle(bx + 62, by - 52, 8, '#FFD98A');
    line(bx + 62, by - 44, bx + 62, by - 6, '#0E2038', 7);
    waves(riverTop + 96, D - 12, 'rgba(127,190,220,0.4)', 2, 5);
    logoAt(44, 34, 44, false);
    dateAt(468, 56, 'rgba(205,232,250,0.92)', 'right');
    pill(badge || cat || 'পদ্মা সেতু', 44, 92, '#F2B90D', '#1A1405', `800 21px ${ui}`, 'left', 40);
    headline(44, 146, 440, 236, 'left', '#F2F9FF', '#FFC24D', 'rgba(205,232,250,0.92)', true);
    boardRows(44, 408, 424, 52, 'rgba(205,232,250,0.92)', '#FFC24D', 'rgba(127,190,220,0.5)');
    footWide('rgba(220,240,248,0.94)', '#FFC24D');
    return done({ x: 430, y: 320, w: 850, h: 180 }, deckY);
  }

  /* 10 · Telescope astronomy — silhouette, star field, ringed planet (16:9) */
  if (variant === 'redo13_telescope') {
    const bg = ctx.createRadialGradient(880, 220, 120, 640, 320, 900);
    bg.addColorStop(0, '#1B2A5E'); bg.addColorStop(0.55, '#121E46'); bg.addColorStop(1, '#070D26');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, D);
    // star field + a few bright cross stars
    for (let i = 0; i < 170; i++)
      circle(hash01(i, 701) * W, hash01(i, 702) * D, 1.2 + hash01(i, 703) * 2.4,
        `rgba(226,240,255,${0.4 + hash01(i, 704) * 0.6})`);
    const brightStar = (x: number, y: number, sc: number) => {
      poly([[x, y - 20 * sc], [x + 4.5 * sc, y - 4.5 * sc], [x + 20 * sc, y], [x + 4.5 * sc, y + 4.5 * sc],
        [x, y + 20 * sc], [x - 4.5 * sc, y + 4.5 * sc], [x - 20 * sc, y], [x - 4.5 * sc, y - 4.5 * sc]], '#FFF6D8');
      circle(x, y, 4.5 * sc, '#FFFFFF');
    };
    brightStar(640, 96, 1); brightStar(1210, 300, 0.8); brightStar(560, 300, 0.7);
    // milky-way band: diagonal dust of tiny dots
    for (let i = 0; i < 240; i++) {
      const t = hash01(i, 705);
      const x = 480 + t * 800;
      const y = 40 + t * 380 + (hash01(i, 706) - 0.5) * 130;
      circle(x, y, 1.1 + hash01(i, 707) * 1.8, `rgba(190,214,255,${0.25 + hash01(i, 708) * 0.5})`);
    }
    // ringed planet, top-right
    const px = 1052, py = 150;
    ellipse(px, py, 150, 40, undefined, 'rgba(242,201,76,0.55)', 13, -0.32);
    const planetGrad = ctx.createRadialGradient(px - 30, py - 30, 16, px, py, 92);
    planetGrad.addColorStop(0, '#F2C98A'); planetGrad.addColorStop(0.6, '#DE9A52'); planetGrad.addColorStop(1, '#B97A3A');
    ctx.fillStyle = planetGrad; ctx.beginPath(); ctx.arc(px, py, 84, 0, Math.PI * 2); ctx.fill();
    ctx.save();
    ctx.beginPath(); ctx.arc(px, py, 84, 0, Math.PI * 2); ctx.clip();
    ['rgba(255,240,210,0.55)', 'rgba(185,122,58,0.55)', 'rgba(255,240,210,0.4)', 'rgba(185,122,58,0.45)']
      .forEach((col, i) => { ctx.fillStyle = col; ctx.fillRect(px - 90, py - 62 + i * 34, 180, 17); });
    ctx.restore();
    ctx.save(); ctx.strokeStyle = 'rgba(255,233,168,0.95)'; ctx.lineWidth = 13;
    ctx.beginPath(); ctx.ellipse(px, py, 150, 40, -0.32, Math.PI * 0.08, Math.PI * 0.92); ctx.stroke();
    ctx.strokeStyle = 'rgba(242,201,76,0.6)'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.ellipse(px, py, 172, 47, -0.32, Math.PI * 0.1, Math.PI * 0.9); ctx.stroke();
    ctx.restore();
    // small moon + shooting star
    circle(760, 120, 26, '#E8EEF6', 'rgba(190,214,255,0.7)', 3);
    circle(750, 112, 6, 'rgba(160,180,210,0.8)');
    ctx.save(); ctx.strokeStyle = 'rgba(255,246,216,0.95)'; ctx.lineCap = 'round'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(596, 196); ctx.lineTo(690, 140); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,246,216,0.45)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(574, 208); ctx.lineTo(690, 140); ctx.stroke(); ctx.restore();
    brightStar(694, 138, 0.75);
    // observatory hill + dome, bottom-right
    poly([[520, D], [760, 486], [1040, 452], [W, 500], [W, D]], '#0A1430');
    const dx = 1150, dy = 486;
    ctx.fillStyle = '#16264E'; ctx.fillRect(dx - 74, dy, 148, D - dy);
    ctx.save(); ctx.fillStyle = '#22386E';
    ctx.beginPath(); ctx.arc(dx, dy, 76, Math.PI, Math.PI * 2); ctx.closePath(); ctx.fill(); ctx.restore();
    ctx.save(); ctx.fillStyle = '#070D26';
    ctx.beginPath();
    ctx.moveTo(dx - 16, dy); ctx.lineTo(dx + 30, dy - 74); ctx.lineTo(dx + 52, dy - 64); ctx.lineTo(dx + 14, dy);
    ctx.closePath(); ctx.fill(); ctx.restore();
    ctx.fillStyle = '#FFE9A8'; ctx.fillRect(dx - 46, dy + 44, 26, 34); ctx.fillRect(dx + 22, dy + 44, 26, 34);
    // telescope silhouette on tripod, centre-right, aimed at the planet
    const tx = 830, ty = 470;
    line(tx, ty, tx - 84, D - 26, '#05091C', 15);
    line(tx, ty, tx + 6, D - 20, '#05091C', 15);
    line(tx, ty, tx + 92, D - 30, '#05091C', 15);
    line(tx - 52, ty + 74, tx + 58, ty + 74, '#05091C', 9);
    ctx.save(); ctx.translate(tx, ty); ctx.rotate(-0.62);
    ctx.fillStyle = '#0D1838'; roundRect(ctx, -128, -30, 300, 60, 26); ctx.fill();
    ctx.strokeStyle = 'rgba(127,190,220,0.8)'; ctx.lineWidth = 4;
    roundRect(ctx, -128, -30, 300, 60, 26); ctx.stroke();
    ctx.fillStyle = '#38BDF8'; roundRect(ctx, 140, -34, 40, 68, 12); ctx.fill();
    ctx.fillStyle = '#7FD4DC'; ellipse(182, 0, 9, 30, '#7FD4DC');
    ctx.fillStyle = '#F2B90D'; ctx.fillRect(-40, -30, 18, 60); ctx.fillRect(84, -30, 14, 60);
    ctx.fillStyle = '#0D1838'; roundRect(ctx, -168, -16, 44, 32, 10); ctx.fill();
    circle(-176, 0, 13, '#38BDF8', '#EAF6FA', 4);
    // finder scope on top
    ctx.fillStyle = '#16264E'; roundRect(ctx, 30, -56, 110, 22, 10); ctx.fill();
    ctx.restore();
    circle(tx, ty, 20, '#16264E', 'rgba(127,190,220,0.8)', 4);
    // observer silhouette beside the telescope
    person(690, D - 44, 1.15, '#05091C', '#05091C');
    logoAt(44, 34, 44, false);
    dateAt(468, 56, 'rgba(205,226,255,0.92)', 'right');
    pill(badge || cat || 'মহাকাশ ও জ্যোতির্বিজ্ঞান', 44, 92, '#38BDF8', '#06222E', `800 21px ${ui}`, 'left', 40);
    headline(44, 146, 440, 236, 'left', '#F2F8FF', '#FFC24D', 'rgba(205,226,255,0.92)', true);
    boardRows(44, 408, 424, 52, 'rgba(205,226,255,0.92)', '#FFC24D', 'rgba(127,190,220,0.5)');
    footWide('rgba(220,238,255,0.94)', '#FFC24D');
    return done({ x: 620, y: 240, w: 420, h: 330 }, 470);
  }

  /* 11 · DNA helix — double helix, base-pair rungs, lab palette (1:1) */
  if (variant === 'redo13_dna') {
    const bg = ctx.createLinearGradient(0, 0, W, D);
    bg.addColorStop(0, '#F4FBF7'); bg.addColorStop(0.55, '#E2F2EC'); bg.addColorStop(1, '#CBE8DC');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, D);
    // faint lab grid
    ctx.save(); ctx.strokeStyle = 'rgba(14,122,95,0.13)'; ctx.lineWidth = 2;
    for (let x = 60; x < W; x += 60) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, D); ctx.stroke(); }
    for (let y = 60; y < D; y += 60) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
    ctx.restore();
    logoAt(48, 40, 46, true);
    dateAt(W - 48, 62, '#0E7A5F');
    pill(badge || cat || 'জিন ও গবেষণা', 64, Y(104), '#6D28D9', '#F3EFFF', `800 21px ${ui}`, 'left', 40);
    headline(64, Y(162), 620, Y(260), 'left', '#122E28', '#6D28D9', '#0E7A5F', true);
    // double helix, centre-right: two sine strands + coloured rungs
    const hx = 790, hTop = Y(300), hBot = Y(960), amp = 168;
    const pairCols: Array<[string, string]> = [
      ['#E4572E', '#155E75'], ['#6D28D9', '#E8A33D'], ['#0E7A5F', '#BE3450'], ['#155E75', '#E4572E'],
    ];
    const steps = 26;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const y = hTop + t * (hBot - hTop);
      const ph = t * Math.PI * 4.4;
      const x1 = hx + Math.sin(ph) * amp;
      const x2 = hx - Math.sin(ph) * amp;
      const depth = Math.cos(ph); // -1 back, +1 front
      if (i % 2 === 0) {
        const [c1, c2] = pairCols[(i / 2) % 4];
        const midX = (x1 + x2) / 2;
        line(x1, y, midX, y, c1, 11);
        line(midX, y, x2, y, c2, 11);
        circle(midX, y, 8, '#FFFFFF', 'rgba(18,46,40,0.4)', 2.5);
      }
      const r = 17 + depth * 5;
      circle(x1, y, r, depth > 0 ? '#6D28D9' : '#A78BFA', '#FFFFFF', 4);
      circle(x2, y, 17 - depth * 5, depth > 0 ? '#5EC8B4' : '#0E7A5F', '#FFFFFF', 4);
    }
    // base-pair legend chips beside the helix
    const legend: Array<[string, string]> = [['A–T', '#E4572E'], ['G–C', '#6D28D9']];
    legend.forEach(([lab, col], i) => {
      const y = Y(430) + i * Y(64);
      ctx.fillStyle = 'rgba(255,255,255,0.95)'; roundRect(ctx, 952, y - 24, 104, 48, 12); ctx.fill();
      circle(978, y, 11, col);
      text(lab, 1000, y + 1, '800 22px Inter, sans-serif', '#122E28', 'left');
    });
    // lab glassware, bottom-left: flask, test tubes in a rack, microscope hint
    const fx = 190, fy = Y(950);
    ctx.save();
    ctx.fillStyle = 'rgba(94,200,180,0.5)';
    ctx.beginPath();
    ctx.moveTo(fx - 22, fy - Y(230)); ctx.lineTo(fx + 22, fy - Y(230));
    ctx.lineTo(fx + 96, fy); ctx.lineTo(fx - 96, fy);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(14,122,95,0.8)'; ctx.lineWidth = 5; ctx.lineJoin = 'round'; ctx.stroke();
    ctx.restore();
    poly([[fx - 62, fy - Y(84)], [fx + 62, fy - Y(84)], [fx + 96, fy], [fx - 96, fy]], 'rgba(109,40,217,0.55)');
    for (let i = 0; i < 10; i++)
      circle(fx - 56 + hash01(i, 711) * 112, fy - Y(16) - hash01(i, 712) * Y(56),
        4 + hash01(i, 713) * 6, 'rgba(255,255,255,0.85)');
    ctx.fillStyle = 'rgba(255,255,255,0.9)'; roundRect(ctx, fx - 30, fy - Y(258), 60, Y(30), 8); ctx.fill();
    ctx.strokeStyle = 'rgba(14,122,95,0.8)'; ctx.lineWidth = 4;
    roundRect(ctx, fx - 30, fy - Y(258), 60, Y(30), 8); ctx.stroke();
    // test-tube rack
    const rx = 400, ry = Y(950);
    ctx.fillStyle = '#8A6230'; roundRect(ctx, rx - 110, ry - Y(96), 220, Y(22), 8); ctx.fill();
    ctx.fillStyle = '#6E4E24'; roundRect(ctx, rx - 110, ry - Y(22), 220, Y(22), 8); ctx.fill();
    ['#E4572E', '#E8A33D', '#0E7A5F', '#155E75'].forEach((col, i) => {
      const x = rx - 78 + i * 52;
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      roundRect(ctx, x - 17, ry - Y(196), 34, Y(180), 15); ctx.fill();
      ctx.fillStyle = col;
      roundRect(ctx, x - 12, ry - Y(120) - (i % 2) * Y(22), 24, Y(104) + (i % 2) * Y(22), 11); ctx.fill();
      ellipse(x, ry - Y(196), 19, 7, '#D8E8E0', 'rgba(14,122,95,0.6)', 3);
    });
    // magnifier over a cell, mid-left
    const mgx = 300, mgy = Y(620);
    circle(mgx, mgy, 104, 'rgba(255,255,255,0.55)', '#2E3440', 13);
    circle(mgx, mgy, 62, 'rgba(94,200,180,0.45)', 'rgba(14,122,95,0.7)', 4);
    circle(mgx, mgy, 27, 'rgba(109,40,217,0.75)');
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2;
      circle(mgx + Math.cos(a) * 46, mgy + Math.sin(a) * 46, 8, 'rgba(228,87,46,0.8)');
    }
    line(mgx + 74, mgy + 74, mgx + 152, mgy + 152, '#2E3440', 26);
    credit(64, Y(1010));
    rowChips(Y(1036), 'rgba(18,46,40,0.96)', 'rgba(205,240,228,0.88)', '#FFC24D');
    footLine(D - 42, '#EAF6F1', '#FFC24D', 64);
    return done({ x: 600, y: Y(280), w: 400, h: Y(700) }, Y(950));
  }

  /* 12 · AI robot — friendly robot head, circuit traces, chat bubbles (16:9) */
  if (variant === 'redo13_robot') {
    const bg = ctx.createLinearGradient(0, 0, W, D);
    bg.addColorStop(0, '#10222E'); bg.addColorStop(0.55, '#14303E'); bg.addColorStop(1, '#0A1A24');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, D);
    // circuit traces: orthogonal paths with node dots
    ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (let i = 0; i < 16; i++) {
      const x0 = 520 + hash01(i, 721) * 720;
      const y0 = 30 + hash01(i, 722) * (D - 60);
      const dx = (hash01(i, 723) - 0.5) * 260;
      const dy = (hash01(i, 724) - 0.5) * 190;
      ctx.strokeStyle = i % 3 ? 'rgba(56,189,248,0.4)' : 'rgba(45,212,191,0.5)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.lineTo(x0 + dx, y0);
      ctx.lineTo(x0 + dx, y0 + dy);
      ctx.stroke();
      circle(x0, y0, 7, '#0A1A24', i % 3 ? '#38BDF8' : '#2DD4BF', 4);
      circle(x0 + dx, y0 + dy, 6, i % 3 ? '#38BDF8' : '#2DD4BF');
    }
    ctx.restore();
    // chip motif, top-right corner
    const chipX = 1176, chipY = 92;
    ctx.fillStyle = '#0E2A38'; roundRect(ctx, chipX - 44, chipY - 44, 88, 88, 14); ctx.fill();
    ctx.strokeStyle = '#2DD4BF'; ctx.lineWidth = 4; roundRect(ctx, chipX - 44, chipY - 44, 88, 88, 14); ctx.stroke();
    ctx.fillStyle = '#2DD4BF'; roundRect(ctx, chipX - 20, chipY - 20, 40, 40, 8); ctx.fill();
    for (let i = -1; i <= 1; i++) {
      line(chipX + i * 26, chipY - 44, chipX + i * 26, chipY - 66, '#2DD4BF', 6);
      line(chipX + i * 26, chipY + 44, chipX + i * 26, chipY + 66, '#2DD4BF', 6);
      line(chipX - 44, chipY + i * 26, chipX - 66, chipY + i * 26, '#2DD4BF', 6);
      line(chipX + 44, chipY + i * 26, chipX + 66, chipY + i * 26, '#2DD4BF', 6);
    }
    // friendly robot, right: rounded head, antenna, glowing eyes, smile
    const rx = 920, ry = 300;
    ellipse(rx, ry + 252, 210, 26, 'rgba(0,0,0,0.4)');
    // body hint below the head
    ctx.fillStyle = '#1B3A4A'; roundRect(ctx, rx - 128, ry + 150, 256, 104, 34); ctx.fill();
    ctx.strokeStyle = 'rgba(56,189,248,0.6)'; ctx.lineWidth = 4;
    roundRect(ctx, rx - 128, ry + 150, 256, 104, 34); ctx.stroke();
    circle(rx, ry + 202, 27, '#0A1A24', '#2DD4BF', 5);
    poly([[rx - 4, ry + 182], [rx + 14, ry + 198], [rx + 2, ry + 200], [rx + 10, ry + 222], [rx - 14, ry + 202], [rx - 2, ry + 200]], '#FFC24D');
    // arms waving
    ctx.save(); ctx.strokeStyle = '#2A5064'; ctx.lineWidth = 34; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(rx - 128, ry + 176);
    ctx.quadraticCurveTo(rx - 216, ry + 130, rx - 238, ry + 40); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(rx + 128, ry + 176);
    ctx.quadraticCurveTo(rx + 204, ry + 216, rx + 222, ry + 268); ctx.stroke();
    ctx.restore();
    circle(rx - 240, ry + 30, 27, '#E8EEF2', 'rgba(56,189,248,0.7)', 4);
    circle(rx + 224, ry + 278, 27, '#E8EEF2', 'rgba(56,189,248,0.7)', 4);
    // neck + head shell
    ctx.fillStyle = '#2A5064'; ctx.fillRect(rx - 42, ry + 118, 84, 44);
    const headGrad = ctx.createLinearGradient(rx - 190, ry - 170, rx + 190, ry + 140);
    headGrad.addColorStop(0, '#F4F8FA'); headGrad.addColorStop(0.6, '#DCE9F0'); headGrad.addColorStop(1, '#B9D2DE');
    ctx.fillStyle = headGrad; roundRect(ctx, rx - 192, ry - 168, 384, 300, 88); ctx.fill();
    ctx.strokeStyle = 'rgba(56,140,180,0.65)'; ctx.lineWidth = 5;
    roundRect(ctx, rx - 192, ry - 168, 384, 300, 88); ctx.stroke();
    // ear pods
    ctx.fillStyle = '#2DD4BF'; roundRect(ctx, rx - 226, ry - 44, 40, 96, 18); ctx.fill();
    roundRect(ctx, rx + 186, ry - 44, 40, 96, 18); ctx.fill();
    circle(rx - 206, ry + 4, 13, '#0A1A24'); circle(rx + 206, ry + 4, 13, '#0A1A24');
    // antenna with glowing tip
    line(rx, ry - 168, rx, ry - 228, '#2A5064', 11);
    ellipse(rx, ry - 244, 34, 34, 'rgba(255,194,77,0.35)');
    circle(rx, ry - 244, 19, '#FFC24D', '#FFF3D6', 4);
    // face screen
    ctx.fillStyle = '#0C2230'; roundRect(ctx, rx - 152, ry - 124, 304, 216, 64); ctx.fill();
    // eyes: happy arcs + glow
    [-72, 72].forEach((dx) => {
      ellipse(rx + dx, ry - 44, 40, 40, 'rgba(56,189,248,0.28)');
      circle(rx + dx, ry - 44, 25, '#38BDF8');
      circle(rx + dx + 8, ry - 54, 9, '#FFFFFF');
    });
    // smile + cheeks
    ctx.save(); ctx.strokeStyle = '#2DD4BF'; ctx.lineWidth = 11; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(rx, ry + 6, 52, Math.PI * 0.18, Math.PI * 0.82); ctx.stroke(); ctx.restore();
    ellipse(rx - 112, ry + 26, 24, 14, 'rgba(244,114,182,0.65)');
    ellipse(rx + 112, ry + 26, 24, 14, 'rgba(244,114,182,0.65)');
    // chat bubbles floating left of the robot
    const bubble = (x: number, y: number, w: number, col: string, lines: number, tailLeft: boolean) => {
      ctx.fillStyle = col; roundRect(ctx, x, y, w, 30 + lines * 24, 18); ctx.fill();
      poly(tailLeft
        ? [[x + 26, y + 30 + lines * 24], [x + 8, y + 56 + lines * 24], [x + 58, y + 30 + lines * 24]]
        : [[x + w - 58, y + 30 + lines * 24], [x + w - 8, y + 56 + lines * 24], [x + w - 26, y + 30 + lines * 24]], col);
      ctx.fillStyle = 'rgba(10,26,36,0.55)';
      for (let i = 0; i < lines; i++)
        roundRect(ctx, x + 20, y + 18 + i * 24, w - 40 - (i === lines - 1 ? 44 : 0), 11, 5), ctx.fill();
    };
    bubble(548, 96, 196, '#EAF6FA', 2, true);
    bubble(596, 226, 158, '#2DD4BF', 1, false);
    // typing dots in the lower bubble
    [0, 1, 2].forEach((i) => circle(640 + i * 30, 266, 8, 'rgba(10,26,36,0.65)'));
    logoAt(44, 34, 44, false);
    dateAt(468, 56, 'rgba(190,230,248,0.92)', 'right');
    pill(badge || cat || 'কৃত্রিম বুদ্ধিমত্তা', 44, 92, '#2DD4BF', '#06222E', `800 21px ${ui}`, 'left', 40);
    headline(44, 146, 440, 236, 'left', '#F2F9FF', '#2DD4BF', 'rgba(190,230,248,0.92)', true);
    boardRows(44, 408, 424, 52, 'rgba(190,230,248,0.92)', '#2DD4BF', 'rgba(56,189,248,0.45)');
    footWide('rgba(220,240,248,0.94)', '#2DD4BF');
    return done({ x: 680, y: 40, w: 500, h: 520 }, ry + 150);
  }

  return null;
}
