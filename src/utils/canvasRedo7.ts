import {
  isElementActive,
  roundRect,
  truncateText,
  wrapPlainLines,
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
   Redo batch 7 — twelve more bespoke layouts (neon night sign, blueprint,
   cut-out letters, watercolor wash, Swiss grid, gold-foil luxury, sticker
   pack, press ID card, hanging price tags, tear-off calendar, open letter,
   stage spotlight). Each is keyed on its exact designVariant, so sibling
   presets keep the old mould. Every card carries the bottom advertisement
   bar (renderer sponsor dock); no side rails. Reference ideas only —
   nothing copied. All texture/dot placement is deterministic (hash-based),
   never Math.random().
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

export function renderRedo7(
  ctx: CanvasRenderingContext2D,
  rc: RenderContext
): ProTemplateResult | null {
  const { s, W, deckBottom: D, dateText } = rc;
  const variant = s.designVariant || '';
  if (!variant.startsWith('redo7_')) return null;

  const ui = getUiBodyFontStack(s);
  const rows: InfoRowItem[] = (Array.isArray(s.infoRows) ? s.infoRows : []).filter(
    (r) => (r?.label || '').trim() || (r?.value || '').trim()
  );
  const cat = (s.category || '').trim();
  const badge = (s.breakingBadgeText || '').replace(/^[●\s]+/, '').trim();
  const sub = (s.subhead || '').trim();
  const headlineWords = (s.headline || '').replace(/\*/g, '').split(/\s+/).filter(Boolean);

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

  /* 1 · Neon night sign — near-black brick, glowing sign board, skyline */
  if (variant === 'redo7_neon') {
    const bg = ctx.createLinearGradient(0, 0, 0, D);
    bg.addColorStop(0, '#0B0714');
    bg.addColorStop(0.6, '#070510');
    bg.addColorStop(1, '#12081F');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, D);
    // Faint brick courses
    ctx.save();
    ctx.strokeStyle = 'rgba(160,140,220,0.07)';
    ctx.lineWidth = 2;
    for (let y = 46; y < D; y += 46) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
      ctx.stroke();
      const off = (y / 46) % 2 ? 60 : 0;
      for (let x = off; x < W; x += 120) {
        ctx.beginPath();
        ctx.moveTo(x, y - 46);
        ctx.lineTo(x, y);
        ctx.stroke();
      }
    }
    ctx.restore();
    // Ambient neon glows
    const glow = (x: number, y: number, r: number, rgba: string) => {
      const g = ctx.createRadialGradient(x, y, 10, x, y, r);
      g.addColorStop(0, rgba);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.fillRect(x - r, y - r, r * 2, r * 2);
    };
    glow(W * 0.18, D * 0.3, 460, 'rgba(34,211,238,0.20)');
    glow(W * 0.85, D * 0.62, 520, 'rgba(232,72,196,0.18)');

    logoAt(52, 44, 48, false);
    dateAt(W - 52, 68, 'rgba(165,243,252,0.85)');

    // Sign board
    const bx = 64;
    const by = Math.round(D * 0.1);
    const bw = W - 128;
    const bh = Math.round(D * 0.38);
    ctx.save();
    ctx.shadowColor = 'rgba(34,211,238,0.85)';
    ctx.shadowBlur = 34;
    ctx.strokeStyle = '#22D3EE';
    ctx.lineWidth = 4;
    roundRect(ctx, bx, by, bw, bh, 30);
    ctx.stroke();
    ctx.shadowColor = 'rgba(232,72,196,0.8)';
    ctx.shadowBlur = 22;
    ctx.strokeStyle = 'rgba(244,114,182,0.9)';
    ctx.lineWidth = 2;
    roundRect(ctx, bx + 14, by + 14, bw - 28, bh - 28, 22);
    ctx.stroke();
    ctx.restore();
    ctx.fillStyle = 'rgba(10,8,24,0.72)';
    roundRect(ctx, bx + 4, by + 4, bw - 8, bh - 8, 26);
    ctx.fill();

    if (cat) {
      ctx.save();
      ctx.shadowColor = 'rgba(232,72,196,0.9)';
      ctx.shadowBlur = 18;
      pill(cat, W / 2, by + 44, 'rgba(190,24,93,0.92)', '#FFF1F8', `800 24px ${ui}`, 'center', 46);
      ctx.restore();
    }
    // Glowing headline (layered shadow passes)
    ctx.save();
    ctx.shadowColor = 'rgba(34,211,238,0.95)';
    ctx.shadowBlur = 26;
    headline(bx + 56, by + 128, bw - 112, bh * 0.52, 'center', '#F0FDFF', '#F472B6');
    ctx.shadowBlur = 10;
    headline(bx + 56, by + 128, bw - 112, bh * 0.52, 'center', '#F0FDFF', '#F472B6');
    ctx.restore();
    if (sub) {
      const lines = wrapPlainLines(
        (() => { ctx.font = `600 27px ${ui}`; return ctx; })(),
        sub,
        bw - 160
      ).slice(0, 2);
      lines.forEach((ln, i) =>
        text(ln, W / 2, by + bh - 84 + i * 38, `600 27px ${ui}`, 'rgba(207,250,254,0.92)', 'center')
      );
    }
    ctx.save();
    ctx.shadowColor = 'rgba(253,224,71,0.9)';
    ctx.shadowBlur = 16;
    ctx.font = '400 34px Inter, sans-serif';
    ctx.fillStyle = '#FDE047';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('✦  ✦  ✦', W / 2, by + bh * 0.74);
    ctx.restore();
    // Neon icon row
    const icons: Array<[string, string]> = [
      ['★', '#FDE047'],
      ['♪', '#22D3EE'],
      ['♥', '#F472B6'],
      ['☾', '#A5B4FC'],
      ['✦', '#6EE7B7'],
    ];
    icons.forEach(([glyph, color], i) => {
      const ix = W / 2 + (i - 2) * 118;
      const iy = by + bh + Math.round(D * 0.055);
      ctx.save();
      ctx.shadowColor = color;
      ctx.shadowBlur = 22;
      ctx.strokeStyle = color;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(ix, iy, 40, 0, Math.PI * 2);
      ctx.stroke();
      ctx.font = '400 40px Inter, sans-serif';
      ctx.fillStyle = color;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(glyph, ix, iy + 2);
      ctx.restore();
    });
    // Photo in a neon frame
    const px = 120;
    const py = by + bh + Math.round(D * 0.115);
    const pw = W - 240;
    const ph = Math.max(200, D - py - 210);
    ctx.save();
    ctx.shadowColor = 'rgba(232,72,196,0.75)';
    ctx.shadowBlur = 26;
    ctx.strokeStyle = '#E848C4';
    ctx.lineWidth = 3;
    roundRect(ctx, px - 6, py - 6, pw + 12, ph + 12, 20);
    ctx.stroke();
    ctx.restore();
    drawPhotoArea(ctx, rc, px, py, pw, ph, 16, 'night');
    credit(px + 18, py + ph - 16);
    // Skyline silhouette with lit windows
    ctx.fillStyle = '#05030C';
    let sx = 0;
    let bi = 0;
    while (sx < W) {
      const bwid = 70 + hash01(bi, 5) * 90;
      const bhgt = 60 + hash01(bi, 9) * 110;
      ctx.fillRect(sx, D - 74 - bhgt, bwid, bhgt + 74);
      ctx.fillStyle = 'rgba(253,224,71,0.85)';
      for (let wy = D - 74 - bhgt + 16; wy < D - 96; wy += 26) {
        for (let wx = sx + 12; wx < sx + bwid - 12; wx += 24) {
          if (hash01(bi * 31 + wx, wy) > 0.45) ctx.fillRect(wx, wy, 7, 10);
        }
      }
      ctx.fillStyle = '#05030C';
      sx += bwid + 6;
      bi++;
    }
    footLine(D - 40, 'rgba(165,243,252,0.9)', '#F472B6');
    return done({ x: px, y: py, w: pw, h: ph }, by + bh);
  }

  /* 2 · Blueprint — grid ground, line-drawn bridge schematic, spec table */
  if (variant === 'redo7_blueprint') {
    ctx.fillStyle = '#123E6E';
    ctx.fillRect(0, 0, W, D);
    ctx.save();
    ctx.strokeStyle = 'rgba(191,219,254,0.13)';
    ctx.lineWidth = 1;
    for (let x = 0; x <= W; x += 36) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, D); ctx.stroke(); }
    for (let y = 0; y <= D; y += 36) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
    ctx.strokeStyle = 'rgba(191,219,254,0.28)';
    for (let x = 0; x <= W; x += 180) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, D); ctx.stroke(); }
    for (let y = 0; y <= D; y += 180) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
    ctx.restore();
    // Drawing-sheet border + corner marks
    ctx.save();
    ctx.strokeStyle = 'rgba(224,242,254,0.85)';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(34, 34, W - 68, D - 68);
    ctx.lineWidth = 1;
    ctx.strokeRect(46, 46, W - 92, D - 92);
    ctx.restore();

    logoAt(72, 66, 46, false);
    dateAt(W - 72, 90, 'rgba(191,219,254,0.9)');
    if (cat) pill(cat, 72, 138, 'rgba(224,242,254,0.14)', '#E0F2FE', `800 23px ${ui}`, 'left', 44);
    text('DWG NO. EL-07 · SCALE 1:500', W - 72, 160, '700 20px Inter, sans-serif', 'rgba(191,219,254,0.75)', 'right');

    headline(72, 212, W - 144, 250, 'left', '#F0F9FF', '#FDE047');
    if (sub) text(sub, 72, 470, `600 26px ${ui}`, 'rgba(191,219,254,0.92)', 'left', W - 144);

    // Bridge schematic
    const deckY = Math.round(D * 0.62);
    const x0 = 110;
    const x1 = W - 110;
    const towerH = Math.round(D * 0.2);
    const t1 = x0 + (x1 - x0) * 0.3;
    const t2 = x0 + (x1 - x0) * 0.7;
    ctx.save();
    ctx.strokeStyle = '#E0F2FE';
    ctx.lineWidth = 3;
    // deck + truss
    ctx.beginPath(); ctx.moveTo(x0, deckY); ctx.lineTo(x1, deckY); ctx.stroke();
    ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(x0, deckY + 34); ctx.lineTo(x1, deckY + 34); ctx.stroke();
    for (let x = x0; x < x1 - 10; x += 54) {
      ctx.beginPath(); ctx.moveTo(x, deckY); ctx.lineTo(x + 54, deckY + 34); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x + 54, deckY); ctx.lineTo(x, deckY + 34); ctx.stroke();
    }
    // towers
    ctx.lineWidth = 3;
    [t1, t2].forEach((tx) => {
      ctx.beginPath(); ctx.moveTo(tx - 16, deckY + 90); ctx.lineTo(tx - 16, deckY - towerH); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(tx + 16, deckY + 90); ctx.lineTo(tx + 16, deckY - towerH); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(tx - 16, deckY - towerH); ctx.lineTo(tx + 16, deckY - towerH); ctx.stroke();
      ctx.lineWidth = 1.6;
      for (let y = deckY - towerH + 44; y < deckY + 60; y += 52) {
        ctx.beginPath(); ctx.moveTo(tx - 16, y); ctx.lineTo(tx + 16, y); ctx.stroke();
      }
      ctx.lineWidth = 3;
    });
    // main cables (sagging curves) + hangers
    ctx.lineWidth = 2.4;
    const cable = (ax: number, ay: number, cx: number, cy: number, bx2: number, by2: number) => {
      ctx.beginPath(); ctx.moveTo(ax, ay); ctx.quadraticCurveTo(cx, cy, bx2, by2); ctx.stroke();
    };
    cable(x0, deckY - 6, (x0 + t1) / 2, deckY - towerH * 0.42, t1, deckY - towerH);
    cable(t1, deckY - towerH, (t1 + t2) / 2, deckY - towerH * 0.18, t2, deckY - towerH);
    cable(t2, deckY - towerH, (t2 + x1) / 2, deckY - towerH * 0.42, x1, deckY - 6);
    ctx.lineWidth = 1.2;
    ctx.strokeStyle = 'rgba(224,242,254,0.75)';
    for (let i = 1; i < 12; i++) {
      const hx = t1 + ((t2 - t1) * i) / 12;
      const sag = deckY - towerH + (towerH * 0.82) * (1 - Math.pow((i / 12 - 0.5) * 2, 2)) * 0.9;
      ctx.beginPath(); ctx.moveTo(hx, Math.min(sag + 30, deckY - 8)); ctx.lineTo(hx, deckY); ctx.stroke();
    }
    // piers + water hatch
    ctx.strokeStyle = '#E0F2FE';
    ctx.lineWidth = 2;
    [t1, t2].forEach((tx) => {
      ctx.strokeRect(tx - 44, deckY + 90, 88, 26);
    });
    ctx.strokeStyle = 'rgba(125,211,252,0.65)';
    ctx.lineWidth = 1.6;
    for (let i = 0; i < 9; i++) {
      const wy = deckY + 140 + i * 4;
      for (let x = x0 + (i % 2) * 40; x < x1 - 60; x += 120) {
        ctx.beginPath();
        ctx.moveTo(x, wy);
        ctx.quadraticCurveTo(x + 30, wy - 7, x + 60, wy);
        ctx.stroke();
      }
    }
    ctx.restore();
    // Dimension line under deck
    const dimY = deckY + 74;
    line(x0, dimY, x1, dimY, 'rgba(253,224,71,0.9)', 1.8);
    [x0, t1, t2, x1].forEach((dx) => line(dx, dimY - 12, dx, dimY + 12, 'rgba(253,224,71,0.9)', 1.8));
    text('১,২০০ মি.', (t1 + t2) / 2, dimY - 26, `800 23px ${ui}`, '#FDE047', 'center');
    text('টাওয়ার ৮৫ মি.', t2 + 128, deckY - towerH + 66, `700 21px ${ui}`, 'rgba(224,242,254,0.9)', 'center');
    // Compass
    const compX = W - 150;
    const compY = Math.round(D * 0.4);
    ctx.save();
    ctx.strokeStyle = 'rgba(224,242,254,0.8)';
    ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.arc(compX, compY, 44, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(compX, compY, 34, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#FDE047';
    ctx.beginPath();
    ctx.moveTo(compX, compY - 32); ctx.lineTo(compX + 9, compY); ctx.lineTo(compX - 9, compY);
    ctx.closePath(); ctx.fill();
    ctx.restore();
    text('উত্তর', compX, compY + 66, `700 20px ${ui}`, 'rgba(224,242,254,0.9)', 'center');
    // Approval stamp
    ctx.save();
    ctx.translate(188, Math.round(D * 0.485));
    ctx.rotate(-0.16);
    ctx.strokeStyle = 'rgba(110,231,183,0.85)';
    ctx.lineWidth = 2.5;
    roundRect(ctx, -104, -34, 208, 68, 8);
    ctx.stroke();
    ctx.font = `800 30px ${ui}`;
    ctx.fillStyle = 'rgba(167,243,208,0.95)';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('অনুমোদিত', 0, 2);
    ctx.restore();

    // Spec table from info rows
    const specRows = (rows.length ? rows : [
      { label: 'প্রকল্প ব্যয়', value: '৪,৮৫০ কোটি টাকা' },
      { label: 'সমাপ্তির লক্ষ্য', value: '২০২৮ সাল' },
      { label: 'লেন সংখ্যা', value: '৪ লেন + রেল' },
    ]).slice(0, 3);
    const tableY = D - 248;
    ctx.save();
    ctx.strokeStyle = 'rgba(224,242,254,0.7)';
    ctx.lineWidth = 1.6;
    ctx.strokeRect(72, tableY, W - 144, 132);
    specRows.forEach((r, i) => {
      const ry = tableY + i * 44;
      if (i > 0) line(72, ry, W - 72, ry, 'rgba(224,242,254,0.45)', 1.2);
      text(r.label, 96, ry + 23, `700 23px ${ui}`, 'rgba(191,219,254,0.92)');
      text(r.value, W - 96, ry + 23, `800 24px ${ui}`, '#F0F9FF', 'right', W * 0.5);
    });
    ctx.restore();
    footLine(D - 78, 'rgba(191,219,254,0.9)', '#FDE047', 72);
    return done({ x: x0, y: deckY - towerH, w: x1 - x0, h: towerH + 160 }, deckY);
  }

  /* 3 · Cut-out letters — playful word tiles over torn paper pieces */
  if (variant === 'redo7_cutout') {
    ctx.fillStyle = '#D9C6A3';
    ctx.fillRect(0, 0, W, D);
    overlayPaperGrain(ctx, s, 0, 0, W, D);
    // Torn paper pieces behind
    const pieces: Array<[number, number, number, number, string, number]> = [
      [-60, 120, 560, 420, '#F3E5C8', -0.05],
      [560, 60, 580, 380, '#E8D9B8', 0.04],
      [-40, Math.round(D * 0.52), 620, 460, '#EFE0C2', 0.03],
      [600, Math.round(D * 0.58), 560, 420, '#F6ECD2', -0.04],
    ];
    pieces.forEach(([px, py, pw, ph, color, rot], pi) => {
      ctx.save();
      ctx.translate(px + pw / 2, py + ph / 2);
      ctx.rotate(rot);
      ctx.fillStyle = color;
      ctx.shadowColor = 'rgba(90,64,32,0.28)';
      ctx.shadowBlur = 16;
      ctx.shadowOffsetY = 6;
      ctx.beginPath();
      const steps = 14;
      for (let i = 0; i <= steps; i++) {
        const xx = -pw / 2 + (pw * i) / steps;
        const yy = -ph / 2 + (hash01(pi * 20 + i, 3) - 0.5) * 16;
        if (i === 0) ctx.moveTo(xx, yy); else ctx.lineTo(xx, yy);
      }
      for (let i = 1; i <= steps; i++) {
        const yy = -ph / 2 + (ph * i) / steps;
        const xx = pw / 2 + (hash01(pi * 20 + i, 7) - 0.5) * 16;
        ctx.lineTo(xx, yy);
      }
      for (let i = 1; i <= steps; i++) {
        const xx = pw / 2 - (pw * i) / steps;
        const yy = ph / 2 + (hash01(pi * 20 + i, 11) - 0.5) * 16;
        ctx.lineTo(xx, yy);
      }
      for (let i = 1; i <= steps; i++) {
        const yy = ph / 2 - (ph * i) / steps;
        const xx = -pw / 2 + (hash01(pi * 20 + i, 13) - 0.5) * 16;
        ctx.lineTo(xx, yy);
      }
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    });

    logoAt(52, 42, 46, true);
    dateAt(W - 52, 66, '#6B4E2A');
    if (cat) {
      ctx.save();
      ctx.translate(52, 122);
      ctx.rotate(-0.03);
      ctx.fillStyle = '#C2410C';
      ctx.font = `800 24px ${ui}`;
      const cw = ctx.measureText(cat).width + 36;
      ctx.fillRect(0, 0, cw, 46);
      ctx.fillStyle = '#FFF7ED';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(cat, cw / 2, 24);
      ctx.restore();
    }

    // Word tiles
    const tileBg = ['#FFFDF4', '#1F2937', '#FDE68A', '#FECACA', '#BFDBFE', '#BBF7D0', '#FED7AA', '#E9D5FF'];
    const tileFg = ['#1F2937', '#FDE68A', '#7C2D12', '#7F1D1D', '#1E3A8A', '#14532D', '#9A3412', '#581C87'];
    const tileFonts = ['Baloo Da 2', 'Galada', 'Hind Siliguri', 'Alkatra', 'Atma', 'Noto Serif Bengali'];
    const maxRowW = W - 128;
    let tx = 64;
    let ty = 216;
    const tileH = 92;
    headlineWords.slice(0, 14).forEach((word, i) => {
      const font = `800 52px '${tileFonts[i % tileFonts.length]}', ${ui}`;
      ctx.font = font;
      const tw = Math.min(ctx.measureText(word).width + 40, maxRowW);
      if (tx + tw > 64 + maxRowW) {
        tx = 64;
        ty += tileH + 26;
      }
      ctx.save();
      ctx.translate(tx + tw / 2, ty + tileH / 2);
      ctx.rotate((hash01(i, 17) - 0.5) * 0.09);
      ctx.shadowColor = 'rgba(90,64,32,0.35)';
      ctx.shadowBlur = 10;
      ctx.shadowOffsetY = 5;
      ctx.fillStyle = tileBg[i % tileBg.length];
      ctx.fillRect(-tw / 2, -tileH / 2, tw, tileH);
      ctx.shadowColor = 'transparent';
      ctx.strokeStyle = 'rgba(90,64,32,0.18)';
      ctx.strokeRect(-tw / 2, -tileH / 2, tw, tileH);
      ctx.font = font;
      ctx.fillStyle = tileFg[i % tileFg.length];
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(truncateText(ctx, word, tw - 24), 0, 4);
      ctx.restore();
      tx += tw + 18;
    });
    const tilesBottom = ty + tileH + 34;
    if (sub) {
      ctx.save();
      ctx.translate(W / 2, tilesBottom + 30);
      ctx.rotate(0.012);
      ctx.font = `700 28px ${ui}`;
      const sw = Math.min(ctx.measureText(sub).width + 56, W - 140);
      ctx.fillStyle = '#FFFDF4';
      ctx.shadowColor = 'rgba(90,64,32,0.3)';
      ctx.shadowBlur = 12;
      ctx.shadowOffsetY = 5;
      ctx.fillRect(-sw / 2, -32, sw, 64);
      ctx.shadowColor = 'transparent';
      ctx.fillStyle = '#44403C';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(truncateText(ctx, sub, sw - 40), 0, 2);
      ctx.restore();
    }
    // Torn photo piece, taped
    const px = 150;
    const py = Math.max(tilesBottom + 110, Math.round(D * 0.62));
    const pw = W - 300;
    const ph = Math.max(180, D - py - 130);
    ctx.save();
    ctx.translate(W / 2, py + ph / 2);
    ctx.rotate(-0.018);
    ctx.shadowColor = 'rgba(90,64,32,0.4)';
    ctx.shadowBlur = 22;
    ctx.shadowOffsetY = 10;
    ctx.fillStyle = '#FFFDF4';
    ctx.fillRect(-pw / 2 - 14, -ph / 2 - 14, pw + 28, ph + 44);
    ctx.shadowColor = 'transparent';
    ctx.restore();
    ctx.save();
    ctx.translate(W / 2, py + ph / 2);
    ctx.rotate(-0.018);
    ctx.translate(-W / 2, -(py + ph / 2));
    drawPhotoArea(ctx, rc, px, py, pw, ph, 2, 'crowd');
    ctx.restore();
    credit(px + 16, py + ph - 16);
    // Tape strips
    [[px + 30, py - 26, -0.5], [px + pw - 130, py - 30, 0.45]].forEach(([tapeX, tapeY, rot]) => {
      ctx.save();
      ctx.translate(tapeX + 55, tapeY + 18);
      ctx.rotate(rot);
      ctx.fillStyle = 'rgba(253,230,160,0.75)';
      ctx.fillRect(-55, -18, 110, 36);
      ctx.restore();
    });
    footLine(D - 52, '#6B4E2A', '#C2410C');
    return done({ x: px, y: py, w: pw, h: ph }, tilesBottom);
  }

  /* 4 · Watercolor wash — soft blobs, painted boat, poetic serif */
  if (variant === 'redo7_watercolor') {
    ctx.fillStyle = '#FBF6EC';
    ctx.fillRect(0, 0, W, D);
    overlayPaperGrain(ctx, s, 0, 0, W, D);
    // Watercolor washes (layered translucent blobs with darker rims)
    const wash = (x: number, y: number, r: number, rgb: string, a: number, seed: number) => {
      for (let k = 0; k < 5; k++) {
        const ox = (hash01(seed + k, 3) - 0.5) * r * 0.55;
        const oy = (hash01(seed + k, 7) - 0.5) * r * 0.55;
        const rr = r * (0.62 + hash01(seed + k, 11) * 0.5);
        const g = ctx.createRadialGradient(x + ox, y + oy, rr * 0.1, x + ox, y + oy, rr);
        g.addColorStop(0, `rgba(${rgb},${a})`);
        g.addColorStop(0.78, `rgba(${rgb},${a * 0.55})`);
        g.addColorStop(1, `rgba(${rgb},0)`);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(x + ox, y + oy, rr, 0, Math.PI * 2);
        ctx.fill();
      }
    };
    wash(W * 0.08, D * 0.2, 300, '94,164,178', 0.3, 10);
    wash(W * 0.88, D * 0.3, 300, '226,150,140', 0.32, 30);
    wash(W * 0.24, D * 0.82, 340, '232,190,110', 0.3, 50);
    wash(W * 0.82, D * 0.86, 280, '140,178,140', 0.3, 70);
    // Paint splatter
    for (let i = 0; i < 70; i++) {
      const sx = hash01(i, 21) * W;
      const sy = hash01(i, 31) * D;
      ctx.fillStyle = `rgba(${['94,164,178', '226,150,140', '200,160,90'][i % 3]},${0.25 + hash01(i, 41) * 0.4})`;
      ctx.beginPath();
      ctx.arc(sx, sy, 1.5 + hash01(i, 51) * 4, 0, Math.PI * 2);
      ctx.fill();
    }

    logoAt(56, 46, 46, true);
    dateAt(W - 56, 70, '#7A6A55');
    if (cat) text(`— ${cat} —`, W / 2, 150, `700 25px ${ui}`, '#9A5B4F', 'center');
    headline(110, 196, W - 220, 320, 'center', '#3E3A34', '#B45A48');
    if (sub) {
      const lines = wrapPlainLines((() => { ctx.font = `italic 600 27px ${ui}`; return ctx; })(), sub, W - 280).slice(0, 2);
      lines.forEach((ln, i) => text(ln, W / 2, Math.round(D * 0.52) + i * 38, `italic 600 27px ${ui}`, '#7A6A55', 'center'));
    }
    // Painted boat motif
    const boatY = Math.round(D * 0.74);
    ctx.save();
    ctx.translate(W / 2, boatY);
    // sun wash
    const sun = ctx.createRadialGradient(190, -150, 8, 190, -150, 90);
    sun.addColorStop(0, 'rgba(240,180,90,0.75)');
    sun.addColorStop(1, 'rgba(240,180,90,0)');
    ctx.fillStyle = sun;
    ctx.beginPath(); ctx.arc(190, -150, 90, 0, Math.PI * 2); ctx.fill();
    // sail
    ctx.fillStyle = 'rgba(251,246,236,0.92)';
    ctx.strokeStyle = 'rgba(122,106,85,0.8)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, -190);
    ctx.quadraticCurveTo(96, -110, 78, -18);
    ctx.lineTo(0, -18);
    ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(226,150,140,0.55)';
    ctx.beginPath();
    ctx.moveTo(-8, -168);
    ctx.quadraticCurveTo(-84, -104, -66, -18);
    ctx.lineTo(-8, -18);
    ctx.closePath();
    ctx.fill();
    line(0, -196, 0, 6, '#6B4E2A', 5);
    // hull
    ctx.fillStyle = '#8A5A3B';
    ctx.beginPath();
    ctx.moveTo(-170, 0);
    ctx.quadraticCurveTo(0, 58, 170, 0);
    ctx.lineTo(128, 44);
    ctx.quadraticCurveTo(0, 84, -128, 44);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(251,246,236,0.85)';
    ctx.fillRect(-170, -8, 340, 10);
    // waves
    ctx.strokeStyle = 'rgba(74,130,150,0.75)';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    for (let r2 = 0; r2 < 3; r2++) {
      const wy = 78 + r2 * 30;
      for (let x = -300 + (r2 % 2) * 46; x < 280; x += 96) {
        ctx.beginPath();
        ctx.moveTo(x, wy);
        ctx.quadraticCurveTo(x + 24, wy - 13, x + 48, wy);
        ctx.quadraticCurveTo(x + 72, wy + 13, x + 96, wy);
        ctx.stroke();
      }
    }
    // birds
    ctx.strokeStyle = 'rgba(62,58,52,0.7)';
    ctx.lineWidth = 3;
    [[-240, -170], [-180, -205], [250, -120]].forEach(([bx2, by2]) => {
      ctx.beginPath();
      ctx.moveTo(bx2 - 18, by2);
      ctx.quadraticCurveTo(bx2 - 6, by2 - 12, bx2, by2);
      ctx.quadraticCurveTo(bx2 + 6, by2 - 12, bx2 + 18, by2);
      ctx.stroke();
    });
    ctx.restore();
    footLine(D - 48, '#7A6A55', '#B45A48');
    return done({ x: W / 2 - 220, y: boatY - 210, w: 440, h: 330 }, boatY);
  }

  /* 5 · Swiss grid — strict columns, red/black/white, numbered sections */
  if (variant === 'redo7_swiss') {
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, W, D);
    const M = 64;
    const colW = (W - M * 2) / 6;
    // Visible grid hairlines
    ctx.save();
    ctx.strokeStyle = 'rgba(17,17,17,0.08)';
    ctx.lineWidth = 1;
    for (let i = 0; i <= 6; i++) {
      ctx.beginPath(); ctx.moveTo(M + i * colW, 0); ctx.lineTo(M + i * colW, D); ctx.stroke();
    }
    ctx.restore();
    // Red block masthead
    ctx.fillStyle = '#E2001A';
    ctx.fillRect(M, 56, colW * 2, 104);
    text('ELAKA', M + 22, 92, '900 40px Inter, sans-serif', '#FFFFFF');
    text('LENS', M + 22, 134, '900 40px Inter, sans-serif', '#FFFFFF');
    text(toBn(new Date().getFullYear()), M + colW * 2 + 24, 92, `800 30px ${ui}`, '#111111');
    if (cat) text(cat, M + colW * 2 + 24, 134, `700 25px ${ui}`, '#E2001A');
    dateAt(W - M, 92, '#111111');
    if (badge) text(badge.toUpperCase(), W - M, 134, '700 20px Inter, sans-serif', 'rgba(17,17,17,0.55)', 'right');
    line(M, 196, W - M, 196, '#111111', 5);
    headline(M, 228, W - M * 2, 300, 'left', '#111111', '#E2001A');
    if (sub) {
      const lines = wrapPlainLines((() => { ctx.font = `600 27px ${ui}`; return ctx; })(), sub, colW * 4 - 30).slice(0, 2);
      lines.forEach((ln, i) => text(ln, M, Math.round(D * 0.52) + i * 38, `600 27px ${ui}`, 'rgba(17,17,17,0.72)'));
    }
    // Numbered sections (info rows) in left columns
    const secRows = (rows.length ? rows : [
      { label: 'প্রসেসর', value: 'অক্টা-কোর' },
      { label: 'ডিসপ্লে', value: '১২০ হার্টজ' },
      { label: 'দাম', value: '২৯,৯৯০ টাকা' },
    ]).slice(0, 3);
    const secY = Math.round(D * 0.64);
    secRows.forEach((r, i) => {
      const ry = secY + i * 74;
      line(M, ry, M + colW * 4 - 24, ry, '#111111', 2.5);
      text(`0${i + 1}`, M, ry + 34, '900 30px Inter, sans-serif', '#E2001A');
      text(r.label, M + 76, ry + 34, `700 25px ${ui}`, '#111111', 'left', colW * 2);
      text(r.value, M + colW * 4 - 24, ry + 34, `800 25px ${ui}`, '#111111', 'right', colW * 1.6);
    });
    // Photo block, right columns, hard edges
    const px = M + colW * 4;
    const py = Math.round(D * 0.52);
    const pw = colW * 2;
    const ph = Math.max(220, D - py - 120);
    drawPhotoArea(ctx, rc, px, py, pw, ph, 0, 'campus');
    ctx.fillStyle = '#E2001A';
    ctx.fillRect(px, py + ph, pw, 10);
    // Black footer bar
    ctx.fillStyle = '#111111';
    ctx.fillRect(0, D - 72, W, 72);
    footLine(D - 36, '#FFFFFF', '#FF5A5A');
    return done({ x: px, y: py, w: pw, h: ph }, 196);
  }

  /* 6 · Gold-foil luxury — matte black, gold serif, thin gold frame */
  if (variant === 'redo7_gold') {
    const bg = ctx.createRadialGradient(W / 2, D * 0.42, 120, W / 2, D * 0.5, 980);
    bg.addColorStop(0, '#1D1A14');
    bg.addColorStop(0.6, '#12100C');
    bg.addColorStop(1, '#0A0908');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, D);
    // Restrained sparkle
    for (let i = 0; i < 90; i++) {
      const sx = hash01(i, 61) * W;
      const sy = hash01(i, 71) * D;
      const sr = 1 + hash01(i, 81) * 2.6;
      ctx.fillStyle = `rgba(212,175,55,${0.18 + hash01(i, 91) * 0.55})`;
      ctx.beginPath(); ctx.arc(sx, sy, sr, 0, Math.PI * 2); ctx.fill();
      if (i % 9 === 0) {
        ctx.strokeStyle = 'rgba(232,201,116,0.75)';
        ctx.lineWidth = 1.6;
        const gl = 9 + hash01(i, 95) * 8;
        line(sx - gl, sy, sx + gl, sy, 'rgba(232,201,116,0.75)', 1.6);
        line(sx, sy - gl, sx, sy + gl, 'rgba(232,201,116,0.75)', 1.6);
      }
    }
    // Double gold frame with corner ornaments
    const goldGrad = ctx.createLinearGradient(0, 0, W, D);
    goldGrad.addColorStop(0, '#8A6D2F');
    goldGrad.addColorStop(0.35, '#E8C974');
    goldGrad.addColorStop(0.55, '#B08D3E');
    goldGrad.addColorStop(0.8, '#F0D98C');
    goldGrad.addColorStop(1, '#8A6D2F');
    ctx.save();
    ctx.strokeStyle = goldGrad;
    ctx.lineWidth = 3;
    ctx.strokeRect(44, 44, W - 88, D - 88);
    ctx.lineWidth = 1.2;
    ctx.strokeRect(60, 60, W - 120, D - 120);
    ctx.restore();
    [[44, 44], [W - 44, 44], [44, D - 44], [W - 44, D - 44]].forEach(([cx, cy]) => {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(Math.PI / 4);
      ctx.fillStyle = goldGrad;
      ctx.fillRect(-11, -11, 22, 22);
      ctx.fillStyle = '#12100C';
      ctx.fillRect(-5, -5, 10, 10);
      ctx.restore();
    });

    logoAt(88, 84, 44, false);
    dateAt(W - 88, 108, 'rgba(232,201,116,0.85)');
    // Monogram diamond
    ctx.save();
    ctx.translate(W / 2, 196);
    ctx.rotate(Math.PI / 4);
    ctx.strokeStyle = goldGrad;
    ctx.lineWidth = 2.5;
    ctx.strokeRect(-34, -34, 68, 68);
    ctx.restore();
    text('এ', W / 2, 198, `800 40px ${ui}`, '#E8C974', 'center');
    if (cat) {
      ctx.save();
      ctx.font = `700 24px ${ui}`;
      ctx.fillStyle = 'rgba(232,201,116,0.92)';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(cat, W / 2, 286);
      ctx.restore();
    }
    // Gold-foil headline (gradient via shadow-free double pass)
    headline(120, 330, W - 240, 330, 'center', '#E8C974', '#FFF3C4');
    // Ornament divider
    const divY = Math.round(D * 0.68);
    line(W / 2 - 190, divY, W / 2 - 34, divY, 'rgba(212,175,55,0.8)', 1.6);
    line(W / 2 + 34, divY, W / 2 + 190, divY, 'rgba(212,175,55,0.8)', 1.6);
    ctx.save();
    ctx.translate(W / 2, divY);
    ctx.rotate(Math.PI / 4);
    ctx.fillStyle = goldGrad;
    ctx.fillRect(-10, -10, 20, 20);
    ctx.restore();
    if (sub) {
      const lines = wrapPlainLines((() => { ctx.font = `600 27px ${ui}`; return ctx; })(), sub, W - 320).slice(0, 2);
      lines.forEach((ln, i) => text(ln, W / 2, divY + 52 + i * 38, `600 27px ${ui}`, 'rgba(245,236,214,0.92)', 'center'));
    }
    const goldRows = rows.slice(0, 2);
    goldRows.forEach((r, i) => {
      const ry = D - 196 + i * 46;
      text(r.label, W / 2 - 260, ry, `600 23px ${ui}`, 'rgba(232,201,116,0.8)');
      text(r.value, W / 2 + 260, ry, `700 24px ${ui}`, '#F5ECD6', 'right', 300);
    });
    footLine(D - 92, 'rgba(232,201,116,0.9)', '#E8C974', 88);
    return done({ x: 120, y: 330, w: W - 240, h: 330 }, divY);
  }

  /* 7 · Sticker pack — die-cut word stickers on a bold violet ground */
  if (variant === 'redo7_sticker') {
    ctx.fillStyle = '#5B21B6';
    ctx.fillRect(0, 0, W, D);
    const vg = ctx.createRadialGradient(W * 0.8, D * 0.1, 60, W * 0.8, D * 0.1, 760);
    vg.addColorStop(0, 'rgba(217,70,239,0.4)');
    vg.addColorStop(1, 'rgba(217,70,239,0)');
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, W, D);
    // Halftone dots
    ctx.fillStyle = 'rgba(255,255,255,0.14)';
    for (let y = 30; y < D; y += 44) {
      for (let x = 30 + ((y / 44) % 2) * 22; x < W; x += 44) {
        ctx.beginPath(); ctx.arc(x, y, 4.5, 0, Math.PI * 2); ctx.fill();
      }
    }
    logoAt(52, 42, 46, false);
    dateAt(W - 52, 66, 'rgba(255,255,255,0.9)');
    // Starburst badge sticker
    if (cat) {
      ctx.save();
      ctx.translate(W - 190, Math.round(D * 0.72));
      ctx.rotate(0.18);
      ctx.shadowColor = 'rgba(30,10,60,0.45)';
      ctx.shadowBlur = 14;
      ctx.shadowOffsetY = 6;
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      for (let i = 0; i < 24; i++) {
        const ang = (i / 24) * Math.PI * 2;
        const rr = i % 2 ? 74 : 92;
        const xx = Math.cos(ang) * rr;
        const yy = Math.sin(ang) * rr * 0.82;
        if (i === 0) ctx.moveTo(xx, yy); else ctx.lineTo(xx, yy);
      }
      ctx.closePath(); ctx.fill();
      ctx.shadowColor = 'transparent';
      ctx.fillStyle = '#FACC15';
      ctx.beginPath(); ctx.arc(0, 0, 66, 0, Math.PI * 2); ctx.fill();
      ctx.font = `800 25px ${ui}`;
      ctx.fillStyle = '#713F12';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const catLines = wrapPlainLines(ctx, cat, 108).slice(0, 2);
      catLines.forEach((ln, i) => ctx.fillText(ln, 0, (i - (catLines.length - 1) / 2) * 30));
      ctx.restore();
    }
    // Word stickers
    const stickerBg = ['#FFFFFF', '#FACC15', '#22D3EE', '#F472B6', '#A3E635', '#FB923C', '#FFFFFF', '#FDE68A'];
    const stickerFg = ['#3B0764', '#713F12', '#164E63', '#500724', '#1A2E05', '#431407', '#9D174D', '#7C2D12'];
    const maxRowW = W - 120;
    let tx = 60;
    let ty = 176;
    const tileH = 96;
    headlineWords.slice(0, 12).forEach((word, i) => {
      const font = `800 54px 'Baloo Da 2', ${ui}`;
      ctx.font = font;
      const tw = Math.min(ctx.measureText(word).width + 52, maxRowW - 140);
      if (tx + tw > 60 + maxRowW && tx > 60) {
        tx = 60 + (i % 3) * 26;
        ty += tileH + 30;
      }
      ctx.save();
      ctx.translate(tx + tw / 2, ty + tileH / 2);
      ctx.rotate((hash01(i, 23) - 0.5) * 0.11);
      ctx.shadowColor = 'rgba(30,10,60,0.5)';
      ctx.shadowBlur = 14;
      ctx.shadowOffsetY = 7;
      // die-cut white border
      ctx.fillStyle = '#FFFFFF';
      roundRect(ctx, -tw / 2 - 9, -tileH / 2 - 9, tw + 18, tileH + 18, 26);
      ctx.fill();
      ctx.shadowColor = 'transparent';
      ctx.fillStyle = stickerBg[i % stickerBg.length];
      roundRect(ctx, -tw / 2, -tileH / 2, tw, tileH, 20);
      ctx.fill();
      ctx.font = font;
      ctx.fillStyle = stickerFg[i % stickerFg.length];
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(truncateText(ctx, word, tw - 30), 0, 4);
      ctx.restore();
      tx += tw + 34;
    });
    const tilesBottom = ty + tileH + 44;
    if (sub) {
      ctx.save();
      ctx.translate(W / 2, tilesBottom + 34);
      ctx.rotate(-0.015);
      ctx.font = `800 28px ${ui}`;
      const sw = Math.min(ctx.measureText(sub).width + 64, W - 150);
      ctx.shadowColor = 'rgba(30,10,60,0.5)';
      ctx.shadowBlur = 14;
      ctx.shadowOffsetY = 7;
      ctx.fillStyle = '#FFFFFF';
      roundRect(ctx, -sw / 2 - 8, -40, sw + 16, 80, 40);
      ctx.fill();
      ctx.shadowColor = 'transparent';
      ctx.fillStyle = '#111827';
      roundRect(ctx, -sw / 2, -32, sw, 64, 32);
      ctx.fill();
      ctx.fillStyle = '#FDE68A';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(truncateText(ctx, sub, sw - 44), 0, 2);
      ctx.restore();
    }
    // Smiley + heart stickers, bottom corners
    const smiley = (x: number, y: number, r: number, rot: number) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.shadowColor = 'rgba(30,10,60,0.5)';
      ctx.shadowBlur = 14;
      ctx.shadowOffsetY = 7;
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath(); ctx.arc(0, 0, r + 9, 0, Math.PI * 2); ctx.fill();
      ctx.shadowColor = 'transparent';
      ctx.fillStyle = '#FACC15';
      ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#422006';
      ctx.beginPath(); ctx.arc(-r * 0.36, -r * 0.2, r * 0.11, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(r * 0.36, -r * 0.2, r * 0.11, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#422006';
      ctx.lineWidth = 6;
      ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(0, r * 0.08, r * 0.52, 0.25 * Math.PI, 0.75 * Math.PI); ctx.stroke();
      ctx.restore();
    };
    smiley(140, D - 150, 62, -0.12);
    ctx.save();
    ctx.translate(W - 140, D - 150);
    ctx.rotate(0.14);
    ctx.shadowColor = 'rgba(30,10,60,0.5)';
    ctx.shadowBlur = 14;
    ctx.shadowOffsetY = 7;
    ctx.font = '400 118px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = 22;
    ctx.strokeStyle = '#FFFFFF';
    ctx.strokeText('♥', 0, 4);
    ctx.shadowColor = 'transparent';
    ctx.fillStyle = '#F472B6';
    ctx.fillText('♥', 0, 4);
    ctx.restore();
    footLine(D - 52, 'rgba(255,255,255,0.92)', '#FDE68A', 250);
    return done({ x: 60, y: 176, w: W - 120, h: tilesBottom - 176 }, tilesBottom);
  }

  /* 8 · Press ID card — lanyard, photo box, hologram, barcode */
  if (variant === 'redo7_pressid') {
    const desk = ctx.createLinearGradient(0, 0, 0, D);
    desk.addColorStop(0, '#334155');
    desk.addColorStop(1, '#1E293B');
    ctx.fillStyle = desk;
    ctx.fillRect(0, 0, W, D);
    overlayPaperGrain(ctx, s, 0, 0, W, D);
    // Lanyard straps
    ctx.save();
    ctx.strokeStyle = '#0F766E';
    ctx.lineWidth = 34;
    ctx.beginPath(); ctx.moveTo(W * 0.3, -10); ctx.lineTo(W / 2 - 26, 168); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(W * 0.7, -10); ctx.lineTo(W / 2 + 26, 168); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.35)';
    ctx.lineWidth = 3;
    ctx.setLineDash([10, 12]);
    ctx.beginPath(); ctx.moveTo(W * 0.3, -10); ctx.lineTo(W / 2 - 26, 168); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(W * 0.7, -10); ctx.lineTo(W / 2 + 26, 168); ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
    // Metal clip
    ctx.save();
    const clipGrad = ctx.createLinearGradient(W / 2 - 40, 0, W / 2 + 40, 0);
    clipGrad.addColorStop(0, '#94A3B8');
    clipGrad.addColorStop(0.5, '#E2E8F0');
    clipGrad.addColorStop(1, '#64748B');
    ctx.fillStyle = clipGrad;
    roundRect(ctx, W / 2 - 42, 150, 84, 74, 12);
    ctx.fill();
    ctx.fillStyle = '#475569';
    ctx.beginPath(); ctx.arc(W / 2, 178, 13, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    // ID card
    const cx = 92;
    const cy = 216;
    const cw = W - 184;
    const ch = D - cy - 56;
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.55)';
    ctx.shadowBlur = 34;
    ctx.shadowOffsetY = 16;
    ctx.fillStyle = '#FDFDFB';
    roundRect(ctx, cx, cy, cw, ch, 34);
    ctx.fill();
    ctx.restore();
    ctx.save();
    roundRect(ctx, cx, cy, cw, ch, 34);
    ctx.clip();
    // Header band
    ctx.fillStyle = '#0F766E';
    ctx.fillRect(cx, cy, cw, 148);
    ctx.fillStyle = '#F59E0B';
    ctx.fillRect(cx, cy + 148, cw, 8);
    // Slot hole
    ctx.fillStyle = '#1E293B';
    roundRect(ctx, W / 2 - 62, cy + 22, 124, 22, 11);
    ctx.fill();
    logoAt(cx + 36, cy + 62, 52, false);
    text('PRESS', cx + cw - 36, cy + 88, '900 46px Inter, sans-serif', '#FFFFFF', 'right');
    text('প্রেস পরিচয়পত্র', cx + cw - 36, cy + 128, `700 22px ${ui}`, 'rgba(204,251,241,0.95)', 'right');
    // Photo box
    const px = cx + 44;
    const py = cy + 196;
    const pw = 300;
    const ph = 320;
    ctx.save();
    ctx.strokeStyle = '#0F766E';
    ctx.lineWidth = 4;
    roundRect(ctx, px - 5, py - 5, pw + 10, ph + 10, 16);
    ctx.stroke();
    ctx.restore();
    drawPhotoArea(ctx, rc, px, py, pw, ph, 12, 'portrait');
    credit(px + 14, py + ph - 14);
    // Name / role lines from info rows
    const idRows = (rows.length ? rows : [
      { label: 'নাম', value: 'আরিফুল ইসলাম' },
      { label: 'পদবি', value: 'সিনিয়র রিপোর্টার' },
      { label: 'কার্ড নং', value: 'EL-২০২৬-০৪৭' },
    ]).slice(0, 3);
    const infoX = px + pw + 48;
    idRows.forEach((r, i) => {
      const ry = py + 44 + i * 96;
      text(r.label, infoX, ry, `700 22px ${ui}`, '#0F766E');
      text(r.value, infoX, ry + 44, `800 34px ${ui}`, '#111827', 'left', cx + cw - infoX - 40);
      line(infoX, ry + 76, cx + cw - 44, ry + 76, 'rgba(15,118,110,0.3)', 2);
    });
    // Headline as the card's assignment line
    const hlY = py + ph + 50;
    line(cx + 44, hlY - 26, cx + cw - 44, hlY - 26, 'rgba(17,24,39,0.14)', 2);
    headline(cx + 44, hlY, cw - 88, 240, 'left', '#111827', '#0F766E');
    if (sub) text(sub, cx + 44, hlY + 230, `600 26px ${ui}`, '#475569', 'left', cw - 88);
    // Hologram disc
    const hx = cx + cw - 118;
    const hy = cy + ch - 132;
    const holo = ctx.createConicGradient(0.6, hx, hy);
    holo.addColorStop(0, '#F9A8D4');
    holo.addColorStop(0.25, '#93C5FD');
    holo.addColorStop(0.5, '#6EE7B7');
    holo.addColorStop(0.75, '#FDE68A');
    holo.addColorStop(1, '#F9A8D4');
    ctx.save();
    ctx.globalAlpha = 0.9;
    ctx.fillStyle = holo;
    ctx.beginPath(); ctx.arc(hx, hy, 56, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 1;
    ctx.strokeStyle = 'rgba(255,255,255,0.85)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(hx, hy, 44, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
    text('এ', hx, hy + 2, `800 38px ${ui}`, 'rgba(30,41,59,0.85)', 'center');
    // Barcode
    let barX = cx + 44;
    const barY = cy + ch - 116;
    ctx.fillStyle = '#111827';
    for (let i = 0; i < 42 && barX < cx + 420; i++) {
      const bw2 = 2 + Math.floor(hash01(i, 33) * 5);
      if (i % 3 !== 2) ctx.fillRect(barX, barY, bw2, 54);
      barX += bw2 + 3;
    }
    text('ELAKALENS · MEDIA PASS', cx + 44, barY + 80, '700 19px Inter, sans-serif', '#64748B');
    dateAt(cx + cw - 44, cy + ch - 40, '#64748B');
    ctx.restore();
    return done({ x: px, y: py, w: pw, h: ph }, cy + 148);
  }

  /* 9 · Hanging price tags — shop awning, sign board, offer tags on strings */
  if (variant === 'redo7_pricetags') {
    ctx.fillStyle = '#FFF7E8';
    ctx.fillRect(0, 0, W, D);
    overlayPaperGrain(ctx, s, 0, 0, W, D);
    // Awning stripes with scalloped edge
    const stripeW = 90;
    for (let x = 0, i = 0; x < W; x += stripeW, i++) {
      ctx.fillStyle = i % 2 ? '#FFF7E8' : '#C0392B';
      ctx.fillRect(x, 0, stripeW, 118);
      ctx.beginPath();
      ctx.arc(x + stripeW / 2, 118, stripeW / 2, 0, Math.PI);
      ctx.fill();
    }
    ctx.save();
    ctx.fillStyle = 'rgba(120,53,15,0.16)';
    ctx.fillRect(0, 118, W, 26);
    ctx.restore();
    logoAt(52, 158, 46, true);
    dateAt(W - 52, 182, '#8A5A2B');
    // Sign board headline
    const bx = 64;
    const by = 232;
    const bw = W - 128;
    const bh = 264;
    ctx.save();
    ctx.shadowColor = 'rgba(120,53,15,0.35)';
    ctx.shadowBlur = 20;
    ctx.shadowOffsetY = 10;
    ctx.fillStyle = '#7C3F21';
    roundRect(ctx, bx, by, bw, bh, 22);
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.strokeStyle = 'rgba(255,214,150,0.75)';
    ctx.lineWidth = 3;
    roundRect(ctx, bx + 14, by + 14, bw - 28, bh - 28, 16);
    ctx.stroke();
    // board screws
    ctx.fillStyle = '#E8C974';
    [[bx + 34, by + 34], [bx + bw - 34, by + 34], [bx + 34, by + bh - 34], [bx + bw - 34, by + bh - 34]].forEach(([sx, sy]) => {
      ctx.beginPath(); ctx.arc(sx, sy, 8, 0, Math.PI * 2); ctx.fill();
    });
    ctx.restore();
    if (cat) pill(cat, W / 2, by + 34, '#F59E0B', '#451A03', `800 24px ${ui}`, 'center', 46);
    headline(bx + 64, by + 98, bw - 128, 140, 'center', '#FFF7E8', '#FCD34D');
    if (sub) text(sub, W / 2, by + bh - 34, `600 24px ${ui}`, 'rgba(255,231,200,0.92)', 'center', bw - 160);

    // Hanging tags
    const tagRows = (rows.length ? rows : [
      { label: 'চাল (কেজি)', value: '৬২ টাকা' },
      { label: 'ডিম (ডজন)', value: '১৪৫ টাকা' },
      { label: 'তেল (লিটার)', value: '১৮৯ টাকা' },
    ]).slice(0, 3);
    const tagColors = ['#FDE68A', '#FECACA', '#BBF7D0'];
    const tagInk = ['#713F12', '#7F1D1D', '#14532D'];
    const stringTop = by + bh + 8;
    tagRows.forEach((r, i) => {
      const tagW = 272;
      const tagH = 292;
      const cxTag = W / 2 + (i - 1) * 308;
      const drop = [26, 62, 14][i];
      const tagY = stringTop + drop + 46;
      const rot = [-0.06, 0.03, 0.07][i];
      // string
      ctx.save();
      ctx.strokeStyle = 'rgba(124,63,33,0.8)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(cxTag, stringTop);
      ctx.quadraticCurveTo(cxTag + (i - 1) * 14, stringTop + drop * 0.6, cxTag, tagY + 34);
      ctx.stroke();
      ctx.restore();
      ctx.save();
      ctx.translate(cxTag, tagY + tagH / 2);
      ctx.rotate(rot);
      ctx.shadowColor = 'rgba(120,53,15,0.4)';
      ctx.shadowBlur = 18;
      ctx.shadowOffsetY = 10;
      ctx.fillStyle = tagColors[i];
      ctx.beginPath();
      ctx.moveTo(-tagW / 2, -tagH / 2 + 52);
      ctx.lineTo(0, -tagH / 2);
      ctx.lineTo(tagW / 2, -tagH / 2 + 52);
      ctx.lineTo(tagW / 2, tagH / 2);
      ctx.lineTo(-tagW / 2, tagH / 2);
      ctx.closePath();
      ctx.fill();
      ctx.shadowColor = 'transparent';
      ctx.strokeStyle = 'rgba(120,53,15,0.35)';
      ctx.lineWidth = 2.5;
      ctx.stroke();
      // hole + ring
      ctx.fillStyle = '#FFF7E8';
      ctx.beginPath(); ctx.arc(0, -tagH / 2 + 42, 17, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#9CA3AF';
      ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(0, -tagH / 2 + 42, 17, 0, Math.PI * 2); ctx.stroke();
      ctx.font = `800 30px ${ui}`;
      ctx.fillStyle = tagInk[i];
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const labelLines = wrapPlainLines(ctx, r.label, tagW - 44).slice(0, 2);
      labelLines.forEach((ln, li) => ctx.fillText(ln, 0, -tagH / 2 + 116 + li * 38));
      ctx.setLineDash([7, 7]);
      ctx.strokeStyle = 'rgba(120,53,15,0.4)';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(-tagW / 2 + 26, -6); ctx.lineTo(tagW / 2 - 26, -6); ctx.stroke();
      ctx.setLineDash([]);
      ctx.font = `800 47px 'Baloo Da 2', ${ui}`;
      ctx.fillStyle = '#B91C1C';
      ctx.fillText(truncateText(ctx, r.value, tagW - 36), 0, 52);
      ctx.font = `700 22px ${ui}`;
      ctx.fillStyle = tagInk[i];
      ctx.fillText('আজকের দাম', 0, 108);
      ctx.restore();
    });
    footLine(D - 52, '#8A5A2B', '#C0392B');
    return done({ x: bx, y: by, w: bw, h: bh }, stringTop);
  }

  /* 10 · Tear-off calendar — month band, big date numeral, event lines */
  if (variant === 'redo7_calendar') {
    const wall = ctx.createLinearGradient(0, 0, 0, D);
    wall.addColorStop(0, '#5E7A72');
    wall.addColorStop(1, '#3E5750');
    ctx.fillStyle = wall;
    ctx.fillRect(0, 0, W, D);
    overlayPaperGrain(ctx, s, 0, 0, W, D);
    logoAt(52, 42, 46, false);
    dateAt(W - 52, 66, 'rgba(255,255,255,0.92)');
    // Page stack (pages behind)
    const px = 110;
    const py = 150;
    const pw = W - 220;
    const ph = D - py - 92;
    [14, 7].forEach((off) => {
      ctx.fillStyle = '#E8E2D2';
      roundRect(ctx, px + off, py + off, pw, ph, 10);
      ctx.fill();
    });
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.45)';
    ctx.shadowBlur = 30;
    ctx.shadowOffsetY = 16;
    ctx.fillStyle = '#FFFDF6';
    roundRect(ctx, px, py, pw, ph, 10);
    ctx.fill();
    ctx.restore();
    ctx.save();
    roundRect(ctx, px, py, pw, ph, 10);
    ctx.clip();
    // Month band
    ctx.fillStyle = '#B91C1C';
    ctx.fillRect(px, py, pw, 132);
    const monthLabel = badge || cat || 'ক্যালেন্ডার';
    text(monthLabel, W / 2, py + 52, `800 44px ${ui}`, '#FFFFFF', 'center', pw - 120);
    text(dateText || '', W / 2, py + 100, `600 24px ${ui}`, 'rgba(255,228,230,0.95)', 'center');
    // Tear perforation under band
    ctx.save();
    ctx.strokeStyle = 'rgba(120,90,60,0.55)';
    ctx.lineWidth = 2.5;
    ctx.setLineDash([12, 10]);
    ctx.beginPath(); ctx.moveTo(px + 18, py + 150); ctx.lineTo(px + pw - 18, py + 150); ctx.stroke();
    ctx.restore();
    // Big date numeral (first number in the date text)
    const dateNum = (dateText.match(/[০-৯0-9]+/) || ['১১'])[0];
    ctx.save();
    ctx.font = `800 260px 'Baloo Da 2', ${ui}`;
    ctx.fillStyle = '#1F2937';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(toBn(dateNum), W / 2, py + 308);
    ctx.restore();
    if (cat) text(cat, W / 2, py + 466, `800 30px ${ui}`, '#B91C1C', 'center');
    line(W / 2 - 120, py + 500, W / 2 + 120, py + 500, 'rgba(185,28,28,0.5)', 3);
    // Headline = the day's event
    headline(px + 70, py + 528, pw - 140, 220, 'center', '#1F2937', '#B91C1C');
    if (sub) {
      const lines = wrapPlainLines((() => { ctx.font = `600 26px ${ui}`; return ctx; })(), sub, pw - 200).slice(0, 2);
      lines.forEach((ln, i) => text(ln, W / 2, py + ph - 204 + i * 36, `600 26px ${ui}`, '#6B7280', 'center'));
    }
    // Event rows at page foot
    const evRows = rows.slice(0, 2);
    evRows.forEach((r, i) => {
      const ry = py + ph - 108 + i * 44;
      text(`▸ ${r.label}`, px + 64, ry, `700 24px ${ui}`, '#374151', 'left', pw * 0.55);
      text(r.value, px + pw - 64, ry, `800 24px ${ui}`, '#B91C1C', 'right', pw * 0.4);
    });
    ctx.restore();
    // Spiral rings over the top edge
    for (let i = 0; i < 7; i++) {
      const rx = px + 70 + i * ((pw - 140) / 6);
      ctx.save();
      ctx.strokeStyle = '#9CA3AF';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.arc(rx, py - 4, 21, Math.PI * 0.05, Math.PI * 1.35);
      ctx.stroke();
      ctx.fillStyle = '#3E5750';
      ctx.beginPath(); ctx.arc(rx, py + 16, 8, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    footLine(D - 48, 'rgba(255,255,255,0.92)', '#FCA5A5');
    return done({ x: px, y: py, w: pw, h: ph }, py + 132);
  }

  /* 11 · Open letter — ruled letter paper, envelope peeking, wax seal */
  if (variant === 'redo7_letter') {
    ctx.fillStyle = '#4A3626';
    ctx.fillRect(0, 0, W, D);
    overlayPaperGrain(ctx, s, 0, 0, W, D);
    const deskGlow = ctx.createRadialGradient(W / 2, D * 0.4, 100, W / 2, D * 0.45, 900);
    deskGlow.addColorStop(0, 'rgba(255,214,150,0.22)');
    deskGlow.addColorStop(1, 'rgba(255,214,150,0)');
    ctx.fillStyle = deskGlow;
    ctx.fillRect(0, 0, W, D);
    logoAt(52, 42, 46, false);
    dateAt(W - 52, 66, 'rgba(255,236,200,0.9)');
    // Envelope peeking from behind, bottom
    ctx.save();
    ctx.translate(W / 2, D - 178);
    ctx.rotate(0.045);
    ctx.shadowColor = 'rgba(0,0,0,0.5)';
    ctx.shadowBlur = 26;
    ctx.shadowOffsetY = 12;
    ctx.fillStyle = '#EAD9B8';
    ctx.fillRect(-400, -150, 800, 300);
    ctx.shadowColor = 'transparent';
    ctx.strokeStyle = 'rgba(122,90,50,0.5)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-400, -150); ctx.lineTo(0, 30); ctx.lineTo(400, -150);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-400, 150); ctx.lineTo(-90, -10);
    ctx.moveTo(400, 150); ctx.lineTo(90, -10);
    ctx.stroke();
    // stamp on envelope
    ctx.fillStyle = '#FFFDF4';
    ctx.fillRect(288, -128, 88, 104);
    ctx.fillStyle = '#9A3412';
    ctx.fillRect(296, -120, 72, 88);
    ctx.font = `800 26px ${ui}`;
    ctx.fillStyle = '#FFF7ED';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('ঢাকা', 332, -78);
    ctx.restore();
    // Letter paper
    const px = 96;
    const py = 140;
    const pw = W - 192;
    const ph = D - py - 250;
    ctx.save();
    ctx.translate(W / 2, py + ph / 2);
    ctx.rotate(-0.008);
    ctx.shadowColor = 'rgba(0,0,0,0.55)';
    ctx.shadowBlur = 32;
    ctx.shadowOffsetY = 16;
    ctx.fillStyle = '#FDF8EA';
    ctx.fillRect(-pw / 2, -ph / 2, pw, ph);
    ctx.shadowColor = 'transparent';
    ctx.restore();
    ctx.save();
    ctx.translate(W / 2, py + ph / 2);
    ctx.rotate(-0.008);
    ctx.translate(-W / 2, -(py + ph / 2));
    // Ruled lines + red margin
    ctx.strokeStyle = 'rgba(96,140,180,0.35)';
    ctx.lineWidth = 1.6;
    for (let y = py + 210; y < py + ph - 60; y += 52) {
      ctx.beginPath(); ctx.moveTo(px + 34, y); ctx.lineTo(px + pw - 34, y); ctx.stroke();
    }
    line(px + 84, py + 30, px + 84, py + ph - 30, 'rgba(220,80,80,0.45)', 2);
    text(dateText || '', px + pw - 44, py + 58, `600 23px ${ui}`, '#8A6D4A', 'right');
    if (cat) text(cat, px + 112, py + 58, `800 24px ${ui}`, '#9A3412');
    text('প্রিয় পাঠক,', px + 112, py + 128, `700 36px 'Galada', ${ui}`, '#5B4232');
    headline(px + 112, py + 176, pw - 170, 330, 'left', '#33302A', '#9A3412');
    if (sub) {
      const lines = wrapPlainLines((() => { ctx.font = `600 27px ${ui}`; return ctx; })(), sub, pw - 220).slice(0, 3);
      lines.forEach((ln, i) => text(ln, px + 112, py + 536 + i * 42, `600 27px ${ui}`, '#6B5B47'));
    }
    rows.slice(0, 2).forEach((r, i) => {
      text(`${r.label}: ${r.value}`, px + 112, py + ph - 252 + i * 42, `600 25px ${ui}`, '#6B5B47', 'left', pw - 430);
    });
    // Signature flourish
    const sigY = py + ph - 118;
    text('ইতি,', px + pw - 330, sigY - 64, `700 30px 'Galada', ${ui}`, '#5B4232');
    ctx.save();
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(px + pw - 340, sigY);
    ctx.bezierCurveTo(px + pw - 280, sigY - 58, px + pw - 230, sigY + 34, px + pw - 180, sigY - 22);
    ctx.bezierCurveTo(px + pw - 140, sigY - 64, px + pw - 110, sigY + 20, px + pw - 66, sigY - 8);
    ctx.stroke();
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(px + pw - 330, sigY + 30);
    ctx.quadraticCurveTo(px + pw - 200, sigY + 52, px + pw - 70, sigY + 26);
    ctx.stroke();
    ctx.restore();
    // Wax seal
    const sealX = px + 150;
    const sealY = py + ph - 104;
    ctx.save();
    ctx.shadowColor = 'rgba(90,20,20,0.5)';
    ctx.shadowBlur = 12;
    ctx.shadowOffsetY = 5;
    const sealGrad = ctx.createRadialGradient(sealX - 16, sealY - 16, 8, sealX, sealY, 62);
    sealGrad.addColorStop(0, '#C0392B');
    sealGrad.addColorStop(1, '#7B1E14');
    ctx.fillStyle = sealGrad;
    ctx.beginPath();
    for (let i = 0; i < 28; i++) {
      const ang = (i / 28) * Math.PI * 2;
      const rr = 56 + (hash01(i, 43) - 0.5) * 10;
      const xx = sealX + Math.cos(ang) * rr;
      const yy = sealY + Math.sin(ang) * rr;
      if (i === 0) ctx.moveTo(xx, yy); else ctx.lineTo(xx, yy);
    }
    ctx.closePath(); ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.strokeStyle = 'rgba(255,220,200,0.55)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(sealX, sealY, 40, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
    text('এ', sealX, sealY + 2, `800 42px ${ui}`, 'rgba(255,230,214,0.95)', 'center');
    ctx.restore();
    footLine(D - 44, 'rgba(255,236,200,0.92)', '#9A3412');
    return done({ x: px, y: py, w: pw, h: ph }, py + 176);
  }

  /* 12 · Stage spotlight — curtains, marquee bulbs, performer silhouette */
  if (variant === 'redo7_stage') {
    ctx.fillStyle = '#14060C';
    ctx.fillRect(0, 0, W, D);
    // Back wall glow
    const wallGlow = ctx.createRadialGradient(W / 2, D * 0.52, 80, W / 2, D * 0.52, 720);
    wallGlow.addColorStop(0, 'rgba(120,40,60,0.55)');
    wallGlow.addColorStop(1, 'rgba(20,6,12,0)');
    ctx.fillStyle = wallGlow;
    ctx.fillRect(0, 0, W, D);
    // Spotlight cone
    const cone = ctx.createLinearGradient(0, 120, 0, D * 0.86);
    cone.addColorStop(0, 'rgba(255,240,200,0.34)');
    cone.addColorStop(1, 'rgba(255,240,200,0.05)');
    ctx.fillStyle = cone;
    ctx.beginPath();
    ctx.moveTo(W / 2 - 60, 110);
    ctx.lineTo(W / 2 + 60, 110);
    ctx.lineTo(W / 2 + 360, D * 0.88);
    ctx.lineTo(W / 2 - 360, D * 0.88);
    ctx.closePath();
    ctx.fill();
    // Stage floor + light pool
    ctx.fillStyle = '#2A0E18';
    ctx.fillRect(0, D * 0.86, W, D * 0.14);
    const pool = ctx.createRadialGradient(W / 2, D * 0.9, 30, W / 2, D * 0.9, 380);
    pool.addColorStop(0, 'rgba(255,236,190,0.5)');
    pool.addColorStop(1, 'rgba(255,236,190,0)');
    ctx.save();
    ctx.translate(W / 2, D * 0.9);
    ctx.scale(1, 0.32);
    ctx.translate(-W / 2, -D * 0.9);
    ctx.fillStyle = pool;
    ctx.beginPath(); ctx.arc(W / 2, D * 0.9, 380, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    // Performer silhouette with mic stand
    const perfY = D * 0.9;
    ctx.fillStyle = '#0A0408';
    ctx.beginPath(); ctx.arc(W / 2, perfY - 268, 52, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(W / 2 - 96, perfY);
    ctx.quadraticCurveTo(W / 2 - 88, perfY - 190, W / 2 - 40, perfY - 216);
    ctx.lineTo(W / 2 + 40, perfY - 216);
    ctx.quadraticCurveTo(W / 2 + 88, perfY - 190, W / 2 + 96, perfY);
    ctx.closePath(); ctx.fill();
    // arm to mic
    ctx.strokeStyle = '#0A0408';
    ctx.lineWidth = 30;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(W / 2 + 62, perfY - 180);
    ctx.quadraticCurveTo(W / 2 + 130, perfY - 210, W / 2 + 158, perfY - 262);
    ctx.stroke();
    // mic stand
    ctx.lineWidth = 9;
    ctx.beginPath(); ctx.moveTo(W / 2 + 168, perfY); ctx.lineTo(W / 2 + 162, perfY - 286); ctx.stroke();
    ctx.save();
    ctx.translate(W / 2 + 160, perfY - 300);
    ctx.rotate(-0.5);
    ctx.fillStyle = '#0A0408';
    roundRect(ctx, -17, -34, 34, 68, 17);
    ctx.fill();
    ctx.restore();
    // Curtains (folded drapes both sides + valance)
    const curtain = (side: 1 | -1) => {
      const cw2 = 196;
      for (let i = 0; i < 6; i++) {
        const fx = side === 1 ? i * (cw2 / 6) : W - (i + 1) * (cw2 / 6);
        const grad = ctx.createLinearGradient(fx, 0, fx + cw2 / 6, 0);
        grad.addColorStop(0, '#4A0E1E');
        grad.addColorStop(0.5, '#8E1B34');
        grad.addColorStop(1, '#3A0A18');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(fx, 0);
        ctx.lineTo(fx + cw2 / 6, 0);
        ctx.quadraticCurveTo(
          fx + cw2 / 12 + side * 26,
          D * 0.55,
          fx + (side === 1 ? cw2 / 6 - 30 : 30),
          D * 0.88
        );
        ctx.lineTo(fx + (side === 1 ? -6 : cw2 / 6 + 6), D * 0.88);
        ctx.closePath();
        ctx.fill();
      }
      // gold tieback
      ctx.fillStyle = '#C9A227';
      const tieX = side === 1 ? 118 : W - 118;
      ctx.beginPath(); ctx.ellipse(tieX, D * 0.62, 30, 16, side * 0.5, 0, Math.PI * 2); ctx.fill();
    };
    curtain(1);
    curtain(-1);
    // Valance swags
    for (let i = 0; i < 5; i++) {
      const vx = (W / 5) * i;
      const grad = ctx.createLinearGradient(vx, 0, vx, 190);
      grad.addColorStop(0, '#8E1B34');
      grad.addColorStop(1, '#4A0E1E');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(vx, 0);
      ctx.lineTo(vx + W / 5, 0);
      ctx.quadraticCurveTo(vx + W / 10, 210, vx, 60);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = '#C9A227';
    ctx.fillRect(0, 0, W, 8);
    // Marquee bulbs along the valance
    for (let i = 0; i < 17; i++) {
      const bx2 = 44 + i * ((W - 88) / 16);
      const by2 = 128 + Math.sin((i / 16) * Math.PI * 5) * 26;
      ctx.save();
      ctx.shadowColor = 'rgba(253,224,71,0.95)';
      ctx.shadowBlur = i % 2 ? 18 : 8;
      ctx.fillStyle = i % 2 ? '#FDE047' : '#FEF9C3';
      ctx.beginPath(); ctx.arc(bx2, by2, 10, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    logoAt(226, 216, 44, false);
    dateAt(W - 226, 240, 'rgba(255,236,200,0.9)');
    if (cat) pill(cat, W / 2, 292, '#8E1B34', '#FFE4E6', `800 24px ${ui}`, 'center', 46);
    headline(216, 368, W - 432, 300, 'center', '#FFF7E0', '#FDE047');
    if (sub) {
      const lines = wrapPlainLines((() => { ctx.font = `600 26px ${ui}`; return ctx; })(), sub, W - 500).slice(0, 2);
      lines.forEach((ln, i) => text(ln, W / 2, Math.round(D * 0.58) + i * 36, `600 26px ${ui}`, 'rgba(255,228,230,0.92)', 'center'));
    }
    // Footlights
    for (let i = 0; i < 9; i++) {
      const fx = 190 + i * ((W - 380) / 8);
      ctx.save();
      ctx.shadowColor = 'rgba(253,224,71,0.9)';
      ctx.shadowBlur = 16;
      ctx.fillStyle = '#FDE047';
      ctx.beginPath(); ctx.arc(fx, D - 96, 9, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    footLine(D - 52, 'rgba(255,236,200,0.92)', '#FDE047', 216);
    return done({ x: W / 2 - 200, y: perfY - 340, w: 400, h: 340 }, 368);
  }

  return null;
}
