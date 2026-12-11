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
   Redo batch 5 — twelve more bespoke layouts (polaroid, film strip, big
   number, timeline, before/after, map pin, newspaper column, retro poster,
   gradient glass, cricket scorecard, recipe, admission). Each is keyed on
   its exact designVariant, so sibling presets keep the old mould. Every card
   carries the bottom advertisement bar (renderer sponsor dock); no side
   rails. Reference ideas only — nothing copied.
   ============================================================================ */

export function renderRedo5(
  ctx: CanvasRenderingContext2D,
  rc: RenderContext
): ProTemplateResult | null {
  const { s, W, deckBottom: D, dateText } = rc;
  const variant = s.designVariant || '';
  if (!variant.startsWith('redo5_')) return null;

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

  /* 1 · Polaroid press — tilted print on a warm desk, tape + caption */
  if (variant === 'redo5_polaroid') {
    ctx.fillStyle = '#E7D9BE';
    ctx.fillRect(0, 0, W, D);
    // Desk wood lines + soft vignette
    ctx.strokeStyle = 'rgba(146,110,64,0.16)';
    ctx.lineWidth = 3;
    for (let y = 90; y < D; y += 118) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.bezierCurveTo(W * 0.3, y + 14, W * 0.7, y - 12, W, y + 6);
      ctx.stroke();
    }
    overlayPaperGrain(ctx, s, 0, 0, W, D);
    logoAt(48, 38, 44, true);
    dateAt(W - 48, 60, '#7A5C33');
    if (cat) pill(cat, 48, 104, '#B45309', '#FFF7E6');

    const pw = 780;
    const ph = 748;
    const px = (W - pw) / 2;
    const py = 168;
    ctx.save();
    ctx.translate(W / 2, py + ph / 2);
    ctx.rotate((-2.1 * Math.PI) / 180);
    ctx.translate(-W / 2, -(py + ph / 2));
    ctx.save();
    ctx.shadowColor = 'rgba(80,54,20,0.38)';
    ctx.shadowBlur = 34;
    ctx.shadowOffsetY = 16;
    ctx.fillStyle = '#FFFDF7';
    ctx.fillRect(px, py, pw, ph);
    ctx.restore();
    drawPhotoArea(ctx, rc, px + 34, py + 34, pw - 68, 548, 2, 'street');
    credit(px + 50, py + 548);
    // Handwritten-feel caption in the polaroid's deep bottom margin
    if (sub)
      text(sub, W / 2, py + ph - 78, `400 37px Galada, ${ui}`, '#4A3826', 'center', pw - 120);
    text('— এলাকালেন্স ডেস্ক', W / 2, py + ph - 34, `600 20px ${ui}`, '#9A7B52', 'center');
    // Tape strip over the top edge
    ctx.save();
    ctx.translate(W / 2, py - 6);
    ctx.rotate((-4 * Math.PI) / 180);
    ctx.fillStyle = 'rgba(238,205,140,0.82)';
    ctx.fillRect(-118, -24, 236, 48);
    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    ctx.fillRect(-118, -24, 236, 12);
    ctx.restore();
    ctx.restore();

    headline(80, py + ph + 44, W - 160, 190, 'center', '#33241A', '#B45309');
    footLine(D - 46, '#7A5C33', '#B45309');
    return done({ x: px + 34, y: py + 34, w: pw - 68, h: 548 });
  }

  /* 2 · Film strip — sprocketed strip of frames, cinema-dark text side */
  if (variant === 'redo5_film') {
    const g = ctx.createLinearGradient(0, 0, W, D);
    g.addColorStop(0, '#17171D');
    g.addColorStop(1, '#0A0A0E');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, D);
    // Strip
    const sx = 34;
    const sw = 402;
    ctx.fillStyle = '#050506';
    ctx.fillRect(sx, 0, sw, D);
    ctx.strokeStyle = 'rgba(255,255,255,0.16)';
    ctx.lineWidth = 2;
    ctx.strokeRect(sx, -2, sw, D + 4);
    // Sprocket holes
    ctx.fillStyle = '#E8E4DA';
    for (let y = 26; y < D - 30; y += 66) {
      roundRect(ctx, sx + 14, y, 26, 38, 7);
      ctx.fill();
      roundRect(ctx, sx + sw - 40, y, 26, 38, 7);
      ctx.fill();
    }
    const scenes = ['night', 'crowd', 'street'] as const;
    const frameH = Math.round((D - 240) / 3);
    scenes.forEach((scene, i) => {
      const fy = 84 + i * (frameH + 36);
      drawPhotoArea(ctx, rc, sx + 56, fy, sw - 112, frameH, 4, scene);
      text(
        `${String(i + 1).padStart(2, '0')}A`,
        sx + sw - 58,
        fy + frameH + 19,
        '700 17px Inter, sans-serif',
        'rgba(232,228,218,0.55)',
        'right'
      );
    });
    credit(sx + 66, 84 + frameH - 14);

    const tx = sx + sw + 52;
    const tw = W - tx - 48;
    logoAt(tx, 52, 46, false, false, true);
    dateAt(W - 48, 74, 'rgba(232,228,218,0.75)');
    pill(badge || 'শর্টস / রিলস', tx, 140, '#D92638', '#FFFFFF');
    if (cat) text(cat, tx, 226, `800 25px ${ui}`, '#F5C518');
    headline(tx, 262, tw, 430, 'left', '#FFFFFF', '#F5C518');
    if (sub) {
      ctx.font = `600 25px ${ui}`;
      wrapPlainLines(ctx, sub, tw)
        .slice(0, 2)
        .forEach((ln, i) => text(ln, tx, 726 + i * 38, `600 25px ${ui}`, 'rgba(232,228,218,0.82)'));
    }
    // Meta stack from info rows
    const meta = (rows.length
      ? rows
      : [
          { label: 'সময়কাল', value: '৬০ সেকেন্ড' },
          { label: 'বিষয়', value: 'অর্থনীতি ও বাজার' },
          { label: 'প্রকাশ', value: 'প্রতিদিন সকাল ৮টা' },
        ]
    ).slice(0, 3);
    let my = 856;
    meta.forEach((r) => {
      ctx.strokeStyle = 'rgba(255,255,255,0.16)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(tx, my - 34);
      ctx.lineTo(tx + tw, my - 34);
      ctx.stroke();
      text(r.label, tx, my, `700 22px ${ui}`, 'rgba(232,228,218,0.6)', 'left', tw * 0.42);
      text(r.value, tx + tw, my, `800 27px ${ui}`, '#FFFFFF', 'right', tw * 0.58);
      my += 86;
    });
    // Play disc + CTA
    const playY = D - 196;
    ctx.fillStyle = '#D92638';
    ctx.beginPath();
    ctx.arc(tx + 44, playY, 44, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.moveTo(tx + 32, playY - 20);
    ctx.lineTo(tx + 32, playY + 20);
    ctx.lineTo(tx + 66, playY);
    ctx.closePath();
    ctx.fill();
    if (isElementActive(s, 'footerCta') && (s.footerCta || '').trim())
      text(s.footerCta.trim(), tx + 112, playY, `800 30px ${ui}`, '#FFFFFF', 'left', tw - 120);
    if (isElementActive(s, 'domain') && (s.domainText || '').trim())
      text(s.domainText.trim(), tx, D - 62, '800 22px Inter, sans-serif', 'rgba(232,228,218,0.65)');
    return done({ x: sx + 56, y: 84, w: sw - 112, h: frameH });
  }

  /* 3 · Big-number stat — one giant numeral, restrained two-colour system */
  if (variant === 'redo5_bignum') {
    const INK = '#123332';
    const TEAL = '#0F766E';
    ctx.fillStyle = '#F4F1EA';
    ctx.fillRect(0, 0, W, D);
    overlayPaperGrain(ctx, s, 0, 0, W, D);
    // Faint donut ring behind the numeral
    ctx.strokeStyle = hexToRgba(TEAL, 0.16);
    ctx.lineWidth = 54;
    ctx.beginPath();
    ctx.arc(W * 0.72, 330, 218, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = hexToRgba(TEAL, 0.85);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(W * 0.72, 330, 218, -Math.PI / 2, -Math.PI / 2 + Math.PI * 0.5);
    ctx.stroke();
    ctx.lineCap = 'butt';

    logoAt(52, 42, 44, true);
    dateAt(W - 52, 64, '#5B6B6A');
    ctx.fillStyle = TEAL;
    ctx.fillRect(52, 122, 64, 6);
    text(cat || 'বাজেট বিশ্লেষণ', 52, 162, `800 27px ${ui}`, TEAL, 'left', W * 0.6);

    const numeral = badge || '২৫%';
    const numSize = numeral.length <= 4 ? 330 : numeral.length <= 6 ? 250 : 180;
    text(numeral, 44, 372, `800 ${numSize}px "Anek Bangla", ${ui}`, INK, 'left', W - 88);
    if (sub) text(sub, 56, 548, `700 27px ${ui}`, '#40514F', 'left', W - 112);
    headline(52, 588, W - 104, 150, 'left', INK, TEAL);

    const facts = (rows.length
      ? rows
      : [
          { label: 'নারী উদ্যোক্তা বরাদ্দ', value: 'মোট তহবিলের এক-চতুর্থাংশ' },
          { label: 'ঋণের সুদ', value: 'মাত্র ৪ শতাংশ' },
          { label: 'আবেদন শুরু', value: 'আগামী মাস থেকে' },
        ]
    ).slice(0, 3);
    let fy = D - 196;
    facts.forEach((r, i) => {
      ctx.fillStyle = TEAL;
      ctx.beginPath();
      ctx.arc(66, fy, 7, 0, Math.PI * 2);
      ctx.fill();
      text(r.label, 92, fy, `800 25px ${ui}`, INK, 'left', W * 0.44);
      text(r.value, W - 52, fy, `700 25px ${ui}`, '#40514F', 'right', W * 0.48);
      if (i < facts.length - 1) {
        ctx.strokeStyle = 'rgba(18,51,50,0.14)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(52, fy + 27);
        ctx.lineTo(W - 52, fy + 27);
        ctx.stroke();
      }
      fy += 54;
    });
    footLine(D - 40, '#5B6B6A', TEAL, 52);
    return done({ x: 52, y: 200, w: W - 104, h: 330 });
  }

  /* 4 · Timeline — dated events down a ruled spine */
  if (variant === 'redo5_timeline') {
    ctx.fillStyle = '#F7F3EA';
    ctx.fillRect(0, 0, W, D);
    overlayPaperGrain(ctx, s, 0, 0, W, D);
    logoAt(52, 40, 44, true);
    dateAt(W - 52, 62, '#8A7A5C');
    pill(cat || 'জাতীয়', 52, 106, '#7C2D12', '#FFF3E4');
    headline(52, 176, W - 104, 196, 'left', '#2A1D12', '#B44120');
    if (sub) text(sub, 52, 404, `600 25px ${ui}`, '#6B5638', 'left', W - 104);

    const events = (rows.length
      ? rows
      : [
          { label: '২০২৪', value: 'প্রকল্প অনুমোদন ও বরাদ্দ' },
          { label: '২০২৫', value: 'মাঠপর্যায়ে কাজ শুরু' },
          { label: '২০২৬', value: 'দ্বিতীয় ধাপের উদ্বোধন' },
          { label: '২০২৭', value: 'সারাদেশে সম্প্রসারণের লক্ষ্য' },
        ]
    ).slice(0, 4);
    const lineX = 252;
    const topY = 548;
    const rowH = Math.min(172, (D - topY - 110) / Math.max(1, events.length));
    ctx.strokeStyle = 'rgba(124,45,18,0.4)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(lineX, topY - 44);
    ctx.lineTo(lineX, topY + rowH * (events.length - 1) + 44);
    ctx.stroke();
    events.forEach((r, i) => {
      const ey = topY + i * rowH;
      const last = i === events.length - 1;
      text(
        r.label,
        lineX - 36,
        ey,
        `800 34px "Anek Bangla", ${ui}`,
        last ? '#B44120' : '#8A7A5C',
        'right',
        180
      );
      ctx.fillStyle = '#F7F3EA';
      ctx.beginPath();
      ctx.arc(lineX, ey, last ? 17 : 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#B44120';
      ctx.lineWidth = last ? 6 : 4;
      ctx.stroke();
      ctx.fillStyle = '#B44120';
      ctx.beginPath();
      ctx.arc(lineX, ey, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.font = `700 29px ${ui}`;
      wrapPlainLines(ctx, r.value, W - lineX - 110)
        .slice(0, 2)
        .forEach((ln, li) =>
          text(ln, lineX + 44, ey - 18 + li * 40, `700 29px ${ui}`, '#2A1D12')
        );
    });
    footLine(D - 48, '#8A7A5C', '#B44120', 52);
    return done({ x: lineX, y: topY - 60, w: W - lineX - 52, h: rowH * events.length });
  }

  /* 5 · Before / after — diagonal split, headline band on the seam */
  if (variant === 'redo5_beforeafter') {
    // AFTER (lower-right) first, then BEFORE (upper-left) over it
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(W, 0);
    ctx.lineTo(W, D);
    ctx.lineTo(0, D);
    ctx.closePath();
    ctx.clip();
    drawPhotoArea(ctx, rc, 0, 0, W, D, 0, 'street');
    ctx.restore();
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(W, 0);
    ctx.lineTo(0, D);
    ctx.closePath();
    ctx.clip();
    drawPhotoArea(ctx, rc, 0, 0, W, D, 0, 'skyline');
    ctx.fillStyle = 'rgba(96,88,76,0.52)';
    ctx.fillRect(0, 0, W, D);
    ctx.restore();
    // Seam line
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(W, 0);
    ctx.lineTo(0, D);
    ctx.stroke();

    // Logo plate top-left, date top-right on the seam's dark side
    ctx.fillStyle = 'rgba(20,26,22,0.72)';
    roundRect(ctx, 34, 32, 308, 76, 18);
    ctx.fill();
    logoAt(56, 48, 44, false, false, true);
    dateAt(W - 44, 58, '#FFFFFF');
    pill('আগে', 44, 140, '#4B4238', '#F3EAD8', `800 26px ${ui}`);
    pill('পরে', W - 44, D - 176, '#15803D', '#FFFFFF', `800 26px ${ui}`, 'right');

    // Headline band across the middle
    const bandY = Math.round(D * 0.4);
    const bandH = 252;
    ctx.fillStyle = 'rgba(18,38,28,0.93)';
    ctx.fillRect(0, bandY, W, bandH);
    ctx.fillStyle = '#F5C518';
    ctx.fillRect(0, bandY, W, 6);
    ctx.fillRect(0, bandY + bandH - 6, W, 6);
    if (cat) pill(cat, 52, bandY + 24, '#F5C518', '#1C1005', `800 21px ${ui}`);
    headline(52, bandY + 80, W - 104, bandH - 140, 'left', '#FFFFFF', '#F5C518');
    if (sub) text(sub, 52, bandY + bandH - 34, `700 24px ${ui}`, 'rgba(255,255,255,0.88)', 'left', W - 104);
    ctx.fillStyle = 'rgba(18,38,28,0.88)';
    roundRect(ctx, 36, D - 84, W - 72, 56, 16);
    ctx.fill();
    footLine(D - 56, '#FFFFFF', '#F5C518', 60);
    return done({ x: 0, y: 0, w: W, h: D }, bandY);
  }

  /* 6 · Map-pin local — stylised map ground, giant pin, area name */
  if (variant === 'redo5_mappin') {
    ctx.fillStyle = '#EDE6D2';
    ctx.fillRect(0, 0, W, D);
    // City blocks
    const blocks: [number, number, number, number, string][] = [
      [40, 300, 210, 130, '#E2D6B8'], [300, 270, 170, 110, '#DFE3C8'], [60, 470, 180, 120, '#DCE5CB'],
      [560, 250, 200, 120, '#E2D6B8'], [820, 300, 220, 140, '#DFE3C8'], [640, 470, 170, 110, '#E7DCC0'],
      [120, 640, 190, 100, '#E7DCC0'], [860, 500, 180, 120, '#DCE5CB'],
    ];
    blocks.forEach(([bx, by, bw, bh, col]) => {
      ctx.fillStyle = col;
      roundRect(ctx, bx, by, bw, bh, 14);
      ctx.fill();
    });
    // River sweeping through
    ctx.strokeStyle = '#9CC5C9';
    ctx.lineWidth = 74;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-40, D * 0.78);
    ctx.bezierCurveTo(W * 0.3, D * 0.62, W * 0.55, D * 0.86, W + 40, D * 0.66);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.5)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-40, D * 0.78);
    ctx.bezierCurveTo(W * 0.3, D * 0.62, W * 0.55, D * 0.86, W + 40, D * 0.66);
    ctx.stroke();
    ctx.lineCap = 'butt';
    // Roads: casing then white core
    const roads: [number, number, number, number][] = [
      [0, 440, W, 400], [270, 180, 330, D], [760, 160, 700, D], [0, 640, W, 600],
    ];
    roads.forEach(([x1, y1, x2, y2]) => {
      ctx.strokeStyle = '#C9BBA0';
      ctx.lineWidth = 34;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
      ctx.strokeStyle = '#FFFDF6';
      ctx.lineWidth = 26;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    });
    // Dashed route to the pin
    ctx.strokeStyle = '#C2410C';
    ctx.lineWidth = 6;
    ctx.setLineDash([16, 14]);
    ctx.beginPath();
    ctx.moveTo(90, D - 210);
    ctx.quadraticCurveTo(360, 560, 716, 452);
    ctx.stroke();
    ctx.setLineDash([]);
    overlayPaperGrain(ctx, s, 0, 0, W, D);

    logoAt(48, 38, 44, true);
    dateAt(W - 48, 60, '#7A6A4C');
    if (cat) pill(cat, 48, 104, '#C2410C', '#FFF7E6');
    headline(52, 176, W * 0.72, 150, 'left', '#33241A', '#C2410C');

    // Giant pin
    const pinX = 742;
    const pinY = 452;
    [150, 104].forEach((r, i) => {
      ctx.strokeStyle = `rgba(194,65,12,${0.28 - i * 0.1})`;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.ellipse(pinX, pinY + 118, r, r * 0.32, 0, 0, Math.PI * 2);
      ctx.stroke();
    });
    ctx.fillStyle = 'rgba(80,54,20,0.25)';
    ctx.beginPath();
    ctx.ellipse(pinX, pinY + 122, 74, 20, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.save();
    ctx.shadowColor = 'rgba(120,40,8,0.45)';
    ctx.shadowBlur = 24;
    ctx.shadowOffsetY = 12;
    ctx.fillStyle = '#C2410C';
    ctx.beginPath();
    ctx.moveTo(pinX, pinY + 124);
    ctx.bezierCurveTo(pinX - 96, pinY + 30, pinX - 88, pinY - 96, pinX, pinY - 96);
    ctx.bezierCurveTo(pinX + 88, pinY - 96, pinX + 96, pinY + 30, pinX, pinY + 124);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    ctx.fillStyle = '#FFF7E6';
    ctx.beginPath();
    ctx.arc(pinX, pinY - 22, 40, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#C2410C';
    ctx.beginPath();
    ctx.arc(pinX, pinY - 22, 17, 0, Math.PI * 2);
    ctx.fill();

    // Area name huge + info chips
    const area = badge || 'মিরপুর, ঢাকা';
    text(area, 52, D - 238, `800 92px "Baloo Da 2", ${ui}`, '#33241A', 'left', W - 104);
    const chips = (rows.length
      ? rows
      : [
          { label: 'ওয়ার্ড', value: '১২ নম্বর' },
          { label: 'জনসংখ্যা', value: 'প্রায় ৯ লাখ' },
          { label: 'নিকটস্থ সেবা', value: 'স্বাস্থ্য কমপ্লেক্স' },
        ]
    ).slice(0, 3);
    let chipX = 52;
    chips.forEach((r) => {
      chipX +=
        pill(`${r.label}: ${r.value}`, chipX, D - 168, 'rgba(255,253,246,0.92)', '#5C4632', `700 22px ${ui}`) + 14;
    });
    footLine(D - 52, '#7A6A4C', '#C2410C', 52);
    return done({ x: pinX - 120, y: pinY - 140, w: 240, h: 300 });
  }

  /* 7 · Newspaper column — two columns, drop cap, inset photo, all serif */
  if (variant === 'redo5_column') {
    const SERIF = `"Noto Serif Bengali", ${ui}`;
    ctx.fillStyle = '#FBF7EE';
    ctx.fillRect(0, 0, W, D);
    overlayPaperGrain(ctx, s, 0, 0, W, D);
    logoAt(52, 40, 42, true);
    dateAt(W - 52, 62, '#8A7A5C');
    ctx.fillStyle = '#2A1D12';
    ctx.fillRect(52, 108, W - 104, 4);
    ctx.fillRect(52, 118, W - 104, 1.6);
    text(
      cat || 'মতামত কলাম',
      W / 2,
      152,
      `800 24px ${SERIF}`,
      '#7C2D12',
      'center'
    );
    headline(90, 190, W - 180, 190, 'center', '#2A1D12', '#B44120');
    if (sub) text(sub, W / 2, 418, `italic 600 25px ${SERIF}`, '#6B5638', 'center', W - 200);
    ctx.fillStyle = '#2A1D12';
    ctx.fillRect(52, 452, W - 104, 1.6);

    const paras = (rows.length
      ? rows.map((r) => r.value || r.label)
      : [
          'সংবাদমাধ্যমের কাজ শুধু ঘটনা জানানো নয়, ঘটনার পেছনের কারণ ও প্রেক্ষাপট পাঠকের সামনে তুলে ধরা। সেই দায়িত্ব পালনে স্বাধীনতা যেমন জরুরি, তেমনি জরুরি তথ্যের সত্যতা যাচাই।',
          'একটি ভুল সংবাদ মুহূর্তে ছড়িয়ে পড়তে পারে, কিন্তু তার ক্ষতি পুষিয়ে ওঠা কঠিন। তাই প্রতিটি প্রতিবেদনে উৎস, প্রমাণ ও ভারসাম্য থাকা চাই।',
          'পাঠকের আস্থাই একটি সংবাদমাধ্যমের সবচেয়ে বড় সম্পদ। সেই আস্থা ধরে রাখতে হলে সংশোধনী প্রকাশেও দ্বিধা করা চলবে না।',
          'শেষ পর্যন্ত দায়িত্বশীল সাংবাদিকতাই গণতন্ত্রকে শক্তিশালী করে, আর পাঠককে করে সচেতন নাগরিক।',
        ]
    ).slice(0, 5);
    const colW = 452;
    const colX = [52, W - 52 - colW];
    const bodyTop = 492;
    const bodyBottom = D - 96;
    // Column rule
    ctx.strokeStyle = 'rgba(42,29,18,0.3)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(W / 2, bodyTop);
    ctx.lineTo(W / 2, bodyBottom);
    ctx.stroke();
    // Inset photo atop the right column
    drawPhotoArea(ctx, rc, colX[1], bodyTop, colW, 252, 2, 'campus');
    credit(colX[1] + 14, bodyTop + 238);
    text('ছবি: এলাকালেন্স ডেস্ক', colX[1], bodyTop + 282, `italic 600 20px ${SERIF}`, '#8A7A5C');

    const drawParas = (list: string[], x: number, startY: number, dropCap: boolean) => {
      let y = startY;
      list.forEach((para, pi) => {
        let rest = para;
        let indent = 0;
        if (dropCap && pi === 0 && para.length > 1) {
          const seg =
            typeof Intl !== 'undefined' && 'Segmenter' in Intl
              ? [...new Intl.Segmenter('bn', { granularity: 'grapheme' }).segment(para)][0]?.segment
              : para.charAt(0);
          const cap = seg || para.charAt(0);
          text(cap, x, y + 36, `800 88px ${SERIF}`, '#7C2D12');
          rest = para.slice(cap.length);
          indent = 86;
        }
        ctx.font = `500 27px ${SERIF}`;
        const lines = wrapPlainLines(ctx, rest, colW - indent);
        lines.forEach((ln, li) => {
          if (y > bodyBottom - 10) return;
          const lx = li < 3 && indent ? x + indent : x;
          if (li === 3 && indent) {
            // Re-wrap the remainder at full width once past the drop cap
            const tail = lines.slice(3).join(' ');
            wrapPlainLines(ctx, tail, colW).forEach((tl) => {
              if (y <= bodyBottom - 10) text(tl, x, y, `500 27px ${SERIF}`, '#3A2C1E');
              y += 44;
            });
            return;
          }
          if (li > 3 && indent) return;
          text(ln, lx, y, `500 27px ${SERIF}`, '#3A2C1E');
          y += 44;
        });
        y += 18;
      });
    };
    drawParas(paras.slice(0, 3), colX[0], bodyTop + 16, true);
    drawParas(paras.slice(3), colX[1], bodyTop + 330, false);
    ctx.fillStyle = '#2A1D12';
    ctx.fillRect(52, D - 78, W - 104, 1.6);
    footLine(D - 44, '#8A7A5C', '#7C2D12', 52);
    return done({ x: colX[1], y: bodyTop, w: colW, h: 252 });
  }

  /* 8 · Retro poster — sunburst rays, stacked type, stamp date disc */
  if (variant === 'redo5_retro') {
    ctx.fillStyle = '#F3E5C8';
    ctx.fillRect(0, 0, W, D);
    // Sunburst from behind the headline zone
    const cx = W / 2;
    const cy = 470;
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, W, D);
    ctx.clip();
    for (let i = 0; i < 24; i++) {
      if (i % 2) continue;
      const a1 = (i / 24) * Math.PI * 2;
      const a2 = ((i + 1) / 24) * Math.PI * 2;
      ctx.fillStyle = 'rgba(217,119,6,0.13)';
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(a1) * 1200, cy + Math.sin(a1) * 1200);
      ctx.lineTo(cx + Math.cos(a2) * 1200, cy + Math.sin(a2) * 1200);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
    overlayPaperGrain(ctx, s, 0, 0, W, D);
    // Double frame
    ctx.strokeStyle = '#9A3412';
    ctx.lineWidth = 5;
    ctx.strokeRect(30, 30, W - 60, D - 60);
    ctx.strokeStyle = '#0F766E';
    ctx.lineWidth = 2;
    ctx.strokeRect(46, 46, W - 92, D - 92);

    logoAt(72, 70, 44, true);
    // Stamp-like date disc, slightly rotated
    ctx.save();
    ctx.translate(W - 168, 150);
    ctx.rotate((9 * Math.PI) / 180);
    ctx.strokeStyle = '#9A3412';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, 0, 86, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([7, 6]);
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, 0, 72, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    text('এলাকালেন্স', 0, -34, `800 21px ${ui}`, '#9A3412', 'center');
    if (dateText) {
      ctx.font = `700 20px ${ui}`;
      wrapPlainLines(ctx, dateText, 128)
        .slice(0, 2)
        .forEach((ln, i) => text(ln, 0, 2 + i * 28, `700 20px ${ui}`, '#9A3412', 'center'));
    }
    ctx.restore();

    if (cat) pill(cat, W / 2, 196, '#0F766E', '#F3E5C8', `800 24px ${ui}`, 'center', 46);
    headline(110, 286, W - 220, 280, 'center', '#7C2D12', '#0F766E');
    // Ornamental divider
    ctx.strokeStyle = '#9A3412';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(W / 2 - 170, 612);
    ctx.lineTo(W / 2 - 26, 612);
    ctx.moveTo(W / 2 + 26, 612);
    ctx.lineTo(W / 2 + 170, 612);
    ctx.stroke();
    ctx.save();
    ctx.translate(W / 2, 612);
    ctx.rotate(Math.PI / 4);
    ctx.fillStyle = '#9A3412';
    ctx.fillRect(-9, -9, 18, 18);
    ctx.restore();
    if (sub) text(sub, W / 2, 662, `700 28px ${ui}`, '#5C4632', 'center', W - 220);
    // Framed photo
    const fw = 660;
    const fh = 348;
    const fx = (W - fw) / 2;
    const fy = 712;
    ctx.save();
    ctx.shadowColor = 'rgba(90,50,16,0.35)';
    ctx.shadowBlur = 26;
    ctx.shadowOffsetY = 12;
    ctx.fillStyle = '#FFFDF6';
    ctx.fillRect(fx - 14, fy - 14, fw + 28, fh + 28);
    ctx.restore();
    drawPhotoArea(ctx, rc, fx, fy, fw, fh, 2, 'hills');
    credit(fx + 16, fy + fh - 16);
    footLine(D - 52, '#8A6A44', '#9A3412', 72);
    return done({ x: fx, y: fy, w: fw, h: fh });
  }

  /* 9 · Gradient glass tech — mesh ground, frosted headline card */
  if (variant === 'redo5_glass') {
    const base = ctx.createLinearGradient(0, 0, W, D);
    base.addColorStop(0, '#312E81');
    base.addColorStop(0.5, '#0E7490');
    base.addColorStop(1, '#86198F');
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, W, D);
    const blob = (bx: number, by: number, r: number, color: string) => {
      const g = ctx.createRadialGradient(bx, by, 10, bx, by, r);
      g.addColorStop(0, color);
      g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = g;
      ctx.fillRect(bx - r, by - r, r * 2, r * 2);
    };
    blob(W * 0.14, D * 0.16, 430, 'rgba(56,189,248,0.75)');
    blob(W * 0.9, D * 0.34, 470, 'rgba(232,121,249,0.65)');
    blob(W * 0.3, D * 0.92, 520, 'rgba(45,212,191,0.6)');
    blob(W * 0.82, D * 0.98, 380, 'rgba(251,191,36,0.45)');
    // Dot grid
    ctx.fillStyle = 'rgba(255,255,255,0.16)';
    for (let gx = 54; gx < W; gx += 54)
      for (let gy = 54; gy < D; gy += 54) {
        ctx.beginPath();
        ctx.arc(gx, gy, 2.4, 0, Math.PI * 2);
        ctx.fill();
      }

    logoAt(52, 44, 46, false, false, true);
    dateAt(W - 52, 66, 'rgba(255,255,255,0.85)');
    if (cat) pill(cat, 52, 118, 'rgba(255,255,255,0.2)', '#FFFFFF');

    // Circular photo overlapping the glass card's top-right
    const pcx = W - 196;
    const pcy = 300;
    const pr = 128;
    ctx.save();
    ctx.shadowColor = 'rgba(10,10,40,0.45)';
    ctx.shadowBlur = 30;
    ctx.shadowOffsetY = 12;
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    ctx.beginPath();
    ctx.arc(pcx, pcy, pr + 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    ctx.save();
    ctx.beginPath();
    ctx.arc(pcx, pcy, pr, 0, Math.PI * 2);
    ctx.clip();
    drawPhotoArea(ctx, rc, pcx - pr, pcy - pr, pr * 2, pr * 2, 0, 'storm');
    ctx.restore();

    // Frosted glass card
    const gx = 64;
    const gy = 386;
    const gw = W - 128;
    const gh = D - gy - 150;
    ctx.save();
    ctx.shadowColor = 'rgba(10,10,40,0.4)';
    ctx.shadowBlur = 40;
    ctx.shadowOffsetY = 18;
    ctx.fillStyle = 'rgba(255,255,255,0.15)';
    roundRect(ctx, gx, gy, gw, gh, 38);
    ctx.fill();
    ctx.restore();
    ctx.strokeStyle = 'rgba(255,255,255,0.45)';
    ctx.lineWidth = 2;
    roundRect(ctx, gx, gy, gw, gh, 38);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.7)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(gx + 44, gy + 2);
    ctx.lineTo(gx + gw - 180, gy + 2);
    ctx.stroke();
    overlayPaperGrain(ctx, s, gx, gy, gw, gh);

    headline(gx + 52, gy + 56, gw - 104, 300, 'left', '#FFFFFF', '#FDE68A');
    if (sub) {
      ctx.font = `600 26px ${ui}`;
      wrapPlainLines(ctx, sub, gw - 104)
        .slice(0, 2)
        .forEach((ln, i) =>
          text(ln, gx + 52, gy + 396 + i * 40, `600 26px ${ui}`, 'rgba(255,255,255,0.88)')
        );
    }
    const chips = (rows.length
      ? rows
      : [
          { label: 'ভাষা', value: 'বাংলা ভয়েস' },
          { label: 'ব্যবহার', value: 'বিনামূল্যে' },
          { label: 'সেবা', value: 'প্রাথমিক স্বাস্থ্য' },
        ]
    ).slice(0, 3);
    let chipX = gx + 52;
    chips.forEach((r) => {
      chipX +=
        pill(
          `${r.label}: ${r.value}`,
          chipX,
          gy + gh - 84,
          'rgba(255,255,255,0.22)',
          '#FFFFFF',
          `700 22px ${ui}`
        ) + 14;
    });
    footLine(D - 52, 'rgba(255,255,255,0.85)', '#FDE68A', 52);
    return done({ x: pcx - pr, y: pcy - pr, w: pr * 2, h: pr * 2 });
  }

  /* 10 · Cricket scorecard — innings table under a photo header */
  if (variant === 'redo5_scorecard') {
    drawPhotoArea(ctx, rc, 0, 0, W, 340, 0, 'crowd');
    const shade = ctx.createLinearGradient(0, 0, 0, 340);
    shade.addColorStop(0, 'rgba(6,40,28,0.72)');
    shade.addColorStop(1, 'rgba(6,40,28,0.94)');
    ctx.fillStyle = shade;
    ctx.fillRect(0, 0, W, 340);
    ctx.fillStyle = '#0B3D2E';
    ctx.fillRect(0, 340, W, D - 340);
    // Pitch stripes on the green
    ctx.fillStyle = 'rgba(255,255,255,0.035)';
    for (let x = 0; x < W; x += 108) ctx.fillRect(x, 340, 54, D - 340);

    logoAt(52, 40, 44, false, false, true);
    dateAt(W - 52, 62, 'rgba(255,255,255,0.85)');
    pill(cat || 'ক্রিকেট', 52, 106, '#F5C518', '#1C1005');
    if (badge) pill(badge, W - 52, 106, 'rgba(255,255,255,0.16)', '#FFFFFF', `800 21px ${ui}`, 'right');
    headline(52, 176, W - 104, 150, 'left', '#FFFFFF', '#F5C518');

    // Scorecard table
    const tx = 56;
    const ty = 372;
    const tw = W - 112;
    const batters = (rows.length
      ? rows
      : [
          { label: 'নাজমুল হোসেন', value: '৮৩* (৬২)' },
          { label: 'তানজিদ হাসান', value: '৫৪ (৩৮)' },
          { label: 'মুশফিকুর রহিম', value: '৪১ (৩০)' },
          { label: 'মেহেদী হাসান', value: '২৮* (১৯)' },
        ]
    ).slice(0, 5);
    const headH = 58;
    const rowH = 68;
    const tableH = headH + rowH * batters.length;
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.4)';
    ctx.shadowBlur = 30;
    ctx.shadowOffsetY = 14;
    ctx.fillStyle = '#FFFDF6';
    roundRect(ctx, tx, ty, tw, tableH, 24);
    ctx.fill();
    ctx.restore();
    ctx.save();
    roundRect(ctx, tx, ty, tw, tableH, 24);
    ctx.clip();
    ctx.fillStyle = '#14532D';
    ctx.fillRect(tx, ty, tw, headH);
    text('ব্যাটার', tx + 34, ty + headH / 2, `800 24px ${ui}`, '#FFFFFF');
    text('রান (বল)', tx + tw - 34, ty + headH / 2, `800 24px ${ui}`, '#F5C518', 'right');
    batters.forEach((r, i) => {
      const ry = ty + headH + i * rowH;
      if (i % 2 === 0) {
        ctx.fillStyle = '#F0EAD8';
        ctx.fillRect(tx, ry, tw, rowH);
      }
      text(String(i + 1), tx + 34, ry + rowH / 2, `800 23px "Anek Bangla", ${ui}`, '#8A7A5C');
      text(r.label, tx + 82, ry + rowH / 2, `700 28px ${ui}`, '#1E2A22', 'left', tw * 0.58);
      text(r.value, tx + tw - 34, ry + rowH / 2, `800 29px "Anek Bangla", ${ui}`, '#14532D', 'right', tw * 0.34);
    });
    ctx.restore();

    if (sub) pill(sub, W / 2, ty + tableH + 34, '#F5C518', '#1C1005', `800 26px ${ui}`, 'center', 52);
    footLine(D - 48, 'rgba(255,255,255,0.8)', '#F5C518', 52);
    return done({ x: 0, y: 0, w: W, h: 340 });
  }

  /* 11 · Food / recipe — circular dish, ingredient checklist, warm kitchen */
  if (variant === 'redo5_recipe') {
    ctx.fillStyle = '#FFF6E8';
    ctx.fillRect(0, 0, W, D);
    // Gingham hint along the top
    ctx.fillStyle = 'rgba(194,65,12,0.1)';
    for (let x = 0; x < W; x += 72) ctx.fillRect(x, 0, 36, 26);
    ctx.fillStyle = 'rgba(63,98,18,0.12)';
    for (let x = 36; x < W; x += 72) ctx.fillRect(x, 0, 36, 26);
    overlayPaperGrain(ctx, s, 0, 0, W, D);
    logoAt(52, 48, 44, true);
    dateAt(W - 52, 70, '#9A7B52');
    pill(cat || 'রেসিপি ও পুষ্টি', 52, 116, '#3F6212', '#F7FEE7');
    headline(52, 186, W - 104, 160, 'left', '#3A2410', '#C2410C');

    // Circular dish on a plate
    const dcx = 300;
    const dcy = 606;
    const dr = 208;
    ctx.save();
    ctx.shadowColor = 'rgba(120,70,20,0.35)';
    ctx.shadowBlur = 34;
    ctx.shadowOffsetY = 16;
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(dcx, dcy, dr + 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    ctx.strokeStyle = 'rgba(194,65,12,0.35)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(dcx, dcy, dr + 12, 0, Math.PI * 2);
    ctx.stroke();
    ctx.save();
    ctx.beginPath();
    ctx.arc(dcx, dcy, dr, 0, Math.PI * 2);
    ctx.clip();
    drawPhotoArea(ctx, rc, dcx - dr, dcy - dr, dr * 2, dr * 2, 0, 'food');
    ctx.restore();
    credit(dcx - 120, dcy + dr - 26);

    // Ingredients checklist
    const ix = 616;
    text('উপকরণ', ix, 404, `800 31px ${ui}`, '#3F6212');
    ctx.fillStyle = '#C2410C';
    ctx.fillRect(ix, 432, 56, 5);
    const ings = (rows.length
      ? rows
      : [
          { label: 'মৌসুমি ফল', value: '২ কাপ' },
          { label: 'টক দই', value: '১ কাপ' },
          { label: 'মধু', value: '১ চামচ' },
          { label: 'পুদিনা পাতা', value: 'কয়েকটি' },
        ]
    ).slice(0, 5);
    ings.forEach((r, i) => {
      const iy = 492 + i * 76;
      ctx.strokeStyle = '#3F6212';
      ctx.lineWidth = 3;
      roundRect(ctx, ix, iy - 17, 34, 34, 8);
      ctx.stroke();
      ctx.strokeStyle = '#C2410C';
      ctx.lineWidth = 4.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(ix + 7, iy);
      ctx.lineTo(ix + 15, iy + 9);
      ctx.lineTo(ix + 28, iy - 10);
      ctx.stroke();
      ctx.lineCap = 'butt';
      text(r.label, ix + 54, iy - 12, `700 27px ${ui}`, '#3A2410', 'left', W - ix - 70);
      text(r.value, ix + 54, iy + 22, `600 22px ${ui}`, '#9A7B52', 'left', W - ix - 70);
    });

    // Time / serving chips from the subhead ("সময় ১৫ মিনিট · পরিবেশন ৪ জন")
    const chipTexts = sub
      ? sub.split('·').map((p) => p.trim()).filter(Boolean).slice(0, 2)
      : ['সময় ১৫ মিনিট', 'পরিবেশন ৪ জন'];
    let chipX = 52;
    chipTexts.forEach((c, i) => {
      chipX +=
        pill(c, chipX, D - 128, i ? '#3F6212' : '#C2410C', '#FFF7E6', `800 23px ${ui}`, 'left', 48) + 16;
    });
    footLine(D - 48, '#9A7B52', '#C2410C', 52);
    return done({ x: dcx - dr, y: dcy - dr, w: dr * 2, h: dr * 2 });
  }

  /* 12 · Admission — campus photo, deadline disc, subjects list, apply pill */
  if (variant === 'redo5_admission') {
    ctx.fillStyle = '#EEF3F0';
    ctx.fillRect(0, 0, W, D);
    const photoH = 500;
    drawPhotoArea(ctx, rc, 0, 0, W, photoH, 0, 'campus');
    const shade = ctx.createLinearGradient(0, 0, 0, photoH * 0.42);
    shade.addColorStop(0, 'rgba(10,30,36,0.62)');
    shade.addColorStop(1, 'rgba(10,30,36,0)');
    ctx.fillStyle = shade;
    ctx.fillRect(0, 0, W, photoH * 0.42);
    logoAt(48, 40, 46, false, false, true);
    dateAt(W - 48, 62, '#FFFFFF');
    credit(60, photoH - 18);
    if (cat) pill(cat, 52, photoH - 66, '#155E75', '#FFFFFF');

    const list = (rows.length
      ? rows
      : [
          { label: 'মোট বিশ্ববিদ্যালয়', value: '২৪টি পাবলিক বিশ্ববিদ্যালয়' },
          { label: 'মোট আসন', value: '২১,৪০০টি আসন' },
          { label: 'আবেদনের যোগ্যতা', value: 'সর্বনিম্ন জিপিএ ৭.৫০' },
          { label: 'পরীক্ষার তারিখ', value: '১৮ জুন, ২০২৬' },
        ]
    ).slice(0, 4);
    const deadline =
      list.find((r) => /তারিখ|শেষ/.test(r.label))?.value || 'শীঘ্রই';

    headline(52, photoH + 44, W - 330, 190, 'left', '#14202A', '#155E75');
    // Deadline disc overlapping the photo seam
    const dcx = W - 168;
    const dcy = photoH + 96;
    ctx.save();
    ctx.translate(dcx, dcy);
    ctx.rotate((7 * Math.PI) / 180);
    ctx.shadowColor = 'rgba(120,70,10,0.4)';
    ctx.shadowBlur = 26;
    ctx.shadowOffsetY = 12;
    ctx.fillStyle = '#F59E0B';
    ctx.beginPath();
    ctx.arc(0, 0, 118, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.strokeStyle = 'rgba(255,255,255,0.85)';
    ctx.setLineDash([8, 7]);
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, 102, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    text('শেষ তারিখ', 0, -44, `800 23px ${ui}`, '#451A03', 'center');
    ctx.font = `800 31px "Anek Bangla", ${ui}`;
    wrapPlainLines(ctx, deadline, 168)
      .slice(0, 2)
      .forEach((ln, i) => text(ln, 0, -2 + i * 40, `800 31px "Anek Bangla", ${ui}`, '#451A03', 'center'));
    ctx.restore();

    // Subjects / facts list
    const ly = photoH + 252;
    list.forEach((r, i) => {
      const ry = ly + i * 76;
      ctx.fillStyle = '#FFFFFF';
      roundRect(ctx, 52, ry - 34, W - 104, 68, 16);
      ctx.fill();
      ctx.strokeStyle = 'rgba(21,94,117,0.22)';
      ctx.lineWidth = 1.6;
      roundRect(ctx, 52, ry - 34, W - 104, 68, 16);
      ctx.stroke();
      ctx.fillStyle = '#155E75';
      ctx.beginPath();
      ctx.arc(92, ry, 17, 0, Math.PI * 2);
      ctx.fill();
      text(String(i + 1), 92, ry + 1, `800 20px "Anek Bangla", ${ui}`, '#FFFFFF', 'center');
      text(r.label, 130, ry, `700 26px ${ui}`, '#40514F', 'left', W * 0.4);
      text(r.value, W - 84, ry, `800 27px ${ui}`, '#14202A', 'right', W * 0.46);
    });

    const applyY = ly + list.length * 76 + 20;
    if (isElementActive(s, 'footerCta') && (s.footerCta || '').trim())
      pill(s.footerCta.trim(), W / 2, applyY, '#155E75', '#FFFFFF', `800 27px ${ui}`, 'center', 58);
    if (isElementActive(s, 'domain') && (s.domainText || '').trim())
      text(s.domainText.trim(), 52, D - 48, '800 22px Inter, sans-serif', '#5B6B6A');
    if (sub) text(sub, W - 52, D - 48, `600 21px ${ui}`, '#5B6B6A', 'right', W * 0.55);
    return done({ x: 0, y: 0, w: W, h: photoH }, photoH);
  }

  return null;
}
