import {
  hexToRgba,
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
   Redo batch 3 — twelve more bespoke layouts. Each design is keyed on its
   exact designVariant, so sibling presets on the same engine keep rendering
   the old mould. Every card carries the bottom advertisement bar (renderer
   sponsor dock); no side rails. Reference ideas only — nothing copied.
   ============================================================================ */

const bnDigits = (v: string): number => {
  const en = v.replace(/[০-৯]/g, (d) => String('০১২৩৪৫৬৭৮৯'.indexOf(d)));
  const n = parseFloat(en.replace(/[^0-9.]/g, ''));
  return Number.isFinite(n) ? n : NaN;
};

export function renderRedo3(
  ctx: CanvasRenderingContext2D,
  rc: RenderContext
): ProTemplateResult | null {
  const { s, W, deckBottom: D, dateText, interactiveBoxes } = rc;
  const variant = s.designVariant || '';
  if (!variant.startsWith('redo3_')) return null;

  const ui = getUiBodyFontStack(s);
  const rows: InfoRowItem[] = (Array.isArray(s.infoRows) ? s.infoRows : []).filter(
    (r) => (r?.label || '').trim() || (r?.value || '').trim()
  );
  const cat = (s.category || '').trim();
  const badge = (s.breakingBadgeText || '').trim();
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
    align: 'left' | 'center' | 'right' = 'left'
  ): number => {
    ctx.save();
    ctx.font = font;
    const w = ctx.measureText(str).width + 36;
    const px = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
    ctx.fillStyle = bg;
    roundRect(ctx, px, y, w, 42, 21);
    ctx.fill();
    ctx.fillStyle = fg;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(str, px + w / 2, y + 22);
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
  const footLine = (y: number, color: string, ctaColor: string) => {
    if (isElementActive(s, 'domain') && (s.domainText || '').trim())
      text(s.domainText.trim(), 48, y, '800 22px Inter, sans-serif', color);
    if (isElementActive(s, 'footerCta') && (s.footerCta || '').trim())
      text(s.footerCta.trim(), W - 48, y, `800 22px ${ui}`, ctaColor, 'right', W * 0.55);
  };
  const done = (photoRect: { x: number; y: number; w: number; h: number }, seamY: number | null = null): ProTemplateResult => ({
    handled: true,
    photoRect,
    seamY,
  });

  /* 1 · Weather glass-widget — storm sky, frosted widget, giant temperature */
  if (variant === 'redo3_weather') {
    drawPhotoArea(ctx, rc, 0, 0, W, D, 0, 'storm');
    const shade = ctx.createLinearGradient(0, 0, 0, D);
    shade.addColorStop(0, 'rgba(8,18,32,0.42)');
    shade.addColorStop(0.55, 'rgba(8,18,32,0.08)');
    shade.addColorStop(1, 'rgba(8,18,32,0.55)');
    ctx.fillStyle = shade;
    ctx.fillRect(0, 0, W, D);

    logoAt(44, 36, 46, false, false, true);
    dateAt(W - 44, 58, 'rgba(255,255,255,0.92)');

    const wx = 64;
    const wy = Math.round(D * 0.16);
    const ww = W - 128;
    const wh = Math.round(D * 0.4);
    ctx.save();
    ctx.shadowColor = 'rgba(4,12,24,0.45)';
    ctx.shadowBlur = 34;
    ctx.shadowOffsetY = 12;
    ctx.fillStyle = 'rgba(226,240,250,0.20)';
    roundRect(ctx, wx, wy, ww, wh, 36);
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.strokeStyle = 'rgba(255,255,255,0.55)';
    ctx.lineWidth = 2;
    roundRect(ctx, wx, wy, ww, wh, 36);
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.14)';
    roundRect(ctx, wx + 3, wy + 3, ww - 6, wh * 0.42, 33);
    ctx.fill();
    ctx.restore();

    const city = rows[0]?.label || 'ঢাকা';
    const temp = rows[0]?.value || '৩২°';
    pill(cat || 'আবহাওয়া', wx + 40, wy + 34, 'rgba(10,40,70,0.55)', '#FFFFFF');
    text(city, wx + ww - 40, wy + 56, `800 34px ${ui}`, '#FFFFFF', 'right');
    text(temp, wx + 44, wy + wh * 0.52, `800 ${Math.round(wh * 0.44)}px "Hind Siliguri", ${ui}`, '#FFFFFF');
    if (sub) text(sub, wx + 48, wy + wh * 0.8, `700 30px ${ui}`, '#EAF4FF', 'left', ww - 96);

    const stats = rows.slice(1, 4);
    if (stats.length) {
      const sy = wy + wh + 30;
      const sw = (W - 128 - (stats.length - 1) * 20) / stats.length;
      stats.forEach((r, i) => {
        const sx = 64 + i * (sw + 20);
        ctx.fillStyle = 'rgba(10,32,56,0.52)';
        roundRect(ctx, sx, sy, sw, 108, 20);
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.35)';
        ctx.lineWidth = 1.5;
        roundRect(ctx, sx, sy, sw, 108, 20);
        ctx.stroke();
        text(r.label, sx + sw / 2, sy + 32, `600 21px ${ui}`, 'rgba(255,255,255,0.8)', 'center', sw - 20);
        text(r.value, sx + sw / 2, sy + 74, `800 36px ${ui}`, '#FFFFFF', 'center', sw - 20);
      });
    }
    headline(64, D - 250, W - 128, 190, 'left', '#FFFFFF', '#FDE047');
    credit(40, D - 20);
    return done({ x: 0, y: 0, w: W, h: D });
  }

  /* 2 · Prayer clock-dial grid — deep green + gold ornate frame */
  if (variant === 'redo3_prayer') {
    const GREEN = '#0B3D2A';
    const GREEN2 = '#072A1D';
    const GOLD = '#D4AF37';
    const g = ctx.createLinearGradient(0, 0, 0, D);
    g.addColorStop(0, GREEN);
    g.addColorStop(1, GREEN2);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, D);
    overlayPaperGrain(ctx, s, 0, 0, W, D);
    // Ornate double frame with corner diamonds
    ctx.strokeStyle = GOLD;
    ctx.lineWidth = 3;
    ctx.strokeRect(26, 26, W - 52, D - 52);
    ctx.lineWidth = 1.2;
    ctx.strokeRect(40, 40, W - 80, D - 80);
    [[26, 26], [W - 26, 26], [26, D - 26], [W - 26, D - 26]].forEach(([cx, cy]) => {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(Math.PI / 4);
      ctx.fillStyle = GOLD;
      ctx.fillRect(-9, -9, 18, 18);
      ctx.restore();
    });
    // Crescent motif
    ctx.save();
    ctx.fillStyle = GOLD;
    ctx.beginPath();
    ctx.arc(W / 2, 108, 30, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = GREEN;
    ctx.beginPath();
    ctx.arc(W / 2 + 13, 100, 25, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    text(cat || 'নামাজের সময়সূচি', W / 2, 178, `800 44px "Noto Serif Bengali", ${ui}`, '#F5E7BC', 'center');
    if (sub) text(sub, W / 2, 224, `600 24px ${ui}`, 'rgba(245,231,188,0.85)', 'center', W - 160);
    dateAt(W / 2, 262, 'rgba(245,231,188,0.7)', 'center');

    const prayers = (rows.length >= 6 ? rows : [
      { label: 'ফজর', value: '৫:১২' }, { label: 'সূর্যোদয়', value: '৬:৩৪' },
      { label: 'যোহর', value: '১২:০৫' }, { label: 'আসর', value: '৩:৪৮' },
      { label: 'মাগরিব', value: '৫:৪৬' }, { label: 'এশা', value: '৭:০৮' },
    ]).slice(0, 6);
    const gridTop = 308;
    const cellW = (W - 160) / 3;
    const cellH = (D - gridTop - 210) / 2;
    prayers.forEach((p, i) => {
      const cx = 80 + cellW * (i % 3) + cellW / 2;
      const cy = gridTop + cellH * Math.floor(i / 3) + cellH * 0.38;
      const r = Math.min(cellW, cellH) * 0.34;
      ctx.save();
      ctx.fillStyle = '#F8F1DC';
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = GOLD;
      ctx.lineWidth = 5;
      ctx.stroke();
      ctx.strokeStyle = 'rgba(11,61,42,0.35)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(cx, cy, r - 10, 0, Math.PI * 2);
      ctx.stroke();
      for (let t = 0; t < 12; t++) {
        const a = (t / 12) * Math.PI * 2;
        ctx.strokeStyle = '#0B3D2A';
        ctx.lineWidth = t % 3 === 0 ? 4 : 2;
        ctx.beginPath();
        ctx.moveTo(cx + Math.sin(a) * (r - 20), cy - Math.cos(a) * (r - 20));
        ctx.lineTo(cx + Math.sin(a) * (r - 30), cy - Math.cos(a) * (r - 30));
        ctx.stroke();
      }
      const [hh, mm] = (p.value || '').split(':').map(bnDigits);
      const hourA = (((hh || 12) % 12) + (mm || 0) / 60) / 12 * Math.PI * 2;
      const minA = ((mm || 0) / 60) * Math.PI * 2;
      ctx.strokeStyle = '#0B3D2A';
      ctx.lineCap = 'round';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.sin(hourA) * r * 0.5, cy - Math.cos(hourA) * r * 0.5);
      ctx.stroke();
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.sin(minA) * r * 0.72, cy - Math.cos(minA) * r * 0.72);
      ctx.stroke();
      ctx.fillStyle = '#B45309';
      ctx.beginPath();
      ctx.arc(cx, cy, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      text(p.label, cx, cy + r + 34, `800 30px ${ui}`, '#F5E7BC', 'center');
      text(p.value, cx, cy + r + 72, `700 26px ${ui}`, 'rgba(245,231,188,0.85)', 'center');
    });
    headline(90, D - 168, W - 180, 92, 'center', '#FFFFFF', '#FCD34D');
    footLine(D - 52, 'rgba(245,231,188,0.75)', GOLD);
    return done({ x: 0, y: 0, w: W, h: D });
  }

  /* 3 · Market-price ledger — ruled table, yesterday → today, arrows */
  if (variant === 'redo3_market') {
    const PAPER = '#FBF7EC';
    const INK = '#23201A';
    const BAND = '#14532D';
    ctx.fillStyle = PAPER;
    ctx.fillRect(0, 0, W, D);
    overlayPaperGrain(ctx, s, 0, 0, W, D);
    ctx.fillStyle = BAND;
    ctx.fillRect(0, 0, W, 168);
    logoAt(44, 34, 48, false, false, true);
    dateAt(W - 44, 58, 'rgba(255,255,255,0.9)');
    text(cat || 'বাজারদর', 48, 128, `800 40px "Noto Serif Bengali", ${ui}`, '#FFFFFF');
    if (sub) text(sub, W - 48, 128, `600 23px ${ui}`, 'rgba(255,255,255,0.85)', 'right', W * 0.52);

    headline(52, 196, W - 104, 170, 'left', INK, '#B91C1C');

    const tableY = 392;
    const colX = [52, 520, 730, 920];
    ctx.fillStyle = '#EFE6CF';
    ctx.fillRect(40, tableY, W - 80, 56);
    ctx.strokeStyle = 'rgba(35,32,26,0.55)';
    ctx.lineWidth = 2;
    ctx.strokeRect(40, tableY, W - 80, 56);
    ['পণ্য', 'গতকাল', 'আজ', 'পরিবর্তন'].forEach((h, i) =>
      text(h, i === 0 ? colX[0] : colX[i], tableY + 29, `800 24px ${ui}`, BAND, i === 0 ? 'left' : 'center')
    );
    const items = (rows.length ? rows : [
      { label: 'চাল (মোটা) কেজি', value: '৫৮ → ৬২' },
      { label: 'ডিম (ডজন)', value: '১৪৫ → ১৩৮' },
      { label: 'পেঁয়াজ কেজি', value: '৯০ → ১১০' },
      { label: 'সয়াবিন তেল লিটার', value: '১৯০ → ১৮৫' },
      { label: 'আলু কেজি', value: '৪৫ → ৫০' },
    ]).slice(0, 6);
    const rowH = Math.min(122, (D - tableY - 56 - 120) / items.length);
    items.forEach((r, i) => {
      const y = tableY + 56 + i * rowH;
      if (i % 2 === 1) {
        ctx.fillStyle = 'rgba(20,83,45,0.06)';
        ctx.fillRect(40, y, W - 80, rowH);
      }
      ctx.strokeStyle = 'rgba(35,32,26,0.28)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(40, y + rowH);
      ctx.lineTo(W - 40, y + rowH);
      ctx.stroke();
      const parts = (r.value || '').split('→').map((p) => p.trim());
      const yest = parts[0] || '—';
      const today = parts[1] || parts[0] || '—';
      const dy = bnDigits(today) - bnDigits(yest);
      const midY = y + rowH / 2;
      text(r.label, colX[0], midY, `700 28px ${ui}`, INK, 'left', 440);
      text(yest, colX[1], midY, `600 28px ${ui}`, '#6B6455', 'center');
      text(today, colX[2], midY, `800 30px ${ui}`, INK, 'center');
      if (Number.isFinite(dy) && dy !== 0) {
        const up = dy > 0;
        text(up ? '▲' : '▼', colX[3] - 34, midY, '800 24px Inter, sans-serif', up ? '#B91C1C' : '#15803D', 'center');
        text(up ? 'বেড়েছে' : 'কমেছে', colX[3] + 26, midY, `700 23px ${ui}`, up ? '#B91C1C' : '#15803D', 'center');
      } else {
        text('অপরিবর্তিত', colX[3], midY, `700 23px ${ui}`, '#6B6455', 'center');
      }
    });
    // Ledger margin line
    ctx.strokeStyle = 'rgba(185,28,28,0.4)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(40, tableY);
    ctx.lineTo(40, tableY + 56 + items.length * rowH);
    ctx.stroke();
    footLine(D - 48, '#6B6455', BAND);
    return done({ x: 0, y: tableY, w: W, h: 200 }, tableY);
  }

  /* 4 · Job circular — circular photo window + tick checklist + vacancy disc */
  if (variant === 'redo3_jobs') {
    const BG = '#EEF4FB';
    const NAVY = '#123B7A';
    const ORANGE = '#EA580C';
    ctx.fillStyle = BG;
    ctx.fillRect(0, 0, W, D);
    overlayPaperGrain(ctx, s, 0, 0, W, D);
    ctx.fillStyle = NAVY;
    ctx.fillRect(0, 0, W, 14);
    logoAt(44, 36, 46, true);
    dateAt(W - 44, 58, '#5B6B82');
    pill(cat || 'চাকরির খোঁজে', 48, 108, ORANGE, '#FFFFFF');

    const cx = Math.round(W * 0.3);
    const cy = Math.round(D * 0.42);
    const r = Math.round(W * 0.26);
    ctx.save();
    ctx.shadowColor = 'rgba(18,59,122,0.3)';
    ctx.shadowBlur = 30;
    ctx.shadowOffsetY = 10;
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(cx, cy, r + 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.clip();
    drawPhotoArea(ctx, rc, cx - r, cy - r, r * 2, r * 2, 0, 'campus');
    ctx.restore();
    ctx.strokeStyle = NAVY;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(cx, cy, r + 14, 0, Math.PI * 2);
    ctx.stroke();
    // Vacancy disc overlapping the circle
    const discR = 92;
    const dx = cx + r * 0.78;
    const dy = cy + r * 0.72;
    ctx.save();
    ctx.shadowColor = 'rgba(234,88,12,0.45)';
    ctx.shadowBlur = 22;
    ctx.shadowOffsetY = 8;
    ctx.fillStyle = ORANGE;
    ctx.beginPath();
    ctx.arc(dx, dy, discR, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 4;
    ctx.setLineDash([8, 7]);
    ctx.beginPath();
    ctx.arc(dx, dy, discR - 12, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    const vacancy = (badge || '৪২০ পদ').split(/\s+/);
    text(vacancy[0] || '', dx, dy - 22, `800 46px "Anek Bangla", ${ui}`, '#FFFFFF', 'center');
    text(vacancy.slice(1).join(' ') || 'শূন্য পদ', dx, dy + 30, `700 24px ${ui}`, '#FFE8D6', 'center');

    const tx = Math.round(W * 0.6);
    headline(tx, Math.round(D * 0.2), W - tx - 48, 300, 'left', '#10233F', ORANGE);
    const checks = (rows.length ? rows : [
      { label: 'স্নাতক / সমমান পাস', value: '' },
      { label: 'বয়স সর্বোচ্চ ৩২ বছর', value: '' },
      { label: 'অনলাইনে আবেদন', value: '' },
      { label: 'সারা দেশে কর্মস্থল', value: '' },
    ]).slice(0, 4);
    let ly = Math.round(D * 0.585);
    checks.forEach((c) => {
      ctx.fillStyle = '#15803D';
      ctx.beginPath();
      ctx.arc(tx + 17, ly, 17, 0, Math.PI * 2);
      ctx.fill();
      text('✓', tx + 17, ly + 1, '800 22px Inter, sans-serif', '#FFFFFF', 'center');
      text(c.value ? `${c.label}: ${c.value}` : c.label, tx + 50, ly, `700 27px ${ui}`, '#24344D', 'left', W - tx - 98);
      ly += 62;
    });
    if (sub) pill(sub, 48, D - 128, NAVY, '#FFFFFF', `800 24px ${ui}`);
    footLine(D - 52, '#5B6B82', NAVY);
    credit(cx - r + 10, cy + r - 6);
    return done({ x: cx - r, y: cy - r, w: r * 2, h: r * 2 });
  }

  /* 5 · Eid calligraphy medallion — no photo, gold on emerald */
  if (variant === 'redo3_eid') {
    const EM = '#064E3B';
    const EM2 = '#032E22';
    const GOLD = '#E3B93E';
    const g = ctx.createRadialGradient(W / 2, D * 0.42, 80, W / 2, D * 0.42, W * 0.85);
    g.addColorStop(0, '#0A6B50');
    g.addColorStop(0.6, EM);
    g.addColorStop(1, EM2);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, D);
    // Geometric dot lattice
    ctx.fillStyle = 'rgba(227,185,62,0.16)';
    for (let gx = 60; gx < W; gx += 72)
      for (let gy = 60; gy < D; gy += 72) {
        ctx.save();
        ctx.translate(gx, gy);
        ctx.rotate(Math.PI / 4);
        ctx.fillRect(-4, -4, 8, 8);
        ctx.restore();
      }
    // Lanterns hanging from the top corners
    [110, W - 110].forEach((lx, side) => {
      const drop = side === 0 ? 150 : 205;
      ctx.strokeStyle = 'rgba(227,185,62,0.8)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(lx, 0);
      ctx.lineTo(lx, drop);
      ctx.stroke();
      ctx.save();
      const glow = ctx.createRadialGradient(lx, drop + 62, 4, lx, drop + 62, 95);
      glow.addColorStop(0, 'rgba(255,214,120,0.75)');
      glow.addColorStop(1, 'rgba(255,214,120,0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(lx, drop + 62, 95, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = GOLD;
      ctx.beginPath();
      ctx.moveTo(lx - 30, drop + 18);
      ctx.lineTo(lx + 30, drop + 18);
      ctx.lineTo(lx + 20, drop);
      ctx.lineTo(lx - 20, drop);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#F6D87C';
      roundRect(ctx, lx - 27, drop + 18, 54, 88, 16);
      ctx.fill();
      ctx.strokeStyle = '#9A7B1E';
      ctx.lineWidth = 2.5;
      roundRect(ctx, lx - 27, drop + 18, 54, 88, 16);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(lx, drop + 18);
      ctx.lineTo(lx, drop + 106);
      ctx.stroke();
      ctx.fillStyle = GOLD;
      ctx.beginPath();
      ctx.moveTo(lx - 18, drop + 106);
      ctx.lineTo(lx + 18, drop + 106);
      ctx.lineTo(lx, drop + 132);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    });
    logoAt(W / 2 - 130, 40, 44, false, false, true);

    const cx = W / 2;
    const cy = Math.round(D * 0.44);
    const R = Math.round(W * 0.34);
    // Scalloped medallion rings
    for (let i = 0; i < 36; i++) {
      const a = (i / 36) * Math.PI * 2;
      ctx.fillStyle = 'rgba(227,185,62,0.85)';
      ctx.beginPath();
      ctx.arc(cx + Math.cos(a) * (R + 26), cy + Math.sin(a) * (R + 26), 7, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = GOLD;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(cx, cy, R + 8, 0, Math.PI * 2);
    ctx.stroke();
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(cx, cy, R - 14, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = 'rgba(3,46,34,0.55)';
    ctx.beginPath();
    ctx.arc(cx, cy, R - 14, 0, Math.PI * 2);
    ctx.fill();
    // Crescent above the greeting
    ctx.save();
    ctx.fillStyle = GOLD;
    ctx.beginPath();
    ctx.arc(cx, cy - R * 0.52, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#064E3B';
    ctx.beginPath();
    ctx.arc(cx + 15, cy - R * 0.52 - 9, 28, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    const greeting = cat || 'ঈদ মোবারক';
    ctx.save();
    ctx.font = `400 ${Math.round(R * 0.42)}px "Galada", ${ui}`;
    const gw = ctx.measureText(greeting).width;
    if (gw > (R - 30) * 2) ctx.font = `400 ${Math.round(((R - 30) * 2 / gw) * R * 0.42)}px "Galada", ${ui}`;
    ctx.fillStyle = '#F6D87C';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.shadowColor = 'rgba(0,0,0,0.35)';
    ctx.shadowBlur = 10;
    ctx.shadowOffsetY = 4;
    ctx.fillText(greeting, cx, cy + R * 0.08);
    ctx.restore();
    if (sub) {
      const lines = wrapPlainLines(ctx, sub, (R - 46) * 2).slice(0, 2);
      ctx.font = `600 25px ${ui}`;
      lines.forEach((ln, i) =>
        text(ln, cx, cy + R * 0.42 + i * 34, `600 25px ${ui}`, 'rgba(246,216,124,0.92)', 'center')
      );
    }
    headline(90, D - 232, W - 180, 150, 'center', '#FFFFFF', '#F6D87C');
    footLine(D - 52, 'rgba(255,255,255,0.75)', GOLD);
    return done({ x: cx - R, y: cy - R, w: R * 2, h: R * 2 });
  }

  /* 6 · Election ballot-box hero — flag green, red disc, illustrated box */
  if (variant === 'redo3_ballot') {
    const GREEN = '#006A4E';
    const RED = '#F42A41';
    ctx.fillStyle = GREEN;
    ctx.fillRect(0, 0, W, D);
    overlayPaperGrain(ctx, s, 0, 0, W, D);
    // Red disc offset behind the hero (flag echo, not centred)
    ctx.fillStyle = RED;
    ctx.beginPath();
    ctx.arc(W * 0.68, D * 0.4, W * 0.34, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.14)';
    ctx.beginPath();
    ctx.arc(W * 0.68, D * 0.4, W * 0.38, 0, Math.PI * 2);
    ctx.fill();

    logoAt(44, 36, 46, false, false, true);
    dateAt(W - 44, 58, 'rgba(255,255,255,0.92)');
    pill(cat || 'নির্বাচন', 48, 112, '#FFFFFF', GREEN);

    // Ballot box illustration, centre stage
    const bx = W * 0.24;
    const bw = W * 0.52;
    const by = D * 0.46;
    const bh = D * 0.3;
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.35)';
    ctx.shadowBlur = 30;
    ctx.shadowOffsetY = 14;
    // Ballot paper sliding into the slot
    ctx.translate(W / 2, by - 118);
    ctx.rotate(-0.06);
    ctx.fillStyle = '#FFFDF4';
    roundRect(ctx, -118, -128, 236, 196, 8);
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.fillStyle = GREEN;
    ctx.fillRect(-88, -96, 176, 16);
    ctx.fillStyle = 'rgba(0,106,78,0.45)';
    [-58, -24, 10].forEach((ly) => ctx.fillRect(-88, ly, 132, 11));
    // Tick in a box on the ballot
    ctx.strokeStyle = RED;
    ctx.lineWidth = 6;
    ctx.strokeRect(52, -6, 44, 44);
    ctx.beginPath();
    ctx.moveTo(60, 16);
    ctx.lineTo(72, 30);
    ctx.lineTo(92, 2);
    ctx.stroke();
    ctx.restore();
    // Box body (front + side for depth)
    ctx.fillStyle = '#0B7A5C';
    ctx.beginPath();
    ctx.moveTo(bx + bw, by);
    ctx.lineTo(bx + bw + 54, by - 42);
    ctx.lineTo(bx + bw + 54, by + bh - 42);
    ctx.lineTo(bx + bw, by + bh);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#E8F3EE';
    roundRect(ctx, bx, by, bw, bh, 14);
    ctx.fill();
    ctx.fillStyle = '#0B7A5C';
    ctx.beginPath();
    ctx.moveTo(bx, by + 14);
    ctx.lineTo(bx + 54, by - 28);
    ctx.lineTo(bx + bw + 54, by - 28);
    ctx.lineTo(bx + bw, by + 14);
    ctx.closePath();
    ctx.fill();
    // Slot
    ctx.fillStyle = '#04382A';
    roundRect(ctx, W / 2 - 150, by - 16, 300, 20, 10);
    ctx.fill();
    // Label plate on the box front
    ctx.strokeStyle = GREEN;
    ctx.lineWidth = 3;
    roundRect(ctx, bx + 56, by + bh * 0.3, bw - 112, bh * 0.42, 12);
    ctx.stroke();
    text('ব্যালট বাক্স', W / 2 + 10, by + bh * 0.45, `800 42px "Baloo Da 2", ${ui}`, GREEN, 'center');
    text('আপনার ভোট, আপনার অধিকার', W / 2 + 10, by + bh * 0.45 + 48, `600 24px ${ui}`, '#3E6B5C', 'center');

    headline(64, D - 268, W - 128, 180, 'center', '#FFFFFF', '#FDE047');
    footLine(D - 52, 'rgba(255,255,255,0.8)', '#FDE047');
    return done({ x: bx, y: by - 240, w: bw + 54, h: bh + 240 });
  }

  /* 7 · Sports scorebug + fact bullets — broadcast chips, black panel, white facts */
  if (variant === 'redo3_scorebug') {
    const photoH = Math.round(D * 0.44);
    drawPhotoArea(ctx, rc, 0, 0, W, photoH, 0, 'crowd');
    const scrim = ctx.createLinearGradient(0, 0, 0, 150);
    scrim.addColorStop(0, 'rgba(0,0,0,0.62)');
    scrim.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = scrim;
    ctx.fillRect(0, 0, W, 150);
    logoAt(40, 32, 44, false, false, true);
    pill('● LIVE', W - 40, 34, '#D92638', '#FFFFFF', `800 22px ${ui}`, 'right');
    // Scorebug chips bottom-left of the photo
    const scores = rows.filter((r) => (r.value || '').trim()).slice(0, 2);
    const bug = scores.length ? scores : [
      { label: 'বাংলাদেশ', value: '২৪৮/৬' },
      { label: 'প্রতিপক্ষ', value: '২২১/১০' },
    ];
    let bugY = photoH - 150;
    bug.forEach((r, i) => {
      ctx.save();
      ctx.font = `800 27px ${ui}`;
      const lw = ctx.measureText(r.label).width;
      ctx.font = `800 30px "Anek Bangla", ${ui}`;
      const vw = ctx.measureText(r.value).width;
      const totalW = lw + vw + 118;
      ctx.fillStyle = i === 0 ? '#0B5D3B' : 'rgba(10,14,20,0.88)';
      ctx.beginPath();
      ctx.moveTo(0, bugY);
      ctx.lineTo(totalW, bugY);
      ctx.lineTo(totalW - 22, bugY + 58);
      ctx.lineTo(0, bugY + 58);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#FACC15';
      ctx.fillRect(0, bugY, 10, 58);
      ctx.restore();
      text(r.label, 30, bugY + 30, `800 27px ${ui}`, '#FFFFFF');
      text(r.value, 30 + lw + 34, bugY + 30, `800 30px "Anek Bangla", ${ui}`, '#FDE047');
      bugY += 66;
    });
    credit(W - 36, photoH - 16);

    const panelH = Math.round(D * 0.225);
    ctx.fillStyle = '#0A0C10';
    ctx.fillRect(0, photoH, W, panelH);
    ctx.fillStyle = '#D92638';
    ctx.fillRect(0, photoH, W, 6);
    pill(cat || 'খেলাধুলা', 48, photoH + 34, '#D92638', '#FFFFFF');
    headline(52, photoH + 104, W - 104, panelH - 124, 'left', '#FFFFFF', '#FDE047');

    const factsY = photoH + panelH;
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, factsY, W, D - factsY);
    const facts = rows.filter((r) => !(r.value || '').trim()).slice(0, 4);
    const factList = facts.length ? facts.map((r) => r.label) : [
      'শেষ ওভারে জয়ের জন্য দরকার ছিল ১৪ রান',
      'অধিনায়কের অপরাজিত ৮৩ রানের ইনিংস',
      'সিরিজে ২-১ ব্যবধানে এগিয়ে টাইগাররা',
    ];
    text('ম্যাচের মূল তথ্য', 52, factsY + 52, `800 28px ${ui}`, '#0B5D3B');
    ctx.fillStyle = '#FACC15';
    ctx.fillRect(52, factsY + 76, 72, 5);
    let fy = factsY + 128;
    factList.forEach((f) => {
      ctx.fillStyle = '#D92638';
      ctx.save();
      ctx.translate(66, fy);
      ctx.rotate(Math.PI / 4);
      ctx.fillRect(-7, -7, 14, 14);
      ctx.restore();
      const lines = wrapPlainLines(ctx, f, W - 170).slice(0, 2);
      ctx.font = `600 27px ${ui}`;
      lines.forEach((ln, i) => text(ln, 100, fy + i * 36, `600 27px ${ui}`, '#1F2937'));
      fy += Math.max(56, lines.length * 36 + 22);
    });
    footLine(D - 48, '#6B7280', '#0B5D3B');
    return done({ x: 0, y: 0, w: W, h: photoH }, photoH);
  }

  /* 8 · Social-collage backdrop — dimmed post rectangles, slanted red panel */
  if (variant === 'redo3_collage') {
    ctx.fillStyle = '#1B1E26';
    ctx.fillRect(0, 0, W, D);
    // Collage of post-like cards, deterministic layout
    const cards: [number, number, number, number, number][] = [
      [-40, 30, 430, 300, -4], [330, -30, 470, 270, 3], [730, 50, 420, 320, -2],
      [-70, 380, 460, 310, 2], [360, 300, 430, 290, -3], [760, 420, 430, 300, 4],
      [-30, 730, 440, 300, 3], [380, 640, 460, 320, -2], [790, 760, 420, 300, 2],
      [60, 1050, 470, 300, -3], [560, 1010, 480, 320, 3],
    ];
    cards.forEach(([x, y, w, h, rot], i) => {
      ctx.save();
      ctx.translate(x + w / 2, y + h / 2);
      ctx.rotate((rot * Math.PI) / 180);
      ctx.fillStyle = i % 3 === 0 ? '#2A2F3D' : i % 3 === 1 ? '#232833' : '#2E3444';
      roundRect(ctx, -w / 2, -h / 2, w, h, 18);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.16)';
      ctx.beginPath();
      ctx.arc(-w / 2 + 44, -h / 2 + 44, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(-w / 2 + 80, -h / 2 + 30, w * 0.42, 14);
      ctx.fillStyle = 'rgba(255,255,255,0.1)';
      ctx.fillRect(-w / 2 + 80, -h / 2 + 54, w * 0.28, 11);
      [0, 1, 2].forEach((ln) =>
        ctx.fillRect(-w / 2 + 30, -h / 2 + 96 + ln * 30, w - 60 - (ln === 2 ? w * 0.3 : 0), 13)
      );
      ctx.fillStyle = 'rgba(255,255,255,0.07)';
      roundRect(ctx, -w / 2 + 30, h / 2 - 86, w - 60, 58, 10);
      ctx.fill();
      ctx.restore();
    });
    ctx.fillStyle = 'rgba(10,12,18,0.52)';
    ctx.fillRect(0, 0, W, D);

    logoAt(44, 36, 46, false, false, true);
    dateAt(W - 44, 58, 'rgba(255,255,255,0.9)');

    // Portrait silhouette front-right
    const pw = Math.round(W * 0.52);
    const ph = Math.round(D * 0.52);
    const px = W - pw - 36;
    const py = Math.round(D * 0.14);
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.55)';
    ctx.shadowBlur = 34;
    ctx.shadowOffsetY = 14;
    roundRect(ctx, px, py, pw, ph, 22);
    ctx.fillStyle = '#11141C';
    ctx.fill();
    ctx.restore();
    ctx.save();
    roundRect(ctx, px, py, pw, ph, 22);
    ctx.clip();
    drawPhotoArea(ctx, rc, px, py, pw, ph, 0, 'portrait');
    ctx.restore();
    ctx.strokeStyle = 'rgba(255,255,255,0.5)';
    ctx.lineWidth = 2.5;
    roundRect(ctx, px, py, pw, ph, 22);
    ctx.stroke();
    credit(px + pw - 18, py + ph - 14);

    // Slanted red headline panel, lower-left
    const panelY = Math.round(D * 0.6);
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(0, panelY + 56);
    ctx.lineTo(W * 0.88, panelY);
    ctx.lineTo(W * 0.8, D - 96);
    ctx.lineTo(0, D - 40);
    ctx.closePath();
    const rg = ctx.createLinearGradient(0, panelY, W, D);
    rg.addColorStop(0, '#C81E1E');
    rg.addColorStop(1, '#7F1020');
    ctx.fillStyle = rg;
    ctx.fill();
    ctx.restore();
    pill(cat || 'নাগরিক সংবাদ', 52, panelY + 66, '#FFFFFF', '#B91C1C');
    headline(52, panelY + 140, W * 0.74, D - panelY - 250, 'left', '#FFFFFF', '#FDE047');
    footLine(D - 48, 'rgba(255,255,255,0.85)', '#FDE047');
    return done({ x: px, y: py, w: pw, h: ph });
  }

  /* 9 · Circular medallion portrait — pale arc, centred quote */
  if (variant === 'redo3_medallion') {
    const BG = '#F3EDE2';
    const PLUM = '#5B2144';
    ctx.fillStyle = BG;
    ctx.fillRect(0, 0, W, D);
    overlayPaperGrain(ctx, s, 0, 0, W, D);
    // Pale arc sweep behind the medallion
    ctx.fillStyle = '#E7D8C4';
    ctx.beginPath();
    ctx.arc(W / 2, -D * 0.18, W * 0.72, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = hexToRgba(PLUM, 0.35);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(W / 2, -D * 0.18, W * 0.72 - 26, 0, Math.PI * 2);
    ctx.stroke();

    logoAt(44, 36, 44, true);
    dateAt(W - 44, 56, '#8A7A66');

    const cx = W / 2;
    const cy = Math.round(D * 0.3);
    const r = Math.round(W * 0.235);
    ctx.save();
    ctx.shadowColor = 'rgba(91,33,68,0.32)';
    ctx.shadowBlur = 30;
    ctx.shadowOffsetY = 12;
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(cx, cy, r + 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.clip();
    drawPhotoArea(ctx, rc, cx - r, cy - r, r * 2, r * 2, 0, 'portrait');
    ctx.restore();
    ctx.strokeStyle = PLUM;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(cx, cy, r + 16, 0, Math.PI * 2);
    ctx.stroke();
    // Small quote disc on the ring
    ctx.fillStyle = PLUM;
    ctx.beginPath();
    ctx.arc(cx + r * 0.82, cy + r * 0.82, 40, 0, Math.PI * 2);
    ctx.fill();
    text('“', cx + r * 0.82, cy + r * 0.82 + 12, '800 52px Georgia, serif', '#F3EDE2', 'center');

    headline(90, cy + r + 64, W - 180, 300, 'center', '#2A1A22', PLUM);
    // Pill strip: name + role
    const name = sub || 'অতিথি';
    ctx.font = `800 26px ${ui}`;
    const nw = ctx.measureText(name).width;
    ctx.font = `700 23px ${ui}`;
    const rw = cat ? ctx.measureText(cat).width + 44 : 0;
    const stripW = nw + rw + 76;
    const sx = (W - stripW) / 2;
    const sy = D - 168;
    ctx.fillStyle = '#FFFFFF';
    roundRect(ctx, sx, sy, stripW, 62, 31);
    ctx.fill();
    ctx.strokeStyle = hexToRgba(PLUM, 0.4);
    ctx.lineWidth = 1.8;
    roundRect(ctx, sx, sy, stripW, 62, 31);
    ctx.stroke();
    text(name, sx + 34, sy + 32, `800 26px ${ui}`, '#2A1A22');
    if (cat) pill(cat, sx + stripW - 12, sy + 10, PLUM, '#FFFFFF', `700 23px ${ui}`, 'right');
    footLine(D - 52, '#8A7A66', PLUM);
    return done({ x: cx - r, y: cy - r, w: r * 2, h: r * 2 });
  }

  /* 10 · Text-first reverse — deep maroon text block top, photo bottom */
  if (variant === 'redo3_reverse') {
    const MAROON = '#4A0E18';
    const blockH = Math.round(D * 0.54);
    const g = ctx.createLinearGradient(0, 0, W, blockH);
    g.addColorStop(0, '#5C1220');
    g.addColorStop(1, MAROON);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, blockH);
    overlayPaperGrain(ctx, s, 0, 0, W, blockH);
    // Oversized ghost ampersand-style numeral for texture
    text('§', W - 70, blockH * 0.52, `800 ${Math.round(blockH * 0.72)}px Georgia, serif`, 'rgba(253,224,71,0.1)', 'center');

    logoAt(44, 34, 44, false, false, true);
    dateAt(W - 44, 56, 'rgba(255,255,255,0.85)');
    pill(cat || 'বাজার বিশ্লেষণ', 48, 104, '#FDE047', '#4A0E18');
    headline(52, 176, W - 104, blockH - 300, 'left', '#FDE047', '#FFFFFF');
    if (sub) {
      ctx.fillStyle = 'rgba(253,224,71,0.65)';
      ctx.fillRect(52, blockH - 118, 64, 4);
      const lines = wrapPlainLines(ctx, sub, W - 160).slice(0, 2);
      ctx.font = `600 26px ${ui}`;
      lines.forEach((ln, i) =>
        text(ln, 52, blockH - 78 + i * 38, `600 26px ${ui}`, 'rgba(255,255,255,0.92)')
      );
    }
    const photoY = blockH;
    drawPhotoArea(ctx, rc, 0, photoY, W, D - photoY, 0, 'street');
    ctx.fillStyle = '#FDE047';
    ctx.fillRect(0, photoY, W, 6);
    credit(36, D - 18);
    if (isElementActive(s, 'footerCta') && (s.footerCta || '').trim())
      pill(s.footerCta.trim(), W - 40, D - 74, 'rgba(10,10,12,0.78)', '#FFFFFF', `800 22px ${ui}`, 'right');
    return done({ x: 0, y: photoY, w: W, h: D - photoY }, photoY);
  }

  /* 11 · Statement card — big text on white, attribution rule, photo strip */
  if (variant === 'redo3_statement') {
    const INK = '#16181D';
    const BLUE = '#1D4ED8';
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, W, D);
    overlayPaperGrain(ctx, s, 0, 0, W, D);
    ctx.fillStyle = BLUE;
    ctx.fillRect(0, 0, 16, D);
    logoAt(56, 38, 44, true);
    dateAt(W - 48, 58, '#6B7280');
    text('“', 52, 196, '800 130px Georgia, serif', hexToRgba(BLUE, 0.22));
    headline(64, 238, W - 128, Math.round(D * 0.42), 'left', INK, BLUE);

    const attrY = Math.round(D * 0.6);
    ctx.strokeStyle = 'rgba(22,24,29,0.3)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(64, attrY);
    ctx.lineTo(W - 64, attrY);
    ctx.stroke();
    ctx.fillStyle = BLUE;
    ctx.fillRect(64, attrY - 2, 84, 5);
    if (sub) text(sub, 64, attrY + 44, `800 28px ${ui}`, INK, 'left', W - 300);
    if (cat) pill(cat, W - 64, attrY + 22, '#EEF2FF', BLUE, `800 22px ${ui}`, 'right');

    const stripY = Math.round(D * 0.72);
    drawPhotoArea(ctx, rc, 64, stripY, W - 128, D - stripY - 64, 10, 'crowd');
    credit(84, D - 82);
    footLine(D - 36, '#6B7280', BLUE);
    return done({ x: 64, y: stripY, w: W - 128, h: D - stripY - 64 });
  }

  /* 12 · National-day ribbon frame — flag ribbons, date disc on the corner */
  if (variant === 'redo3_ribbon') {
    const CREAM = '#FBF6EA';
    const GREEN = '#006A4E';
    const RED = '#D92638';
    ctx.fillStyle = CREAM;
    ctx.fillRect(0, 0, W, D);
    overlayPaperGrain(ctx, s, 0, 0, W, D);
    // Ribbon strips: alternating green/red diagonal weave, top + bottom
    const ribbon = (y: number, h: number) => {
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, y, W, h);
      ctx.clip();
      ctx.fillStyle = GREEN;
      ctx.fillRect(0, y, W, h);
      ctx.fillStyle = RED;
      for (let x = -h; x < W + h; x += 64) {
        ctx.beginPath();
        ctx.moveTo(x, y + h);
        ctx.lineTo(x + 32, y);
        ctx.lineTo(x + 64, y);
        ctx.lineTo(x + 32, y + h);
        ctx.closePath();
        ctx.fill();
      }
      ctx.fillStyle = 'rgba(255,255,255,0.16)';
      ctx.fillRect(0, y, W, 4);
      ctx.restore();
    };
    ribbon(0, 54);
    ribbon(D - 54, 54);

    logoAt(48, 84, 44, true);
    dateAt(W - 48, 104, '#7A6A52');
    pill(cat || 'বিজয় দিবস', W / 2, 158, GREEN, '#FFFFFF', `800 24px ${ui}`, 'center');

    // Photo framed centre, red disc date overlapping its top-right corner
    const px = 72;
    const py = Math.round(D * 0.24);
    const pw = W - 144;
    const ph = Math.round(D * 0.38);
    ctx.save();
    ctx.shadowColor = 'rgba(60,40,10,0.3)';
    ctx.shadowBlur = 26;
    ctx.shadowOffsetY = 10;
    ctx.fillStyle = '#FFFFFF';
    roundRect(ctx, px - 12, py - 12, pw + 24, ph + 24, 14);
    ctx.fill();
    ctx.restore();
    drawPhotoArea(ctx, rc, px, py, pw, ph, 8, 'crowd');
    credit(px + 18, py + ph - 14);
    const discR = 96;
    const dcx = px + pw - 26;
    const dcy = py - 6;
    ctx.save();
    ctx.shadowColor = 'rgba(217,38,56,0.45)';
    ctx.shadowBlur = 22;
    ctx.shadowOffsetY = 8;
    ctx.fillStyle = RED;
    ctx.beginPath();
    ctx.arc(dcx, dcy, discR, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 4;
    ctx.setLineDash([9, 7]);
    ctx.beginPath();
    ctx.arc(dcx, dcy, discR - 13, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    const discLines = wrapPlainLines(ctx, badge || '১৬ ডিসেম্বর', discR * 1.5).slice(0, 2);
    ctx.font = `800 34px "Baloo Da 2", ${ui}`;
    discLines.forEach((ln, i) =>
      text(ln, dcx, dcy + (i - (discLines.length - 1) / 2) * 42, `800 34px "Baloo Da 2", ${ui}`, '#FFFFFF', 'center')
    );

    headline(80, py + ph + 56, W - 160, 220, 'center', '#1E2A22', RED);
    if (sub) text(sub, W / 2, D - 118, `600 24px ${ui}`, '#7A6A52', 'center', W - 160);
    footLine(D - 82, '#7A6A52', GREEN);
    return done({ x: px, y: py, w: pw, h: ph });
  }

  return null;
}
