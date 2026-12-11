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
   Redo batch 10 — twelve more bespoke layouts (ferry ghat, haor wetland,
   tea garden, beach lifeguard, coral island, hill tribal bands, old Dhaka
   street, alpana floor art, shiuli autumn, iftar table, mustard-field fog,
   railway station). Keyed on exact designVariant; siblings keep the old
   mould. Bottom advertisement bar on every card; no side rails.
   Inspiration only — nothing copied. Deterministic texture placement.
   ============================================================================ */

const hash01 = (i: number, salt = 0): number => {
  let h = (i + 1) * 2654435761 + salt * 40503;
  h = (h ^ (h >> 13)) * 1274126177;
  return ((h ^ (h >> 16)) >>> 0) / 4294967295;
};

export function renderRedo10(
  ctx: CanvasRenderingContext2D,
  rc: RenderContext
): ProTemplateResult | null {
  const { s, W, deckBottom: D, dateText } = rc;
  const variant = s.designVariant || '';
  if (!variant.startsWith('redo10_')) return null;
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
      // dotted leader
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
  const palm = (x: number, baseY: number, hgt: number, lean: number, color: string) => {
    ctx.save(); ctx.strokeStyle = color; ctx.lineCap = 'round'; ctx.lineWidth = 11;
    ctx.beginPath(); ctx.moveTo(x, baseY);
    ctx.quadraticCurveTo(x + lean * 0.3, baseY - hgt * 0.6, x + lean, baseY - hgt); ctx.stroke();
    ctx.lineWidth = 7;
    for (let i = 0; i < 7; i++) {
      const a = Math.PI * (0.08 + i * 0.14);
      ctx.beginPath(); ctx.moveTo(x + lean, baseY - hgt);
      ctx.quadraticCurveTo(
        x + lean + Math.cos(a) * hgt * 0.34, baseY - hgt - Math.sin(a) * hgt * 0.22,
        x + lean + Math.cos(a) * hgt * 0.52, baseY - hgt - Math.sin(a) * hgt * 0.1 + hgt * 0.14);
      ctx.stroke();
    }
    ctx.restore();
    circle(x + lean - 12, baseY - hgt + 16, 13, color);
    circle(x + lean + 14, baseY - hgt + 20, 11, color);
  };

  /* 1 · Ferry ghat — terminal sign band, launch on the river, departure board */
  if (variant === 'redo10_ferry') {
    ctx.fillStyle = '#F3EAD2'; ctx.fillRect(0, 0, W, D);
    overlayPaperGrain(ctx, s, 0, 0, W, D);
    // terminal sign band
    ctx.fillStyle = '#0E4D4A'; ctx.fillRect(0, 0, W, Y(104));
    ctx.fillStyle = '#F2B544'; ctx.fillRect(0, Y(104), W, 6);
    logoAt(44, Y(28), 48, false);
    text(badge || cat || 'নদীপথ ও যাত্রীসেবা', W / 2 + 60, Y(52), `800 30px ${ui}`, '#FFF6DE', 'center', W * 0.5);
    dateAt(W - 44, Y(52), 'rgba(255,246,222,0.85)');
    headline(64, Y(138), W - 128, Y(196), 'left', '#173B38', '#C2540A', '#5C6650', true);
    // photo window: river + launch
    const px = 64, py = Y(352), pw = W - 128, ph = Y(372);
    ctx.fillStyle = '#0E4D4A'; roundRect(ctx, px - 10, py - 10, pw + 20, ph + 20, 22); ctx.fill();
    drawPhotoArea(ctx, rc, px, py, pw, ph, 14, 'river');
    ctx.save(); roundRect(ctx, px, py, pw, ph, 14); ctx.clip();
    const river = ctx.createLinearGradient(0, py + ph * 0.55, 0, py + ph);
    river.addColorStop(0, 'rgba(20,90,96,0.15)'); river.addColorStop(1, 'rgba(10,60,66,0.92)');
    ctx.fillStyle = river; ctx.fillRect(px, py + ph * 0.55, pw, ph * 0.45);
    // launch silhouette
    const ly = py + ph * 0.78;
    poly([[px + 150, ly], [px + pw - 120, ly], [px + pw - 190, ly + 58], [px + 220, ly + 58]], '#12262B');
    ctx.fillStyle = '#F6EFE0'; roundRect(ctx, px + 240, ly - 96, pw - 470, 96, 10); ctx.fill();
    ctx.fillStyle = '#D96C2C'; ctx.fillRect(px + 240, ly - 96, pw - 470, 20);
    ctx.fillStyle = '#173B38';
    for (let i = 0; i < 8; i++) roundRect(ctx, px + 268 + i * 62, ly - 62, 40, 44, 6), ctx.fill();
    ctx.fillStyle = '#12262B'; roundRect(ctx, px + pw - 330, ly - 168, 46, 78, 8); ctx.fill();
    ctx.fillStyle = 'rgba(246,239,224,0.85)';
    [0, 1, 2].forEach((i) => ellipse(px + pw - 300 + i * 34, ly - 196 - i * 30, 26 + i * 12, 15 + i * 6, 'rgba(246,239,224,0.75)'));
    // gangway from left bank
    poly([[px, py + ph], [px + 210, ly + 30], [px + 250, ly + 52], [px + 60, py + ph]], '#6B4A2A');
    for (let i = 0; i < 6; i++) line(px + 30 + i * 34, py + ph - 8 - i * 13, px + 66 + i * 34, py + ph - 22 - i * 13, '#4A3018', 5);
    // water lines
    for (let r = 0; r < 4; r++) {
      ctx.save(); ctx.strokeStyle = 'rgba(210,240,235,0.5)'; ctx.lineWidth = 3; ctx.beginPath();
      for (let x = px + 40; x <= px + pw - 40; x += 24) {
        const yy = py + ph - 34 - r * 22 + Math.sin((x + r * 80) / 46) * 4;
        if (x === px + 40) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
      }
      ctx.stroke(); ctx.restore();
    }
    ctx.restore();
    credit(px + 18, py + ph - 14);
    // departure board
    const by = Y(762);
    ctx.fillStyle = '#12262B'; roundRect(ctx, 64, by, W - 128, Y(300), 18); ctx.fill();
    ctx.fillStyle = '#F2B544'; roundRect(ctx, 64, by, W - 128, Y(58), 18); ctx.fill();
    ctx.fillRect(64, by + Y(40), W - 128, Y(18));
    text('ছাড়ার সময়সূচি', 96, by + Y(30), `800 26px ${ui}`, '#12262B');
    text('ঘাট · লঞ্চ', W - 96, by + Y(30), `800 22px ${ui}`, '#12262B', 'right');
    boardRows(96, by + Y(76), W - 192, Y(72), 'rgba(240,246,240,0.88)', '#F2B544', 'rgba(242,181,68,0.4)');
    footLine(D - 44, '#5C6650', '#C2540A', 64);
    return done({ x: px, y: py, w: pw, h: ph }, py + ph);
  }

  /* 2 · Haor wetland — monsoon sky, vast water, distant village, small boat */
  if (variant === 'redo10_haor') {
    const sky = ctx.createLinearGradient(0, 0, 0, D);
    sky.addColorStop(0, '#5E7E96'); sky.addColorStop(0.38, '#9DB8C4');
    sky.addColorStop(0.52, '#7FA3A8'); sky.addColorStop(1, '#1E4A52');
    ctx.fillStyle = sky; ctx.fillRect(0, 0, W, D);
    // monsoon cloud banks
    for (let i = 0; i < 16; i++) {
      const x = hash01(i, 201) * W, y = 20 + hash01(i, 202) * Y(190), r = 70 + hash01(i, 203) * 110;
      ellipse(x, y, r, r * 0.36, i % 2 ? 'rgba(70,96,116,0.75)' : 'rgba(120,148,166,0.7)');
    }
    // rain streaks
    ctx.save(); ctx.strokeStyle = 'rgba(230,242,246,0.4)'; ctx.lineWidth = 2.5; ctx.lineCap = 'round';
    for (let i = 0; i < 60; i++) {
      const x = hash01(i, 204) * W, y = hash01(i, 205) * Y(430);
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 12, y + 42); ctx.stroke();
    }
    ctx.restore();
    logoAt(48, 40, 46, false);
    dateAt(W - 48, 62, 'rgba(240,248,250,0.9)');
    pill(badge || cat || 'হাওর ও জীবন', W / 2, Y(104), '#173B38', '#EAF4F2', `800 21px ${ui}`, 'center', 40);
    headline(90, Y(164), W - 180, Y(216), 'center', '#10262E', '#B44120', '#2E4A52', true);
    // photo window as the open water, village on its horizon
    const px = 64, py = Y(402), pw = W - 128, ph = Y(400);
    ctx.fillStyle = '#EAF4F2'; roundRect(ctx, px - 10, py - 10, pw + 20, ph + 20, 22); ctx.fill();
    drawPhotoArea(ctx, rc, px, py, pw, ph, 14, 'river');
    ctx.save(); roundRect(ctx, px, py, pw, ph, 14); ctx.clip();
    const water = ctx.createLinearGradient(0, py + ph * 0.42, 0, py + ph);
    water.addColorStop(0, 'rgba(90,140,150,0.25)'); water.addColorStop(1, 'rgba(18,64,74,0.94)');
    ctx.fillStyle = water; ctx.fillRect(px, py + ph * 0.42, pw, ph * 0.58);
    // distant village tree line + huts
    const hy = py + ph * 0.46;
    ctx.fillStyle = '#2E5240';
    ctx.beginPath(); ctx.moveTo(px, hy);
    for (let i = 0; i <= 14; i++) ctx.lineTo(px + (pw * i) / 14, hy - 14 - hash01(i, 206) * 30);
    ctx.lineTo(px + pw, hy); ctx.closePath(); ctx.fill();
    [180, 330, 700, 850].forEach((hx, i) => {
      poly([[px + hx - 42, hy - 6], [px + hx, hy - 52], [px + hx + 42, hy - 6]], '#3A2A1C');
      ctx.fillStyle = '#E8DCC2'; ctx.fillRect(px + hx - 30, hy - 30, 60, 26);
      tree(px + hx + 74, hy - 2, 92 + (i % 2) * 26, '#3A2A1C', '#2E5240');
    });
    // small boat with fisherman
    const bx = px + pw * 0.52, byy = py + ph * 0.8;
    poly([[bx - 130, byy], [bx + 130, byy], [bx + 84, byy + 40], [bx - 84, byy + 40]], '#241A10');
    poly([[bx - 130, byy], [bx - 168, byy - 34], [bx - 96, byy - 8]], '#241A10');
    circle(bx + 6, byy - 74, 17, '#241A10');
    line(bx + 4, byy - 58, bx - 2, byy - 6, '#241A10', 15);
    line(bx + 2, byy - 46, bx + 96, byy - 96, '#241A10', 9);
    line(bx + 96, byy - 96, bx + 150, byy + 26, 'rgba(240,248,250,0.8)', 2.5);
    // water sheen
    for (let r = 0; r < 6; r++) {
      const yy = hy + 40 + r * 40, inset = hash01(r, 207) * 300;
      line(px + 50 + inset, yy, px + 380 + inset, yy, 'rgba(225,242,244,0.45)', 4);
      line(px + 560 + inset * 0.4, yy + 16, px + pw - 60, yy + 16, 'rgba(225,242,244,0.35)', 4);
    }
    ctx.restore();
    credit(px + 18, py + ph - 14);
    rowChips(Y(852), 'rgba(234,244,242,0.16)', 'rgba(220,240,240,0.85)', '#FFF3D6');
    // reed silhouettes at the foot
    ctx.save(); ctx.strokeStyle = '#0E2E36'; ctx.lineCap = 'round';
    for (let i = 0; i < 26; i++) {
      const x = 30 + hash01(i, 208) * (W - 60), hgt = Y(70) + hash01(i, 209) * Y(90);
      ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(x, D - Y(86));
      ctx.quadraticCurveTo(x + 14, D - Y(86) - hgt * 0.6, x + (hash01(i, 210) - 0.5) * 60, D - Y(86) - hgt);
      ctx.stroke();
    }
    ctx.restore();
    footLine(D - 44, 'rgba(220,240,240,0.9)', '#F2B544', 64);
    return done({ x: px, y: py, w: pw, h: ph }, py + ph);
  }

  /* 3 · Tea garden — terraced rows, mist, pluckers with baskets (1:1) */
  if (variant === 'redo10_tea') {
    const bg = ctx.createLinearGradient(0, 0, 0, D);
    bg.addColorStop(0, '#DCE8D8'); bg.addColorStop(0.4, '#A8C49A'); bg.addColorStop(1, '#3E6B34');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, D);
    // misty hill layers
    poly([[0, Y(300)], [260, Y(190)], [560, Y(268)], [840, Y(176)], [W, Y(262)], [W, Y(420)], [0, Y(420)]], 'rgba(110,150,110,0.55)');
    poly([[0, Y(392)], [330, Y(292)], [680, Y(368)], [W, Y(300)], [W, Y(500)], [0, Y(500)]], 'rgba(80,128,78,0.6)');
    for (let i = 0; i < 8; i++)
      ellipse(hash01(i, 211) * W, Y(210) + hash01(i, 212) * Y(150), 190, 30, 'rgba(246,250,244,0.5)');
    logoAt(48, 38, 46, true);
    dateAt(W - 48, 60, '#3E5A34');
    pill(badge || cat || 'চা বাগান', 64, Y(102), '#2E5A26', '#F2F7E8', `800 21px ${ui}`, 'left', 40);
    headline(64, Y(158), W - 128, Y(200), 'left', '#1E3A1A', '#B44120', '#41563A', true);
    // terraced tea rows sweeping across the lower field
    const rowCols = ['#5C8F46', '#4A7D38', '#679C4E', '#3E6B34', '#55853F', '#47763A'];
    for (let r = 0; r < 6; r++) {
      const top = Y(560) + r * Y(96);
      ctx.fillStyle = rowCols[r];
      ctx.beginPath(); ctx.moveTo(0, top + Y(60));
      ctx.quadraticCurveTo(W * 0.5, top - Y(70), W, top + Y(30));
      ctx.lineTo(W, D); ctx.lineTo(0, D); ctx.closePath(); ctx.fill();
      // bush bumps along the row edge
      for (let i = 0; i < 22; i++) {
        const x = (W * i) / 21 + hash01(i, 213 + r) * 26;
        const yy = top + Y(60) - Math.sin((x / W) * Math.PI) * Y(88) + hash01(i, 220 + r) * 12;
        ellipse(x, yy, 34, 17, rowCols[(r + 2) % 6]);
      }
    }
    // photo window inset left over the terraces
    const px = 64, py = Y(500), pw = 520, ph = Y(330);
    ctx.fillStyle = '#FFFDF4'; roundRect(ctx, px - 9, py - 9, pw + 18, ph + 18, 20); ctx.fill();
    drawPhotoArea(ctx, rc, px, py, pw, ph, 13, 'hills');
    credit(px + 16, py + ph - 13);
    // plucker silhouettes with baskets on the right rows
    const plucker = (x: number, y: number, sc: number, sari: string) => {
      circle(x, y - 92 * sc, 17 * sc, '#2A1C12');
      poly([[x - 26 * sc, y], [x - 12 * sc, y - 78 * sc], [x + 20 * sc, y - 70 * sc], [x + 34 * sc, y]], sari);
      line(x + 14 * sc, y - 62 * sc, x + 58 * sc, y - 34 * sc, '#2A1C12', 10 * sc);
      // basket on the back
      poly([[x - 52 * sc, y - 96 * sc], [x - 16 * sc, y - 96 * sc], [x - 24 * sc, y - 44 * sc], [x - 44 * sc, y - 44 * sc]], '#8A5A33');
      ellipse(x - 34 * sc, y - 98 * sc, 20 * sc, 9 * sc, '#679C4E');
    };
    plucker(760, Y(760), 1.15, '#C2540A');
    plucker(920, Y(880), 1.35, '#7C2D4E');
    plucker(660, Y(960), 0.95, '#155E75');
    rowChips(Y(1010), 'rgba(255,253,244,0.92)', '#5C6B4A', '#2E5A26', 64, 560, Y(104));
    footLine(D - 44, '#EAF3E0', '#F2B544', 64);
    return done({ x: px, y: py, w: pw, h: ph }, py + ph);
  }

  /* 4 · Beach lifeguard — Cox's Bazar sand, tower, waves, beach flags */
  if (variant === 'redo10_beach') {
    const sky = ctx.createLinearGradient(0, 0, 0, D);
    sky.addColorStop(0, '#BFE3EE'); sky.addColorStop(0.42, '#E8F2E4');
    sky.addColorStop(0.62, '#F2DFB4'); sky.addColorStop(1, '#E3C48E');
    ctx.fillStyle = sky; ctx.fillRect(0, 0, W, D);
    circle(896, Y(150), 62, '#FFF3D6');
    ellipse(896, Y(150), 120, 120, 'rgba(255,243,214,0.35)');
    // sea band with wave crests
    ctx.fillStyle = '#2E8CA8'; ctx.fillRect(0, Y(520), W, Y(240));
    ctx.fillStyle = '#1E7492'; ctx.fillRect(0, Y(640), W, Y(120));
    for (let r = 0; r < 5; r++) {
      ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 5; ctx.lineCap = 'round';
      ctx.beginPath();
      for (let x = 0; x <= W; x += 28) {
        const yy = Y(552) + r * Y(46) + Math.sin((x + r * 90) / 58) * 8;
        if (x === 0) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
      }
      ctx.stroke(); ctx.restore();
    }
    // wet-sand foam edge
    ctx.fillStyle = 'rgba(255,252,244,0.85)';
    ctx.beginPath(); ctx.moveTo(0, Y(756));
    for (let x = 0; x <= W; x += 40) ctx.lineTo(x, Y(756) + Math.sin(x / 70) * 12);
    ctx.lineTo(W, Y(800)); ctx.lineTo(0, Y(800)); ctx.closePath(); ctx.fill();
    logoAt(48, 40, 46, true);
    dateAt(W - 48, 62, '#2E5A6B');
    pill(badge || cat || 'সমুদ্র সৈকত', 64, Y(104), '#C2540A', '#FFF6E6', `800 21px ${ui}`, 'left', 40);
    headline(64, Y(162), 640, Y(300), 'left', '#14384A', '#C2540A', '#4A6572', true);
    // lifeguard tower, right side
    const tx = 806, tBase = Y(880);
    ctx.save(); ctx.strokeStyle = '#7A4A26'; ctx.lineCap = 'round'; ctx.lineWidth = 13;
    [[-86, 0, -44, -300], [86, 0, 44, -300], [-86, 0, 44, -300], [86, 0, -44, -300]].forEach(([a, b, c, d]) => {
      ctx.beginPath(); ctx.moveTo(tx + a, tBase + Y(b)); ctx.lineTo(tx + c, tBase + Y(d)); ctx.stroke();
    });
    ctx.restore();
    ctx.fillStyle = '#FFFDF4'; roundRect(ctx, tx - 104, tBase - Y(452), 208, Y(158), 12); ctx.fill();
    ctx.fillStyle = '#C2540A'; poly([[tx - 126, tBase - Y(452)], [tx, tBase - Y(536)], [tx + 126, tBase - Y(452)]], '#C2540A');
    ctx.fillStyle = '#14384A'; roundRect(ctx, tx - 78, tBase - Y(428), 156, Y(76), 8); ctx.fill();
    ctx.fillStyle = '#BFE3EE'; roundRect(ctx, tx - 68, tBase - Y(418), 62, Y(56), 6); ctx.fill();
    roundRect(ctx, tx + 6, tBase - Y(418), 62, Y(56), 6); ctx.fill();
    // rescue ring on the tower
    circle(tx, tBase - Y(322), 40, '#FFFDF4', '#C2540A', 15);
    // beach flags on poles along the sand
    const flagCols = ['#C2540A', '#1E7492', '#E8A33D', '#2E7D4F', '#BE123C'];
    [110, 300, 490, 650].forEach((fx, i) => {
      line(fx, Y(1010), fx, Y(842), '#5C4326', 7);
      poly([[fx, Y(842)], [fx + 74, Y(862)], [fx, Y(888)]], flagCols[i % 5]);
    });
    // photo window on the sand, left
    const px = 64, py = Y(560), pw = 560, ph = Y(300);
    ctx.fillStyle = '#FFFDF4'; roundRect(ctx, px - 9, py - 9, pw + 18, ph + 18, 20); ctx.fill();
    drawPhotoArea(ctx, rc, px, py, pw, ph, 13, 'coast');
    credit(px + 16, py + ph - 13);
    rowChips(Y(1046), 'rgba(255,253,244,0.94)', '#7A6A4A', '#14384A', 64, W - 128, Y(96));
    footLine(D - 40, '#6B5636', '#C2540A', 64);
    return done({ x: px, y: py, w: pw, h: ph }, py + ph);
  }

  /* 5 · Coral island — turquoise shallows, coral shapes, coconut palms */
  if (variant === 'redo10_coral') {
    const sea = ctx.createLinearGradient(0, 0, 0, D);
    sea.addColorStop(0, '#CDEFF2'); sea.addColorStop(0.45, '#7FD4DC');
    sea.addColorStop(0.78, '#2FA8B8'); sea.addColorStop(1, '#177E94');
    ctx.fillStyle = sea; ctx.fillRect(0, 0, W, D);
    // light caustic ripples
    ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,0.4)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    for (let i = 0; i < 42; i++) {
      const x = hash01(i, 221) * W, y = hash01(i, 222) * D, len = 40 + hash01(i, 223) * 90;
      ctx.beginPath(); ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + len / 2, y - 9, x + len, y); ctx.stroke();
    }
    ctx.restore();
    // sandy island crescent under the photo
    ellipse(W / 2, Y(872), 470, Y(120), '#F2DFB4');
    ellipse(W / 2, Y(856), 430, Y(104), '#F7EAC6');
    palm(120, Y(880), Y(330), 120, '#1E5A46');
    palm(W - 110, Y(896), Y(300), -110, '#1E5A46');
    logoAt(48, 40, 46, true);
    dateAt(W - 48, 62, '#14586B');
    pill(badge || cat || 'প্রবাল দ্বীপ', W / 2, Y(102), '#0E6B7E', '#EAFBFC', `800 21px ${ui}`, 'center', 40);
    headline(90, Y(160), W - 180, Y(204), 'center', '#0B3D4A', '#C2540A', '#2E6572', true);
    // arch photo window
    const px = 190, py = Y(392), pw = W - 380, ph = Y(420);
    ctx.save();
    ctx.fillStyle = '#FFFDF4';
    ctx.beginPath();
    ctx.moveTo(px - 12, py + ph + 12); ctx.lineTo(px - 12, py + pw / 2);
    ctx.arc(W / 2, py + pw / 2, pw / 2 + 12, Math.PI, 0);
    ctx.lineTo(px + pw + 12, py + ph + 12); ctx.closePath(); ctx.fill();
    ctx.restore();
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(px, py + ph); ctx.lineTo(px, py + pw / 2);
    ctx.arc(W / 2, py + pw / 2, pw / 2, Math.PI, 0);
    ctx.lineTo(px + pw, py + ph); ctx.closePath(); ctx.clip();
    drawPhotoArea(ctx, rc, px, py, pw, ph, 0, 'coast');
    ctx.restore();
    credit(px + 20, py + ph - 14);
    // coral clusters along the bottom shallows
    const coral = (x: number, y: number, sc: number, col: string) => {
      ctx.save(); ctx.strokeStyle = col; ctx.lineCap = 'round';
      const branch = (bx: number, by: number, ang: number, len: number, w: number, depth: number) => {
        if (depth === 0 || len < 12) { circle(bx, by, w * 0.9, col); return; }
        const ex = bx + Math.cos(ang) * len, ey = by + Math.sin(ang) * len;
        ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(ex, ey); ctx.stroke();
        branch(ex, ey, ang - 0.42, len * 0.72, w * 0.74, depth - 1);
        branch(ex, ey, ang + 0.38, len * 0.76, w * 0.74, depth - 1);
      };
      branch(x, y, -Math.PI / 2, 74 * sc, 15 * sc, 3);
      ctx.restore();
    };
    coral(120, D - Y(96), 1.15, '#E4572E');
    coral(300, D - Y(80), 0.85, '#E88BB0');
    coral(W - 140, D - Y(92), 1.05, '#D96C2C');
    coral(W - 320, D - Y(76), 0.75, '#C2547A');
    // starfish + shells
    const star = (x: number, y: number, r: number, col: string) => {
      ctx.save(); ctx.fillStyle = col; ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2 - Math.PI / 2, rr = i % 2 ? r * 0.45 : r;
        const sx = x + Math.cos(a) * rr, sy = y + Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy);
      }
      ctx.closePath(); ctx.fill(); ctx.restore();
    };
    star(470, Y(958), 30, '#E8A33D');
    star(640, Y(986), 22, '#E4572E');
    rowChips(Y(1018), 'rgba(255,253,244,0.94)', '#4A7A84', '#0B3D4A', 190, W - 380, Y(92));
    footLine(D - 40, '#EAFBFC', '#FFD98A', 64);
    return done({ x: px, y: py, w: pw, h: ph }, py + ph);
  }

  /* 6 · Hill tribal bands — Bandarban layers, geometric pattern bands */
  if (variant === 'redo10_hill') {
    const sky = ctx.createLinearGradient(0, 0, 0, D);
    sky.addColorStop(0, '#F6E3C2'); sky.addColorStop(0.4, '#EFD3AC'); sky.addColorStop(1, '#D9B98A');
    ctx.fillStyle = sky; ctx.fillRect(0, 0, W, D);
    circle(150, Y(210), 56, '#E8A33D');
    // tribal geometric band (diamonds + triangles), top and above foot
    const band = (y: number, h: number) => {
      ctx.fillStyle = '#3A2418'; ctx.fillRect(0, y, W, h);
      const cols = ['#C2540A', '#E8A33D', '#2E7D6B', '#F2E3C2'];
      const step = 60;
      for (let x = 0, i = 0; x < W; x += step, i++) {
        const cx = x + step / 2, cy = y + h / 2;
        poly([[cx, cy - h * 0.36], [cx + step * 0.34, cy], [cx, cy + h * 0.36], [cx - step * 0.34, cy]], cols[i % 4]);
        circle(cx, cy, 5, '#3A2418');
        poly([[x + 4, y + 6], [x + 20, y + 6], [x + 12, y + h * 0.3]], cols[(i + 1) % 4]);
        poly([[x + 4, y + h - 6], [x + 20, y + h - 6], [x + 12, y + h * 0.7]], cols[(i + 2) % 4]);
      }
    };
    band(0, Y(64));
    // layered hill ridges
    const ridges: Array<[number, string, number]> = [
      [Y(430), '#8FAE8B', 221], [Y(540), '#6E9470', 231], [Y(660), '#4E7A56', 241], [Y(800), '#33573E', 251],
    ];
    ridges.forEach(([base, col, salt]) => {
      ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(0, D);
      ctx.lineTo(0, base);
      for (let i = 0; i <= 8; i++)
        ctx.lineTo((W * i) / 8, base - hash01(i, salt) * Y(120) - (i % 2) * Y(40));
      ctx.lineTo(W, base); ctx.lineTo(W, D); ctx.closePath(); ctx.fill();
    });
    // mist between ridges
    [Y(560), Y(700)].forEach((my) => {
      for (let i = 0; i < 6; i++)
        ellipse(hash01(i, 261) * W, my + hash01(i, 262) * 30, 210, 24, 'rgba(250,244,228,0.45)');
    });
    // hilltop village huts on the nearest ridge
    [92, 988].forEach((hx, i) => {
      const hy = Y(918) - (i % 2) * Y(30);
      poly([[hx - 52, hy], [hx, hy - Y(58)], [hx + 52, hy]], '#4A3018');
      ctx.fillStyle = '#E8DCC2'; ctx.fillRect(hx - 36, hy - Y(6), 72, Y(44));
      line(hx - 28, hy + Y(38), hx - 28, hy + Y(74), '#4A3018', 7);
      line(hx + 28, hy + Y(38), hx + 28, hy + Y(74), '#4A3018', 7);
    });
    logoAt(48, Y(92), 46, true);
    dateAt(W - 48, Y(114), '#6B4A2A');
    pill(badge || cat || 'পাহাড় ও জনপদ', W / 2, Y(150), '#7C3A12', '#FFF3DC', `800 21px ${ui}`, 'center', 40);
    headline(90, Y(208), W - 180, Y(200), 'center', '#33200F', '#A63D0A', '#6B5138', true);
    // photo window set into the hills
    const px = 150, py = Y(470), pw = W - 300, ph = Y(330);
    ctx.fillStyle = '#FFF8E8'; roundRect(ctx, px - 10, py - 10, pw + 20, ph + 20, 20); ctx.fill();
    drawPhotoArea(ctx, rc, px, py, pw, ph, 13, 'hills');
    credit(px + 18, py + ph - 14);
    rowChips(Y(962), 'rgba(255,248,232,0.94)', '#7A6A4A', '#33200F', 120, W - 240, Y(92));
    band(D - Y(118), Y(54));
    footLine(D - 36, '#FFF3DC', '#F2B544', 64);
    return done({ x: px, y: py, w: pw, h: ph }, py + ph);
  }

  /* 7 · Old Dhaka street — heritage buildings, tangled wires, rickshaw */
  if (variant === 'redo10_olddhaka') {
    const bg = ctx.createLinearGradient(0, 0, 0, D);
    bg.addColorStop(0, '#EFD9B4'); bg.addColorStop(0.55, '#E3C493'); bg.addColorStop(1, '#C9A26B');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, D);
    overlayPaperGrain(ctx, s, 0, 0, W, D);
    // old buildings flanking the street
    const building = (x: number, w: number, top: number, col: string, trim: string, flip: boolean) => {
      ctx.fillStyle = col; ctx.fillRect(x, top, w, D - top);
      ctx.fillStyle = trim; ctx.fillRect(x, top, w, 16);
      // arched windows with shutters
      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 2; c++) {
          const wx = x + 26 + c * (w / 2), wy = top + Y(70) + r * Y(150);
          ctx.fillStyle = '#3A2A1C';
          ctx.beginPath();
          ctx.moveTo(wx, wy + Y(96)); ctx.lineTo(wx, wy + 30);
          ctx.arc(wx + 30, wy + 30, 30, Math.PI, 0);
          ctx.lineTo(wx + 60, wy + Y(96)); ctx.closePath(); ctx.fill();
          ctx.fillStyle = 'rgba(240,220,180,0.85)';
          ctx.fillRect(wx + 6, wy + Y(40), 20, Y(50));
          ctx.fillRect(wx + 34, wy + Y(40), 20, Y(50));
          ctx.fillStyle = trim; ctx.fillRect(wx - 6, wy + Y(96), 72, 10);
        }
      }
      // balcony rail
      ctx.save(); ctx.strokeStyle = trim; ctx.lineWidth = 4;
      const bx = flip ? x + w - 120 : x + 20;
      ctx.strokeRect(bx, top + Y(300), 100, Y(64));
      for (let i = 1; i < 6; i++) line(bx + i * 16, top + Y(300), bx + i * 16, top + Y(364), trim, 3);
      ctx.restore();
    };
    building(0, 196, Y(300), '#B98A5E', '#7C4A26', false);
    building(W - 196, 196, Y(250), '#A87A52', '#6B3E20', true);
    building(0, 150, Y(700), '#C79A68', '#7C4A26', false);
    building(W - 150, 150, Y(760), '#B98A5E', '#6B3E20', true);
    // tangled overhead wires
    ctx.save(); ctx.lineCap = 'round';
    const wireCols = ['rgba(40,30,20,0.85)', 'rgba(40,30,20,0.6)', 'rgba(90,60,35,0.7)'];
    for (let i = 0; i < 14; i++) {
      ctx.strokeStyle = wireCols[i % 3]; ctx.lineWidth = 2.5 + (i % 3);
      const y0 = Y(56) + hash01(i, 271) * Y(96);
      ctx.beginPath(); ctx.moveTo(-20, y0);
      ctx.bezierCurveTo(W * 0.3, y0 + Y(54) + hash01(i, 272) * Y(46),
        W * 0.7, y0 - Y(40) + hash01(i, 273) * Y(90), W + 20, y0 + hash01(i, 274) * Y(70));
      ctx.stroke();
    }
    // hanging bulbs + a kite caught in the wires
    [240, 520, 800].forEach((bx, i) => {
      line(bx, Y(210) + i * Y(26), bx, Y(262) + i * Y(26), '#3A2A1C', 3);
      circle(bx, Y(276) + i * Y(26), 13, '#F6D98A', '#8A6A34', 2);
    });
    poly([[838, Y(96)], [878, Y(136)], [838, Y(192)], [800, Y(136)]], '#BE123C');
    poly([[838, Y(96)], [878, Y(136)], [838, Y(136)]], '#E8A33D');
    ctx.restore();
    logoAt(48, 40, 46, true);
    dateAt(W - 48, 62, '#6B4A2A');
    pill(badge || cat || 'ঐতিহ্যের শহর', W / 2, Y(100), '#7C3A12', '#FFF3DC', `800 21px ${ui}`, 'center', 40);
    headline(170, Y(158), W - 340, Y(220), 'center', '#33200F', '#A63D0A', '#6B5138', true);
    // photo window like an old shop signboard
    const px = 220, py = Y(420), pw = W - 440, ph = Y(360);
    ctx.fillStyle = '#4A3018'; roundRect(ctx, px - 14, py - 14, pw + 28, ph + 28, 14); ctx.fill();
    ctx.fillStyle = '#E8A33D'; roundRect(ctx, px - 6, py - 6, pw + 12, ph + 12, 10); ctx.fill();
    drawPhotoArea(ctx, rc, px, py, pw, ph, 6, 'street');
    credit(px + 18, py + ph - 14);
    // rickshaw silhouette crossing the foot of the street
    const rx = 300, ry = D - Y(118);
    ctx.save(); ctx.strokeStyle = '#2A1C12'; ctx.lineCap = 'round';
    circle(rx - 130, ry, 52, undefined, '#2A1C12', 9);
    circle(rx + 150, ry, 52, undefined, '#2A1C12', 9);
    circle(rx + 20, ry, 40, undefined, '#2A1C12', 8);
    ctx.lineWidth = 10;
    ctx.beginPath(); ctx.moveTo(rx - 130, ry); ctx.lineTo(rx - 30, ry - Y(96)); ctx.lineTo(rx + 120, ry - Y(96)); ctx.lineTo(rx + 150, ry); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(rx - 30, ry - Y(96)); ctx.lineTo(rx + 20, ry); ctx.stroke();
    // hood + seat + puller
    ctx.fillStyle = '#BE123C';
    ctx.beginPath(); ctx.arc(rx + 62, ry - Y(96), 72, Math.PI * 0.95, Math.PI * 1.95); ctx.lineTo(rx + 62, ry - Y(96)); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#E8A33D'; ctx.fillRect(rx + 6, ry - Y(118), 130, 16);
    circle(rx - 84, ry - Y(196), 21, '#2A1C12');
    line(rx - 80, ry - Y(176), rx - 44, ry - Y(104), '#2A1C12', 17);
    line(rx - 60, ry - Y(150), rx + 6, ry - Y(118), '#2A1C12', 11);
    line(rx - 44, ry - Y(104), rx + 26, ry - Y(70), '#2A1C12', 13);
    line(rx + 26, ry - Y(70), rx + 20, ry - 6, '#2A1C12', 11);
    ctx.restore();
    rowChips(Y(804), 'rgba(255,248,232,0.94)', '#7A6A4A', '#33200F', 220, W - 440, Y(80));
    footLine(D - 40, '#4A3018', '#A63D0A', 176);
    return done({ x: px, y: py, w: pw, h: ph }, py + ph);
  }

  /* 8 · Alpana floor art — white motifs on terracotta, Boishakh feel */
  if (variant === 'redo10_alpana') {
    const bg = ctx.createRadialGradient(W / 2, D * 0.42, 120, W / 2, D * 0.5, D * 0.85);
    bg.addColorStop(0, '#C2540A'); bg.addColorStop(0.6, '#A63D0A'); bg.addColorStop(1, '#7C2A08');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, D);
    overlayPaperGrain(ctx, s, 0, 0, W, D);
    // alpana motif: concentric petals + dots
    const motif = (cx: number, cy: number, R: number, alpha: number) => {
      ctx.save(); ctx.strokeStyle = `rgba(255,248,232,${alpha})`; ctx.fillStyle = `rgba(255,248,232,${alpha})`;
      ctx.lineWidth = 5;
      [1, 0.74, 0.48].forEach((k) => { ctx.beginPath(); ctx.arc(cx, cy, R * k, 0, Math.PI * 2); ctx.stroke(); });
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        ellipse(cx + Math.cos(a) * R * 0.61, cy + Math.sin(a) * R * 0.61, R * 0.13, R * 0.07, undefined, `rgba(255,248,232,${alpha})`, 4, a);
        circle(cx + Math.cos(a + 0.26) * R * 0.87, cy + Math.sin(a + 0.26) * R * 0.87, 6, `rgba(255,248,232,${alpha})`);
      }
      circle(cx, cy, R * 0.14, `rgba(255,248,232,${alpha})`);
      // rice-paste drips around the rim
      for (let i = 0; i < 18; i++) {
        const a = (i / 18) * Math.PI * 2 + 0.12;
        ellipse(cx + Math.cos(a) * R * 1.08, cy + Math.sin(a) * R * 1.08, 7, 13, `rgba(255,248,232,${alpha * 0.9})`, undefined, 2, a + Math.PI / 2);
      }
      ctx.restore();
    };
    motif(0, 0, 185, 0.5);
    motif(W, 0, 185, 0.5);
    motif(0, D, 205, 0.45);
    motif(W, D, 205, 0.45);
    motif(W / 2, Y(430), 330, 0.28);
    // dotted border lines
    ctx.save(); ctx.fillStyle = 'rgba(255,248,232,0.8)';
    for (let x = 40; x < W - 20; x += 34) {
      ctx.beginPath(); ctx.arc(x, Y(118), 4.5, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(x, D - Y(118), 4.5, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
    logoAt(56, 44, 46, false);
    dateAt(W - 56, 66, 'rgba(255,243,220,0.92)');
    pill(badge || cat || 'পহেলা বৈশাখ', W / 2, Y(140), '#FFF3DC', '#8A3208', `800 22px ${ui}`, 'center', 42);
    headline(90, Y(204), W - 180, Y(206), 'center', '#FFF8E8', '#FFD98A', 'rgba(255,238,214,0.92)', true);
    // circular photo medallion over the big motif
    const cx = W / 2, cy = Y(660), R = 238;
    circle(cx, cy, R + 16, '#FFF8E8');
    ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.clip();
    drawPhotoArea(ctx, rc, cx - R, cy - R, R * 2, R * 2, 0, 'crowd');
    ctx.restore();
    circle(cx, cy, R + 16, undefined, 'rgba(255,248,232,0.9)', 4);
    // small motifs flanking the medallion
    motif(120, Y(660), 74, 0.9);
    motif(W - 120, Y(660), 74, 0.9);
    rowChips(Y(962), 'rgba(255,248,232,0.94)', '#8A5A34', '#7C2A08', 120, W - 240, Y(92));
    footLine(D - 44, 'rgba(255,238,214,0.92)', '#FFD98A', 64);
    return done({ x: cx - R, y: cy - R, w: R * 2, h: R * 2 }, cy + R);
  }

  /* 9 · Shiuli autumn — falling flowers, dhak drum, dawn palette */
  if (variant === 'redo10_shiuli') {
    const bg = ctx.createLinearGradient(0, 0, 0, D);
    bg.addColorStop(0, '#F6D9C8'); bg.addColorStop(0.45, '#F2C4A8');
    bg.addColorStop(0.78, '#D98E6B'); bg.addColorStop(1, '#A85A3A');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, D);
    circle(858, Y(196), 66, '#FFF0D8');
    ellipse(858, Y(196), 140, 140, 'rgba(255,240,216,0.35)');
    // shiuli tree branch sweeping from top-left
    ctx.save(); ctx.strokeStyle = '#4A3018'; ctx.lineCap = 'round';
    ctx.lineWidth = 20; ctx.beginPath(); ctx.moveTo(-30, Y(90));
    ctx.quadraticCurveTo(300, Y(150), 560, Y(96)); ctx.stroke();
    ctx.lineWidth = 11; ctx.beginPath(); ctx.moveTo(180, Y(128));
    ctx.quadraticCurveTo(330, Y(210), 480, Y(196)); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(90, Y(112)); ctx.quadraticCurveTo(190, Y(230), 300, Y(252)); ctx.stroke();
    ctx.restore();
    for (let i = 0; i < 26; i++) {
      const x = hash01(i, 281) * 620, y = Y(60) + hash01(i, 282) * Y(230);
      ellipse(x, y, 42, 22, i % 2 ? 'rgba(62,94,52,0.9)' : 'rgba(84,118,66,0.9)', undefined, 2, hash01(i, 283) * 1.6 - 0.8);
    }
    // falling shiuli flowers: white petals, orange heart
    const flower = (x: number, y: number, r: number, rot: number) => {
      ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        ellipse(Math.cos(a) * r * 0.62, Math.sin(a) * r * 0.62, r * 0.55, r * 0.3, '#FFFDF4', undefined, 2, a);
      }
      circle(0, 0, r * 0.34, '#E86A1E');
      ctx.restore();
    };
    for (let i = 0; i < 34; i++) {
      const x = hash01(i, 284) * W, y = Y(180) + hash01(i, 285) * Y(760);
      flower(x, y, 13 + hash01(i, 286) * 15, hash01(i, 287) * Math.PI);
    }
    // flower carpet at the foot
    ctx.fillStyle = 'rgba(122,58,32,0.55)';
    ctx.beginPath(); ctx.moveTo(0, D - Y(150));
    for (let x = 0; x <= W; x += 60) ctx.lineTo(x, D - Y(150) + Math.sin(x / 90) * 14);
    ctx.lineTo(W, D); ctx.lineTo(0, D); ctx.closePath(); ctx.fill();
    for (let i = 0; i < 40; i++)
      flower(hash01(i, 288) * W, D - Y(128) + hash01(i, 289) * Y(96), 11 + hash01(i, 290) * 10, hash01(i, 291) * Math.PI);
    logoAt(48, Y(330), 46, true);
    dateAt(W - 48, Y(352), '#7A3E22');
    pill(badge || cat || 'শারদ উৎসব', 64, Y(392), '#8A3A16', '#FFF3DC', `800 21px ${ui}`, 'left', 40);
    headline(64, Y(450), 590, Y(290), 'left', '#3E1E0E', '#B44120', '#6B3E26', true);
    // photo window right, framed like a festival poster
    const px = 690, py = Y(470), pw = 326, ph = Y(430);
    ctx.fillStyle = '#FFF8E8'; roundRect(ctx, px - 10, py - 10, pw + 20, ph + 20, 18); ctx.fill();
    drawPhotoArea(ctx, rc, px, py, pw, ph, 12, 'crowd');
    credit(px + 16, py + ph - 13);
    // dhak drum, lower left
    const dx = 250, dy = Y(1010);
    ctx.save();
    poly([[dx - 130, dy - Y(120)], [dx + 130, dy - Y(120)], [dx + 92, dy + Y(90)], [dx - 92, dy + Y(90)]], '#8A4A26');
    ellipse(dx, dy - Y(120), 130, 34, '#F2E3C2', '#6B3E20', 6);
    ctx.strokeStyle = 'rgba(246,227,194,0.85)'; ctx.lineWidth = 5;
    for (let i = 0; i < 6; i++) {
      const x0 = dx - 112 + i * 45;
      ctx.beginPath(); ctx.moveTo(x0, dy - Y(104)); ctx.lineTo(x0 + 26, dy + Y(76)); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x0 + 26, dy - Y(104)); ctx.lineTo(x0, dy + Y(76)); ctx.stroke();
    }
    // drumsticks with feather tufts
    line(dx + 60, dy - Y(150), dx + 190, dy - Y(270), '#4A3018', 10);
    line(dx - 40, dy - Y(146), dx - 160, dy - Y(250), '#4A3018', 10);
    [[dx + 196, dy - Y(278)], [dx - 166, dy - Y(258)]].forEach(([fx, fy]) => {
      for (let i = 0; i < 5; i++)
        ellipse(fx + (i - 2) * 13, fy - Math.abs(i - 2) * -8, 12, 30, i % 2 ? '#F2E3C2' : '#E8A33D', undefined, 2, (i - 2) * 0.35);
    });
    ctx.restore();
    rowChips(Y(962), 'rgba(255,248,232,0.94)', '#8A6A4A', '#3E1E0E', 470, W - 534, Y(92));
    footLine(D - 40, '#FFF3DC', '#FFD98A', 64);
    return done({ x: px, y: py, w: pw, h: ph }, py + ph);
  }

  /* 10 · Iftar table — top-down spread, crescent, Ramadan palette */
  if (variant === 'redo10_iftar') {
    const bg = ctx.createRadialGradient(W / 2, D * 0.4, 140, W / 2, D * 0.52, D * 0.9);
    bg.addColorStop(0, '#14532D'); bg.addColorStop(0.62, '#0E3D26'); bg.addColorStop(1, '#082A1A');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, D);
    // subtle geometric star pattern
    ctx.save(); ctx.strokeStyle = 'rgba(232,197,120,0.16)'; ctx.lineWidth = 2;
    for (let r = 0; r < 7; r++) {
      for (let c = 0; c < 6; c++) {
        const cx = 90 + c * 180 + (r % 2) * 90, cy = 90 + r * Y(168);
        ctx.beginPath();
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * Math.PI * 2, rr = i % 2 ? 26 : 52;
          const sx = cx + Math.cos(a) * rr, sy = cy + Math.sin(a) * rr;
          if (i === 0) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy);
        }
        ctx.closePath(); ctx.stroke();
      }
    }
    ctx.restore();
    // crescent + star
    ctx.save();
    ctx.fillStyle = '#F2C063';
    ctx.beginPath(); ctx.arc(150, Y(158), 62, 0, Math.PI * 2); ctx.fill();
    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath(); ctx.arc(182, Y(140), 54, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    // repaint bg tint inside the cut (destination-out cleared to transparent)
    ctx.save(); ctx.fillStyle = '#0E3D26';
    ctx.beginPath(); ctx.arc(182, Y(140), 54, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    const star8 = (x: number, y: number, r: number, col: string) => {
      ctx.save(); ctx.fillStyle = col; ctx.beginPath();
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2, rr = i % 2 ? r * 0.42 : r;
        const sx = x + Math.cos(a) * rr, sy = y + Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy);
      }
      ctx.closePath(); ctx.fill(); ctx.restore();
    };
    star8(238, Y(118), 26, '#F2C063');
    logoAt(W - 48, 44, 46, false, true);
    dateAt(W - 48, Y(146), 'rgba(246,231,196,0.9)');
    pill(badge || cat || 'রমজান ও ইফতার', W / 2, Y(150), '#F2C063', '#2A1C08', `800 22px ${ui}`, 'center', 42);
    headline(90, Y(214), W - 180, Y(200), 'center', '#FDF6E0', '#F2C063', 'rgba(246,231,196,0.9)', true);
    // top-down iftar table: big brass tray with plates
    const tx = W / 2, ty = Y(720), tr = 330;
    circle(tx, ty, tr + 26, 'rgba(0,0,0,0.35)');
    circle(tx, ty, tr, '#B98A45');
    circle(tx, ty, tr - 22, '#C79A52');
    circle(tx, ty, tr - 44, '#A87A3A');
    // photo as the centre plate
    const pr = 168;
    circle(tx, ty, pr + 14, '#FFF8E8');
    ctx.save(); ctx.beginPath(); ctx.arc(tx, ty, pr, 0, Math.PI * 2); ctx.clip();
    drawPhotoArea(ctx, rc, tx - pr, ty - pr, pr * 2, pr * 2, 0, 'food');
    ctx.restore();
    // surrounding small plates: dates, fruits, drinks, sweets
    const plate = (x: number, y: number, r: number, kind: number) => {
      circle(x, y, r, '#FFF8E8');
      circle(x, y, r - 9, '#F2E3C2');
      if (kind === 0) { // dates
        for (let i = 0; i < 7; i++)
          ellipse(x + (hash01(i, 301) - 0.5) * r * 1.1, y + (hash01(i, 302) - 0.5) * r * 1.1, 13, 22, '#5C3420', undefined, 2, hash01(i, 303) * 3);
      } else if (kind === 1) { // fruits
        circle(x - r * 0.3, y - 6, r * 0.34, '#E86A1E');
        circle(x + r * 0.28, y - r * 0.22, r * 0.3, '#C2540A');
        circle(x + r * 0.05, y + r * 0.3, r * 0.32, '#E8A33D');
        ellipse(x - r * 0.3, y - r * 0.42, 14, 7, '#2E7D4F', undefined, 2, -0.6);
      } else if (kind === 2) { // drink glasses
        [-0.32, 0.3].forEach((o) => {
          poly([[x + o * r - 17, y - r * 0.42], [x + o * r + 17, y - r * 0.42], [x + o * r + 12, y + r * 0.44], [x + o * r - 12, y + r * 0.44]], '#D96C2C');
          ellipse(x + o * r, y - r * 0.42, 17, 6, '#F2B544');
        });
      } else { // sweets / fritters
        for (let i = 0; i < 6; i++)
          circle(x + (hash01(i, 304) - 0.5) * r * 1.15, y + (hash01(i, 305) - 0.5) * r * 1.15, 15 + hash01(i, 306) * 7, i % 2 ? '#D98E3D' : '#B96A26');
      }
    };
    plate(tx - 248, ty - 168, 74, 0);
    plate(tx + 248, ty - 168, 74, 1);
    plate(tx - 268, ty + 118, 70, 2);
    plate(tx + 268, ty + 118, 70, 3);
    plate(tx, ty - 272, 62, 3);
    plate(tx, ty + 272, 62, 0);
    // hanging lanterns
    [120, W - 120].forEach((lx) => {
      line(lx, 0, lx, Y(300), 'rgba(242,192,99,0.7)', 3);
      poly([[lx - 34, Y(348)], [lx, Y(300)], [lx + 34, Y(348)]], '#B98A45');
      ctx.fillStyle = '#F6D98A'; roundRect(ctx, lx - 30, Y(348), 60, Y(84), 16); ctx.fill();
      ctx.strokeStyle = '#8A6A34'; ctx.lineWidth = 4;
      roundRect(ctx, lx - 30, Y(348), 60, Y(84), 16); ctx.stroke();
      line(lx, Y(348), lx, Y(432), '#8A6A34', 3);
      circle(lx, Y(456), 10, '#F2C063');
    });
    rowChips(Y(1072), 'rgba(255,248,232,0.14)', 'rgba(246,231,196,0.88)', '#FDF6E0', 120, W - 240, Y(88));
    footLine(D - 36, 'rgba(246,231,196,0.92)', '#F2C063', 64);
    return done({ x: tx - pr, y: ty - pr, w: pr * 2, h: pr * 2 }, ty + pr);
  }

  /* 11 · Mustard field fog — yellow rows into winter fog, lone tree */
  if (variant === 'redo10_mustard') {
    const bg = ctx.createLinearGradient(0, 0, 0, D);
    bg.addColorStop(0, '#E8ECE8'); bg.addColorStop(0.34, '#DDE3D2');
    bg.addColorStop(0.52, '#E9D98A'); bg.addColorStop(1, '#D9A82E');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, D);
    // pale winter sun in fog
    circle(820, Y(210), 58, 'rgba(255,246,214,0.95)');
    ellipse(820, Y(210), 170, 170, 'rgba(255,246,214,0.4)');
    // fog bands
    for (let i = 0; i < 10; i++)
      ellipse(hash01(i, 311) * W, Y(150) + hash01(i, 312) * Y(330), 280, 34, 'rgba(250,252,248,0.55)');
    // distant tree line dissolving in fog
    for (let i = 0; i < 9; i++)
      tree(70 + i * 118 + hash01(i, 313) * 40, Y(560), Y(120) + hash01(i, 314) * Y(70), 'rgba(90,100,84,0.55)', 'rgba(110,126,100,0.5)');
    logoAt(48, 40, 46, true);
    dateAt(W - 48, 62, '#5C6650');
    pill(badge || cat || 'শীতের মাঠ', 64, Y(104), '#8A6A14', '#FFF8DC', `800 21px ${ui}`, 'left', 40);
    headline(64, Y(162), 660, Y(250), 'left', '#3A3416', '#A63D0A', '#5C5A3E', true);
    // mustard rows in perspective from a vanishing point
    const vx = W * 0.62, vy = Y(560);
    ctx.fillStyle = '#E3B93B'; ctx.fillRect(0, vy, W, D - vy);
    for (let i = -6; i <= 12; i++) {
      const bx = i * 130;
      ctx.save(); ctx.strokeStyle = i % 2 ? 'rgba(122,96,20,0.55)' : 'rgba(255,240,170,0.7)';
      ctx.lineWidth = 10; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(vx, vy); ctx.lineTo(bx, D); ctx.stroke(); ctx.restore();
    }
    // flower dots thickening toward the viewer
    for (let i = 0; i < 240; i++) {
      const t = Math.pow(hash01(i, 315), 0.6);
      const x = hash01(i, 316) * W, y = vy + t * (D - vy - Y(90));
      circle(x, y, 3 + t * 9, i % 3 ? '#F6D13B' : '#FFF0A0');
      if (i % 4 === 0) circle(x + 8, y + 6, 2.5 + t * 6, '#7A9A3A');
    }
    // lone tree, right of the vanishing point
    tree(892, Y(780), Y(252), '#4A3A22', '#5C7038');
    // photo window set into the field, left
    const px = 64, py = Y(560), pw = 540, ph = Y(330);
    ctx.fillStyle = '#FFFDF0'; roundRect(ctx, px - 10, py - 10, pw + 20, ph + 20, 20); ctx.fill();
    drawPhotoArea(ctx, rc, px, py, pw, ph, 13, 'hills');
    credit(px + 18, py + ph - 14);
    // farmer silhouette walking the rows
    const fx = 740, fy = Y(1064);
    circle(fx, fy - Y(186), 25, '#33270F');
    line(fx, fy - Y(162), fx + 10, fy - Y(64), '#33270F', 23);
    line(fx + 6, fy - Y(140), fx + 84, fy - Y(94), '#33270F', 13);
    line(fx + 10, fy - Y(64), fx - 38, fy, '#33270F', 16);
    line(fx + 10, fy - Y(64), fx + 60, fy - Y(10), '#33270F', 16);
    ellipse(fx, fy - Y(216), 56, 13, '#8A6A2E'); // straw hat brim
    rowChips(Y(940), 'rgba(255,253,240,0.94)', '#7A6A34', '#3A3416', 64, 540, Y(96));
    footLine(D - 42, '#5C4A14', '#A63D0A', 64);
    return done({ x: px, y: py, w: pw, h: ph }, py + ph);
  }

  /* 12 · Railway station — sign board, train front, departure rows */
  if (variant === 'redo10_railway') {
    const bg = ctx.createLinearGradient(0, 0, 0, D);
    bg.addColorStop(0, '#2E3A46'); bg.addColorStop(0.5, '#3E4E5C'); bg.addColorStop(1, '#1E2831');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, D);
    // station roof trusses
    ctx.save(); ctx.strokeStyle = 'rgba(180,200,214,0.35)'; ctx.lineWidth = 7; ctx.lineCap = 'round';
    for (let i = 0; i < 5; i++) {
      const x = i * 270;
      ctx.beginPath(); ctx.moveTo(x, Y(150)); ctx.lineTo(x + 180, 0); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x + 180, Y(150)); ctx.lineTo(x + 360, 0); ctx.stroke();
    }
    line(0, Y(150), W, Y(150), 'rgba(180,200,214,0.45)', 9);
    ctx.restore();
    logoAt(48, Y(176), 46, false);
    dateAt(W - 48, Y(198), 'rgba(220,232,240,0.9)');
    // yellow station sign board
    const sy = Y(238);
    ctx.fillStyle = '#F2B90D'; roundRect(ctx, 120, sy, W - 240, Y(96), 14); ctx.fill();
    ctx.strokeStyle = '#1E2831'; ctx.lineWidth = 6; roundRect(ctx, 120, sy, W - 240, Y(96), 14); ctx.stroke();
    circle(156, sy + Y(48), 10, '#1E2831');
    circle(W - 156, sy + Y(48), 10, '#1E2831');
    text(badge || cat || 'রেলপথ ও যাত্রা', W / 2, sy + Y(50), `800 40px ${ui}`, '#1E2831', 'center', W - 360);
    headline(90, Y(366), W - 180, Y(196), 'center', '#F4F7F9', '#F2B90D', 'rgba(210,224,234,0.9)', true);
    // platform perspective + tracks
    const horizon = Y(1010);
    poly([[0, D], [330, horizon], [750, horizon], [W, D]], '#141C23');
    ctx.save(); ctx.strokeStyle = '#9FB4C2'; ctx.lineCap = 'round';
    [[250, 470], [830, 610]].forEach(([bx, tx2]) => {
      ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(bx, D); ctx.lineTo(tx2, horizon); ctx.stroke();
    });
    ctx.strokeStyle = 'rgba(160,130,90,0.8)';
    for (let i = 0; i < 7; i++) {
      const t = i / 6, yy = horizon + Math.pow(t, 1.7) * (D - horizon);
      const spread = 90 + t * 330;
      ctx.lineWidth = 6 + t * 12;
      ctx.beginPath(); ctx.moveTo(W / 2 - spread, yy); ctx.lineTo(W / 2 + spread, yy); ctx.stroke();
    }
    ctx.restore();
    // platform edge + lamp posts
    poly([[0, D], [0, Y(900)], [330, horizon], [250, D]], '#46586A');
    poly([[W, D], [W, Y(900)], [750, horizon], [830, D]], '#46586A');
    [120, W - 120].forEach((lx) => {
      line(lx, Y(980), lx, Y(640), '#141C23', 12);
      circle(lx, Y(616), 26, '#FFE9A8');
      ellipse(lx, Y(616), 64, 64, 'rgba(255,233,168,0.3)');
    });
    // train front centre, photo in its windscreen band
    const trx = 300, tryy = Y(596), trw = W - 600, trh = Y(400);
    ctx.fillStyle = '#0F5132'; roundRect(ctx, trx, tryy, trw, trh, 46); ctx.fill();
    ctx.fillStyle = '#C2540A'; ctx.fillRect(trx, tryy + trh - Y(74), trw, Y(40));
    ctx.fillStyle = '#F2B90D'; ctx.fillRect(trx, tryy + Y(118), trw, 14);
    const px = trx + 36, py = tryy + Y(36), pw = trw - 72, ph = Y(168);
    ctx.save(); roundRect(ctx, px, py, pw, ph, 26); ctx.clip();
    drawPhotoArea(ctx, rc, px, py, pw, ph, 0, 'street');
    ctx.restore();
    ctx.strokeStyle = '#0B3520'; ctx.lineWidth = 8; roundRect(ctx, px, py, pw, ph, 26); ctx.stroke();
    line(W / 2, py, W / 2, py + ph, '#0B3520', 10);
    // headlights + number plate
    circle(trx + 74, tryy + trh - Y(128), 34, '#FFE9A8', '#8A6A34', 6);
    circle(trx + trw - 74, tryy + trh - Y(128), 34, '#FFE9A8', '#8A6A34', 6);
    ellipse(trx + 74, tryy + trh - Y(128), 74, 74, 'rgba(255,233,168,0.28)');
    ellipse(trx + trw - 74, tryy + trh - Y(128), 74, 74, 'rgba(255,233,168,0.28)');
    ctx.fillStyle = '#F4F7F9'; roundRect(ctx, W / 2 - 92, tryy + trh - Y(158), 184, Y(58), 10); ctx.fill();
    text('৭২১', W / 2, tryy + trh - Y(128), `800 36px ${ui}`, '#1E2831', 'center');
    credit(px + 18, py + ph - 14);
    // departure board strip above the foot
    const by = D - Y(198);
    ctx.fillStyle = 'rgba(10,16,22,0.88)'; roundRect(ctx, 64, by, W - 128, Y(104), 14); ctx.fill();
    ctx.strokeStyle = 'rgba(242,185,13,0.65)'; ctx.lineWidth = 3; roundRect(ctx, 64, by, W - 128, Y(104), 14); ctx.stroke();
    rows.slice(0, 3).forEach((r, i) => {
      const cx = 64 + ((W - 128) / 3) * i + (W - 128) / 6;
      text(r.label, cx, by + Y(34), `700 20px ${ui}`, 'rgba(210,224,234,0.85)', 'center', (W - 128) / 3 - 24);
      text(r.value, cx, by + Y(72), `800 28px ${ui}`, '#F2B90D', 'center', (W - 128) / 3 - 24);
      if (i < 2) line(64 + ((W - 128) / 3) * (i + 1), by + 16, 64 + ((W - 128) / 3) * (i + 1), by + Y(88), 'rgba(242,185,13,0.35)', 2);
    });
    footLine(D - 30, 'rgba(210,224,234,0.9)', '#F2B90D', 64);
    return done({ x: px, y: py, w: pw, h: ph }, tryy + trh);
  }

  return null;
}
