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
   Redo batch 6 — twelve more bespoke layouts (chalkboard, ticket stub,
   postage stamp, speech bubble, bar chart, donut share, countdown, weather
   warning, health tips, book cover, vinyl album, travel postcard). Each is
   keyed on its exact designVariant, so sibling presets keep the old mould.
   Every card carries the bottom advertisement bar (renderer sponsor dock);
   no side rails. Reference ideas only — nothing copied. All texture/dot
   placement is deterministic (hash-based), never Math.random().
   ============================================================================ */

const BN_DIGITS = '০১২৩৪৫৬৭৮৯';
const toBn = (n: number | string): string =>
  String(n).replace(/[0-9]/g, (d) => BN_DIGITS[Number(d)]);
/** Parse a number out of a Bengali/Latin mixed string ('৮.৪%' -> 8.4). */
const parseNum = (str: string): number => {
  const latin = String(str || '').replace(/[০-৯]/g, (d) => String(BN_DIGITS.indexOf(d)));
  const m = latin.replace(/,/g, '').match(/-?\d+(\.\d+)?/);
  return m ? parseFloat(m[0]) : NaN;
};
/** Deterministic 0..1 hash for texture placement. */
const hash01 = (i: number, salt = 0): number => {
  let h = (i + 1) * 2654435761 + salt * 40503;
  h = (h ^ (h >> 13)) * 1274126177;
  return ((h ^ (h >> 16)) >>> 0) / 4294967295;
};

export function renderRedo6(
  ctx: CanvasRenderingContext2D,
  rc: RenderContext
): ProTemplateResult | null {
  const { s, W, deckBottom: D, dateText } = rc;
  const variant = s.designVariant || '';
  if (!variant.startsWith('redo6_')) return null;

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

  /* 1 · Chalkboard — green board, chalk headline, doodles, wooden ledge */
  if (variant === 'redo6_chalkboard') {
    ctx.fillStyle = '#E5D9BE';
    ctx.fillRect(0, 0, W, D);
    overlayPaperGrain(ctx, s, 0, 0, W, D);
    const bx = 40;
    const by = 36;
    const bw = W - 80;
    const bh = D - 186;
    // Wooden frame
    const wood = ctx.createLinearGradient(bx, by, bx, by + bh);
    wood.addColorStop(0, '#7A5533');
    wood.addColorStop(0.5, '#654326');
    wood.addColorStop(1, '#54371E');
    ctx.fillStyle = wood;
    roundRect(ctx, bx, by, bw, bh, 14);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,230,190,0.25)';
    ctx.lineWidth = 2;
    roundRect(ctx, bx + 5, by + 5, bw - 10, bh - 10, 10);
    ctx.stroke();
    // Board surface
    const ix = bx + 26;
    const iy = by + 26;
    const iw = bw - 52;
    const ih = bh - 52;
    const board = ctx.createRadialGradient(W / 2, iy + ih * 0.38, 120, W / 2, iy + ih * 0.5, 900);
    board.addColorStop(0, '#24473A');
    board.addColorStop(0.6, '#1C382E');
    board.addColorStop(1, '#142A21');
    ctx.fillStyle = board;
    ctx.fillRect(ix, iy, iw, ih);
    // Erased-chalk smudges + dust (deterministic)
    for (let i = 0; i < 26; i++) {
      const sx = ix + hash01(i, 3) * iw;
      const sy = iy + hash01(i, 7) * ih;
      const sr = 60 + hash01(i, 11) * 150;
      const g = ctx.createRadialGradient(sx, sy, 4, sx, sy, sr);
      g.addColorStop(0, 'rgba(240,244,230,0.055)');
      g.addColorStop(1, 'rgba(240,244,230,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(sx, sy, sr, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = 'rgba(245,242,228,0.5)';
    for (let i = 0; i < 240; i++) {
      const px = ix + hash01(i, 21) * iw;
      const py = iy + hash01(i, 31) * ih;
      ctx.fillRect(px, py, 2.2, 2.2);
    }

    logoAt(ix + 28, iy + 26, 44, false);
    dateAt(ix + iw - 28, iy + 48, 'rgba(245,242,228,0.78)');
    // Chalk-outline category pill
    if (cat) {
      ctx.save();
      ctx.font = `700 23px ${ui}`;
      const pw = ctx.measureText(cat).width + 40;
      ctx.strokeStyle = 'rgba(250,204,21,0.9)';
      ctx.lineWidth = 2.5;
      ctx.setLineDash([7, 5]);
      roundRect(ctx, ix + 28, iy + 96, pw, 44, 22);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = '#FDE68A';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(cat, ix + 28 + pw / 2, iy + 119);
      ctx.restore();
    }
    // Chalk sun doodle, top-right
    ctx.save();
    ctx.strokeStyle = 'rgba(253,230,138,0.9)';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    const sunX = ix + iw - 92;
    const sunY = iy + 150;
    ctx.beginPath();
    ctx.arc(sunX, sunY, 30, 0, Math.PI * 2);
    ctx.stroke();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + 0.3;
      ctx.beginPath();
      ctx.moveTo(sunX + Math.cos(a) * 42, sunY + Math.sin(a) * 42);
      ctx.lineTo(sunX + Math.cos(a) * 58, sunY + Math.sin(a) * 58);
      ctx.stroke();
    }
    ctx.restore();

    headline(ix + 30, iy + 172, iw - 60, 286, 'left', '#F5F2E4', '#FACC15');
    // Wavy chalk underline
    ctx.save();
    ctx.strokeStyle = 'rgba(250,204,21,0.85)';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    const uy = iy + 486;
    for (let x = 0; x <= 430; x += 10) {
      const yy = uy + Math.sin(x / 34) * 4;
      if (x === 0) ctx.moveTo(ix + 32 + x, yy);
      else ctx.lineTo(ix + 32 + x, yy);
    }
    ctx.stroke();
    ctx.restore();
    if (sub)
      text(sub, ix + 30, iy + 536, `400 31px Galada, ${ui}`, 'rgba(245,242,228,0.88)', 'left', iw - 60);

    // Chalk list (class schedule / key points)
    const list = (rows.length
      ? rows
      : [
          { label: 'ভর্তি পরীক্ষা', value: '১৪ জুন' },
          { label: 'ফলাফল প্রকাশ', value: '২৫ জুন' },
          { label: 'ক্লাস শুরু', value: '১ জুলাই' },
        ]
    ).slice(0, 4);
    let ly = iy + 616;
    list.forEach((r) => {
      ctx.save();
      ctx.strokeStyle = 'rgba(250,204,21,0.9)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(ix + 52, ly, 19, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = '#FDE68A';
      ctx.lineWidth = 4.5;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(ix + 42, ly + 1);
      ctx.lineTo(ix + 49, ly + 9);
      ctx.lineTo(ix + 63, ly - 9);
      ctx.stroke();
      ctx.restore();
      text(r.label, ix + 92, ly, `700 31px ${ui}`, '#F5F2E4', 'left', iw * 0.52);
      ctx.save();
      ctx.strokeStyle = 'rgba(245,242,228,0.35)';
      ctx.lineWidth = 2.5;
      ctx.setLineDash([2, 9]);
      ctx.beginPath();
      ctx.moveTo(ix + 92 + iw * 0.54, ly + 8);
      ctx.lineTo(ix + iw - 210, ly + 8);
      ctx.stroke();
      ctx.restore();
      text(r.value, ix + iw - 30, ly, `800 31px ${ui}`, '#FDE68A', 'right', 190);
      ly += 78;
    });
    // Open-book doodle, bottom-right of board
    ctx.save();
    ctx.strokeStyle = 'rgba(245,242,228,0.75)';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    const bkX = ix + iw - 196;
    const bkY = iy + ih - 96;
    ctx.beginPath();
    ctx.moveTo(bkX + 70, bkY);
    ctx.quadraticCurveTo(bkX + 36, bkY - 16, bkX, bkY - 6);
    ctx.lineTo(bkX, bkY + 44);
    ctx.quadraticCurveTo(bkX + 36, bkY + 34, bkX + 70, bkY + 50);
    ctx.quadraticCurveTo(bkX + 104, bkY + 34, bkX + 140, bkY + 44);
    ctx.lineTo(bkX + 140, bkY - 6);
    ctx.quadraticCurveTo(bkX + 104, bkY - 16, bkX + 70, bkY);
    ctx.moveTo(bkX + 70, bkY);
    ctx.lineTo(bkX + 70, bkY + 50);
    ctx.stroke();
    ctx.restore();

    // Wooden ledge with chalk sticks + duster
    const ledgeY = by + bh + 8;
    ctx.save();
    ctx.shadowColor = 'rgba(80,54,20,0.35)';
    ctx.shadowBlur = 16;
    ctx.shadowOffsetY = 6;
    const ledge = ctx.createLinearGradient(0, ledgeY, 0, ledgeY + 40);
    ledge.addColorStop(0, '#8A6238');
    ledge.addColorStop(1, '#5F4023');
    ctx.fillStyle = ledge;
    roundRect(ctx, bx - 14, ledgeY, bw + 28, 40, 8);
    ctx.fill();
    ctx.restore();
    const chalkStick = (x: number, color: string, rot: number) => {
      ctx.save();
      ctx.translate(x, ledgeY + 16);
      ctx.rotate(rot);
      ctx.fillStyle = color;
      roundRect(ctx, -34, -6, 68, 12, 6);
      ctx.fill();
      ctx.restore();
    };
    chalkStick(W - 300, '#F5F2E4', -0.04);
    chalkStick(W - 212, '#FACC15', 0.05);
    ctx.fillStyle = '#4A3220';
    roundRect(ctx, W - 168, ledgeY + 4, 92, 22, 5);
    ctx.fill();
    ctx.fillStyle = '#2E2A26';
    roundRect(ctx, W - 168, ledgeY + 24, 92, 12, 4);
    ctx.fill();

    footLine(D - 52, '#6B4A2B', '#9A3412', 48);
    return done({ x: ix, y: iy, w: iw, h: ih });
  }

  /* 2 · Ticket stub — perforated event ticket on a plum backdrop */
  if (variant === 'redo6_ticket') {
    const g = ctx.createRadialGradient(W / 2, D * 0.42, 140, W / 2, D * 0.5, 980);
    g.addColorStop(0, '#3D1430');
    g.addColorStop(0.6, '#2A0E1C');
    g.addColorStop(1, '#17060F');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, D);
    // Restrained confetti dots
    const confetti = ['#F59E0B', '#F9A8D4', '#5EEAD4', '#FDE68A'];
    for (let i = 0; i < 70; i++) {
      ctx.fillStyle = confetti[i % 4] + '55';
      const cx = hash01(i, 41) * W;
      const cy = hash01(i, 43) * D;
      ctx.beginPath();
      ctx.arc(cx, cy, 3 + hash01(i, 47) * 4, 0, Math.PI * 2);
      ctx.fill();
    }
    logoAt(48, 40, 44, false);
    dateAt(W - 48, 62, 'rgba(255,240,214,0.85)');

    const tx = 64;
    const ty = 148;
    const tw = W - 128;
    const th = D - ty - 118;
    ctx.save();
    ctx.translate(W / 2, ty + th / 2);
    ctx.rotate((-1.1 * Math.PI) / 180);
    ctx.translate(-W / 2, -(ty + th / 2));
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.5)';
    ctx.shadowBlur = 40;
    ctx.shadowOffsetY = 18;
    ctx.fillStyle = '#FFF8EC';
    roundRect(ctx, tx, ty, tw, th, 28);
    ctx.fill();
    ctx.restore();
    // Crimson top strip (clipped to ticket)
    ctx.save();
    roundRect(ctx, tx, ty, tw, th, 28);
    ctx.clip();
    ctx.fillStyle = '#BE123C';
    ctx.fillRect(tx, ty, tw, 16);
    ctx.fillStyle = 'rgba(190,18,60,0.07)';
    ctx.beginPath();
    ctx.arc(tx + tw - 60, ty + 130, 210, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    if (cat) pill(cat, tx + 44, ty + 48, '#BE123C', '#FFF8EC', `800 22px ${ui}`);
    text('প্রবেশপত্র', tx + tw - 44, ty + 70, `800 24px ${ui}`, '#9A6B4F', 'right');
    headline(tx + 44, ty + 122, 548, 316, 'left', '#3A1020', '#BE123C');
    drawPhotoArea(ctx, rc, tx + 632, ty + 122, 276, 348, 18, 'crowd');
    credit(tx + 648, ty + 452);
    if (sub)
      text(sub, tx + 44, ty + 500, `700 27px ${ui}`, '#7A4A3A', 'left', 548);
    text(
      'আয়োজনে: এলাকালেন্স সাংস্কৃতিক ফোরাম',
      tx + 44,
      ty + 552,
      `600 23px ${ui}`,
      '#9A6B4F',
      'left',
      700
    );

    // Perforation line + edge notches
    const perfY = ty + th - 322;
    ctx.save();
    ctx.strokeStyle = 'rgba(58,16,32,0.4)';
    ctx.lineWidth = 3;
    ctx.setLineDash([12, 10]);
    ctx.beginPath();
    ctx.moveTo(tx + 30, perfY);
    ctx.lineTo(tx + tw - 30, perfY);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#2A0E1C';
    [tx, tx + tw].forEach((nx) => {
      ctx.beginPath();
      ctx.arc(nx, perfY, 24, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();
    text('✂', tx + 40, perfY - 26, '400 26px Inter, sans-serif', '#BE123C');

    // Stub: date / time / seat columns + barcode
    const stub = (rows.length
      ? rows
      : [
          { label: 'তারিখ', value: 'শুক্রবার ২১ জুন' },
          { label: 'সময়', value: 'সন্ধ্যা ৭টা' },
          { label: 'আসন', value: 'A-১২' },
        ]
    ).slice(0, 3);
    stub.forEach((r, i) => {
      const cx = tx + 44 + i * 206;
      text(r.label, cx, perfY + 58, `800 21px ${ui}`, '#BE123C');
      text(r.value, cx, perfY + 102, `800 27px ${ui}`, '#3A1020', 'left', 200);
    });
    // Barcode stripes (deterministic widths)
    const bcX = tx + tw - 268;
    const bcY = perfY + 44;
    ctx.fillStyle = '#2A0E1C';
    let bx2 = bcX;
    for (let i = 0; bx2 < bcX + 216 && i < 60; i++) {
      const wbar = 2 + Math.floor(hash01(i, 53) * 5);
      if (i % 2 === 0) ctx.fillRect(bx2, bcY, wbar, 84);
      bx2 += wbar + 2;
    }
    text('ELK-2026-0612', bcX + 108, bcY + 112, '700 20px Inter, sans-serif', '#7A4A3A', 'center');
    text(
      'অনুগ্রহ করে প্রবেশপত্রটি সঙ্গে আনুন · গেট খুলবে ৩০ মিনিট আগে',
      tx + 44,
      ty + th - 52,
      `600 22px ${ui}`,
      '#9A6B4F',
      'left',
      tw - 88
    );
    ctx.restore();

    footLine(D - 54, 'rgba(255,240,214,0.85)', '#F59E0B', 48);
    return done({ x: tx + 632, y: ty + 122, w: 276, h: 348 });
  }

  /* 3 · Postage stamp — perforated stamp, postmark, envelope cream */
  if (variant === 'redo6_stamp') {
    ctx.fillStyle = '#F1EAD8';
    ctx.fillRect(0, 0, W, D);
    overlayPaperGrain(ctx, s, 0, 0, W, D);
    ctx.strokeStyle = 'rgba(23,32,27,0.35)';
    ctx.lineWidth = 2;
    ctx.strokeRect(26, 26, W - 52, D - 52);
    ctx.strokeStyle = 'rgba(23,32,27,0.18)';
    ctx.strokeRect(36, 36, W - 72, D - 72);

    logoAt(56, 52, 42, true);
    dateAt(W - 56, 74, '#6B5B3E');
    if (cat) pill(cat, 56, 116, '#0F766E', '#F1EAD8', `800 21px ${ui}`);

    const sx = (W - 652) / 2;
    const sy = 182;
    const sw = 652;
    const sh = 452;
    ctx.save();
    ctx.shadowColor = 'rgba(80,64,32,0.32)';
    ctx.shadowBlur = 28;
    ctx.shadowOffsetY = 12;
    ctx.fillStyle = '#FFFDF4';
    ctx.fillRect(sx, sy, sw, sh);
    ctx.restore();
    // Perforation holes punched along every edge
    ctx.fillStyle = '#F1EAD8';
    const punch = (cx: number, cy: number) => {
      ctx.beginPath();
      ctx.arc(cx, cy, 11, 0, Math.PI * 2);
      ctx.fill();
    };
    for (let x = sx + 17; x < sx + sw; x += 34) {
      punch(x, sy);
      punch(x, sy + sh);
    }
    for (let y = sy + 17; y < sy + sh; y += 34) {
      punch(sx, y);
      punch(sx + sw, y);
    }
    // Inner frame + scene
    ctx.strokeStyle = '#0F766E';
    ctx.lineWidth = 3;
    ctx.strokeRect(sx + 30, sy + 30, sw - 60, sh - 60);
    drawPhotoArea(ctx, rc, sx + 38, sy + 38, sw - 76, sh - 116, 2, 'hills');
    credit(sx + 54, sy + sh - 92);
    // Denomination plate + country name on the stamp
    ctx.fillStyle = 'rgba(255,253,244,0.92)';
    roundRect(ctx, sx + 52, sy + 52, 148, 56, 8);
    ctx.fill();
    text(badge || '১০ টাকা', sx + 126, sy + 81, `800 30px ${ui}`, '#9A3412', 'center', 140);
    text('বাংলাদেশ', sx + sw / 2, sy + sh - 56, `800 34px "Tiro Bangla", ${ui}`, '#0F4C46', 'center');
    text('BANGLADESH · 2026', sx + sw - 52, sy + sh - 56, '700 19px Inter, sans-serif', '#6B5B3E', 'right');

    // Postmark overlapping the stamp's top-right corner
    ctx.save();
    ctx.translate(sx + sw - 66, sy + 58);
    ctx.rotate((-12 * Math.PI) / 180);
    ctx.strokeStyle = 'rgba(51,65,85,0.62)';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(0, 0, 74, 0, Math.PI * 2);
    ctx.stroke();
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 60, 0, Math.PI * 2);
    ctx.stroke();
    text('ঢাকা', 0, -20, `800 26px ${ui}`, 'rgba(51,65,85,0.75)', 'center');
    text('ডাক বিভাগ', 0, 12, `700 19px ${ui}`, 'rgba(51,65,85,0.7)', 'center');
    text('2026', 0, 40, '700 19px Inter, sans-serif', 'rgba(51,65,85,0.7)', 'center');
    // Wavy cancellation lines trailing right
    ctx.strokeStyle = 'rgba(51,65,85,0.5)';
    ctx.lineWidth = 3;
    for (let r = 0; r < 3; r++) {
      ctx.beginPath();
      for (let x = 0; x <= 150; x += 8) {
        const yy = -34 + r * 30 + Math.sin(x / 16) * 5;
        if (x === 0) ctx.moveTo(84 + x, yy);
        else ctx.lineTo(84 + x, yy);
      }
      ctx.stroke();
    }
    ctx.restore();

    headline(90, sy + sh + 42, W - 180, 168, 'center', '#17201B', '#9A3412');
    if (sub)
      text(sub, W / 2, D - 108, `600 25px ${ui}`, '#6B5B3E', 'center', W - 200);
    footLine(D - 58, '#6B5B3E', '#0F766E', 56);
    return done({ x: sx + 38, y: sy + 38, w: sw - 76, h: sh - 116 });
  }

  /* 4 · Speech bubble — pop-art dotted ground, giant bubble, portrait tail */
  if (variant === 'redo6_bubble') {
    ctx.fillStyle = '#F6C90E';
    ctx.fillRect(0, 0, W, D);
    // Halftone pop dots
    ctx.fillStyle = 'rgba(190,18,60,0.26)';
    for (let ry = 0; ry < 24; ry++) {
      for (let rx = 0; rx < 26; rx++) {
        const cx = 22 + rx * 44 + (ry % 2 ? 22 : 0);
        const cy = 22 + ry * 44;
        if (cx > W || cy > D) continue;
        ctx.beginPath();
        ctx.arc(cx, cy, 6.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    logoAt(W - 48, 38, 44, true, true);
    if (cat) {
      ctx.save();
      ctx.translate(56, 52);
      ctx.rotate((-4 * Math.PI) / 180);
      pill(cat, 0, 0, '#BE123C', '#FFFFFF', `800 24px ${ui}`);
      ctx.restore();
    }

    const bx = 92;
    const by = 156;
    const bw = W - 184;
    const bh = 452;
    const bubblePath = (ox: number, oy: number) => {
      ctx.beginPath();
      roundRect(ctx, bx + ox, by + oy, bw, bh, 92);
      // Tail toward the portrait (bottom-left)
      ctx.moveTo(bx + ox + 150, by + oy + bh - 26);
      ctx.lineTo(bx + ox + 118, by + oy + bh + 96);
      ctx.lineTo(bx + ox + 268, by + oy + bh - 8);
      ctx.closePath();
    };
    // Solid ink offset shadow, then white bubble with ink outline
    ctx.fillStyle = '#1A1A1A';
    bubblePath(16, 18);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    bubblePath(0, 0);
    ctx.fill();
    ctx.strokeStyle = '#1A1A1A';
    ctx.lineWidth = 7;
    bubblePath(0, 0);
    ctx.stroke();
    // Cover the tail's top seam inside the bubble
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(bx + 138, by + bh - 34, 148, 30);

    headline(bx + 64, by + 84, bw - 128, 320, 'center', '#1A1A1A', '#0F766E');

    // Portrait at the bubble tail
    const pcx = 222;
    const pcy = by + bh + 128;
    ctx.save();
    ctx.shadowColor = 'rgba(26,26,26,0.35)';
    ctx.shadowBlur = 0;
    ctx.shadowOffsetX = 10;
    ctx.shadowOffsetY = 12;
    ctx.fillStyle = '#1A1A1A';
    ctx.beginPath();
    ctx.arc(pcx, pcy, 96, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    ctx.save();
    ctx.beginPath();
    ctx.arc(pcx, pcy, 88, 0, Math.PI * 2);
    ctx.clip();
    drawPhotoArea(ctx, rc, pcx - 88, pcy - 88, 176, 176, 0, 'portrait');
    ctx.restore();
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(pcx, pcy, 88, 0, Math.PI * 2);
    ctx.stroke();

    // Name plate beside the portrait
    if (sub) {
      ctx.save();
      ctx.font = `800 27px ${ui}`;
      const nw = Math.min(560, ctx.measureText(sub).width + 52);
      ctx.fillStyle = '#1A1A1A';
      roundRect(ctx, pcx + 122, pcy - 34, nw, 68, 16);
      ctx.fill();
      ctx.fillStyle = '#F6C90E';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(truncateText(ctx, sub, nw - 36), pcx + 122 + nw / 2, pcy + 1);
      ctx.restore();
    }
    dateAt(W - 52, D - 118, '#1A1A1A');
    if (isElementActive(s, 'domain') && (s.domainText || '').trim())
      text(s.domainText.trim(), W - 52, D - 76, '800 22px Inter, sans-serif', '#1A1A1A', 'right');
    if (isElementActive(s, 'footerCta') && (s.footerCta || '').trim())
      pill(s.footerCta.trim(), 52, D - 66, '#BE123C', '#FFFFFF', `800 22px ${ui}`);
    return done({ x: pcx - 88, y: pcy - 88, w: 176, h: 176 });
  }

  /* 5 · Bar-chart data — horizontal bars, axis rule, source line */
  if (variant === 'redo6_barchart') {
    ctx.fillStyle = '#F7F8F7';
    ctx.fillRect(0, 0, W, D);
    ctx.fillStyle = '#155E75';
    ctx.fillRect(0, 0, W, 8);
    logoAt(52, 42, 42, true);
    dateAt(W - 52, 64, '#64748B');
    if (cat) {
      text(cat, 52, 128, `800 24px ${ui}`, '#155E75');
      ctx.fillStyle = '#C81E1E';
      ctx.fillRect(52, 146, 64, 5);
    }
    headline(52, 170, W - 104, 164, 'left', '#12151B', '#C81E1E');
    if (sub) text(sub, 52, 368, `600 26px ${ui}`, '#64748B', 'left', W - 104);

    const data = (rows.length
      ? rows
      : [
          { label: 'খাদ্য মূল্যস্ফীতি', value: '৮.৪%' },
          { label: 'সাধারণ মূল্যস্ফীতি', value: '৭.৯%' },
          { label: 'খাদ্য-বহির্ভূত', value: '৬.২%' },
          { label: 'বাসা ভাড়া', value: '৫.১%' },
          { label: 'পরিবহন', value: '৪.৩%' },
        ]
    ).slice(0, 5);
    const vals = data.map((r) => {
      const n = parseNum(r.value);
      return Number.isFinite(n) ? Math.abs(n) : NaN;
    });
    const maxV = Math.max(...vals.filter((v) => Number.isFinite(v)), 1);
    const maxIdx = vals.indexOf(maxV);
    const labelW = 292;
    const barX = 52 + labelW + 24;
    const barMaxW = W - 52 - barX - 128;
    const chartTop = 428;
    const rowH = 76;
    const barH = 42;
    // Vertical gridlines
    ctx.strokeStyle = 'rgba(100,116,139,0.18)';
    ctx.lineWidth = 1.5;
    [0.25, 0.5, 0.75, 1].forEach((f) => {
      const gx = barX + barMaxW * f;
      ctx.beginPath();
      ctx.moveTo(gx, chartTop - 14);
      ctx.lineTo(gx, chartTop + data.length * rowH - 22);
      ctx.stroke();
    });
    const barColors = ['#155E75', '#0E7490', '#0891B2', '#38A3C7', '#7FB8CC'];
    data.forEach((r, i) => {
      const y = chartTop + i * rowH;
      const v = Number.isFinite(vals[i]) ? vals[i] : maxV * (1 - i * 0.16);
      const bw2 = Math.max(26, (v / maxV) * barMaxW);
      text(r.label, 52 + labelW, y + barH / 2, `700 27px ${ui}`, '#334155', 'right', labelW);
      ctx.fillStyle = i === maxIdx ? '#C81E1E' : barColors[i % barColors.length];
      roundRect(ctx, barX, y, bw2, barH, 8);
      ctx.fill();
      text(r.value, barX + bw2 + 16, y + barH / 2 + 1, `800 30px ${ui}`, i === maxIdx ? '#C81E1E' : '#155E75');
    });
    // Axis rule
    const axisY = chartTop + data.length * rowH - 8;
    ctx.fillStyle = '#334155';
    ctx.fillRect(barX, chartTop - 18, 3, axisY - chartTop + 18);
    ctx.fillRect(52, axisY, W - 104, 3);
    text('তথ্যসূত্র: এলাকালেন্স অর্থনীতি ডেস্ক', 52, axisY + 42, `600 22px ${ui}`, '#94A3B8');
    footLine(D - 48, '#64748B', '#155E75', 52);
    return done({ x: barX, y: chartTop, w: barMaxW, h: data.length * rowH });
  }

  /* 6 · Donut share — segment donut with legend rows */
  if (variant === 'redo6_donut') {
    ctx.fillStyle = '#EDF1F2';
    ctx.fillRect(0, 0, W, D);
    overlayPaperGrain(ctx, s, 0, 0, W, D);
    logoAt(52, 42, 42, true);
    dateAt(W - 52, 64, '#64748B');
    if (cat) pill(cat, W - 52, 96, '#155E75', '#FFFFFF', `800 21px ${ui}`, 'right');
    headline(52, 122, W - 104, 158, 'left', '#14202A', '#B91C1C');

    const data = (rows.length
      ? rows
      : [
          { label: 'শিক্ষা', value: '৩২%' },
          { label: 'স্বাস্থ্য', value: '২৪%' },
          { label: 'অবকাঠামো', value: '২১%' },
          { label: 'কৃষি', value: '১৩%' },
          { label: 'অন্যান্য', value: '১০%' },
        ]
    ).slice(0, 5);
    const vals = data.map((r) => {
      const n = parseNum(r.value);
      return Number.isFinite(n) && n > 0 ? n : NaN;
    });
    const fallback = [32, 24, 21, 13, 10];
    const shares = vals.map((v, i) => (Number.isFinite(v) ? v : fallback[i] || 8));
    const total = shares.reduce((a, b) => a + b, 0) || 1;
    const segColors = ['#155E75', '#D97706', '#B44120', '#3F6212', '#64748B'];

    const cx = 322;
    const cy = 598;
    const rOut = 196;
    const rIn = 118;
    ctx.save();
    ctx.shadowColor = 'rgba(20,32,42,0.22)';
    ctx.shadowBlur = 26;
    ctx.shadowOffsetY = 12;
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(cx, cy, rOut + 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    let angle = -Math.PI / 2;
    shares.forEach((share, i) => {
      const sweep = (share / total) * Math.PI * 2;
      const gap = 0.022;
      ctx.fillStyle = segColors[i % segColors.length];
      ctx.beginPath();
      ctx.arc(cx, cy, rOut, angle + gap, angle + sweep - gap);
      ctx.arc(cx, cy, rIn, angle + sweep - gap, angle + gap, true);
      ctx.closePath();
      ctx.fill();
      angle += sweep;
    });
    // Centre label
    text(toBn(Math.round(total)) + '%', cx, cy - 24, `800 62px ${ui}`, '#14202A', 'center');
    text(sub || 'মোট বরাদ্দ', cx, cy + 34, `700 24px ${ui}`, '#64748B', 'center', rIn * 2 - 24);

    // Legend
    const lx = 596;
    let ly = 452;
    data.forEach((r, i) => {
      ctx.fillStyle = segColors[i % segColors.length];
      roundRect(ctx, lx, ly - 17, 34, 34, 9);
      ctx.fill();
      text(r.label, lx + 52, ly + 1, `700 29px ${ui}`, '#1E293B', 'left', 268);
      text(r.value, W - 52, ly + 1, `800 30px ${ui}`, segColors[i % segColors.length], 'right');
      if (i < data.length - 1) {
        ctx.strokeStyle = 'rgba(100,116,139,0.22)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(lx, ly + 36);
        ctx.lineTo(W - 52, ly + 36);
        ctx.stroke();
      }
      ly += 74;
    });
    footLine(D - 48, '#64748B', '#155E75', 52);
    return done({ x: cx - rOut, y: cy - rOut, w: rOut * 2, h: rOut * 2 });
  }

  /* 7 · Countdown — three big blocks under a crowd photo strip */
  if (variant === 'redo6_countdown') {
    const g = ctx.createLinearGradient(0, 0, 0, D);
    g.addColorStop(0, '#0E3442');
    g.addColorStop(0.45, '#0B2530');
    g.addColorStop(1, '#06161E');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, D);
    // Crowd strip with scrim into the ground
    drawPhotoArea(ctx, rc, 0, 0, W, 336, 0, 'crowd');
    const scrim = ctx.createLinearGradient(0, 120, 0, 360);
    scrim.addColorStop(0, 'rgba(6,22,30,0.08)');
    scrim.addColorStop(1, 'rgba(11,37,48,1)');
    ctx.fillStyle = scrim;
    ctx.fillRect(0, 120, W, 240);
    logoAt(48, 40, 44, false, false, true);
    dateAt(W - 48, 62, '#FFFFFF');
    if (cat) pill(cat, 48, 252, '#F59E0B', '#1C1005', `800 23px ${ui}`);

    headline(70, 372, W - 140, 206, 'center', '#FFFFFF', '#FDE047');
    if (sub) text(sub, W / 2, 622, `700 28px ${ui}`, 'rgba(235,245,247,0.9)', 'center', W - 160);

    const blocks = (rows.length
      ? rows
      : [
          { label: 'দিন', value: '০৭' },
          { label: 'ঘণ্টা', value: '১৪' },
          { label: 'মিনিট', value: '৩২' },
        ]
    ).slice(0, 3);
    const bw3 = 272;
    const bh3 = 258;
    const gap = 30;
    const startX = (W - (bw3 * 3 + gap * 2)) / 2;
    const by3 = 692;
    // Restrained confetti around the blocks
    const confetti = ['#F59E0B', '#2DD4BF', '#FDE68A', '#FFFFFF'];
    for (let i = 0; i < 44; i++) {
      ctx.fillStyle = confetti[i % 4] + '66';
      const cx = 40 + hash01(i, 61) * (W - 80);
      const cy = 640 + hash01(i, 67) * 380;
      ctx.beginPath();
      ctx.arc(cx, cy, 3 + hash01(i, 71) * 3.5, 0, Math.PI * 2);
      ctx.fill();
    }
    blocks.forEach((r, i) => {
      const x = startX + i * (bw3 + gap);
      ctx.save();
      ctx.shadowColor = 'rgba(0,0,0,0.45)';
      ctx.shadowBlur = 24;
      ctx.shadowOffsetY = 12;
      ctx.fillStyle = '#0E3442';
      roundRect(ctx, x, by3, bw3, bh3, 26);
      ctx.fill();
      ctx.restore();
      ctx.strokeStyle = 'rgba(245,158,11,0.85)';
      ctx.lineWidth = 3;
      roundRect(ctx, x, by3, bw3, bh3, 26);
      ctx.stroke();
      ctx.fillStyle = '#F59E0B';
      roundRect(ctx, x + bw3 / 2 - 34, by3 + 30, 68, 6, 3);
      ctx.fill();
      text(r.value, x + bw3 / 2, by3 + 128, `800 116px Mina, ${ui}`, '#FDE047', 'center', bw3 - 36);
      text(r.label, x + bw3 / 2, by3 + 216, `800 32px ${ui}`, 'rgba(235,245,247,0.92)', 'center');
      if (i < 2) {
        ctx.fillStyle = 'rgba(253,224,71,0.85)';
        [by3 + 104, by3 + 152].forEach((dy) => {
          ctx.beginPath();
          ctx.arc(x + bw3 + gap / 2, dy, 7, 0, Math.PI * 2);
          ctx.fill();
        });
      }
    });
    if (badge) pill(badge, W / 2, by3 + bh3 + 44, 'rgba(245,158,11,0.16)', '#FDE68A', `800 24px ${ui}`, 'center', 52);
    footLine(D - 52, 'rgba(235,245,247,0.8)', '#F59E0B', 48);
    return done({ x: 0, y: 0, w: W, h: 336 }, 336);
  }

  /* 8 · Weather warning — hazard band, signal number, affected areas */
  if (variant === 'redo6_warning') {
    ctx.fillStyle = '#1C0D0F';
    ctx.fillRect(0, 0, W, D);
    // Hazard stripe band across the top
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, W, 54);
    ctx.clip();
    ctx.fillStyle = '#F59E0B';
    ctx.fillRect(0, 0, W, 54);
    ctx.fillStyle = '#1C0D0F';
    for (let x = -60; x < W + 60; x += 72) {
      ctx.beginPath();
      ctx.moveTo(x, 54);
      ctx.lineTo(x + 36, 0);
      ctx.lineTo(x + 72, 0);
      ctx.lineTo(x + 36, 54);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    logoAt(48, 88, 44, false);
    dateAt(W - 48, 110, 'rgba(255,237,213,0.85)');

    // Warning triangle
    const triX = 64;
    const triY = 176;
    const triS = 158;
    ctx.save();
    ctx.shadowColor = 'rgba(245,158,11,0.4)';
    ctx.shadowBlur = 26;
    ctx.fillStyle = '#F59E0B';
    ctx.beginPath();
    ctx.moveTo(triX + triS / 2, triY);
    ctx.lineTo(triX + triS, triY + triS * 0.92);
    ctx.lineTo(triX, triY + triS * 0.92);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    ctx.strokeStyle = '#1C0D0F';
    ctx.lineWidth = 7;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(triX + triS / 2, triY + 16);
    ctx.lineTo(triX + triS - 18, triY + triS * 0.92 - 12);
    ctx.lineTo(triX + 18, triY + triS * 0.92 - 12);
    ctx.closePath();
    ctx.stroke();
    text('!', triX + triS / 2, triY + triS * 0.62, '800 84px Inter, sans-serif', '#1C0D0F', 'center');

    text('সতর্কতা', triX + triS + 40, triY + 52, `400 72px Alkatra, ${ui}`, '#FBBF24');
    text(
      badge || '৩ নম্বর স্থানীয় সতর্ক সংকেত',
      triX + triS + 42,
      triY + 118,
      `700 32px ${ui}`,
      'rgba(255,237,213,0.92)',
      'left',
      470
    );
    // Giant signal number disc
    const sigMatch = (badge || '৩').match(/[০-৯0-9]/);
    const sigNum = sigMatch ? sigMatch[0] : '৩';
    const discX = W - 158;
    const discY = triY + 76;
    ctx.strokeStyle = '#F59E0B';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(discX, discY, 88, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(245,158,11,0.4)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(discX, discY, 72, 0, Math.PI * 2);
    ctx.stroke();
    text(sigNum, discX, discY + 4, `800 104px Mina, ${ui}`, '#FBBF24', 'center');
    text('সংকেত নম্বর', discX, discY + 122, `700 21px ${ui}`, 'rgba(255,237,213,0.75)', 'center');

    headline(64, 404, W - 128, 216, 'left', '#FFF7ED', '#FBBF24');

    // Affected-areas panel
    const panelY = 664;
    const panelH = 290;
    ctx.fillStyle = '#2A1216';
    roundRect(ctx, 64, panelY, W - 128, panelH, 20);
    ctx.fill();
    ctx.strokeStyle = 'rgba(251,191,36,0.35)';
    ctx.lineWidth = 2;
    roundRect(ctx, 64, panelY, W - 128, panelH, 20);
    ctx.stroke();
    text(cat || 'ঝুঁকিপূর্ণ এলাকা', 100, panelY + 48, `800 29px ${ui}`, '#FBBF24');
    const areas = (rows.length
      ? rows
      : [
          { label: 'চট্টগ্রাম ও কক্সবাজার উপকূল', value: 'ভারী বৃষ্টি' },
          { label: 'বরিশাল ও পটুয়াখালী', value: 'দমকা হাওয়া' },
          { label: 'নোয়াখালী ও লক্ষ্মীপুর', value: 'জলোচ্ছ্বাস আশঙ্কা' },
          { label: 'খুলনা ও সাতক্ষীরা', value: 'নদীবন্দরে সতর্কতা' },
        ]
    ).slice(0, 4);
    areas.forEach((r, i) => {
      const y = panelY + 112 + i * 52;
      text('▸', 100, y, `800 28px ${ui}`, '#F59E0B');
      text(r.label, 138, y, `700 28px ${ui}`, '#FFF7ED', 'left', 560);
      text(r.value, W - 100, y, `600 25px ${ui}`, 'rgba(255,237,213,0.72)', 'right', 300);
    });

    // Instruction pill
    if (sub) {
      ctx.save();
      ctx.font = `800 27px ${ui}`;
      const pw = Math.min(W - 128, ctx.measureText(sub).width + 72);
      ctx.fillStyle = '#F59E0B';
      roundRect(ctx, (W - pw) / 2, panelY + panelH + 34, pw, 66, 33);
      ctx.fill();
      ctx.fillStyle = '#1C0D0F';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(truncateText(ctx, sub, pw - 56), W / 2, panelY + panelH + 68);
      ctx.restore();
    }
    footLine(D - 52, 'rgba(255,237,213,0.8)', '#FBBF24', 48);
    return done({ x: 64, y: panelY, w: W - 128, h: panelH });
  }

  /* 9 · Health tips — numbered discs on calm mint, doctor-note strip */
  if (variant === 'redo6_health') {
    ctx.fillStyle = '#F2F8F4';
    ctx.fillRect(0, 0, W, D);
    ctx.fillStyle = 'rgba(15,118,110,0.08)';
    ctx.beginPath();
    ctx.arc(W - 60, 40, 300, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(63,98,18,0.07)';
    ctx.beginPath();
    ctx.arc(30, D - 120, 240, 0, Math.PI * 2);
    ctx.fill();
    logoAt(52, 42, 42, true);
    if (cat) pill(cat, W - 52, 40, '#0F766E', '#FFFFFF', `800 21px ${ui}`, 'right');
    dateAt(W - 52, 116, '#64748B');

    headline(52, 132, W - 220, 168, 'left', '#16240F', '#B45309');

    const tips = (rows.length
      ? rows
      : [
          { label: 'প্রতিদিন পর্যাপ্ত পানি পান করুন', value: 'দিনে অন্তত ৮ গ্লাস' },
          { label: 'রোদে বের হলে ছাতা ও সানস্ক্রিন', value: 'দুপুরের কড়া রোদ এড়িয়ে চলুন' },
          { label: 'হালকা ও পুষ্টিকর খাবার খান', value: 'মৌসুমি ফল ও শাকসবজি বেশি' },
          { label: 'পর্যাপ্ত ঘুম ও বিশ্রাম নিন', value: 'প্রতিদিন ৭-৮ ঘণ্টা ঘুম' },
        ]
    ).slice(0, 4);
    let ty = 368;
    tips.forEach((r, i) => {
      const discG = ctx.createLinearGradient(62, ty - 34, 130, ty + 34);
      discG.addColorStop(0, '#0F766E');
      discG.addColorStop(1, '#3F6212');
      ctx.fillStyle = discG;
      ctx.beginPath();
      ctx.arc(96, ty, 35, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.85)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(96, ty, 35, 0, Math.PI * 2);
      ctx.stroke();
      text(toBn(i + 1), 96, ty + 2, `800 34px ${ui}`, '#FFFFFF', 'center');
      text(r.label, 164, ty - 17, `800 31px ${ui}`, '#1C2B16', 'left', W - 164 - 52);
      if (r.value)
        text(r.value, 164, ty + 24, `600 25px ${ui}`, '#5B6B57', 'left', W - 164 - 52);
      if (i < tips.length - 1) {
        ctx.strokeStyle = 'rgba(15,118,110,0.18)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(164, ty + 54);
        ctx.lineTo(W - 52, ty + 54);
        ctx.stroke();
      }
      ty += 108;
    });

    // Doctor-note strip
    const noteY = ty + 6;
    ctx.fillStyle = '#FFFFFF';
    roundRect(ctx, 52, noteY, W - 104, 68, 16);
    ctx.fill();
    ctx.strokeStyle = 'rgba(15,118,110,0.35)';
    ctx.lineWidth = 2;
    roundRect(ctx, 52, noteY, W - 104, 68, 16);
    ctx.stroke();
    // Medical cross
    ctx.fillStyle = '#0F766E';
    roundRect(ctx, 84, noteY + 16, 36, 36, 9);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(97, noteY + 23, 10, 22);
    ctx.fillRect(91, noteY + 29, 22, 10);
    text(
      sub || 'চিকিৎসকের পরামর্শ: অসুস্থ বোধ করলে দ্রুত নিকটস্থ হাসপাতালে যোগাযোগ করুন',
      142,
      noteY + 35,
      `700 25px ${ui}`,
      '#1C2B16',
      'left',
      W - 142 - 76
    );
    footLine(D - 44, '#5B6B57', '#0F766E', 52);
    return done({ x: 52, y: 132, w: W - 104, h: 168 });
  }

  /* 10 · Book cover — standing book, gold frame, review column */
  if (variant === 'redo6_book') {
    const g = ctx.createLinearGradient(0, 0, 0, D);
    g.addColorStop(0, '#2E1D12');
    g.addColorStop(0.7, '#211308');
    g.addColorStop(1, '#170D07');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, D);
    const glow = ctx.createRadialGradient(380, 460, 60, 380, 460, 560);
    glow.addColorStop(0, 'rgba(245,197,24,0.14)');
    glow.addColorStop(1, 'rgba(245,197,24,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, D);
    logoAt(48, 38, 42, false);
    dateAt(W - 48, 60, 'rgba(246,239,234,0.8)');

    // Shelf plank
    const shelfY = 782;
    const shelf = ctx.createLinearGradient(0, shelfY, 0, shelfY + 26);
    shelf.addColorStop(0, '#7A5533');
    shelf.addColorStop(1, '#4A3220');
    ctx.fillStyle = shelf;
    ctx.fillRect(0, shelfY, W, 26);
    ctx.fillStyle = 'rgba(255,230,190,0.22)';
    ctx.fillRect(0, shelfY, W, 3);

    // Book object
    const bkX = 132;
    const bkY = 158;
    const bkW = 472;
    const bkH = shelfY - bkY;
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.beginPath();
    ctx.ellipse(bkX + bkW / 2 + 16, shelfY + 8, bkW * 0.52, 18, 0, 0, Math.PI * 2);
    ctx.fill();
    // Page block (right + bottom edges)
    ctx.fillStyle = '#F3EAD2';
    ctx.fillRect(bkX + bkW - 4, bkY + 10, 18, bkH - 18);
    ctx.fillRect(bkX + 12, bkY + bkH - 8, bkW - 6, 12);
    ctx.strokeStyle = 'rgba(120,96,60,0.5)';
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 9; i++) {
      ctx.beginPath();
      ctx.moveTo(bkX + bkW + 1 + i * 1.8, bkY + 14);
      ctx.lineTo(bkX + bkW + 1 + i * 1.8, bkY + bkH - 12);
      ctx.stroke();
    }
    // Cover
    const cover = ctx.createLinearGradient(bkX, bkY, bkX + bkW, bkY + bkH);
    cover.addColorStop(0, '#1B6B43');
    cover.addColorStop(0.55, '#14532D');
    cover.addColorStop(1, '#0C3A20');
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.5)';
    ctx.shadowBlur = 30;
    ctx.shadowOffsetX = 14;
    ctx.shadowOffsetY = 10;
    ctx.fillStyle = cover;
    roundRect(ctx, bkX, bkY, bkW, bkH, 8);
    ctx.fill();
    ctx.restore();
    // Spine shading + hinge
    const spine = ctx.createLinearGradient(bkX, 0, bkX + 52, 0);
    spine.addColorStop(0, 'rgba(0,0,0,0.42)');
    spine.addColorStop(0.75, 'rgba(0,0,0,0.1)');
    spine.addColorStop(1, 'rgba(255,255,255,0.06)');
    ctx.fillStyle = spine;
    ctx.fillRect(bkX, bkY, 52, bkH);
    ctx.fillStyle = 'rgba(245,197,24,0.5)';
    ctx.fillRect(bkX + 52, bkY, 2, bkH);
    // Gold double frame on cover
    ctx.strokeStyle = 'rgba(245,197,24,0.85)';
    ctx.lineWidth = 3;
    ctx.strokeRect(bkX + 76, bkY + 34, bkW - 116, bkH - 68);
    ctx.strokeStyle = 'rgba(245,197,24,0.4)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(bkX + 86, bkY + 44, bkW - 136, bkH - 88);
    // Ornament diamond
    ctx.save();
    ctx.translate(bkX + bkW / 2 + 18, bkY + 104);
    ctx.rotate(Math.PI / 4);
    ctx.fillStyle = '#F5C518';
    ctx.fillRect(-11, -11, 22, 22);
    ctx.restore();
    headline(bkX + 104, bkY + 148, bkW - 172, 300, 'center', '#F6EFEA', '#F5C518');
    ctx.fillStyle = 'rgba(245,197,24,0.7)';
    ctx.fillRect(bkX + bkW / 2 - 44, bkY + bkH - 168, 124, 3);
    if (sub)
      text(sub, bkX + bkW / 2 + 18, bkY + bkH - 122, `700 29px "Noto Serif Bengali", ${ui}`, '#FDE68A', 'center', bkW - 160);
    text('এলাকালেন্স প্রকাশনী', bkX + bkW / 2 + 18, bkY + bkH - 74, `600 21px ${ui}`, 'rgba(246,239,234,0.75)', 'center');

    // Review column
    const rx = 676;
    if (cat) pill(cat, rx, 158, 'rgba(245,197,24,0.16)', '#FDE68A', `800 21px ${ui}`);
    text('★★★★★', rx, 248, '400 44px Inter, sans-serif', '#F5C518');
    const review = rows[0]?.value || '“এক নিঃশ্বাসে পড়ে ফেলার মতো উপন্যাস, ভাষা অসাধারণ।”';
    ctx.font = `400 31px Galada, ${ui}`;
    wrapPlainLines(ctx, review, W - rx - 52)
      .slice(0, 4)
      .forEach((ln, i) => text(ln, rx, 306 + i * 46, `400 31px Galada, ${ui}`, '#F6EFEA'));
    text(rows[0]?.label || '— পাঠক প্রতিক্রিয়া', rx, 306 + 4 * 46 + 6, `700 23px ${ui}`, 'rgba(246,239,234,0.7)');
    const meta = rows.slice(1, 4);
    const metaRows = meta.length
      ? meta
      : [
          { label: 'পৃষ্ঠা', value: '৩২০' },
          { label: 'মূল্য', value: '৪৫০ টাকা' },
          { label: 'প্রকাশকাল', value: 'বইমেলা ২০২৬' },
        ];
    let my = 584;
    metaRows.forEach((r) => {
      text(r.label, rx, my, `700 25px ${ui}`, 'rgba(246,239,234,0.72)');
      ctx.save();
      ctx.strokeStyle = 'rgba(246,239,234,0.3)';
      ctx.lineWidth = 2;
      ctx.setLineDash([2, 8]);
      ctx.beginPath();
      ctx.moveTo(rx + 118, my + 8);
      ctx.lineTo(W - 232, my + 8);
      ctx.stroke();
      ctx.restore();
      text(r.value, W - 52, my, `800 26px ${ui}`, '#FDE68A', 'right', 196);
      my += 56;
    });

    footLine(D - 48, 'rgba(246,239,234,0.8)', '#F5C518', 48);
    return done({ x: bkX, y: bkY, w: bkW, h: bkH });
  }

  /* 11 · Vinyl album — sleeve with track list, disc half out */
  if (variant === 'redo6_vinyl') {
    ctx.fillStyle = '#E7D9BC';
    ctx.fillRect(0, 0, W, D);
    overlayPaperGrain(ctx, s, 0, 0, W, D);
    logoAt(48, 38, 42, true);
    dateAt(W - 48, 60, '#7A5C33');
    if (cat) pill(cat, 48, 96, '#9A3412', '#FFF8EC', `800 21px ${ui}`);

    const slX = 64;
    const slY = 162;
    const slW = 598;
    const slH = 598;
    ctx.save();
    ctx.shadowColor = 'rgba(80,54,20,0.38)';
    ctx.shadowBlur = 34;
    ctx.shadowOffsetY = 16;
    ctx.fillStyle = '#FFF9EE';
    ctx.fillRect(slX, slY, slW, slH);
    ctx.restore();
    ctx.strokeStyle = 'rgba(120,96,60,0.35)';
    ctx.lineWidth = 2;
    ctx.strokeRect(slX, slY, slW, slH);
    ctx.fillStyle = '#9A3412';
    ctx.fillRect(slX, slY, slW, 12);

    headline(slX + 42, slY + 48, slW - 84, 216, 'left', '#231C12', '#991B1B');
    if (sub) text(sub, slX + 42, slY + 300, `800 29px ${ui}`, '#9A3412', 'left', slW - 84);
    ctx.fillStyle = 'rgba(35,28,18,0.55)';
    ctx.fillRect(slX + 42, slY + 332, slW - 84, 2);

    const tracks = (rows.length
      ? rows
      : [
          { label: 'ভোরের আলো', value: '৩:৪২' },
          { label: 'নদীর গান', value: '৪:০৫' },
          { label: 'শহরের রাত', value: '৩:১৮' },
          { label: 'ফিরে এসো', value: '৪:৩০' },
        ]
    ).slice(0, 4);
    tracks.forEach((r, i) => {
      const y = slY + 384 + i * 56;
      text(toBn(i + 1) + '.', slX + 42, y, `800 27px ${ui}`, '#9A3412');
      text(r.label, slX + 92, y, `700 28px ${ui}`, '#231C12', 'left', 240);
      ctx.save();
      ctx.strokeStyle = 'rgba(35,28,18,0.32)';
      ctx.lineWidth = 2;
      ctx.setLineDash([2, 8]);
      ctx.beginPath();
      ctx.moveTo(slX + 344, y + 8);
      ctx.lineTo(slX + 372, y + 8);
      ctx.stroke();
      ctx.restore();
      text(r.value, slX + 436, y, `700 26px ${ui}`, '#7A5C33', 'right', 72);
    });

    // Vinyl disc overlapping the sleeve's right edge
    const dcx = 828;
    const dcy = slY + slH / 2;
    const dr = 298;
    ctx.save();
    ctx.shadowColor = 'rgba(40,26,10,0.45)';
    ctx.shadowBlur = 34;
    ctx.shadowOffsetX = 16;
    ctx.shadowOffsetY = 14;
    ctx.fillStyle = '#141414';
    ctx.beginPath();
    ctx.arc(dcx, dcy, dr, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    // Grooves
    for (let r = dr - 22; r > 118; r -= 13) {
      ctx.strokeStyle = r % 39 < 13 ? 'rgba(255,255,255,0.13)' : 'rgba(255,255,255,0.06)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(dcx, dcy, r, 0, Math.PI * 2);
      ctx.stroke();
    }
    // Light sweep across the disc
    ctx.save();
    ctx.beginPath();
    ctx.arc(dcx, dcy, dr, 0, Math.PI * 2);
    ctx.clip();
    const sweep = ctx.createLinearGradient(dcx - dr, dcy - dr, dcx + dr, dcy + dr);
    sweep.addColorStop(0.32, 'rgba(255,255,255,0)');
    sweep.addColorStop(0.46, 'rgba(255,255,255,0.16)');
    sweep.addColorStop(0.58, 'rgba(255,255,255,0)');
    ctx.fillStyle = sweep;
    ctx.fillRect(dcx - dr, dcy - dr, dr * 2, dr * 2);
    ctx.restore();
    // Centre label
    ctx.fillStyle = '#EA580C';
    ctx.beginPath();
    ctx.arc(dcx, dcy, 106, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,248,236,0.85)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(dcx, dcy, 92, 0, Math.PI * 2);
    ctx.stroke();
    text('এলাকালেন্স', dcx, dcy - 40, `800 25px ${ui}`, '#FFF8EC', 'center');
    text('সংগীত', dcx, dcy + 44, `700 22px ${ui}`, 'rgba(255,248,236,0.9)', 'center');
    ctx.fillStyle = '#E7D9BC';
    ctx.beginPath();
    ctx.arc(dcx, dcy, 17, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(20,20,20,0.5)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(dcx, dcy, 17, 0, Math.PI * 2);
    ctx.stroke();
    text('৩৩⅓ RPM · স্টেরিও', dcx, dcy + dr + 42, `700 22px ${ui}`, '#7A5C33', 'center');

    footLine(D - 48, '#7A5C33', '#9A3412', 48);
    return done({ x: slX, y: slY, w: slW, h: slH });
  }

  /* 12 · Travel postcard — postcard back, message lines, stamp + postmark */
  if (variant === 'redo6_postcard') {
    const g = ctx.createRadialGradient(W / 2, D * 0.4, 160, W / 2, D * 0.52, 1020);
    g.addColorStop(0, '#1B6E84');
    g.addColorStop(0.6, '#155E75');
    g.addColorStop(1, '#0D4252');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, D);
    overlayPaperGrain(ctx, s, 0, 0, W, D);
    logoAt(48, 40, 44, false);
    dateAt(W - 48, 62, 'rgba(255,246,227,0.9)');

    const pcX = 64;
    const pcY = 142;
    const pcW = W - 128;
    const pcH = 916;
    ctx.save();
    ctx.translate(W / 2, pcY + pcH / 2);
    ctx.rotate((-0.8 * Math.PI) / 180);
    ctx.translate(-W / 2, -(pcY + pcH / 2));
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.42)';
    ctx.shadowBlur = 38;
    ctx.shadowOffsetY = 18;
    ctx.fillStyle = '#FDF6E3';
    roundRect(ctx, pcX, pcY, pcW, pcH, 12);
    ctx.fill();
    ctx.restore();
    // Airmail edge stripes along the card top
    ctx.save();
    roundRect(ctx, pcX, pcY, pcW, pcH, 12);
    ctx.clip();
    for (let x = pcX - 40, i = 0; x < pcX + pcW + 40; x += 56, i++) {
      ctx.fillStyle = i % 2 ? '#155E75' : '#C0392B';
      ctx.beginPath();
      ctx.moveTo(x, pcY + 18);
      ctx.lineTo(x + 28, pcY);
      ctx.lineTo(x + 56, pcY);
      ctx.lineTo(x + 28, pcY + 18);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    // Photo strip across the card top
    drawPhotoArea(ctx, rc, pcX + 30, pcY + 42, pcW - 60, 292, 8, 'coast');
    credit(pcX + 46, pcY + 320);
    if (cat) pill(cat, pcX + 30, pcY + 356, '#155E75', '#FDF6E3', `800 21px ${ui}`);
    headline(pcX + 30, pcY + 420, pcW - 60, 148, 'left', '#261B0D', '#0F766E');

    const splitY = pcY + 596;
    // Vertical divider between message and address sides
    ctx.strokeStyle = 'rgba(38,27,13,0.3)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(pcX + 548, splitY);
    ctx.lineTo(pcX + 548, pcY + pcH - 44);
    ctx.stroke();

    // Handwritten message (left)
    text('প্রিয় বন্ধু,', pcX + 34, splitY + 30, `400 33px Galada, ${ui}`, '#4A3826');
    const message =
      sub || 'এখানকার সমুদ্র আর সূর্যাস্ত দেখে তোমার কথা খুব মনে পড়ছে। শিগগিরই আবার আসবো একসাথে।';
    ctx.font = `400 29px Galada, ${ui}`;
    const msgLines = wrapPlainLines(ctx, message, 462).slice(0, 4);
    msgLines.forEach((ln, i) => {
      const y = splitY + 92 + i * 52;
      text(ln, pcX + 34, y, `400 29px Galada, ${ui}`, '#4A3826');
      ctx.strokeStyle = 'rgba(38,27,13,0.16)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(pcX + 34, y + 22);
      ctx.lineTo(pcX + 516, y + 22);
      ctx.stroke();
    });
    text('— এলাকালেন্স ভ্রমণ ডেস্ক', pcX + 34, pcY + pcH - 52, `400 27px Galada, ${ui}`, '#9A3412');

    // Stamp box (right) with mini scene
    const stX = pcX + 640;
    const stY = splitY;
    const stW = 246;
    const stH = 176;
    ctx.fillStyle = '#FFFDF4';
    ctx.fillRect(stX, stY, stW, stH);
    ctx.strokeStyle = 'rgba(38,27,13,0.45)';
    ctx.lineWidth = 2;
    ctx.setLineDash([7, 6]);
    ctx.strokeRect(stX, stY, stW, stH);
    ctx.setLineDash([]);
    drawPhotoArea(ctx, rc, stX + 14, stY + 14, stW - 28, stH - 52, 2, 'hills');
    text('বাংলাদেশ', stX + stW / 2, stY + stH - 20, `800 22px ${ui}`, '#0F4C46', 'center');
    text(badge || '১০ টাকা', stX + stW - 16, stY + 34, `800 21px ${ui}`, '#FFFDF4', 'right');
    // Postmark overlapping the stamp
    ctx.save();
    ctx.translate(stX + 26, stY + 44);
    ctx.rotate((-14 * Math.PI) / 180);
    ctx.strokeStyle = 'rgba(51,65,85,0.6)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, 56, 0, Math.PI * 2);
    ctx.stroke();
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(0, 0, 45, 0, Math.PI * 2);
    ctx.stroke();
    text('কক্সবাজার', 0, -8, `800 19px ${ui}`, 'rgba(51,65,85,0.75)', 'center');
    text('2026', 0, 20, '700 17px Inter, sans-serif', 'rgba(51,65,85,0.75)', 'center');
    ctx.restore();

    // Address lines under the stamp
    const addr = (rows.length
      ? rows
      : [
          { label: 'প্রাপক', value: 'এলাকালেন্স পাঠক ফোরাম' },
          { label: 'ঠিকানা', value: 'ঢাকা, বাংলাদেশ' },
        ]
    ).slice(0, 3);
    addr.forEach((r, i) => {
      const y = stY + stH + 58 + i * 58;
      text(r.value || r.label, pcX + 584, y, `400 28px Galada, ${ui}`, '#4A3826', 'left', 330);
      ctx.strokeStyle = 'rgba(38,27,13,0.22)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(pcX + 584, y + 24);
      ctx.lineTo(pcX + pcW - 34, y + 24);
      ctx.stroke();
    });
    ctx.restore();

    footLine(D - 54, 'rgba(255,246,227,0.9)', '#F5C518', 48);
    return done({ x: pcX + 30, y: pcY + 42, w: pcW - 60, h: 292 });
  }

  return null;
}
