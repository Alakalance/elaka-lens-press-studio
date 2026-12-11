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
   Redo batch 4 — twelve more bespoke layouts. Each design is keyed on its
   exact designVariant, so sibling presets on the same engine keep rendering
   the old mould. Every card carries the bottom advertisement bar (renderer
   sponsor dock); no side rails. Reference ideas only — nothing copied.
   ============================================================================ */

const bnNum = (v: string): number => {
  const en = v.replace(/[০-৯]/g, (d) => String('০১২৩৪৫৬৭৮৯'.indexOf(d)));
  const n = parseFloat(en.replace(/[^0-9.]/g, ''));
  return Number.isFinite(n) ? n : NaN;
};

export function renderRedo4(
  ctx: CanvasRenderingContext2D,
  rc: RenderContext
): ProTemplateResult | null {
  const { s, W, deckBottom: D, dateText } = rc;
  const variant = s.designVariant || '';
  if (!variant.startsWith('redo4_')) return null;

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

  /* Shared ornaments ------------------------------------------------------ */
  const lantern = (lx: number, drop: number, gold: string) => {
    ctx.strokeStyle = hexToRgba(gold, 0.85);
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(lx, 0);
    ctx.lineTo(lx, drop);
    ctx.stroke();
    ctx.save();
    const glow = ctx.createRadialGradient(lx, drop + 58, 4, lx, drop + 58, 92);
    glow.addColorStop(0, 'rgba(255,214,120,0.7)');
    glow.addColorStop(1, 'rgba(255,214,120,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(lx, drop + 58, 92, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = gold;
    ctx.beginPath();
    ctx.moveTo(lx - 28, drop + 16);
    ctx.lineTo(lx + 28, drop + 16);
    ctx.lineTo(lx + 18, drop);
    ctx.lineTo(lx - 18, drop);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#F6D87C';
    roundRect(ctx, lx - 25, drop + 16, 50, 82, 15);
    ctx.fill();
    ctx.strokeStyle = '#9A7B1E';
    ctx.lineWidth = 2.5;
    roundRect(ctx, lx - 25, drop + 16, 50, 82, 15);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(lx, drop + 16);
    ctx.lineTo(lx, drop + 98);
    ctx.stroke();
    ctx.fillStyle = gold;
    ctx.beginPath();
    ctx.moveTo(lx - 16, drop + 98);
    ctx.lineTo(lx + 16, drop + 98);
    ctx.lineTo(lx, drop + 122);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  };
  const crescent = (cx: number, cy: number, r: number, color: string, cut: string) => {
    ctx.save();
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = cut;
    ctx.beginPath();
    ctx.arc(cx + r * 0.42, cy - r * 0.28, r * 0.82, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };
  const mosqueBase = (cx: number, baseY: number, w: number, h: number, color: string) => {
    ctx.save();
    ctx.fillStyle = color;
    // Main hall
    ctx.fillRect(cx - w * 0.34, baseY - h * 0.42, w * 0.68, h * 0.42);
    // Central dome
    ctx.beginPath();
    ctx.moveTo(cx - w * 0.24, baseY - h * 0.42);
    ctx.quadraticCurveTo(cx - w * 0.24, baseY - h * 0.86, cx, baseY - h);
    ctx.quadraticCurveTo(cx + w * 0.24, baseY - h * 0.86, cx + w * 0.24, baseY - h * 0.42);
    ctx.closePath();
    ctx.fill();
    // Side domes
    [-0.34, 0.34].forEach((o) => {
      ctx.beginPath();
      ctx.moveTo(cx + w * o - w * 0.11, baseY - h * 0.42);
      ctx.quadraticCurveTo(cx + w * o - w * 0.11, baseY - h * 0.68, cx + w * o, baseY - h * 0.76);
      ctx.quadraticCurveTo(cx + w * o + w * 0.11, baseY - h * 0.68, cx + w * o + w * 0.11, baseY - h * 0.42);
      ctx.closePath();
      ctx.fill();
    });
    // Minarets
    [-0.46, 0.46].forEach((o) => {
      const mx = cx + w * o;
      ctx.fillRect(mx - 13, baseY - h * 0.92, 26, h * 0.92);
      ctx.fillRect(mx - 24, baseY - h * 0.66, 48, 12);
      ctx.beginPath();
      ctx.moveTo(mx - 20, baseY - h * 0.92);
      ctx.quadraticCurveTo(mx, baseY - h * 1.18, mx + 20, baseY - h * 0.92);
      ctx.closePath();
      ctx.fill();
    });
    // Lit arched windows
    ctx.fillStyle = 'rgba(246,216,124,0.9)';
    [-0.2, -0.07, 0.07, 0.2].forEach((o) => {
      const wx = cx + w * o;
      ctx.beginPath();
      ctx.moveTo(wx - 11, baseY - 8);
      ctx.lineTo(wx - 11, baseY - h * 0.26);
      ctx.quadraticCurveTo(wx, baseY - h * 0.36, wx + 11, baseY - h * 0.26);
      ctx.lineTo(wx + 11, baseY - 8);
      ctx.closePath();
      ctx.fill();
    });
    ctx.restore();
  };
  const archPath = (x: number, y: number, w: number, h: number) => {
    const springY = y + h * 0.3;
    ctx.beginPath();
    ctx.moveTo(x, y + h);
    ctx.lineTo(x, springY);
    ctx.quadraticCurveTo(x, y + h * 0.06, x + w / 2, y);
    ctx.quadraticCurveTo(x + w, y + h * 0.06, x + w, springY);
    ctx.lineTo(x + w, y + h);
    ctx.closePath();
  };

  /* 1 · Mihrab arch panel — pointed arch, lanterns, mosque at the base */
  if (variant === 'redo4_arch') {
    const GOLD = '#D9A93B';
    const outer = ctx.createLinearGradient(0, 0, 0, D);
    outer.addColorStop(0, '#05302B');
    outer.addColorStop(1, '#021B18');
    ctx.fillStyle = outer;
    ctx.fillRect(0, 0, W, D);
    // Star lattice outside the arch
    ctx.fillStyle = 'rgba(217,169,59,0.18)';
    for (let gx = 44; gx < W; gx += 76)
      for (let gy = 44; gy < D; gy += 76) {
        ctx.save();
        ctx.translate(gx, gy);
        ctx.rotate(Math.PI / 4);
        ctx.fillRect(-3.5, -3.5, 7, 7);
        ctx.restore();
      }
    const ax = 58;
    const ay = 44;
    const aw = W - 116;
    const ah = D - 92;
    ctx.save();
    archPath(ax, ay, aw, ah);
    const inner = ctx.createLinearGradient(0, ay, 0, ay + ah);
    inner.addColorStop(0, '#0B5A4C');
    inner.addColorStop(0.55, '#07453A');
    inner.addColorStop(1, '#04302A');
    ctx.fillStyle = inner;
    ctx.fill();
    ctx.clip();
    overlayPaperGrain(ctx, s, ax, ay, aw, ah);
    lantern(ax + 92, 128, GOLD);
    lantern(ax + aw - 92, 178, GOLD);
    crescent(W / 2, ay + 128, 30, GOLD, '#0A5346');
    if (cat)
      text(cat, W / 2, ay + 196, `800 30px "Tiro Bangla", ${ui}`, '#F6D87C', 'center');
    // Gold divider with centre diamond
    ctx.strokeStyle = hexToRgba(GOLD, 0.75);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(W / 2 - 150, ay + 238);
    ctx.lineTo(W / 2 - 22, ay + 238);
    ctx.moveTo(W / 2 + 22, ay + 238);
    ctx.lineTo(W / 2 + 150, ay + 238);
    ctx.stroke();
    ctx.save();
    ctx.translate(W / 2, ay + 238);
    ctx.rotate(Math.PI / 4);
    ctx.fillStyle = GOLD;
    ctx.fillRect(-8, -8, 16, 16);
    ctx.restore();
    headline(150, ay + 282, W - 300, Math.round(D * 0.3), 'center', '#FFFFFF', '#F6D87C');
    if (sub)
      pill(sub, W / 2, ay + ah - 330, 'rgba(217,169,59,0.18)', '#F6D87C', `700 24px ${ui}`, 'center');
    mosqueBase(W / 2, ay + ah, aw * 0.86, 218, '#021F1B');
    ctx.restore();
    // Gold arch outlines
    archPath(ax, ay, aw, ah);
    ctx.strokeStyle = GOLD;
    ctx.lineWidth = 4.5;
    ctx.stroke();
    archPath(ax + 16, ay + 16, aw - 32, ah - 32);
    ctx.strokeStyle = hexToRgba(GOLD, 0.55);
    ctx.lineWidth = 1.8;
    ctx.stroke();
    logoAt(30, D - 46, 34, false, false, true);
    dateAt(W - 30, D - 28, 'rgba(246,216,124,0.75)');
    return done({ x: ax, y: ay, w: aw, h: ah });
  }

  /* 2 · Forecast tile grid — navy field, day tiles from info rows */
  if (variant === 'redo4_forecast') {
    const g = ctx.createLinearGradient(0, 0, 0, D);
    g.addColorStop(0, '#0B2A4A');
    g.addColorStop(0.6, '#0E3A63');
    g.addColorStop(1, '#082038');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, D);
    // Faint isobar curves
    ctx.strokeStyle = 'rgba(147,197,253,0.14)';
    ctx.lineWidth = 2;
    [0.16, 0.3, 0.46, 0.64, 0.84].forEach((f, i) => {
      ctx.beginPath();
      ctx.moveTo(-40, D * f);
      ctx.bezierCurveTo(W * 0.3, D * f - 70 - i * 8, W * 0.7, D * f + 60, W + 40, D * f - 30);
      ctx.stroke();
    });
    logoAt(44, 34, 44, false, false, true);
    dateAt(W - 44, 56, 'rgba(219,234,254,0.9)');
    pill(cat || 'আবহাওয়া পূর্বাভাস', 48, 104, '#F59E0B', '#1C1005');
    const city = badge || 'ঢাকা ও আশপাশ';
    text(city, W - 48, 126, `800 30px ${ui}`, '#FFFFFF', 'right', W * 0.5);
    headline(52, 172, W - 104, 168, 'left', '#FFFFFF', '#FCD34D');

    const days = (rows.length ? rows : [
      { label: 'শনিবার', value: '৩২°/২৬° · বৃষ্টি ২০%' },
      { label: 'রবিবার', value: '৩১°/২৫° · বৃষ্টি ৬০%' },
      { label: 'সোমবার', value: '৩০°/২৫° · বৃষ্টি ৮০%' },
      { label: 'মঙ্গলবার', value: '৩২°/২৬° · বৃষ্টি ৩০%' },
      { label: 'বুধবার', value: '৩৩°/২৭° · বৃষ্টি ১০%' },
      { label: 'বৃহস্পতিবার', value: '৩৪°/২৭° · বৃষ্টি ০%' },
    ]).slice(0, 6);
    const gridY = 368;
    const cols = 3;
    const tileW = (W - 96 - (cols - 1) * 18) / cols;
    const tileH = Math.min(216, (D - gridY - 108) / 2);
    const wxIcon = (cx: number, cy: number, rain: number) => {
      ctx.save();
      if (rain >= 50) {
        // Rain cloud
        ctx.fillStyle = '#E2E8F0';
        ctx.beginPath();
        ctx.ellipse(cx, cy, 34, 20, 0, 0, Math.PI * 2);
        ctx.ellipse(cx - 22, cy + 6, 24, 15, 0, 0, Math.PI * 2);
        ctx.ellipse(cx + 24, cy + 6, 25, 15, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#7DD3FC';
        ctx.lineWidth = 4;
        ctx.lineCap = 'round';
        [-22, 0, 22].forEach((o) => {
          ctx.beginPath();
          ctx.moveTo(cx + o, cy + 26);
          ctx.lineTo(cx + o - 7, cy + 44);
          ctx.stroke();
        });
      } else if (rain >= 15) {
        // Sun behind cloud
        ctx.fillStyle = '#FCD34D';
        ctx.beginPath();
        ctx.arc(cx - 18, cy - 14, 17, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#F1F5F9';
        ctx.beginPath();
        ctx.ellipse(cx + 6, cy + 8, 34, 19, 0, 0, Math.PI * 2);
        ctx.ellipse(cx - 16, cy + 14, 23, 14, 0, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // Full sun
        ctx.strokeStyle = '#FCD34D';
        ctx.lineWidth = 5;
        ctx.lineCap = 'round';
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * Math.PI * 2;
          ctx.beginPath();
          ctx.moveTo(cx + Math.cos(a) * 30, cy + Math.sin(a) * 30);
          ctx.lineTo(cx + Math.cos(a) * 42, cy + Math.sin(a) * 42);
          ctx.stroke();
        }
        ctx.fillStyle = '#FDE047';
        ctx.beginPath();
        ctx.arc(cx, cy, 23, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    };
    days.forEach((d, i) => {
      const tx = 48 + (i % cols) * (tileW + 18);
      const ty = gridY + Math.floor(i / cols) * (tileH + 18);
      ctx.fillStyle = 'rgba(219,234,254,0.1)';
      roundRect(ctx, tx, ty, tileW, tileH, 22);
      ctx.fill();
      ctx.strokeStyle = 'rgba(147,197,253,0.4)';
      ctx.lineWidth = 1.6;
      roundRect(ctx, tx, ty, tileW, tileH, 22);
      ctx.stroke();
      const parts = (d.value || '').split('·').map((p) => p.trim());
      const rain = bnNum(parts[1] || '');
      text(d.label, tx + tileW / 2, ty + 34, `800 25px ${ui}`, '#BFDBFE', 'center', tileW - 24);
      wxIcon(tx + tileW / 2, ty + tileH * 0.44, Number.isFinite(rain) ? rain : 0);
      text(parts[0] || d.value, tx + tileW / 2, ty + tileH - 58, `800 34px "Anek Bangla", ${ui}`, '#FFFFFF', 'center', tileW - 20);
      if (parts[1])
        text(parts[1], tx + tileW / 2, ty + tileH - 24, `700 21px ${ui}`, '#93C5FD', 'center', tileW - 20);
    });
    if (sub) text(sub, 48, D - 52, `600 22px ${ui}`, 'rgba(191,219,254,0.85)', 'left', W * 0.55);
    if (isElementActive(s, 'footerCta') && (s.footerCta || '').trim())
      text(s.footerCta.trim(), W - 48, D - 52, `800 22px ${ui}`, '#FCD34D', 'right', W * 0.4);
    return done({ x: 48, y: gridY, w: W - 96, h: tileH * 2 + 18 });
  }

  /* 3 · Corner-cutout portrait — burgundy field, gold kicker, cropped figure */
  if (variant === 'redo4_corner') {
    const GOLD = '#D9A93B';
    const g = ctx.createRadialGradient(W * 0.24, D * 0.2, 60, W * 0.24, D * 0.2, W * 1.05);
    g.addColorStop(0, '#6E1226');
    g.addColorStop(0.55, '#4A0A1A');
    g.addColorStop(1, '#2E0510');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, D);
    overlayPaperGrain(ctx, s, 0, 0, W, D);
    // Hairline gold frame, open at the portrait corner
    ctx.strokeStyle = hexToRgba(GOLD, 0.5);
    ctx.lineWidth = 2;
    ctx.strokeRect(30, 30, W - 60, D - 60);

    logoAt(54, 52, 42, false, false, true);
    dateAt(W - 54, 72, 'rgba(246,216,124,0.8)');
    ctx.fillStyle = GOLD;
    ctx.fillRect(56, 138, 64, 5);
    text(cat || 'স্মরণ ও শ্রদ্ধা', 56, 176, `800 27px ${ui}`, GOLD, 'left', W * 0.6);
    headline(54, 214, Math.round(W * 0.66), Math.round(D * 0.42), 'left', '#FFFFFF', '#F6D87C');
    if (sub) {
      ctx.fillStyle = hexToRgba(GOLD, 0.7);
      ctx.fillRect(56, D - 196, 48, 4);
      const lines = wrapPlainLines(ctx, sub, W * 0.52).slice(0, 2);
      ctx.font = `700 26px ${ui}`;
      lines.forEach((ln, i) =>
        text(ln, 56, D - 158 + i * 38, `700 26px ${ui}`, 'rgba(255,241,214,0.92)')
      );
    }
    // Portrait emerging from the bottom-right corner, cropped by the edges
    const cx = W * 0.86;
    const headR = W * 0.185;
    const headY = D * 0.64;
    const glow = ctx.createRadialGradient(cx, headY, 20, cx, headY, headR * 2.6);
    glow.addColorStop(0, 'rgba(217,169,59,0.34)');
    glow.addColorStop(1, 'rgba(217,169,59,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(cx - headR * 2.6, headY - headR * 2.6, headR * 5.2, headR * 5.2);
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, W, D);
    ctx.clip();
    ctx.fillStyle = '#180309';
    // Shoulders sweeping to the corner
    ctx.beginPath();
    ctx.moveTo(cx - headR * 2.5, D);
    ctx.quadraticCurveTo(cx - headR * 2.3, headY + headR * 1.15, cx - headR * 0.55, headY + headR * 0.92);
    ctx.lineTo(cx + headR * 0.55, headY + headR * 0.92);
    ctx.quadraticCurveTo(cx + headR * 2.4, headY + headR * 1.2, cx + headR * 2.6, D);
    ctx.closePath();
    ctx.fill();
    ctx.fillRect(cx - headR * 0.24, headY + headR * 0.55, headR * 0.48, headR * 0.55);
    ctx.beginPath();
    ctx.ellipse(cx, headY, headR * 0.78, headR, 0, 0, Math.PI * 2);
    ctx.fill();
    // Gold rim light on the lit side
    ctx.strokeStyle = 'rgba(246,216,124,0.95)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.ellipse(cx, headY, headR * 0.78, headR, 0, Math.PI * 0.72, Math.PI * 1.62);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx - headR * 0.55, headY + headR * 0.92);
    ctx.quadraticCurveTo(cx - headR * 2.3, headY + headR * 1.15, cx - headR * 2.48, D - 6);
    ctx.stroke();
    ctx.restore();
    footLine(D - 52, 'rgba(255,241,214,0.75)', GOLD, 56);
    return done({ x: cx - headR * 2, y: headY - headR, w: headR * 2.4, h: D - headY + headR });
  }

  /* 4 · Highlight-void — small portrait, huge white middle, yellow band */
  if (variant === 'redo4_void') {
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, W, D);
    overlayPaperGrain(ctx, s, 0, 0, W, D);
    logoAt(48, 40, 42, true);
    dateAt(W - 48, 60, '#9CA3AF');
    if (cat) pill(cat, W - 48, 104, '#111827', '#FDE047', `800 21px ${ui}`, 'right');

    // Small centred portrait inset near the top
    const pw = 292;
    const ph = 348;
    const px = (W - pw) / 2;
    const py = 118;
    ctx.save();
    ctx.shadowColor = 'rgba(17,24,39,0.22)';
    ctx.shadowBlur = 26;
    ctx.shadowOffsetY = 10;
    ctx.fillStyle = '#FFFFFF';
    roundRect(ctx, px - 10, py - 10, pw + 20, ph + 20, 16);
    ctx.fill();
    ctx.restore();
    drawPhotoArea(ctx, rc, px, py, pw, ph, 10, 'portrait');
    ctx.strokeStyle = 'rgba(17,24,39,0.16)';
    ctx.lineWidth = 1.6;
    roundRect(ctx, px - 10, py - 10, pw + 20, ph + 20, 16);
    ctx.stroke();
    credit(px + 12, py + ph - 12);
    if (sub)
      text(sub, W / 2, py + ph + 48, `700 25px ${ui}`, '#4B5563', 'center', W - 200);

    // The void: one faint oversized quote mark and a hairline
    text('“', W / 2, D * 0.6, '800 300px Georgia, serif', 'rgba(17,24,39,0.055)', 'center');
    ctx.strokeStyle = 'rgba(17,24,39,0.14)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(W / 2 - 60, D * 0.72);
    ctx.lineTo(W / 2 + 60, D * 0.72);
    ctx.stroke();

    // Bold yellow headline band
    const bandH = 196;
    const bandY = D - bandH - 108;
    ctx.fillStyle = '#FACC15';
    ctx.fillRect(0, bandY, W, bandH);
    ctx.fillStyle = '#111827';
    ctx.fillRect(0, bandY, W, 6);
    headline(70, bandY + 30, W - 140, bandH - 52, 'center', '#111827', '#B91C1C');
    // Black pill footer
    const foot = [s.domainText?.trim(), s.footerCta?.trim()].filter(Boolean).join('  ·  ');
    if (foot) pill(foot, W / 2, D - 78, '#111827', '#FFFFFF', `800 23px ${ui}`, 'center');
    return done({ x: px, y: py, w: pw, h: ph });
  }

  /* 5 · TV/event promo inset — dark panel, overlapping portrait, time stack */
  if (variant === 'redo4_promo') {
    ctx.fillStyle = '#E9E0CF';
    ctx.fillRect(0, 0, W, D);
    overlayPaperGrain(ctx, s, 0, 0, W, D);
    // Diagonal pinstripes on the ground
    ctx.strokeStyle = 'rgba(120,90,40,0.12)';
    ctx.lineWidth = 10;
    for (let x = -D; x < W; x += 72) {
      ctx.beginPath();
      ctx.moveTo(x, D);
      ctx.lineTo(x + D * 0.5, 0);
      ctx.stroke();
    }
    const panelX = 118;
    const panelY = 84;
    const panelW = W - panelX - 54;
    const panelH = D - 168;
    ctx.save();
    ctx.shadowColor = 'rgba(40,26,8,0.4)';
    ctx.shadowBlur = 36;
    ctx.shadowOffsetY = 16;
    const pg = ctx.createLinearGradient(panelX, panelY, panelX + panelW, panelY + panelH);
    pg.addColorStop(0, '#1E2A4A');
    pg.addColorStop(1, '#0C1428');
    ctx.fillStyle = pg;
    roundRect(ctx, panelX, panelY, panelW, panelH, 34);
    ctx.fill();
    ctx.restore();
    ctx.strokeStyle = 'rgba(252,211,77,0.55)';
    ctx.lineWidth = 2.5;
    roundRect(ctx, panelX, panelY, panelW, panelH, 34);
    ctx.stroke();

    // Portrait overlapping the panel's left edge
    const pw = 400;
    const ph = Math.round(panelH * 0.55);
    const px = 40;
    const py = panelY + Math.round(panelH * 0.17);
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.45)';
    ctx.shadowBlur = 30;
    ctx.shadowOffsetY = 12;
    ctx.fillStyle = '#FFFFFF';
    roundRect(ctx, px - 9, py - 9, pw + 18, ph + 18, 22);
    ctx.fill();
    ctx.restore();
    drawPhotoArea(ctx, rc, px, py, pw, ph, 16, 'portrait');
    credit(px + 14, py + ph - 14);

    const tx = px + pw + 52;
    const tw = panelX + panelW - tx - 44;
    pill('● সরাসরি', tx, panelY + 44, '#D92638', '#FFFFFF');
    if (cat) pill(cat, panelX + panelW - 44, panelY + 44, 'rgba(255,255,255,0.14)', '#FCD34D', `800 21px ${ui}`, 'right');
    const time = (s.timeText || '').trim() || badge || 'রাত ৯টা';
    text(time, tx, panelY + 152, `800 64px "Baloo Da 2", ${ui}`, '#FCD34D', 'left', tw);
    ctx.fillStyle = 'rgba(252,211,77,0.7)';
    ctx.fillRect(tx, panelY + 196, 72, 5);
    headline(tx, panelY + 228, tw, Math.round(panelH * 0.34), 'left', '#FFFFFF', '#FCD34D');
    // Guest stack
    const guestY = panelY + panelH - 208;
    ctx.strokeStyle = 'rgba(255,255,255,0.22)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(tx, guestY - 34);
    ctx.lineTo(tx + tw, guestY - 34);
    ctx.stroke();
    text('আজকের অতিথি', tx, guestY, `700 22px ${ui}`, 'rgba(191,219,254,0.9)');
    if (sub) text(sub, tx, guestY + 48, `800 32px ${ui}`, '#FFFFFF', 'left', tw);
    dateAt(tx + tw, guestY + 48, 'rgba(255,255,255,0.75)');
    // Logo corner chip
    ctx.fillStyle = '#FFFFFF';
    roundRect(ctx, panelX + panelW - 252, panelY + panelH - 86, 208, 56, 28);
    ctx.fill();
    logoAt(panelX + panelW - 228, panelY + panelH - 78, 40, true);
    footLine(D - 44, '#7A6A52', '#1E2A4A', 48);
    return done({ x: px, y: py, w: pw, h: ph });
  }

  /* 6 · Minaret artwork rail — silhouette column left, quote right */
  if (variant === 'redo4_minaret') {
    const CREAM = '#FAF3E3';
    const GREEN = '#0B4A34';
    ctx.fillStyle = CREAM;
    ctx.fillRect(0, 0, W, D);
    overlayPaperGrain(ctx, s, 0, 0, W, D);
    // Artwork rail (not an ad): deep-green column with mosque line art
    const railW = 308;
    const rg = ctx.createLinearGradient(0, 0, railW, 0);
    rg.addColorStop(0, '#083B2A');
    rg.addColorStop(1, GREEN);
    ctx.fillStyle = rg;
    ctx.fillRect(0, 0, railW, D);
    ctx.fillStyle = '#D9A93B';
    ctx.fillRect(railW, 0, 6, D);
    // Stars in the rail sky
    ctx.fillStyle = 'rgba(246,216,124,0.75)';
    [[52, 90], [150, 60], [238, 120], [84, 210], [210, 250], [40, 330], [262, 360], [120, 420]].forEach(
      ([sx, sy]) => {
        ctx.save();
        ctx.translate(sx, sy);
        ctx.rotate(Math.PI / 4);
        ctx.fillRect(-4, -4, 8, 8);
        ctx.restore();
      }
    );
    crescent(railW * 0.62, 150, 34, '#F6D87C', '#0A4632');
    // Tall minaret + domes silhouette in pale gold
    ctx.fillStyle = '#E8CF8F';
    const mx = railW * 0.34;
    ctx.fillRect(mx - 17, D * 0.3, 34, D * 0.7);
    ctx.fillRect(mx - 34, D * 0.44, 68, 14);
    ctx.fillRect(mx - 30, D * 0.62, 60, 12);
    ctx.beginPath();
    ctx.moveTo(mx - 26, D * 0.3);
    ctx.quadraticCurveTo(mx, D * 0.16, mx + 26, D * 0.3);
    ctx.closePath();
    ctx.fill();
    ctx.fillRect(mx - 2.5, D * 0.16, 5, 34);
    ctx.beginPath();
    ctx.arc(mx, D * 0.16 - 8, 8, 0, Math.PI * 2);
    ctx.fill();
    // Lit slit windows up the minaret
    ctx.fillStyle = '#0B4A34';
    [0.36, 0.52, 0.7, 0.84].forEach((f) => ctx.fillRect(mx - 6, D * f, 12, 30));
    mosqueBase(railW * 0.72, D, railW * 0.78, 240, '#E8CF8F');
    ctx.fillStyle = 'rgba(11,74,52,0.9)';
    [-0.14, 0.02, 0.18].forEach((o) => {
      const wx = railW * 0.72 + railW * 0.78 * o;
      ctx.beginPath();
      ctx.moveTo(wx - 9, D - 6);
      ctx.lineTo(wx - 9, D - 62);
      ctx.quadraticCurveTo(wx, D - 84, wx + 9, D - 62);
      ctx.lineTo(wx + 9, D - 6);
      ctx.closePath();
      ctx.fill();
    });

    const tx = railW + 64;
    const tw = W - tx - 56;
    logoAt(tx, 46, 42, true);
    dateAt(W - 56, 66, '#8A7A5C');
    pill(cat || 'পাথেয়', tx, 122, '#FACC15', '#3A2A05');
    text('“', tx - 6, 252, '800 110px Georgia, serif', hexToRgba(GREEN, 0.25));
    headline(tx, 292, tw, Math.round(D * 0.42), 'left', '#1E2A22', GREEN);
    if (sub) {
      ctx.fillStyle = '#D9A93B';
      ctx.fillRect(tx, D - 196, 56, 5);
      const lines = wrapPlainLines(ctx, sub, tw).slice(0, 2);
      ctx.font = `700 26px ${ui}`;
      lines.forEach((ln, i) => text(ln, tx, D - 158 + i * 38, `700 26px ${ui}`, '#5C4F38'));
    }
    if (isElementActive(s, 'footerCta') && (s.footerCta || '').trim())
      text(s.footerCta.trim(), W - 56, D - 52, `800 22px ${ui}`, GREEN, 'right', tw);
    if (isElementActive(s, 'domain') && (s.domainText || '').trim())
      text(s.domainText.trim(), tx, D - 52, '800 22px Inter, sans-serif', '#8A7A5C');
    return done({ x: 0, y: 0, w: railW, h: D });
  }

  /* 7 · Full-bleed cinematic scrim — deep-teal photo, headline on scrim */
  if (variant === 'redo4_cinematic') {
    drawPhotoArea(ctx, rc, 0, 0, W, D, 0, 'coast');
    // Deep-teal grade over the whole frame
    ctx.fillStyle = 'rgba(3,58,64,0.34)';
    ctx.fillRect(0, 0, W, D);
    const top = ctx.createLinearGradient(0, 0, 0, 190);
    top.addColorStop(0, 'rgba(2,24,28,0.66)');
    top.addColorStop(1, 'rgba(2,24,28,0)');
    ctx.fillStyle = top;
    ctx.fillRect(0, 0, W, 190);
    const scrim = ctx.createLinearGradient(0, D * 0.42, 0, D);
    scrim.addColorStop(0, 'rgba(2,26,30,0)');
    scrim.addColorStop(0.55, 'rgba(2,26,30,0.62)');
    scrim.addColorStop(1, 'rgba(2,26,30,0.94)');
    ctx.fillStyle = scrim;
    ctx.fillRect(0, D * 0.42, W, D * 0.58);

    // Logo pill top-left, date top-right
    if (isElementActive(s, 'logo')) {
      ctx.fillStyle = 'rgba(255,255,255,0.94)';
      roundRect(ctx, 40, 36, 268, 60, 30);
      ctx.fill();
      logoAt(62, 44, 44, true);
    }
    dateAt(W - 44, 66, 'rgba(255,255,255,0.92)');
    pill(cat || 'আন্তর্জাতিক', 52, D - 392, '#0EA5A4', '#FFFFFF');
    headline(52, D - 328, W - 104, 216, 'left', '#FFFFFF', '#FDE047', 'rgba(224,242,254,0.92)', true);
    ctx.fillStyle = 'rgba(255,255,255,0.28)';
    ctx.fillRect(52, D - 92, W - 104, 1.6);
    footLine(D - 54, 'rgba(255,255,255,0.85)', '#5EEAD4', 52);
    credit(52, D - 116);
    return done({ x: 0, y: 0, w: W, h: D });
  }

  /* 8 · Inset cream broadsheet — burgundy frame, inset photo, quiet footer */
  if (variant === 'redo4_cream') {
    const CREAM = '#FAF4E6';
    const BURG = '#6E1423';
    const INK = '#241C14';
    ctx.fillStyle = CREAM;
    ctx.fillRect(0, 0, W, D);
    overlayPaperGrain(ctx, s, 0, 0, W, D);
    ctx.strokeStyle = BURG;
    ctx.lineWidth = 3;
    ctx.strokeRect(34, 34, W - 68, D - 68);
    ctx.lineWidth = 1.2;
    ctx.strokeRect(46, 46, W - 92, D - 92);
    // Corner diamonds on the frame
    [[34, 34], [W - 34, 34], [34, D - 34], [W - 34, D - 34]].forEach(([cx, cy]) => {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(Math.PI / 4);
      ctx.fillStyle = BURG;
      ctx.fillRect(-7, -7, 14, 14);
      ctx.restore();
    });
    dateAt(78, 92, '#8A6D4F', 'left');
    logoAt(W - 78, 66, 44, true, true);
    if (cat)
      text(cat, W / 2, 92, `800 23px ${ui}`, BURG, 'center');
    ctx.strokeStyle = hexToRgba(BURG, 0.45);
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(78, 128);
    ctx.lineTo(W - 78, 128);
    ctx.stroke();

    const px = 92;
    const py = 156;
    const pw = W - 184;
    const ph = Math.round(D * 0.4);
    drawPhotoArea(ctx, rc, px, py, pw, ph, 4, 'street');
    ctx.strokeStyle = hexToRgba(INK, 0.35);
    ctx.lineWidth = 1.6;
    ctx.strokeRect(px, py, pw, ph);
    credit(px + 14, py + ph - 14);
    if (sub)
      text(`ছবি: ${sub}`, px, py + ph + 34, `600 21px ${ui}`, '#8A6D4F', 'left', pw);
    headline(92, py + ph + 66, W - 184, 196, 'center', INK, BURG);
    ctx.strokeStyle = hexToRgba(BURG, 0.45);
    ctx.beginPath();
    ctx.moveTo(78, D - 104);
    ctx.lineTo(W - 78, D - 104);
    ctx.stroke();
    if (isElementActive(s, 'domain') && (s.domainText || '').trim())
      text(s.domainText.trim(), 78, D - 68, '800 21px Inter, sans-serif', '#8A6D4F');
    if (isElementActive(s, 'footerCta') && (s.footerCta || '').trim())
      text(s.footerCta.trim(), W - 78, D - 68, `800 21px ${ui}`, BURG, 'right', W * 0.5);
    return done({ x: px, y: py, w: pw, h: ph }, py + ph);
  }

  /* 9 · Brush-stroke breaking — emerald swash, slanted badge, ticker foot */
  if (variant === 'redo4_brush') {
    const photoH = Math.round(D * 0.56);
    drawPhotoArea(ctx, rc, 0, 0, W, photoH, 0, 'crowd');
    const top = ctx.createLinearGradient(0, 0, 0, 160);
    top.addColorStop(0, 'rgba(0,0,0,0.6)');
    top.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = top;
    ctx.fillRect(0, 0, W, 160);
    logoAt(42, 34, 44, false, false, true);
    dateAt(W - 42, 56, 'rgba(255,255,255,0.92)');

    ctx.fillStyle = '#0D1210';
    ctx.fillRect(0, photoH, W, D - photoH);
    // Rough emerald brush swash angled across the seam (deterministic jitter)
    const swashY = photoH - 34;
    const swashH = 128;
    ctx.save();
    ctx.translate(W / 2, swashY + swashH / 2);
    ctx.rotate(-0.022);
    ctx.translate(-W / 2, -(swashY + swashH / 2));
    const jag = [0, 14, -8, 20, -14, 10, -4, 18, -10, 6, 0];
    ctx.beginPath();
    jag.forEach((j, i) => {
      const x = -30 + (i / (jag.length - 1)) * (W + 60);
      const y = swashY + j;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    [...jag].reverse().forEach((j, i) => {
      const x = W + 30 - (i / (jag.length - 1)) * (W + 60);
      ctx.lineTo(x, swashY + swashH - j);
    });
    ctx.closePath();
    const bg2 = ctx.createLinearGradient(0, swashY, W, swashY + swashH);
    bg2.addColorStop(0, '#047857');
    bg2.addColorStop(1, '#065F46');
    ctx.fillStyle = bg2;
    ctx.fill();
    // Dry-brush streaks
    ctx.strokeStyle = 'rgba(255,255,255,0.16)';
    ctx.lineWidth = 3;
    [0.24, 0.48, 0.72].forEach((f, i) => {
      ctx.beginPath();
      ctx.moveTo(30 + i * 60, swashY + swashH * f);
      ctx.lineTo(W - 140 - i * 90, swashY + swashH * f - 6);
      ctx.stroke();
    });
    ctx.restore();

    // Slanted parallelogram ব্রেকিং badge at the seam
    ctx.save();
    ctx.translate(52, photoH - 96);
    ctx.transform(1, 0, -0.32, 1, 0, 0);
    ctx.fillStyle = '#D92638';
    ctx.fillRect(0, 0, 252, 56);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `800 30px ${ui}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(badge.replace(/^●\s*/, '') || 'ব্রেকিং নিউজ', 132, 30);
    ctx.restore();

    headline(54, photoH + 118, W - 108, D - photoH - 236, 'left', '#FFFFFF', '#FDE047', 'rgba(209,250,229,0.9)', true);
    // Thin ticker footer
    const tickY = D - 64;
    ctx.fillStyle = '#D92638';
    ctx.fillRect(0, tickY, 196, 64);
    text('সর্বশেষ', 98, tickY + 33, `800 26px ${ui}`, '#FFFFFF', 'center');
    ctx.fillStyle = '#161D1A';
    ctx.fillRect(196, tickY, W - 196, 64);
    const tickText = [s.footerCta?.trim(), dateText].filter(Boolean).join('  ·  ');
    if (tickText)
      text(tickText, 224, tickY + 33, `700 23px ${ui}`, 'rgba(255,255,255,0.92)', 'left', W - 260);
    credit(W - 196, photoH - 18);
    return done({ x: 0, y: 0, w: W, h: photoH }, photoH);
  }

  /* 10 · Center-logo 16:9 thumbnail — red disc badge, huge centred headline */
  if (variant === 'redo4_thumb') {
    drawPhotoArea(ctx, rc, 0, 0, W, D, 0, 'night');
    ctx.fillStyle = 'rgba(5,8,16,0.52)';
    ctx.fillRect(0, 0, W, D);
    // Vignette bars top + bottom
    const vt = ctx.createLinearGradient(0, 0, 0, D * 0.3);
    vt.addColorStop(0, 'rgba(0,0,0,0.85)');
    vt.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = vt;
    ctx.fillRect(0, 0, W, D * 0.3);
    const vb = ctx.createLinearGradient(0, D * 0.62, 0, D);
    vb.addColorStop(0, 'rgba(0,0,0,0)');
    vb.addColorStop(1, 'rgba(0,0,0,0.9)');
    ctx.fillStyle = vb;
    ctx.fillRect(0, D * 0.62, W, D * 0.38);
    // Side vignettes
    [0, 1].forEach((side) => {
      const vs = ctx.createLinearGradient(side ? W : 0, 0, side ? W * 0.82 : W * 0.18, 0);
      vs.addColorStop(0, 'rgba(0,0,0,0.55)');
      vs.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = vs;
      ctx.fillRect(side ? W * 0.82 : 0, 0, W * 0.18, D);
    });

    if (cat) pill(cat, 44, 36, '#D92638', '#FFFFFF', `800 21px ${ui}`);
    dateAt(W - 44, 58, 'rgba(255,255,255,0.88)');
    // Circular red logo badge, dead centre above the headline
    const cx = W / 2;
    const cy = Math.round(D * 0.3);
    const r = 58;
    ctx.save();
    ctx.shadowColor = 'rgba(217,38,56,0.65)';
    ctx.shadowBlur = 34;
    ctx.fillStyle = '#D92638';
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(cx, cy, r - 3, 0, Math.PI * 2);
    ctx.stroke();
    // Magnifier mark (lens + handle) echoing the channel logo
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(cx - 8, cy - 10, 24, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx + 10, cy + 8);
    ctx.lineTo(cx + 30, cy + 30);
    ctx.stroke();
    text('ELAKALENS', cx, cy + r + 30, '800 21px Inter, sans-serif', 'rgba(255,255,255,0.92)', 'center');
    headline(90, Math.round(D * 0.52), W - 180, Math.round(D * 0.32), 'center', '#FFFFFF', '#FDE047');
    if (sub)
      text(sub, cx, D - 42, `700 25px ${ui}`, 'rgba(255,255,255,0.9)', 'center', W - 240);
    return done({ x: 0, y: 0, w: W, h: D });
  }

  /* 11 · Halftone-arch quote — dot texture, arch portrait, quote opposite */
  if (variant === 'redo4_halftone') {
    const VIOLET = '#2A1450';
    const g = ctx.createLinearGradient(0, 0, W, D);
    g.addColorStop(0, '#3B1D6E');
    g.addColorStop(1, VIOLET);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, D);
    // Halftone dot field, dots swelling toward the portrait side
    for (let gx = 26; gx < W; gx += 34)
      for (let gy = 26; gy < D; gy += 34) {
        const t = gx / W;
        ctx.fillStyle = `rgba(196,181,253,${0.05 + t * 0.16})`;
        ctx.beginPath();
        ctx.arc(gx, gy, 1.6 + t * 4.6, 0, Math.PI * 2);
        ctx.fill();
      }
    logoAt(48, 42, 42, false, false, true);
    dateAt(W - 48, 62, 'rgba(221,214,254,0.85)');

    // Arch-shaped portrait mask, right side
    const aw = Math.round(W * 0.42);
    const ah = Math.round(D * 0.66);
    const ax = W - aw - 64;
    const ay = Math.round(D * 0.17);
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.5)';
    ctx.shadowBlur = 34;
    ctx.shadowOffsetY = 14;
    archPath(ax - 8, ay - 8, aw + 16, ah + 16);
    ctx.fillStyle = '#F59E0B';
    ctx.fill();
    ctx.restore();
    ctx.save();
    archPath(ax, ay, aw, ah);
    ctx.clip();
    drawPhotoArea(ctx, rc, ax, ay, aw, ah, 0, 'portrait');
    ctx.restore();
    credit(ax + 16, ay + ah - 16);

    const tx = 56;
    const tw = ax - tx - 44;
    text('“', tx - 4, 196, '800 130px Georgia, serif', '#F59E0B');
    headline(tx, 262, tw, Math.round(D * 0.4), 'left', '#FFFFFF', '#FCD34D');
    const nameY = ay + ah + 56;
    if (sub) text(sub, tx, nameY, `800 30px ${ui}`, '#FFFFFF', 'left', W - tx - 64);
    if (cat) pill(cat, tx, nameY + 34, 'rgba(245,158,11,0.2)', '#FCD34D', `800 21px ${ui}`);
    footLine(D - 52, 'rgba(221,214,254,0.8)', '#FCD34D', 56);
    return done({ x: ax, y: ay, w: aw, h: ah });
  }

  /* 12 · Duotone editorial — indigo/amber photo, overlapping headline panel */
  if (variant === 'redo4_duotone') {
    const INDIGO = '#1E1B4B';
    const AMBER = '#F59E0B';
    ctx.fillStyle = '#F5EFE3';
    ctx.fillRect(0, 0, W, D);
    overlayPaperGrain(ctx, s, 0, 0, W, D);
    const photoH = Math.round(D * 0.6);
    drawPhotoArea(ctx, rc, 0, 0, W, photoH, 0, 'hills');
    // Duotone treatment: indigo shadows, amber light
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, W, photoH);
    ctx.clip();
    ctx.globalCompositeOperation = 'multiply';
    const dg = ctx.createLinearGradient(0, 0, W, photoH);
    dg.addColorStop(0, '#8B93E8');
    dg.addColorStop(0.55, '#4F46A8');
    dg.addColorStop(1, '#23205E');
    ctx.fillStyle = dg;
    ctx.fillRect(0, 0, W, photoH);
    ctx.globalCompositeOperation = 'soft-light';
    const ag = ctx.createRadialGradient(W * 0.72, photoH * 0.3, 40, W * 0.72, photoH * 0.3, W * 0.75);
    ag.addColorStop(0, 'rgba(245,158,11,0.95)');
    ag.addColorStop(1, 'rgba(245,158,11,0)');
    ctx.fillStyle = ag;
    ctx.fillRect(0, 0, W, photoH);
    ctx.globalCompositeOperation = 'source-over';
    const shade = ctx.createLinearGradient(0, 0, 0, 170);
    shade.addColorStop(0, 'rgba(20,18,60,0.62)');
    shade.addColorStop(1, 'rgba(20,18,60,0)');
    ctx.fillStyle = shade;
    ctx.fillRect(0, 0, W, 170);
    ctx.restore();

    logoAt(46, 38, 44, false, false, true);
    dateAt(W - 46, 60, 'rgba(255,255,255,0.92)');
    // Kicker on the photo with an amber rule
    ctx.fillStyle = AMBER;
    ctx.fillRect(52, photoH - 118, 64, 6);
    text(cat || 'জীবনযাপন', 52, photoH - 82, `800 27px ${ui}`, '#FFFFFF', 'left', W * 0.6);
    credit(W - 198, photoH - 20);

    // Headline panel overlapping the photo edge, offset left
    const panelX = 52;
    const panelY = photoH - 44;
    const panelW = Math.round(W * 0.8);
    const panelH = Math.round(D * 0.27);
    ctx.save();
    ctx.shadowColor = 'rgba(30,27,75,0.35)';
    ctx.shadowBlur = 28;
    ctx.shadowOffsetY = 12;
    ctx.fillStyle = '#FFFDF6';
    ctx.fillRect(panelX, panelY, panelW, panelH);
    ctx.restore();
    ctx.fillStyle = AMBER;
    ctx.fillRect(panelX, panelY, panelW, 7);
    headline(panelX + 40, panelY + 36, panelW - 80, panelH - 64, 'left', INDIGO, '#B45309');
    // Column rule right of the panel with a vertical caption
    const ruleX = panelX + panelW + 44;
    ctx.strokeStyle = hexToRgba(INDIGO, 0.4);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(ruleX, panelY + 6);
    ctx.lineTo(ruleX, panelY + panelH);
    ctx.stroke();
    ctx.save();
    ctx.translate(ruleX + 34, panelY + panelH / 2);
    ctx.rotate(Math.PI / 2);
    text('এলাকালেন্স ফিচার ডেস্ক', 0, 0, `700 20px ${ui}`, hexToRgba(INDIGO, 0.65), 'center');
    ctx.restore();
    if (sub) {
      const lines = wrapPlainLines(ctx, sub, W - 160).slice(0, 2);
      ctx.font = `600 25px ${ui}`;
      lines.forEach((ln, i) =>
        text(ln, 52, panelY + panelH + 48 + i * 37, `600 25px ${ui}`, '#4A4234')
      );
    }
    footLine(D - 50, '#8A7A5C', INDIGO, 52);
    return done({ x: 0, y: 0, w: W, h: photoH }, photoH);
  }

  return null;
}
