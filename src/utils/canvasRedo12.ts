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
   Redo batch 12 — twelve more bespoke layouts (flood relief boat, fire
   rescue truck, ambulance camp, traffic signal, parliament seat chart,
   stock candlesticks, gold price scale, remittance globe, garment sewing
   machine, port container ship, airport runway, satellite orbit). Keyed on
   exact designVariant; siblings keep the old mould. Bottom advertisement
   bar on every card; no side rails. Inspiration only — nothing copied.
   Deterministic texture placement (no Math.random).
   ============================================================================ */

const hash01 = (i: number, salt = 0): number => {
  let h = (i + 1) * 2654435761 + salt * 40503;
  h = (h ^ (h >> 13)) * 1274126177;
  return ((h ^ (h >> 16)) >>> 0) / 4294967295;
};

export function renderRedo12(
  ctx: CanvasRenderingContext2D,
  rc: RenderContext
): ProTemplateResult | null {
  const { s, W, deckBottom: D, dateText } = rc;
  const variant = s.designVariant || '';
  if (!variant.startsWith('redo12_')) return null;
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
      text(r.label, x, cy, `700 24px ${ui}`, labelColor, 'left', w * 0.5);
      ctx.save(); ctx.fillStyle = ruleColor;
      for (let dx = x + w * 0.53; dx < x + w * 0.6; dx += 14) { ctx.beginPath(); ctx.arc(dx, cy + 6, 2.2, 0, Math.PI * 2); ctx.fill(); }
      ctx.restore();
      text(r.value, x + w, cy, `800 28px ${ui}`, valueColor, 'right', w * 0.38);
      if (i < 2) line(x, y + (i + 1) * rowH, x + w, y + (i + 1) * rowH, ruleColor, 1.5);
    });
  };
  const photoWin = (px: number, py: number, pw: number, ph: number, frame: string, scene: Parameters<typeof drawPhotoArea>[7]) => {
    ctx.fillStyle = frame; roundRect(ctx, px - 10, py - 10, pw + 20, ph + 20, 20); ctx.fill();
    drawPhotoArea(ctx, rc, px, py, pw, ph, 13, scene);
    credit(px + 18, py + ph - 14);
    return { x: px, y: py, w: pw, h: ph };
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

  /* 1 · Flood relief — relief boat, supply sacks, water-level gauge (1:1) */
  if (variant === 'redo12_flood') {
    const bg = ctx.createLinearGradient(0, 0, 0, D);
    bg.addColorStop(0, '#CFE4E8'); bg.addColorStop(0.42, '#E4EFEA');
    bg.addColorStop(0.58, '#7FB2B5'); bg.addColorStop(1, '#2E6B74');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, D);
    // rain streaks
    ctx.save(); ctx.strokeStyle = 'rgba(90,130,140,0.5)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    for (let i = 0; i < 70; i++) {
      const x = hash01(i, 501) * W, y = hash01(i, 502) * Y(520);
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 10, y + 34); ctx.stroke();
    }
    ctx.restore();
    // half-submerged houses + trees on the horizon
    const waterY = Y(640);
    const hut = (x: number, sc: number, col: string) => {
      poly([[x - 76 * sc, waterY - 40 * sc], [x, waterY - 104 * sc], [x + 76 * sc, waterY - 40 * sc]], col);
      ctx.fillStyle = col; ctx.fillRect(x - 54 * sc, waterY - 44 * sc, 108 * sc, 52 * sc);
      ctx.fillStyle = 'rgba(255,240,200,0.9)'; ctx.fillRect(x - 14 * sc, waterY - 30 * sc, 28 * sc, 30 * sc);
    };
    hut(150, 0.95, '#5C6E63'); hut(400, 0.7, '#6E8274'); hut(880, 0.8, '#5C6E63');
    [270, 700, 990].forEach((x, i) => {
      line(x, waterY + 8, x, waterY - Y(120), '#4A3A26', 11);
      ellipse(x, waterY - Y(150), 62, Y(46), i % 2 ? '#4E7263' : '#5E8470');
    });
    logoAt(48, 40, 46, true);
    dateAt(W - 48, 62, '#47636B');
    pill(badge || cat || 'বন্যা পরিস্থিতি', 64, Y(104), '#0E5A6B', '#EAF6FA', `800 21px ${ui}`, 'left', 40);
    headline(64, Y(162), 700, Y(260), 'left', '#12333C', '#C2540A', '#47636B', true);
    // water body with wave lines + reflections
    ctx.fillStyle = 'rgba(23,90,104,0.55)'; ctx.fillRect(0, waterY, W, D - waterY);
    ctx.save(); ctx.strokeStyle = 'rgba(220,245,248,0.75)'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    for (let r = 0; r < 7; r++) {
      const yy = waterY + Y(36) + r * Y(52);
      ctx.beginPath();
      for (let x = 0; x <= W; x += 24) {
        const y = yy + Math.sin((x / W) * Math.PI * 6 + r * 1.7) * 7;
        if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    ctx.restore();
    // relief boat centre: hull, canopy, sacks, crew
    const bx = 300, by = Y(838), bw = 520;
    ellipse(bx + bw / 2, by + Y(66), bw * 0.52, Y(26), 'rgba(10,50,60,0.35)');
    poly([[bx, by], [bx + bw, by], [bx + bw - 64, by + Y(74)], [bx + 58, by + Y(74)]], '#8A4A26');
    poly([[bx, by], [bx + bw, by], [bx + bw - 18, by + Y(26)], [bx + 16, by + Y(26)]], '#C2540A');
    ctx.fillStyle = '#F2E3C2'; ctx.fillRect(bx + 30, by - Y(16), bw - 60, Y(18));
    // canopy on poles
    line(bx + 120, by - Y(10), bx + 120, by - Y(150), '#5C3A1C', 9);
    line(bx + bw - 130, by - Y(10), bx + bw - 130, by - Y(150), '#5C3A1C', 9);
    ctx.save(); ctx.fillStyle = '#0E7A5F';
    ctx.beginPath(); ctx.moveTo(bx + 84, by - Y(146));
    ctx.quadraticCurveTo(bx + bw / 2, by - Y(206), bx + bw - 94, by - Y(146));
    ctx.quadraticCurveTo(bx + bw / 2, by - Y(168), bx + 84, by - Y(146));
    ctx.closePath(); ctx.fill(); ctx.restore();
    // supply sacks stacked amidships
    const sack = (x: number, y: number, col: string) => {
      ctx.fillStyle = col; roundRect(ctx, x, y, 86, Y(62), 22); ctx.fill();
      ellipse(x + 43, y + 4, 26, 10, col);
      line(x + 18, y + Y(30), x + 68, y + Y(30), 'rgba(90,60,30,0.55)', 4);
    };
    sack(bx + 150, by - Y(78), '#E8D9B0'); sack(bx + 244, by - Y(78), '#D9C48E');
    sack(bx + 196, by - Y(136), '#F0E2BC');
    cross(bx + 239, by - Y(104), 34, '#C8102E');
    person(bx + 96, by - Y(14), 0.92, '#E86A1E');
    person(bx + bw - 76, by - Y(14), 0.92, '#155E75');
    // oar dipping at the stern
    line(bx + bw - 40, by - Y(70), bx + bw + 66, by + Y(56), '#5C3A1C', 10);
    ellipse(bx + bw + 76, by + Y(66), 30, 11, '#7C4A26', undefined, 2, 0.7);
    // water-level gauge, right: post, marks, red danger band, current level
    const gx = 948, gTop = Y(470), gBot = Y(960);
    ctx.fillStyle = '#F7F2E2'; roundRect(ctx, gx - 34, gTop - 26, 118, gBot - gTop + 52, 14); ctx.fill();
    ctx.strokeStyle = '#12333C'; ctx.lineWidth = 4; roundRect(ctx, gx - 34, gTop - 26, 118, gBot - gTop + 52, 14); ctx.stroke();
    text('পানির স্তর', gx + 25, gTop + 2, `800 21px ${ui}`, '#12333C', 'center');
    for (let i = 0; i <= 8; i++) {
      const yy = gTop + Y(48) + i * ((gBot - gTop - Y(70)) / 8);
      const danger = i < 2;
      line(gx - 14, yy, gx + (i % 2 ? 22 : 38), yy, danger ? '#C8102E' : '#47636B', danger ? 6 : 4);
      text(`${8 - i}`, gx + 62, yy, '800 20px Inter, sans-serif', danger ? '#C8102E' : '#47636B', 'center');
    }
    const lvlY = gTop + Y(48) + 2.6 * ((gBot - gTop - Y(70)) / 8);
    poly([[gx - 30, lvlY], [gx - 6, lvlY - 13], [gx - 6, lvlY + 13]], '#C8102E');
    line(gx - 6, lvlY, gx + 44, lvlY, '#C8102E', 5);
    rowChips(Y(1006), 'rgba(247,242,226,0.96)', '#5C7A80', '#12333C', 64, 760, Y(96));
    footLine(D - 42, '#EAF6FA', '#FFD98A', 64);
    return done({ x: bx, y: by - Y(210), w: bw, h: Y(290) }, waterY);
  }

  /* 2 · Fire rescue — truck silhouette, flames, water arc (1:1) */
  if (variant === 'redo12_fire') {
    const bg = ctx.createLinearGradient(0, 0, 0, D);
    bg.addColorStop(0, '#2A1410'); bg.addColorStop(0.55, '#3D1A12'); bg.addColorStop(1, '#180C08');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, D);
    // ember specks rising
    for (let i = 0; i < 80; i++)
      circle(hash01(i, 511) * W, hash01(i, 512) * D, 1.8 + hash01(i, 513) * 3,
        i % 3 ? 'rgba(255,170,80,0.8)' : 'rgba(255,220,150,0.9)');
    // flame tongues along the back, layered red/orange/yellow
    const flame = (x: number, base: number, hgt: number, wdt: number, col: string, lean: number) => {
      ctx.save(); ctx.fillStyle = col; ctx.beginPath();
      ctx.moveTo(x - wdt / 2, base);
      ctx.quadraticCurveTo(x - wdt * 0.42, base - hgt * 0.55, x + lean, base - hgt);
      ctx.quadraticCurveTo(x + wdt * 0.42, base - hgt * 0.5, x + wdt / 2, base);
      ctx.closePath(); ctx.fill(); ctx.restore();
    };
    const flameBase = Y(760);
    for (let i = 0; i < 9; i++) {
      const x = 60 + i * 122, hgt = Y(300) + hash01(i, 514) * Y(220);
      flame(x, flameBase, hgt, 150, 'rgba(190,40,18,0.85)', (hash01(i, 515) - 0.5) * 70);
      flame(x + 8, flameBase, hgt * 0.72, 104, 'rgba(240,110,30,0.9)', (hash01(i, 516) - 0.5) * 50);
      flame(x + 4, flameBase, hgt * 0.46, 62, 'rgba(255,196,64,0.95)', (hash01(i, 517) - 0.5) * 34);
    }
    // smoke clouds above the flames
    for (let i = 0; i < 10; i++)
      ellipse(80 + hash01(i, 518) * (W - 160), Y(330) + hash01(i, 519) * Y(150),
        90 + hash01(i, 520) * 70, Y(34), 'rgba(70,58,54,0.55)');
    logoAt(48, 40, 46, false);
    dateAt(W - 48, 62, 'rgba(255,226,196,0.92)');
    pill(badge || cat || 'অগ্নিকাণ্ড', 64, Y(104), '#C8102E', '#FFF3DC', `800 21px ${ui}`, 'left', 40);
    headline(64, Y(162), 760, Y(260), 'left', '#FFF6E8', '#FFB03A', 'rgba(255,226,196,0.92)', true);
    // ground
    ctx.fillStyle = '#120806'; ctx.fillRect(0, Y(980), W, D - Y(980));
    line(0, Y(980), W, Y(980), 'rgba(255,150,70,0.5)', 4);
    // fire truck: body, cab, ladder, hose reel, wheels
    const tx = 130, ty = Y(760), tw = 640, th = Y(190);
    ellipse(tx + tw / 2, ty + th + Y(58), tw * 0.54, Y(24), 'rgba(0,0,0,0.5)');
    ctx.fillStyle = '#C8102E'; roundRect(ctx, tx, ty, tw * 0.62, th, 16); ctx.fill();
    // cab
    poly([[tx + tw * 0.62, ty + th], [tx + tw * 0.62, ty + Y(28)], [tx + tw * 0.8, ty + Y(28)],
      [tx + tw * 0.98, ty + Y(104)], [tx + tw * 0.98, ty + th]], '#A50D26');
    ctx.fillStyle = '#BFE3EE';
    poly([[tx + tw * 0.66, ty + Y(46)], [tx + tw * 0.79, ty + Y(46)], [tx + tw * 0.92, ty + Y(102)], [tx + tw * 0.66, ty + Y(102)]], '#BFE3EE');
    // shutter doors + stripe + emblem
    ctx.fillStyle = 'rgba(255,255,255,0.16)';
    for (let i = 0; i < 3; i++) ctx.fillRect(tx + 26 + i * 118, ty + Y(34), 100, th - Y(72));
    ctx.fillStyle = '#FFD23E'; ctx.fillRect(tx, ty + th - Y(46), tw * 0.98, Y(20));
    circle(tx + 104, ty + Y(86), 40, '#FFF6E8', '#FFD23E', 6);
    flame(tx + 104, ty + Y(112), Y(58), 44, '#E4572E', 6);
    flame(tx + 104, ty + Y(112), Y(36), 26, '#FFB03A', 3);
    text('ফায়ার সার্ভিস', tx + 164, ty + Y(72), `800 30px ${ui}`, '#FFF6E8', 'left', 220);
    text('জরুরি ৯৯৯', tx + 164, ty + Y(116), `800 26px ${ui}`, '#FFD23E', 'left', 220);
    // ladder on the roof, angled up
    ctx.save(); ctx.translate(tx + 60, ty - Y(14)); ctx.rotate(-0.16);
    ctx.strokeStyle = '#E8E2D4'; ctx.lineWidth = 9; ctx.lineCap = 'round';
    line(0, 0, 470, 0, '#E8E2D4', 9); line(0, -30, 470, -30, '#E8E2D4', 9);
    for (let i = 0; i <= 10; i++) line(i * 47, 0, i * 47, -30, '#CFC8B4', 6);
    ctx.restore();
    // beacon lights
    circle(tx + tw * 0.72, ty + Y(14), 15, '#FF3B30');
    ellipse(tx + tw * 0.72, ty + Y(14), 44, 22, 'rgba(255,59,48,0.4)');
    circle(tx + 70, ty - Y(8), 13, '#FFB03A');
    ellipse(tx + 70, ty - Y(8), 38, 19, 'rgba(255,176,58,0.4)');
    // wheels
    const wheel = (x: number) => {
      circle(x, ty + th + Y(8), 52, '#16181C', '#3A3F47', 7);
      circle(x, ty + th + Y(8), 24, '#8A929E');
      circle(x, ty + th + Y(8), 9, '#3A3F47');
    };
    wheel(tx + 120); wheel(tx + tw * 0.52); wheel(tx + tw * 0.84);
    // hose + water arc from truck to the flames right
    ctx.save(); ctx.strokeStyle = 'rgba(150,220,245,0.9)'; ctx.lineCap = 'round';
    for (let i = 0; i < 5; i++) {
      ctx.lineWidth = 7 - i;
      ctx.beginPath();
      ctx.moveTo(tx + tw * 0.9, ty + Y(60));
      ctx.quadraticCurveTo(960, Y(560) + i * 16, 1010 + i * 12, Y(800) + i * 10);
      ctx.stroke();
    }
    ctx.restore();
    for (let i = 0; i < 26; i++)
      circle(950 + hash01(i, 521) * 110, Y(740) + hash01(i, 522) * Y(120), 3.5, 'rgba(190,235,250,0.9)');
    // steam where water meets fire
    for (let i = 0; i < 7; i++)
      ellipse(960 + hash01(i, 523) * 90, Y(700) + hash01(i, 524) * Y(70), 44, Y(22), 'rgba(235,240,242,0.5)');
    rowChips(Y(1030), 'rgba(46,22,16,0.94)', 'rgba(255,214,178,0.85)', '#FFB03A', 64, W - 128, Y(96));
    footLine(D - 42, 'rgba(255,226,196,0.94)', '#FFB03A', 64);
    return done({ x: tx, y: ty - Y(90), w: tw, h: th + Y(150) }, flameBase);
  }

  /* 3 · Ambulance camp — side-view ambulance, health tent, crosses (1:1) */
  if (variant === 'redo12_ambulance') {
    const bg = ctx.createLinearGradient(0, 0, 0, D);
    bg.addColorStop(0, '#EAF6F1'); bg.addColorStop(0.6, '#F7FBF6'); bg.addColorStop(1, '#DCEEE4');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, D);
    overlayPaperGrain(ctx, s, 0, 0, W, D);
    // faint cross pattern drifting in the sky
    for (let i = 0; i < 16; i++)
      cross(60 + hash01(i, 531) * (W - 120), Y(120) + hash01(i, 532) * Y(420),
        22 + hash01(i, 533) * 20, 'rgba(14,122,95,0.14)');
    logoAt(48, 40, 46, true);
    dateAt(W - 48, 62, '#4A6B5E');
    pill(badge || cat || 'স্বাস্থ্যসেবা', 64, Y(104), '#0E7A5F', '#EAF6F1', `800 21px ${ui}`, 'left', 40);
    headline(64, Y(162), 720, Y(260), 'left', '#123B2E', '#C8102E', '#4A6B5E', true);
    // health-camp tent, right background
    const tentX = 806, tentBase = Y(800);
    poly([[tentX - 150, tentBase], [tentX, tentBase - Y(230)], [tentX + 150, tentBase]], '#FFFFFF');
    ctx.strokeStyle = '#0E7A5F'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(tentX - 150, tentBase); ctx.lineTo(tentX, tentBase - Y(230));
    ctx.lineTo(tentX + 150, tentBase); ctx.stroke();
    poly([[tentX - 52, tentBase], [tentX, tentBase - Y(150)], [tentX + 52, tentBase]], '#0E7A5F');
    cross(tentX, tentBase - Y(186), 52, '#C8102E');
    line(tentX, tentBase - Y(230), tentX, tentBase - Y(282), '#4A6B5E', 6);
    poly([[tentX, tentBase - Y(282)], [tentX + 64, tentBase - Y(264)], [tentX, tentBase - Y(246)]], '#C8102E');
    // queue dots of waiting people by the tent
    person(tentX + 196, tentBase + Y(6), 0.8, '#155E75');
    person(tentX + 248, tentBase + Y(10), 0.74, '#C2540A');
    // ground + road
    ctx.fillStyle = '#B9D8C4'; ctx.fillRect(0, Y(800), W, D - Y(800));
    ctx.fillStyle = '#3E4A4A'; ctx.fillRect(0, Y(952), W, Y(96));
    ctx.save(); ctx.fillStyle = '#F2E3C2';
    for (let x = 20; x < W; x += 110) ctx.fillRect(x, Y(994), 62, 9);
    ctx.restore();
    // ambulance side view, hero left-centre
    const ax = 84, ay = Y(700), aw = 640, ah = Y(240);
    ellipse(ax + aw / 2, ay + ah + Y(64), aw * 0.54, Y(24), 'rgba(18,59,46,0.25)');
    ctx.fillStyle = '#FFFFFF'; roundRect(ctx, ax, ay, aw * 0.66, ah, 18); ctx.fill();
    ctx.strokeStyle = 'rgba(18,59,46,0.35)'; ctx.lineWidth = 4;
    roundRect(ctx, ax, ay, aw * 0.66, ah, 18); ctx.stroke();
    // cab
    poly([[ax + aw * 0.66, ay + ah], [ax + aw * 0.66, ay + Y(56)], [ax + aw * 0.8, ay + Y(56)],
      [ax + aw * 0.99, ay + Y(140)], [ax + aw * 0.99, ay + ah]], '#F2F7F4');
    ctx.strokeStyle = 'rgba(18,59,46,0.35)';
    ctx.beginPath(); ctx.moveTo(ax + aw * 0.66, ay + ah); ctx.lineTo(ax + aw * 0.66, ay + Y(56));
    ctx.lineTo(ax + aw * 0.8, ay + Y(56)); ctx.lineTo(ax + aw * 0.99, ay + Y(140));
    ctx.lineTo(ax + aw * 0.99, ay + ah); ctx.stroke();
    poly([[ax + aw * 0.7, ay + Y(74)], [ax + aw * 0.79, ay + Y(74)], [ax + aw * 0.93, ay + Y(138)], [ax + aw * 0.7, ay + Y(138)]], '#BFE3EE');
    // red stripe + big cross + lettering
    ctx.fillStyle = '#C8102E'; ctx.fillRect(ax, ay + ah - Y(64), aw * 0.99, Y(26));
    cross(ax + 118, ay + Y(96), 104, '#C8102E');
    text('অ্যাম্বুলেন্স', ax + 192, ay + Y(78), `800 36px ${ui}`, '#123B2E', 'left', 190);
    text('জরুরি সেবা ৯৯৯', ax + 196, ay + Y(128), `800 27px ${ui}`, '#0E7A5F', 'left', 240);
    // side window + door outline
    ctx.fillStyle = '#DDEEE8'; roundRect(ctx, ax + 330, ay + Y(36), 80, Y(64), 10); ctx.fill();
    ctx.strokeStyle = 'rgba(18,59,46,0.4)'; ctx.lineWidth = 3.5;
    roundRect(ctx, ax + aw * 0.68, ay + Y(60), aw * 0.2, ah - Y(70), 10); ctx.stroke();
    // roof beacon + light bar
    ctx.fillStyle = '#C8102E'; roundRect(ctx, ax + aw * 0.7, ay + Y(30), 74, Y(24), 8); ctx.fill();
    ellipse(ax + aw * 0.7 + 37, ay + Y(42), 66, 26, 'rgba(200,16,46,0.35)');
    // wheels
    const wheel = (x: number) => {
      circle(x, ay + ah + Y(10), 54, '#22282E', '#4A545E', 7);
      circle(x, ay + ah + Y(10), 25, '#C9D4D8');
      circle(x, ay + ah + Y(10), 9, '#4A545E');
    };
    wheel(ax + 118); wheel(ax + aw * 0.8);
    // motion lines behind
    ctx.save(); ctx.strokeStyle = 'rgba(14,122,95,0.55)'; ctx.lineCap = 'round';
    [0, 1, 2].forEach((i) => {
      ctx.lineWidth = 8 - i * 2;
      ctx.beginPath(); ctx.moveTo(18, ay + Y(70) + i * Y(52)); ctx.lineTo(66, ay + Y(70) + i * Y(52)); ctx.stroke();
    });
    ctx.restore();
    rowChips(Y(1058), 'rgba(255,255,255,0.96)', '#5C7A6E', '#123B2E', 64, W - 128, Y(78));
    footLine(D - 40, '#2E5A4A', '#C8102E', 64);
    return done({ x: ax, y: ay, w: aw, h: ah + Y(70) }, Y(952));
  }

  /* 4 · Traffic signal — big traffic light, zebra crossing, safety rows (1:1) */
  if (variant === 'redo12_traffic') {
    const bg = ctx.createLinearGradient(0, 0, 0, D);
    bg.addColorStop(0, '#232B36'); bg.addColorStop(0.6, '#2E3947'); bg.addColorStop(1, '#171E27');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, D);
    // city block silhouettes, far side
    ctx.fillStyle = 'rgba(14,20,28,0.85)';
    [[0, 150, 300], [170, 110, 340], [300, 140, 280], [880, 130, 330], [1020, 110, 290]].forEach(([x, w, h]) => {
      ctx.fillRect(x, Y(700) - Y(h), w, Y(h));
    });
    for (let i = 0; i < 60; i++)
      ctx.fillStyle = i % 4 ? 'rgba(255,224,150,0.75)' : 'rgba(190,225,245,0.8)',
      ctx.fillRect(hash01(i, 541) * W, Y(500) + hash01(i, 542) * Y(190), 13, 17);
    logoAt(48, 40, 46, false);
    dateAt(W - 48, 62, 'rgba(220,232,245,0.92)');
    pill(badge || cat || 'সড়ক নিরাপত্তা', 64, Y(104), '#F2B90D', '#1A1405', `800 21px ${ui}`, 'left', 40);
    headline(64, Y(162), 620, Y(300), 'left', '#F4F7FA', '#F2B90D', 'rgba(205,220,235,0.92)', true);
    // road surface + zebra crossing in perspective
    const roadY = Y(740);
    ctx.fillStyle = '#141A21'; ctx.fillRect(0, roadY, W, D - roadY);
    line(0, roadY, W, roadY, 'rgba(242,185,13,0.75)', 6);
    for (let i = 0; i < 7; i++) {
      const t = i / 6;
      const topX = 90 + t * 560, botX = -60 + t * 860;
      poly([[topX, roadY + Y(46)], [topX + 52, roadY + Y(46)], [botX + 96, D], [botX, D]],
        'rgba(244,247,250,0.92)');
    }
    // centre dashed lane line right
    ctx.save(); ctx.fillStyle = '#F2B90D';
    for (let i = 0; i < 4; i++) ctx.fillRect(880 + i * 8, roadY + Y(60) + i * Y(96), 16, Y(56));
    ctx.restore();
    // traffic light hero, right: pole, housing, three lamps, visors
    const lx = 856, lTop = Y(210), lw = 172, lh = Y(470);
    line(lx + lw / 2, D - Y(90), lx + lw / 2, lTop + lh, '#39434F', 26);
    ctx.fillStyle = '#39434F'; roundRect(ctx, lx + lw / 2 - 52, D - Y(104), 104, Y(26), 8); ctx.fill();
    ctx.fillStyle = '#10151C'; roundRect(ctx, lx, lTop, lw, lh, 30); ctx.fill();
    ctx.strokeStyle = '#F2B90D'; ctx.lineWidth = 5; roundRect(ctx, lx, lTop, lw, lh, 30); ctx.stroke();
    const lamps: Array<[string, string, boolean]> = [
      ['#FF3B30', 'rgba(255,59,48,0.45)', true],
      ['#FFB03A', 'rgba(255,176,58,0.16)', false],
      ['#2ED573', 'rgba(46,213,115,0.16)', false],
    ];
    lamps.forEach(([col, glow, on], i) => {
      const cy = lTop + Y(86) + i * Y(152);
      // visor hood
      poly([[lx + 18, cy - Y(58)], [lx + lw - 18, cy - Y(58)], [lx + lw - 34, cy - Y(30)], [lx + 34, cy - Y(30)]], '#1C242E');
      if (on) ellipse(lx + lw / 2, cy, 104, Y(84), glow);
      circle(lx + lw / 2, cy, 56, on ? col : col + '55', '#05080C', 6);
      circle(lx + lw / 2 - 18, cy - 18, 15, on ? 'rgba(255,255,255,0.85)' : 'rgba(255,255,255,0.25)');
    });
    // pedestrian signal box on the pole
    ctx.fillStyle = '#10151C'; roundRect(ctx, lx + lw / 2 - 56, lTop + lh + Y(36), 112, Y(104), 14); ctx.fill();
    ctx.strokeStyle = '#39434F'; ctx.lineWidth = 4; roundRect(ctx, lx + lw / 2 - 56, lTop + lh + Y(36), 112, Y(104), 14); ctx.stroke();
    // walking figure in green
    const wx = lx + lw / 2, wy = lTop + lh + Y(62);
    circle(wx, wy, 13, '#2ED573');
    line(wx, wy + 14, wx - 6, wy + Y(44), '#2ED573', 13);
    line(wx - 6, wy + Y(44), wx - 26, wy + Y(76), '#2ED573', 11);
    line(wx - 6, wy + Y(44), wx + 22, wy + Y(70), '#2ED573', 11);
    line(wx, wy + 22, wx + 24, wy + Y(44), '#2ED573', 10);
    line(wx, wy + 22, wx - 24, wy + Y(40), '#2ED573', 10);
    // safety rows panel, left over the road edge
    const panelY = Y(880);
    ctx.fillStyle = 'rgba(16,21,28,0.92)'; roundRect(ctx, 56, panelY, 640, Y(216), 16); ctx.fill();
    ctx.strokeStyle = 'rgba(242,185,13,0.6)'; ctx.lineWidth = 3;
    roundRect(ctx, 56, panelY, 640, Y(216), 16); ctx.stroke();
    boardRows(92, panelY + Y(22), 568, Y(58), 'rgba(220,232,245,0.92)', '#F2B90D', 'rgba(242,185,13,0.4)');
    ctx.fillStyle = 'rgba(10,14,20,0.62)'; ctx.fillRect(0, D - 70, W, 70);
    footLine(D - 42, 'rgba(220,232,245,0.94)', '#F2B90D', 64);
    return done({ x: lx, y: lTop, w: lw, h: lh }, roadY);
  }

  /* 5 · Parliament seat chart — semicircle of party dots, legend (16:9) */
  if (variant === 'redo12_parliament') {
    const bg = ctx.createLinearGradient(0, 0, W, D);
    bg.addColorStop(0, '#F7F1E2'); bg.addColorStop(1, '#EFE3C8');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, D);
    overlayPaperGrain(ctx, s, 0, 0, W, D);
    // chamber arch backdrop behind the chart
    ctx.save(); ctx.strokeStyle = 'rgba(122,90,40,0.4)'; ctx.lineWidth = 4;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.arc(820, 500, 330 - i * 34, Math.PI, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
    logoAt(40, 30, 40, true);
    dateAt(W - 40, 50, '#7A6248');
    pill(badge || cat || 'জাতীয় সংসদ', 44, 84, '#006A4E', '#F2F9F0', `800 20px ${ui}`, 'left', 38);
    headline(44, 138, 400, 200, 'left', '#2E2414', '#006A4E', '#7A6248', true);
    // legend rows (editable) with party colour chips
    const partyCols = ['#006A4E', '#C8102E', '#155E75', '#E8A33D'];
    rows.slice(0, 3).forEach((r, i) => {
      const yy = 402 + i * 52;
      circle(60, yy, 13, partyCols[i % 4]);
      text(r.label, 88, yy, `700 23px ${ui}`, '#4A3A22', 'left', 190);
      text(r.value, 444, yy, `800 27px ${ui}`, '#2E2414', 'right', 180);
      if (i < 2) line(44, yy + 26, 444, yy + 26, 'rgba(122,90,40,0.35)', 1.5);
    });
    footLine(D - 24, '#7A6248', '#006A4E', 44);
    // seat semicircle: concentric arcs of dots, party blocks left-to-right
    const cx = 820, cy = 500;
    const shares = [0.46, 0.3, 0.14, 0.1];
    const bounds = [0, 0.46, 0.76, 0.9, 1.0001];
    for (let ring = 0; ring < 6; ring++) {
      const r = 118 + ring * 38;
      const count = 16 + ring * 7;
      for (let i = 0; i < count; i++) {
        const t = count === 1 ? 0.5 : i / (count - 1);
        const a = Math.PI + t * Math.PI;
        const party = bounds.findIndex((b, bi) => bi > 0 && t < b) - 1;
        circle(cx + Math.cos(a) * r, cy + Math.sin(a) * r, 13.5,
          partyCols[Math.max(0, party) % 4], 'rgba(255,252,242,0.9)', 2);
      }
    }
    void shares;
    // speaker's podium + mace hint at the centre base
    poly([[cx - 66, cy + 44], [cx + 66, cy + 44], [cx + 44, cy - 8], [cx - 44, cy - 8]], '#7C4A26');
    ctx.fillStyle = '#5C3418'; ctx.fillRect(cx - 76, cy + 44, 152, 14);
    circle(cx, cy - 34, 17, '#8A5A3B');
    line(cx, cy - 18, cx, cy + 6, '#2E3440', 30);
    // total seats disc
    circle(cx, 128, 54, '#006A4E', '#F7F1E2', 5);
    text('৩৫০', cx, 118, `800 34px ${ui}`, '#F2F9F0', 'center');
    text('আসন', cx, 150, `700 19px ${ui}`, '#CFE8DA', 'center');
    return done({ x: cx - 340, y: 150, w: 680, h: 360 }, cy);
  }

  /* 6 · Stock candlesticks — terminal chart, index line, ticker (16:9) */
  if (variant === 'redo12_stock') {
    const bg = ctx.createLinearGradient(0, 0, W, D);
    bg.addColorStop(0, '#0A1410'); bg.addColorStop(1, '#0E2018');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, D);
    // faint terminal grid
    ctx.save(); ctx.strokeStyle = 'rgba(90,200,150,0.13)'; ctx.lineWidth = 1.5;
    for (let x = 0; x <= W; x += 64) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, D); ctx.stroke(); }
    for (let y = 0; y <= D; y += 56) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
    ctx.restore();
    logoAt(40, 30, 40, false);
    dateAt(W - 40, 50, 'rgba(190,235,210,0.9)');
    pill(badge || cat || 'পুঁজিবাজার', 44, 84, '#16A34A', '#EAFBF0', `800 20px ${ui}`, 'left', 38);
    headline(44, 138, 400, 210, 'left', '#EDFBF2', '#4ADE80', 'rgba(190,235,210,0.92)', true);
    // index figure under headline (first info row big, rest as rows)
    text(rows[0]?.label || 'ডিএসইএক্স সূচক', 44, 384, `700 21px ${ui}`, 'rgba(190,235,210,0.85)');
    text(rows[0]?.value || '৫,৪৮২ ▲', 44, 430, `800 50px ${ui}`, '#4ADE80', 'left', 400);
    const rest = rows.slice(1, 3);
    rest.forEach((r, i) => {
      const yy = 486 + i * 46;
      text(r.label, 44, yy, `700 22px ${ui}`, 'rgba(220,245,228,0.9)', 'left', 240);
      text(r.value, 444, yy, `800 25px ${ui}`, i % 2 ? '#F87171' : '#4ADE80', 'right', 170);
    });
    footLine(D - 24, 'rgba(190,235,210,0.9)', '#4ADE80', 44);
    // chart panel right
    const px = 496, py = 84, pw = W - 540, ph = D - 196;
    ctx.fillStyle = 'rgba(10,26,18,0.92)'; roundRect(ctx, px, py, pw, ph, 16); ctx.fill();
    ctx.strokeStyle = 'rgba(74,222,128,0.5)'; ctx.lineWidth = 3;
    roundRect(ctx, px, py, pw, ph, 16); ctx.stroke();
    // price gridlines + labels
    ctx.save(); ctx.strokeStyle = 'rgba(120,220,170,0.18)'; ctx.lineWidth = 1.5;
    for (let i = 1; i < 5; i++) {
      const yy = py + (ph * i) / 5;
      ctx.beginPath(); ctx.moveTo(px + 16, yy); ctx.lineTo(px + pw - 16, yy); ctx.stroke();
    }
    ctx.restore();
    // candlesticks: deterministic walk
    const candles = 18;
    let level = 0.3;
    const closes: Array<[number, number]> = [];
    for (let i = 0; i < candles; i++) {
      const drift = 0.028 + (hash01(i, 551) - 0.5) * 0.13;
      const open = level;
      const close = Math.min(0.9, Math.max(0.12, level + drift));
      const hi = Math.max(open, close) + hash01(i, 552) * 0.07;
      const lo = Math.min(open, close) - hash01(i, 553) * 0.07;
      const cx = px + 44 + (i * (pw - 88)) / (candles - 1);
      const yOf = (v: number) => py + ph - 34 - v * (ph - 84);
      const up = close >= open;
      const col = up ? '#22C55E' : '#EF4444';
      line(cx, yOf(hi), cx, yOf(lo), col, 4);
      const top = yOf(Math.max(open, close)), bot = yOf(Math.min(open, close));
      ctx.fillStyle = col;
      roundRect(ctx, cx - 13, top, 26, Math.max(10, bot - top), 4); ctx.fill();
      // volume bar
      ctx.fillStyle = up ? 'rgba(34,197,94,0.5)' : 'rgba(239,68,68,0.5)';
      const vh = 14 + hash01(i, 554) * 34;
      ctx.fillRect(cx - 11, py + ph - 16 - vh, 22, vh);
      closes.push([cx, yOf(close)]);
      level = close;
    }
    // index line over the candles
    ctx.save(); ctx.strokeStyle = '#F2B90D'; ctx.lineWidth = 4.5; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    ctx.beginPath();
    closes.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
    ctx.stroke(); ctx.restore();
    const last = closes[closes.length - 1];
    circle(last[0], last[1], 9, '#F2B90D', '#0A1410', 3.5);
    pill('▲ ১.৮%', last[0] - 8, last[1] - 58, '#16A34A', '#EAFBF0', `800 20px ${ui}`, 'right', 36);
    // ticker strip under the chart
    const ty = py + ph + 14;
    ctx.fillStyle = '#16A34A'; roundRect(ctx, px, ty, pw, 40, 10); ctx.fill();
    text('লেনদেন ১,২৪০ কোটি টাকা  ·  বাজার মূলধন ঊর্ধ্বমুখী  ·  ব্যাংক খাত এগিয়ে',
      px + pw / 2, ty + 21, `800 21px ${ui}`, '#EAFBF0', 'center', pw - 40);
    return done({ x: px, y: py, w: pw, h: ph }, py + ph);
  }

  /* 7 · Gold price — balance scale, gold bars stack, price rows (4:5) */
  if (variant === 'redo12_gold') {
    const bg = ctx.createRadialGradient(W / 2, Y(430), 140, W / 2, Y(620), D * 0.85);
    bg.addColorStop(0, '#3A2A10'); bg.addColorStop(0.6, '#241A0A'); bg.addColorStop(1, '#140E05');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, D);
    // sparkle dust
    for (let i = 0; i < 70; i++) {
      const x = hash01(i, 561) * W, y = hash01(i, 562) * D, r = 2 + hash01(i, 563) * 3.4;
      circle(x, y, r, i % 3 ? 'rgba(242,201,76,0.75)' : 'rgba(255,240,190,0.95)');
    }
    const sparkle = (x: number, y: number, sc: number) => {
      poly([[x, y - 26 * sc], [x + 6 * sc, y - 6 * sc], [x + 26 * sc, y], [x + 6 * sc, y + 6 * sc],
        [x, y + 26 * sc], [x - 6 * sc, y + 6 * sc], [x - 26 * sc, y], [x - 6 * sc, y - 6 * sc]], '#FFE9A8');
    };
    logoAt(48, 40, 46, false);
    dateAt(W - 48, 62, 'rgba(245,228,184,0.92)');
    pill(badge || cat || 'স্বর্ণের দাম', W / 2, Y(104), '#C9A227', '#241A08', `800 22px ${ui}`, 'center', 42);
    headline(90, Y(164), W - 180, Y(210), 'center', '#FBF0D2', '#F2C94C', 'rgba(240,222,182,0.92)', true);
    // balance scale: pillar, beam tilted, two pans
    const cx = W / 2, beamY = Y(560);
    // pillar + base
    poly([[cx - 20, Y(920)], [cx - 9, beamY], [cx + 9, beamY], [cx + 20, Y(920)]], '#8A6A1E');
    ctx.fillStyle = '#C9A227'; roundRect(ctx, cx - 110, Y(920), 220, Y(30), 10); ctx.fill();
    ctx.fillStyle = '#8A6A1E'; roundRect(ctx, cx - 140, Y(950), 280, Y(24), 8); ctx.fill();
    circle(cx, beamY - Y(34), 22, '#F2C94C', '#8A6A1E', 5);
    // tilted beam (gold side heavier, dipping left)
    const tilt = 0.07, half = 330;
    const lx = cx - Math.cos(tilt) * half, ly = beamY + Math.sin(tilt) * half;
    const rx = cx + Math.cos(tilt) * half, ry = beamY - Math.sin(tilt) * half;
    line(lx, ly, rx, ry, '#C9A227', 13);
    circle(cx, beamY, 17, '#F2C94C', '#8A6A1E', 5);
    const pan = (x: number, y: number, load: 'gold' | 'weights') => {
      const panY = y + Y(150);
      line(x, y, x - 86, panY, 'rgba(242,201,76,0.85)', 4.5);
      line(x, y, x + 86, panY, 'rgba(242,201,76,0.85)', 4.5);
      line(x, y, x, panY, 'rgba(242,201,76,0.6)', 3.5);
      if (load === 'gold') {
        // mini ingots in the pan
        const ingot = (ix: number, iy: number, sc: number) => {
          poly([[ix - 52 * sc, iy], [ix - 38 * sc, iy - 30 * sc], [ix + 38 * sc, iy - 30 * sc], [ix + 52 * sc, iy]], '#F2C94C');
          poly([[ix - 38 * sc, iy - 30 * sc], [ix + 38 * sc, iy - 30 * sc], [ix + 30 * sc, iy - 40 * sc], [ix - 30 * sc, iy - 40 * sc]], '#FFE9A8');
        };
        ingot(x - 34, panY - Y(18), 0.92); ingot(x + 40, panY - Y(18), 0.92);
        ingot(x + 2, panY - Y(56), 0.92);
        sparkle(x - 70, panY - Y(96), 0.8); sparkle(x + 78, panY - Y(70), 0.6);
      } else {
        // stacked brass weights
        [[64, 0], [50, 1], [36, 2]].forEach(([w, i]) => {
          ctx.fillStyle = i % 2 ? '#8A6A1E' : '#A8842A';
          roundRect(ctx, x - w / 2, panY - Y(10) - (i + 1) * Y(38), w, Y(38), 8); ctx.fill();
        });
        circle(x, panY - Y(140), 13, undefined, '#C9A227', 6);
      }
      // pan dish
      ctx.save(); ctx.fillStyle = '#C9A227'; ctx.beginPath();
      ctx.moveTo(x - 104, panY);
      ctx.quadraticCurveTo(x, panY + Y(64), x + 104, panY);
      ctx.quadraticCurveTo(x, panY + Y(26), x - 104, panY);
      ctx.closePath(); ctx.fill(); ctx.restore();
      ellipse(x, panY, 104, 13, '#E8C55A');
    };
    pan(lx, ly, 'gold');
    pan(rx, ry, 'weights');
    // gold bars pyramid at the foot, left
    const bigIngot = (ix: number, iy: number, sc: number) => {
      poly([[ix - 84 * sc, iy], [ix - 60 * sc, iy - 48 * sc], [ix + 60 * sc, iy - 48 * sc], [ix + 84 * sc, iy]], '#E8B93B');
      poly([[ix - 60 * sc, iy - 48 * sc], [ix + 60 * sc, iy - 48 * sc], [ix + 46 * sc, iy - 64 * sc], [ix - 46 * sc, iy - 64 * sc]], '#FFE9A8');
      text('FINE GOLD', ix, iy - 24 * sc, `800 ${Math.round(19 * sc)}px Inter, sans-serif`, '#8A6A1E', 'center');
    };
    bigIngot(190, Y(1086), 1); bigIngot(356, Y(1086), 1); bigIngot(273, Y(1022), 1);
    sparkle(150, Y(950), 1); sparkle(420, Y(990), 0.7);
    // price rows panel, right of the pyramid
    const panelX = 520, panelY = Y(946);
    ctx.fillStyle = 'rgba(251,240,210,0.97)'; roundRect(ctx, panelX, panelY, W - panelX - 56, Y(196), 16); ctx.fill();
    ctx.fillStyle = '#C9A227'; roundRect(ctx, panelX, panelY, W - panelX - 56, Y(42), 16); ctx.fill();
    ctx.fillRect(panelX, panelY + Y(28), W - panelX - 56, Y(14));
    text('আজকের দর (প্রতি ভরি)', panelX + 28, panelY + Y(22), `800 23px ${ui}`, '#241A08');
    boardRows(panelX + 28, panelY + Y(54), W - panelX - 112, Y(46), '#6B5210', '#241A08', 'rgba(138,106,30,0.45)');
    footLine(D - 40, 'rgba(245,228,184,0.94)', '#F2C94C', 64);
    return done({ x: cx - 360, y: beamY - Y(60), w: 720, h: Y(440) }, Y(950));
  }

  /* 8 · Remittance globe — dotted globe, transfer arcs, currency chips (1:1) */
  if (variant === 'redo12_remit') {
    const bg = ctx.createRadialGradient(W / 2, Y(620), 160, W / 2, Y(620), D * 0.9);
    bg.addColorStop(0, '#123A5E'); bg.addColorStop(0.6, '#0C2A46'); bg.addColorStop(1, '#071A2E');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, D);
    for (let i = 0; i < 60; i++)
      circle(hash01(i, 571) * W, hash01(i, 572) * Y(500), 1.8 + hash01(i, 573) * 2.2, 'rgba(210,235,255,0.8)');
    logoAt(48, 40, 46, false);
    dateAt(W - 48, 62, 'rgba(205,232,250,0.92)');
    pill(badge || cat || 'প্রবাসী আয়', 64, Y(104), '#F2B90D', '#1A1405', `800 21px ${ui}`, 'left', 40);
    headline(64, Y(162), 700, Y(260), 'left', '#F2F9FF', '#F2B90D', 'rgba(205,232,250,0.92)', true);
    // dotted globe centre-right
    const gx = 620, gy = Y(730), gr = Y(262);
    circle(gx, gy, gr, 'rgba(21,94,117,0.35)');
    // latitude / longitude ellipses
    ctx.save(); ctx.strokeStyle = 'rgba(127,212,220,0.55)'; ctx.lineWidth = 3;
    [-0.66, -0.33, 0, 0.33, 0.66].forEach((t) => {
      ctx.beginPath();
      ctx.ellipse(gx, gy + t * gr, gr * Math.sqrt(1 - t * t), gr * 0.16, 0, 0, Math.PI * 2);
      ctx.stroke();
    });
    [-0.66, -0.33, 0, 0.33, 0.66].forEach((t) => {
      ctx.beginPath();
      ctx.ellipse(gx, gy, Math.max(8, gr * Math.sqrt(1 - t * t) * 0.42), gr, 0, 0, Math.PI * 2);
      ctx.stroke();
    });
    ctx.restore();
    circle(gx, gy, gr, undefined, 'rgba(127,212,220,0.9)', 5);
    // landmass dot clusters (deterministic blobs)
    const blobs: Array<[number, number, number]> = [
      [-0.42, -0.3, 0.34], [0.05, -0.42, 0.3], [0.44, -0.18, 0.36],
      [-0.18, 0.22, 0.3], [0.34, 0.34, 0.26], [-0.52, 0.3, 0.2],
    ];
    blobs.forEach(([bx2, by2, br], bi) => {
      for (let i = 0; i < 46; i++) {
        const a = hash01(i, 580 + bi * 3) * Math.PI * 2;
        const rr = Math.sqrt(hash01(i, 581 + bi * 3)) * br;
        const x = gx + (bx2 + Math.cos(a) * rr) * gr;
        const y = gy + (by2 + Math.sin(a) * rr * 0.8) * gr;
        if (Math.hypot(x - gx, y - gy) < gr - 8) circle(x, y, 5.5, '#7FD4DC');
      }
    });
    // home pin (Dhaka) glowing on the globe
    const hx = gx + gr * 0.3, hy = gy - gr * 0.34;
    ellipse(hx, hy, 44, 44, 'rgba(242,185,13,0.35)');
    circle(hx, hy, 14, '#F2B90D', '#FFF6E2', 4);
    pill('ঢাকা', hx + 24, hy - 52, '#F2B90D', '#1A1405', `800 20px ${ui}`, 'left', 36);
    // transfer arcs from sender cities into Dhaka + currency chips
    const senders: Array<[number, number, string, string]> = [
      [150, Y(520), '$', '#22C55E'],
      [936, Y(430), '€', '#3B82F6'],
      [150, Y(900), '£', '#A855F7'],
      [952, Y(940), 'ر.س', '#E8A33D'],
    ];
    senders.forEach(([x, y, sym, col], i) => {
      ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = 4.5; ctx.setLineDash([12, 9]); ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x, y);
      ctx.quadraticCurveTo((x + hx) / 2, Math.min(y, hy) - Y(150) - i * 14, hx, hy);
      ctx.stroke(); ctx.restore();
      circle(x, y, 40, col, '#EAF6FA', 5);
      text(sym, x, y + 2, `800 ${sym.length > 1 ? 24 : 36}px ${ui}`, '#FFFFFF', 'center');
      circle(x, y, 56, undefined, col + '66', 4);
    });
    rowChips(Y(1034), 'rgba(13,42,70,0.94)', 'rgba(205,232,250,0.85)', '#F2B90D', 64, W - 128, Y(88));
    footLine(D - 40, 'rgba(205,232,250,0.94)', '#F2B90D', 64);
    return done({ x: gx - gr, y: gy - gr, w: gr * 2, h: gr * 2 }, gy + gr);
  }

  /* 9 · Garment factory — sewing machine, fabric rolls, output rows (4:5) */
  if (variant === 'redo12_garment') {
    const bg = ctx.createLinearGradient(0, 0, 0, D);
    bg.addColorStop(0, '#FBF1E4'); bg.addColorStop(0.6, '#F6E3CE'); bg.addColorStop(1, '#EFD3B4');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, D);
    overlayPaperGrain(ctx, s, 0, 0, W, D);
    // stitched dashed border, like a seam allowance
    ctx.save(); ctx.strokeStyle = 'rgba(190,80,60,0.65)'; ctx.lineWidth = 4; ctx.setLineDash([16, 11]);
    ctx.strokeRect(30, 30, W - 60, D - 60); ctx.restore();
    logoAt(64, 56, 46, true);
    dateAt(W - 64, 78, '#8A6248');
    pill(badge || cat || 'তৈরি পোশাক', 64, Y(122), '#BE3450', '#FFF3E8', `800 21px ${ui}`, 'left', 40);
    headline(64, Y(182), 680, Y(260), 'left', '#3A2118', '#BE3450', '#8A6248', true);
    // factory window grid, right background with hanging lamps
    const winX = 790, winY = Y(150), winW = 226, winH = Y(300);
    ctx.fillStyle = '#DDE8E4'; roundRect(ctx, winX, winY, winW, winH, 12); ctx.fill();
    ctx.strokeStyle = '#8A6248'; ctx.lineWidth = 6; roundRect(ctx, winX, winY, winW, winH, 12); ctx.stroke();
    line(winX + winW / 2, winY, winX + winW / 2, winY + winH, '#8A6248', 5);
    line(winX, winY + winH / 2, winX + winW, winY + winH / 2, '#8A6248', 5);
    [winX + 56, winX + winW - 56].forEach((x) => {
      line(x, winY + 6, x, winY + Y(52), '#5C4632', 4);
      poly([[x - 30, winY + Y(92)], [x + 30, winY + Y(92)], [x + 14, winY + Y(52)], [x - 14, winY + Y(52)]], '#2E5A4A');
      ellipse(x, winY + Y(104), 40, 16, 'rgba(255,220,150,0.75)');
    });
    // work table
    const tableY = Y(880);
    ctx.fillStyle = '#8A5A33'; ctx.fillRect(70, tableY, 700, Y(26));
    ctx.fillStyle = '#6B4226';
    ctx.fillRect(104, tableY + Y(26), 26, Y(150)); ctx.fillRect(700, tableY + Y(26), 26, Y(150));
    // fabric sheet flowing across the table with a stitched line
    ctx.save(); ctx.fillStyle = '#2E7D8A'; ctx.beginPath();
    ctx.moveTo(96, tableY);
    ctx.quadraticCurveTo(360, tableY - Y(44), 640, tableY - Y(10));
    ctx.quadraticCurveTo(730, tableY + Y(6), 768, tableY + Y(70));
    ctx.lineTo(700, tableY + Y(70));
    ctx.quadraticCurveTo(420, tableY + Y(18), 96, tableY + Y(22));
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(255,243,220,0.9)'; ctx.lineWidth = 4; ctx.setLineDash([13, 9]);
    ctx.beginPath(); ctx.moveTo(120, tableY - Y(4));
    ctx.quadraticCurveTo(380, tableY - Y(40), 640, tableY - Y(8)); ctx.stroke();
    ctx.restore();
    // sewing machine: pillar, arm, head, needle, handwheel, spool
    const mx = 210, my = tableY;
    ctx.fillStyle = '#2E3440'; roundRect(ctx, mx - 30, my - Y(36), 430, Y(36), 10); ctx.fill(); // bed
    ctx.fillStyle = '#3E4A5A';
    roundRect(ctx, mx, my - Y(300), 96, Y(272), 22); ctx.fill(); // pillar
    roundRect(ctx, mx, my - Y(330), 400, Y(104), 34); ctx.fill(); // arm
    roundRect(ctx, mx + 318, my - Y(330), 96, Y(220), 22); ctx.fill(); // head
    ctx.fillStyle = '#2E3440'; roundRect(ctx, mx + 318, my - Y(150), 96, Y(42), 10); ctx.fill();
    // needle bar + needle + presser foot
    line(mx + 366, my - Y(108), mx + 366, my - Y(30), '#C9D4D8', 11);
    line(mx + 366, my - Y(34), mx + 366, my - Y(4), '#E8EEF2', 5);
    ctx.fillStyle = '#C9D4D8'; ctx.fillRect(mx + 336, my - Y(14), 64, 9);
    // stitch sparks at the needle point
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      line(mx + 366 + Math.cos(a) * 14, my - Y(8) + Math.sin(a) * 8,
        mx + 366 + Math.cos(a) * 30, my - Y(8) + Math.sin(a) * 17, '#F2B90D', 4);
    }
    // handwheel with spokes
    const hwX = mx + 452, hwY = my - Y(278);
    circle(hwX, hwY, 62, undefined, '#2E3440', 15);
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + 0.4;
      line(hwX, hwY, hwX + Math.cos(a) * 56, hwY + Math.sin(a) * 56, '#2E3440', 9);
    }
    circle(hwX, hwY, 15, '#BE3450');
    // thread spool on top + thread path to the needle
    ctx.fillStyle = '#BE3450'; roundRect(ctx, mx + 120, my - Y(392), 44, Y(58), 8); ctx.fill();
    ctx.fillStyle = '#8A6248';
    ctx.fillRect(mx + 112, my - Y(400), 60, 10); ctx.fillRect(mx + 112, my - Y(342), 60, 10);
    ctx.save(); ctx.strokeStyle = '#BE3450'; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.moveTo(mx + 142, my - Y(392));
    ctx.quadraticCurveTo(mx + 300, my - Y(430), mx + 372, my - Y(320));
    ctx.quadraticCurveTo(mx + 386, my - Y(200), mx + 368, my - Y(40));
    ctx.stroke(); ctx.restore();
    // tension discs + stitch dial details
    circle(mx + 330, my - Y(262), 19, '#C9D4D8', '#2E3440', 4);
    circle(mx + 52, my - Y(196), 24, '#F2B90D', '#2E3440', 5);
    line(mx + 52, my - Y(196), mx + 66, my - Y(212), '#2E3440', 6);
    // fabric rolls standing right
    const rollCols = ['#BE3450', '#2E7D8A', '#E8A33D', '#5E7A3A', '#7C4A8A'];
    rollCols.forEach((col, i) => {
      const x = 836 + i * 42, top = Y(560) + (i % 2) * Y(46), bot = Y(1056);
      ctx.fillStyle = col; roundRect(ctx, x, top, 36, bot - top, 14); ctx.fill();
      ellipse(x + 18, top + 4, 18, 9, '#F7EBD4');
      ellipse(x + 18, top + 4, 8, 4.5, '#C9B48A');
      ctx.fillStyle = 'rgba(255,255,255,0.22)'; ctx.fillRect(x + 6, top + 14, 7, bot - top - 28);
    });
    // measuring tape draped over the table edge
    ctx.save(); ctx.strokeStyle = '#F2C94C'; ctx.lineWidth = 17; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(560, tableY + Y(10));
    ctx.quadraticCurveTo(620, tableY + Y(120), 586, tableY + Y(190)); ctx.stroke();
    ctx.strokeStyle = 'rgba(58,33,24,0.8)'; ctx.lineWidth = 3;
    for (let i = 0; i < 7; i++) {
      const t = i / 6, x = 560 + Math.sin(t * 2.4) * 34 + t * 26, y = tableY + Y(16) + t * Y(168);
      ctx.beginPath(); ctx.moveTo(x - 7, y); ctx.lineTo(x + 7, y); ctx.stroke();
    }
    ctx.restore();
    rowChips(Y(1068), 'rgba(255,250,240,0.97)', '#8A6248', '#3A2118', 64, 700, Y(84));
    footLine(D - 40, '#6B4226', '#BE3450', 64);
    return done({ x: mx - 30, y: my - Y(400), w: 540, h: Y(400) }, tableY);
  }

  /* 10 · Port containers — ship, stacked boxes, harbour cranes (16:9) */
  if (variant === 'redo12_port') {
    const bg = ctx.createLinearGradient(0, 0, 0, D);
    bg.addColorStop(0, '#BFE0EE'); bg.addColorStop(0.55, '#E4F0E8'); bg.addColorStop(1, '#7FB8C9');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, D);
    circle(1120, 92, 46, '#F7C65E');
    ellipse(1120, 92, 84, 84, 'rgba(247,198,94,0.3)');
    // distant harbour cranes silhouettes
    const crane = (x: number, sc: number, col: string) => {
      const base = 452;
      line(x, base, x, base - 190 * sc, col, 13 * sc);
      line(x + 74 * sc, base, x + 74 * sc, base - 190 * sc, col, 13 * sc);
      line(x - 30 * sc, base - 190 * sc, x + 190 * sc, base - 190 * sc, col, 12 * sc);
      line(x + 37 * sc, base - 238 * sc, x - 30 * sc, base - 190 * sc, col, 8 * sc);
      line(x + 37 * sc, base - 238 * sc, x + 190 * sc, base - 190 * sc, col, 8 * sc);
      line(x + 150 * sc, base - 190 * sc, x + 150 * sc, base - 118 * sc, col, 5 * sc);
      ctx.fillStyle = col; ctx.fillRect(x + 122 * sc, base - 118 * sc, 56 * sc, 30 * sc);
    };
    crane(470, 0.82, 'rgba(46,74,90,0.55)');
    crane(1010, 0.66, 'rgba(46,74,90,0.45)');
    logoAt(40, 30, 40, true);
    dateAt(W - 40, 50, '#3E5A6B');
    pill(badge || cat || 'বন্দর ও বাণিজ্য', 44, 84, '#0E5A6B', '#EAF6FA', `800 20px ${ui}`, 'left', 38);
    headline(44, 138, 420, 210, 'left', '#12333C', '#C2540A', '#47636B', true);
    footLine(D - 24, '#2E5A6B', '#C2540A', 44);
    // sea
    const seaY = 452;
    ctx.fillStyle = '#1E6B7E'; ctx.fillRect(0, seaY, W, D - seaY);
    ctx.save(); ctx.strokeStyle = 'rgba(220,245,248,0.65)'; ctx.lineWidth = 3.5; ctx.lineCap = 'round';
    for (let r = 0; r < 3; r++) {
      const yy = seaY + 34 + r * 44;
      ctx.beginPath();
      for (let x = 480; x <= W; x += 24) {
        const y = yy + Math.sin((x / W) * Math.PI * 8 + r * 2) * 5;
        if (x === 480) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    ctx.restore();
    ctx.fillStyle = 'rgba(247,242,226,0.96)'; roundRect(ctx, 36, 378, 448, 158, 14); ctx.fill();
    ctx.strokeStyle = 'rgba(14,90,107,0.45)'; ctx.lineWidth = 3;
    roundRect(ctx, 36, 378, 448, 158, 14); ctx.stroke();
    boardRows(64, 392, 392, 46, '#47636B', '#12333C', 'rgba(14,90,107,0.4)');
    // container ship: hull, bridge tower, stacked boxes
    const sx = 520, hullY = 428, sw = 700;
    ellipse(sx + sw / 2, hullY + 92, sw * 0.52, 20, 'rgba(8,44,54,0.4)');
    poly([[sx, hullY], [sx + sw, hullY], [sx + sw - 58, hullY + 74], [sx + 44, hullY + 74]], '#22303C');
    ctx.fillStyle = '#C8102E'; ctx.fillRect(sx + 8, hullY + 52, sw - 70, 12);
    text('ELAKA LINES', sx + 250, hullY + 34, '800 25px Inter, sans-serif', '#EAF6FA', 'center');
    // bow wedge + anchor mark
    poly([[sx + sw, hullY], [sx + sw + 44, hullY + 40], [sx + sw - 58, hullY + 74]], '#22303C');
    // bridge tower at the stern
    ctx.fillStyle = '#F2F5F4'; roundRect(ctx, sx + 26, hullY - 148, 92, 148, 8); ctx.fill();
    ctx.fillStyle = '#BFE3EE';
    for (let r = 0; r < 3; r++) ctx.fillRect(sx + 40, hullY - 132 + r * 38, 64, 22);
    ctx.fillStyle = '#C2540A'; ctx.fillRect(sx + 26, hullY - 164, 92, 18);
    line(sx + 72, hullY - 164, sx + 72, hullY - 204, '#3E5A6B', 6);
    poly([[sx + 72, hullY - 204], [sx + 116, hullY - 192], [sx + 72, hullY - 180]], '#006A4E');
    // container stacks
    const boxCols = ['#C8102E', '#155E75', '#E8A33D', '#2E7D4F', '#7C4A8A', '#C2540A', '#2E7D8A', '#BE3450'];
    const bw2 = 104, bh2 = 44;
    const stacks = [3, 4, 4, 3, 2];
    stacks.forEach((n, si) => {
      for (let i = 0; i < n; i++) {
        const x = sx + 138 + si * (bw2 + 8), y = hullY - (i + 1) * bh2;
        ctx.fillStyle = boxCols[(si * 3 + i) % boxCols.length];
        roundRect(ctx, x, y, bw2, bh2 - 5, 5); ctx.fill();
        ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,0.4)'; ctx.lineWidth = 3;
        for (let c = 1; c < 5; c++) {
          ctx.beginPath(); ctx.moveTo(x + c * (bw2 / 5), y + 5); ctx.lineTo(x + c * (bw2 / 5), y + bh2 - 10); ctx.stroke();
        }
        ctx.restore();
      }
    });
    // wake foam at the bow
    ctx.save(); ctx.strokeStyle = 'rgba(240,250,252,0.9)'; ctx.lineCap = 'round';
    [0, 1, 2].forEach((i) => {
      ctx.lineWidth = 5 - i;
      ctx.beginPath(); ctx.moveTo(sx + sw + 30, hullY + 66 + i * 14);
      ctx.quadraticCurveTo(sx + sw - 90, hullY + 84 + i * 16, sx + sw - 230, hullY + 92 + i * 16);
      ctx.stroke();
    });
    ctx.restore();
    return done({ x: sx, y: hullY - 210, w: sw, h: 290 }, seaY);
  }

  /* 11 · Airport runway — plane taking off, runway lights, departures (16:9) */
  if (variant === 'redo12_airport') {
    const bg = ctx.createLinearGradient(0, 0, 0, D);
    bg.addColorStop(0, '#2A3A6B'); bg.addColorStop(0.55, '#7A5A8A'); bg.addColorStop(0.8, '#E88A5A'); bg.addColorStop(1, '#3A2A3E');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, D);
    // dusk sun + early stars
    circle(1050, 330, 58, '#F7B65E');
    ellipse(1050, 330, 110, 110, 'rgba(247,182,94,0.3)');
    for (let i = 0; i < 40; i++)
      circle(hash01(i, 591) * W, hash01(i, 592) * 240, 1.8, 'rgba(255,244,220,0.85)');
    // distant terminal + control tower silhouettes
    ctx.fillStyle = 'rgba(26,24,44,0.9)';
    ctx.fillRect(430, 372, 330, 62);
    poly([[430, 372], [595, 330], [760, 372]], 'rgba(26,24,44,0.9)');
    ctx.fillRect(806, 286, 26, 148);
    poly([[786, 286], [852, 286], [838, 248], [800, 248]], 'rgba(26,24,44,0.9)');
    ctx.fillStyle = 'rgba(255,224,150,0.9)';
    for (let i = 0; i < 9; i++) ctx.fillRect(452 + i * 34, 392, 18, 22);
    ctx.fillRect(798, 258, 42, 18);
    circle(819, 238, 7, '#FF3B30');
    ellipse(819, 238, 22, 22, 'rgba(255,59,48,0.4)');
    logoAt(40, 30, 40, false);
    dateAt(W - 40, 50, 'rgba(255,238,220,0.92)');
    pill(badge || cat || 'বিমান চলাচল', 44, 84, '#F2B90D', '#1A1405', `800 20px ${ui}`, 'left', 38);
    headline(44, 138, 430, 210, 'left', '#FFF6EA', '#F2B90D', 'rgba(255,238,220,0.92)', true);
    // departure board rows
    const panelY = 388;
    ctx.fillStyle = 'rgba(18,18,36,0.88)'; roundRect(ctx, 40, panelY, 440, 168, 14); ctx.fill();
    ctx.strokeStyle = 'rgba(242,185,13,0.55)'; ctx.lineWidth = 3;
    roundRect(ctx, 40, panelY, 440, 168, 14); ctx.stroke();
    text('ছাড়ার সূচি', 68, panelY + 28, `800 22px ${ui}`, '#F2B90D');
    boardRows(68, panelY + 48, 384, 38, 'rgba(255,238,220,0.92)', '#FFFFFF', 'rgba(242,185,13,0.4)');
    footLine(D - 24, 'rgba(255,238,220,0.94)', '#F2B90D', 44);
    // runway in perspective, converging to the horizon right
    const horizonY = 434, vpX = 1010;
    poly([[520, D], [W, D], [vpX + 60, horizonY], [vpX - 60, horizonY]], '#23202E');
    // threshold stripes
    for (let i = 0; i < 5; i++) {
      const t = i / 4;
      const bx2 = 560 + t * 620;
      poly([[bx2, D - 6], [bx2 + 56, D - 6], [vpX - 40 + t * 80, horizonY + 26], [vpX - 52 + t * 80, horizonY + 26]],
        'rgba(255,246,234,0.9)');
    }
    // centreline dashes shrinking to the vanishing point
    for (let i = 0; i < 6; i++) {
      const t = i / 6, t2 = t + 0.09;
      const x1 = 880 + (vpX - 880) * t, y1 = D - (D - horizonY) * t;
      const x2 = 880 + (vpX - 880) * t2, y2 = D - (D - horizonY) * t2;
      line(x1, y1, x2, y2, '#F2B90D', 13 - i * 1.8);
    }
    // runway edge light rows converging
    for (let i = 0; i <= 8; i++) {
      const t = Math.pow(i / 8, 1.5);
      const y = D - (D - horizonY) * t;
      const lx = 540 + (vpX - 66 - 540) * t;
      const rx = W - 24 + (vpX + 66 - (W - 24)) * t;
      const r = 11 - t * 7;
      ellipse(lx, y, r * 2.4, r * 2.4, 'rgba(255,224,150,0.35)');
      circle(lx, y, r, '#FFE096');
      ellipse(rx, y, r * 2.4, r * 2.4, 'rgba(255,224,150,0.35)');
      circle(rx, y, r, '#FFE096');
    }
    // plane climbing out, right of centre, with contrail
    ctx.save();
    ctx.strokeStyle = 'rgba(255,246,234,0.75)'; ctx.lineCap = 'round';
    [0, 1].forEach((i) => {
      ctx.lineWidth = 9 - i * 3.5;
      ctx.beginPath(); ctx.moveTo(700, 420 + i * 16);
      ctx.quadraticCurveTo(820, 360 + i * 14, 934, 268 + i * 12);
      ctx.stroke();
    });
    ctx.restore();
    ctx.save(); ctx.translate(985, 238); ctx.rotate(-0.32);
    // fuselage
    ctx.fillStyle = '#F2F5F8';
    ctx.beginPath();
    ctx.moveTo(-150, 0);
    ctx.quadraticCurveTo(-156, -30, -96, -34);
    ctx.lineTo(96, -30);
    ctx.quadraticCurveTo(168, -26, 178, -2);
    ctx.quadraticCurveTo(168, 22, 96, 26);
    ctx.lineTo(-96, 28);
    ctx.quadraticCurveTo(-146, 24, -150, 0);
    ctx.closePath(); ctx.fill();
    // tail fin + stripe
    poly([[-138, -22], [-104, -92], [-66, -92], [-52, -26]], '#006A4E');
    circle(-92, -62, 15, '#F42A41');
    ctx.fillStyle = '#006A4E'; ctx.fillRect(-148, 8, 300, 11);
    // wing sweeping down-forward
    poly([[-6, 18], [58, 18], [112, 92], [66, 96]], '#C9D6DE');
    poly([[6, -26], [44, -26], [86, -78], [56, -80]], '#DCE6EC');
    // cockpit + windows
    poly([[118, -26], [152, -18], [158, -4], [118, -4]], '#2A3A4A');
    ctx.fillStyle = '#7FB8C9';
    for (let i = 0; i < 8; i++) { roundRect(ctx, -84 + i * 26, -16, 15, 11, 4); ctx.fill(); }
    // engine under wing
    ellipse(74, 62, 30, 17, '#3E4A5A');
    ellipse(98, 62, 10, 13, '#141A21');
    ctx.restore();
    return done({ x: 800, y: 120, w: 380, h: 220 }, horizonY);
  }

  /* 12 · Satellite orbit — satellite, orbit rings, earth curve (16:9) */
  if (variant === 'redo12_satellite') {
    const bg = ctx.createRadialGradient(880, 240, 120, 640, 320, 900);
    bg.addColorStop(0, '#16264E'); bg.addColorStop(0.6, '#0C1734'); bg.addColorStop(1, '#050B1E');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, D);
    for (let i = 0; i < 110; i++)
      circle(hash01(i, 601) * W, hash01(i, 602) * D, 1.4 + hash01(i, 603) * 2.4,
        i % 5 ? 'rgba(225,238,255,0.9)' : 'rgba(255,233,168,0.95)');
    logoAt(40, 30, 40, false);
    dateAt(W - 40, 50, 'rgba(210,230,255,0.92)');
    pill(badge || cat || 'মহাকাশ ও প্রযুক্তি', 44, 84, '#38BDF8', '#06222E', `800 20px ${ui}`, 'left', 38);
    headline(44, 138, 420, 220, 'left', '#F2F8FF', '#38BDF8', 'rgba(205,230,250,0.92)', true);
    boardRows(44, 410, 420, 48, 'rgba(205,230,250,0.92)', '#7FD4DC', 'rgba(56,189,248,0.45)');
    footLine(D - 24, 'rgba(210,230,255,0.94)', '#38BDF8', 44);
    // earth curve along the bottom right with atmosphere rim + city lights
    const ex = 900, ey = 1080, er = 640;
    circle(ex, ey, er, '#123A6B');
    circle(ex, ey, er, undefined, 'rgba(127,212,220,0.95)', 6);
    ellipse(ex, ey, er + 26, er + 26, undefined, 'rgba(56,189,248,0.3)', 16);
    // landmass blobs near the rim
    const blobs: Array<[number, number, number]> = [[-0.5, -0.86, 0.3], [0.08, -0.94, 0.36], [0.55, -0.8, 0.28]];
    blobs.forEach(([bx2, by2, br], bi) => {
      for (let i = 0; i < 40; i++) {
        const a = hash01(i, 610 + bi * 3) * Math.PI * 2;
        const rr = Math.sqrt(hash01(i, 611 + bi * 3)) * br;
        const x = ex + (bx2 + Math.cos(a) * rr) * er;
        const y = ey + (by2 + Math.sin(a) * rr * 0.55) * er;
        if (Math.hypot(x - ex, y - ey) < er - 10) circle(x, y, 6, 'rgba(46,160,110,0.85)');
      }
    });
    for (let i = 0; i < 46; i++) {
      const a = Math.PI * (1.12 + hash01(i, 620) * 0.7);
      const rr = er - 14 - hash01(i, 621) * 70;
      circle(ex + Math.cos(a) * rr, ey + Math.sin(a) * rr, 2.6, 'rgba(255,224,150,0.95)');
    }
    // orbit rings around the earth, dashed, tilted
    ctx.save(); ctx.setLineDash([14, 10]);
    ellipse(ex, ey, er + 150, (er + 150) * 0.42, undefined, 'rgba(127,212,220,0.55)', 4, -0.32);
    ellipse(ex, ey, er + 250, (er + 250) * 0.4, undefined, 'rgba(56,189,248,0.35)', 3.5, -0.32);
    ctx.restore();
    // satellite on the inner orbit, upper right
    const sx = 880, sy = 252;
    ctx.save(); ctx.translate(sx, sy); ctx.rotate(-0.32);
    // solar panel wings
    const panel = (x0: number) => {
      ctx.fillStyle = '#1D4E89'; roundRect(ctx, x0, -52, 190, 104, 10); ctx.fill();
      ctx.strokeStyle = '#7FD4DC'; ctx.lineWidth = 3.5; roundRect(ctx, x0, -52, 190, 104, 10); ctx.stroke();
      ctx.save(); ctx.strokeStyle = 'rgba(127,212,220,0.6)'; ctx.lineWidth = 2.5;
      for (let c = 1; c < 5; c++) {
        ctx.beginPath(); ctx.moveTo(x0 + c * 38, -52); ctx.lineTo(x0 + c * 38, 52); ctx.stroke();
      }
      line(x0, 0, x0 + 190, 0, 'rgba(127,212,220,0.6)', 2.5);
      ctx.restore();
      // cell glints
      ctx.fillStyle = 'rgba(190,235,255,0.35)';
      poly([[x0 + 16, -52], [x0 + 74, -52], [x0 + 30, 52], [x0 + 4, 52]], 'rgba(190,235,255,0.3)');
    };
    panel(-268); panel(78);
    line(-78, 0, 78, 0, '#C9D6DE', 13);
    // bus body: gold foil box + dish + antenna
    ctx.fillStyle = '#C9A227'; roundRect(ctx, -62, -62, 124, 124, 14); ctx.fill();
    ctx.strokeStyle = '#8A6A1E'; ctx.lineWidth = 4; roundRect(ctx, -62, -62, 124, 124, 14); ctx.stroke();
    ctx.save(); ctx.strokeStyle = 'rgba(138,106,30,0.65)'; ctx.lineWidth = 3;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath(); ctx.moveTo(-62, -32 + i * 24); ctx.lineTo(62, -44 + i * 24); ctx.stroke();
    }
    ctx.restore();
    circle(0, 0, 25, '#F2F5F8', '#8A6A1E', 5);
    circle(0, 0, 10, '#38BDF8');
    // dish pointing down toward earth
    ctx.save(); ctx.translate(0, 84);
    ctx.fillStyle = '#E8EEF2'; ctx.beginPath();
    ctx.moveTo(-56, 0); ctx.quadraticCurveTo(0, 52, 56, 0);
    ctx.quadraticCurveTo(0, 20, -56, 0); ctx.closePath(); ctx.fill();
    line(0, 8, 0, 34, '#8A929E', 6);
    circle(0, 38, 8, '#C8102E');
    ctx.restore();
    // antenna mast + beacon
    line(34, -62, 58, -118, '#C9D6DE', 7);
    circle(60, -124, 11, '#FF3B30');
    ellipse(60, -124, 28, 28, 'rgba(255,59,48,0.4)');
    ctx.restore();
    // signal arcs from dish toward earth + ground station reply
    ctx.save(); ctx.strokeStyle = 'rgba(56,189,248,0.85)'; ctx.lineCap = 'round';
    for (let i = 0; i < 3; i++) {
      ctx.lineWidth = 5 - i;
      ctx.beginPath();
      ctx.arc(sx - 30, sy + 96, 54 + i * 40, Math.PI * 0.28, Math.PI * 0.72);
      ctx.stroke();
    }
    ctx.restore();
    // small ground dish on the rim
    const gdx = 640, gdy = 512;
    line(gdx, gdy + 44, gdx, gdy, '#C9D6DE', 9);
    ctx.save(); ctx.translate(gdx, gdy); ctx.rotate(-0.6);
    ctx.fillStyle = '#E8EEF2'; ctx.beginPath();
    ctx.moveTo(-40, 0); ctx.quadraticCurveTo(0, -38, 40, 0);
    ctx.quadraticCurveTo(0, -14, -40, 0); ctx.closePath(); ctx.fill();
    ctx.restore();
    ctx.save(); ctx.strokeStyle = 'rgba(242,185,13,0.8)'; ctx.setLineDash([9, 8]); ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.moveTo(gdx + 18, gdy - 26);
    ctx.quadraticCurveTo(760, 380, sx - 40, sy + 110); ctx.stroke();
    ctx.restore();
    return done({ x: sx - 280, y: sy - 140, w: 560, h: 280 }, sy + 140);
  }

  return null;
}
