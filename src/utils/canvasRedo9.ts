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
   Redo batch 9 — twelve more bespoke layouts (Sundarbans mangrove, hilsha
   river, monsoon umbrella, baul ektara, pitha plate, mango orchard, jute
   bundles, hard-hat safety, blood donation, sapling in hands, bookshelf,
   kite festival). Each is keyed on its exact designVariant, so sibling
   presets keep the old mould. Every card carries the bottom advertisement
   bar (renderer sponsor dock); no side rails. Reference ideas only —
   nothing copied. All texture placement is deterministic (hash-based),
   never Math.random().
   ============================================================================ */

const hash01 = (i: number, salt = 0): number => {
  let h = (i + 1) * 2654435761 + salt * 40503;
  h = (h ^ (h >> 13)) * 1274126177;
  return ((h ^ (h >> 16)) >>> 0) / 4294967295;
};

export function renderRedo9(
  ctx: CanvasRenderingContext2D,
  rc: RenderContext
): ProTemplateResult | null {
  const { s, W, deckBottom: D, dateText } = rc;
  const variant = s.designVariant || '';
  if (!variant.startsWith('redo9_')) return null;

  const ui = getUiBodyFontStack(s);
  const rows: InfoRowItem[] = (Array.isArray(s.infoRows) ? s.infoRows : []).filter(
    (r) => (r?.label || '').trim() || (r?.value || '').trim()
  );
  const cat = (s.category || '').trim();
  const badge = (s.breakingBadgeText || '').replace(/^[●\s]+/, '').trim();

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
    const w = ctx.measureText(str).width + 38;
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
    ctx.lineCap = 'round';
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
  const ellipse = (
    x: number,
    y: number,
    rx: number,
    ry: number,
    fill?: string,
    stroke?: string,
    w = 2,
    rot = 0
  ) => {
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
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
  const leaf = (x: number, y: number, len: number, angle: number, color: string) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(len * 0.45, -len * 0.34, len, 0);
    ctx.quadraticCurveTo(len * 0.45, len * 0.34, 0, 0);
    ctx.fill();
    ctx.strokeStyle = 'rgba(20,50,25,0.35)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(4, 0);
    ctx.lineTo(len - 5, 0);
    ctx.stroke();
    ctx.restore();
  };
  const rowChips = (
    y: number,
    bg: string,
    labelColor: string,
    valueColor: string,
    x0 = 64,
    totalW = W - 128,
    h = 92
  ) => {
    rows.slice(0, 3).forEach((r, i) => {
      const w = totalW / 3 - 14;
      const x = x0 + i * (totalW / 3);
      ctx.fillStyle = bg;
      roundRect(ctx, x, y, w, h, 14);
      ctx.fill();
      text(r.label, x + w / 2, y + h * 0.3, `700 20px ${ui}`, labelColor, 'center', w - 20);
      text(r.value, x + w / 2, y + h * 0.7, `800 27px ${ui}`, valueColor, 'center', w - 20);
    });
  };

  /* 1 · Sundarbans — canopy layers, mangrove roots, river band, deer */
  if (variant === 'redo9_sundarbans') {
    const bg = ctx.createLinearGradient(0, 0, 0, D);
    bg.addColorStop(0, '#0B2018');
    bg.addColorStop(0.55, '#143527');
    bg.addColorStop(1, '#0A1B13');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, D);
    // canopy layers across the top
    const canopyCols = ['#1E4D33', '#2A6540', '#173D29', '#35734A'];
    for (let i = 0; i < 26; i++) {
      const x = hash01(i, 91) * W;
      const y = 6 + hash01(i, 92) * 150;
      const r = 58 + hash01(i, 93) * 86;
      ellipse(x, y, r, r * 0.62, canopyCols[i % 4]);
    }
    // hanging vines
    for (let i = 0; i < 9; i++) {
      const x = 70 + i * 118 + hash01(i, 94) * 40;
      ctx.save();
      ctx.strokeStyle = 'rgba(94,158,106,0.75)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(x, 60);
      ctx.quadraticCurveTo(x + 24, 150, x - 8, 226 + hash01(i, 95) * 60);
      ctx.stroke();
      ctx.restore();
      leaf(x - 8, 210 + hash01(i, 95) * 60, 44, 2.5, '#3E7D4E');
    }
    logoAt(48, 40, 46, false);
    dateAt(W - 48, 62, 'rgba(220,242,226,0.85)');
    // photo window framed by the forest
    const px = 70;
    const py = 218;
    const pw = W - 140;
    const ph = 424;
    ctx.fillStyle = '#E9D9AE';
    roundRect(ctx, px - 10, py - 10, pw + 20, ph + 20, 26);
    ctx.fill();
    drawPhotoArea(ctx, rc, px, py, pw, ph, 18, 'hills');
    // river band over the photo foot
    ctx.save();
    roundRect(ctx, px, py, pw, ph, 18);
    ctx.clip();
    const river = ctx.createLinearGradient(0, py + ph - 118, 0, py + ph);
    river.addColorStop(0, 'rgba(38,110,104,0.25)');
    river.addColorStop(1, 'rgba(16,70,72,0.92)');
    ctx.fillStyle = river;
    ctx.fillRect(px, py + ph - 118, pw, 118);
    for (let r = 0; r < 4; r++) {
      ctx.save();
      ctx.strokeStyle = 'rgba(220,245,235,0.55)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      for (let x = px + 30; x <= px + pw - 30; x += 22) {
        const y = py + ph - 92 + r * 24 + Math.sin((x + r * 70) / 42) * 5;
        if (x === px + 30) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.restore();
    }
    // mangrove prop roots rising from the water
    [150, 330, 760, 920].forEach((rx, ri) => {
      const baseY = py + ph - 6;
      const topY = py + ph - 190 - (ri % 2) * 36;
      ctx.save();
      ctx.strokeStyle = '#3A2A1C';
      ctx.lineCap = 'round';
      ctx.lineWidth = 13;
      ctx.beginPath();
      ctx.moveTo(rx, baseY);
      ctx.quadraticCurveTo(rx + 8, (baseY + topY) / 2, rx, topY);
      ctx.stroke();
      ctx.lineWidth = 8;
      [-64, -34, 34, 64].forEach((dx) => {
        ctx.beginPath();
        ctx.moveTo(rx, topY + 84);
        ctx.quadraticCurveTo(rx + dx * 0.6, baseY - 66, rx + dx, baseY);
        ctx.stroke();
      });
      ctx.restore();
      ellipse(rx, topY - 26, 92, 48, ri % 2 ? '#2A6540' : '#35734A');
      ellipse(rx - 44, topY - 6, 62, 36, '#1E4D33');
    });
    // deer silhouette on the bank
    const dx0 = 500;
    const dy0 = py + ph - 96;
    ctx.fillStyle = '#241A10';
    ellipse(dx0, dy0, 58, 30, '#241A10');
    ctx.save();
    ctx.strokeStyle = '#241A10';
    ctx.lineCap = 'round';
    ctx.lineWidth = 15;
    ctx.beginPath();
    ctx.moveTo(dx0 + 44, dy0 - 16);
    ctx.lineTo(dx0 + 78, dy0 - 66);
    ctx.stroke();
    ctx.lineWidth = 8;
    [-38, -14, 26, 46].forEach((lx) => {
      ctx.beginPath();
      ctx.moveTo(dx0 + lx, dy0 + 20);
      ctx.lineTo(dx0 + lx + (lx < 0 ? -6 : 6), dy0 + 74);
      ctx.stroke();
    });
    // antlers
    ctx.lineWidth = 5;
    [[0, -1], [14, 1]].forEach(([ox]) => {
      ctx.beginPath();
      ctx.moveTo(dx0 + 84 + ox, dy0 - 78);
      ctx.quadraticCurveTo(dx0 + 92 + ox, dy0 - 112, dx0 + 78 + ox, dy0 - 132);
      ctx.moveTo(dx0 + 88 + ox, dy0 - 104);
      ctx.lineTo(dx0 + 108 + ox, dy0 - 118);
      ctx.stroke();
    });
    ctx.restore();
    ellipse(dx0 + 88, dy0 - 72, 24, 15, '#241A10', undefined, 2, -0.5);
    ctx.restore();
    credit(px + 18, py + ph - 14);
    // tiger-stripe accent ribbon on the right edge
    ctx.save();
    ctx.beginPath();
    ctx.rect(W - 34, 250, 34, 360);
    ctx.clip();
    ctx.fillStyle = '#E8862E';
    ctx.fillRect(W - 34, 250, 34, 360);
    ctx.fillStyle = '#1C130A';
    for (let i = 0; i < 9; i++) {
      ctx.save();
      ctx.translate(W - 17, 272 + i * 42);
      ctx.rotate(0.5);
      ctx.fillRect(-26, -6, 52, 12);
      ctx.restore();
    }
    ctx.restore();
    pill(badge || cat || 'পরিবেশ ও বন', 64, 682, '#E8862E', '#241203', `800 21px ${ui}`, 'left', 40);
    headline(64, 742, W - 128, 238, 'left', '#F2F7EE', '#F5B544', 'rgba(205,232,212,0.9)', true);
    rowChips(1004, 'rgba(233,217,174,0.14)', 'rgba(205,232,212,0.85)', '#F7EFD2');
    footLine(D - 48, 'rgba(205,232,212,0.85)', '#F5B544', 64);
    return done({ x: px, y: py, w: pw, h: ph }, py + ph);
  }

  /* 2 · Hilsha river — dawn, fishing boat, cast-net arc, silver fish */
  if (variant === 'redo9_hilsha') {
    const sky = ctx.createLinearGradient(0, 0, 0, D);
    sky.addColorStop(0, '#F9D9A0');
    sky.addColorStop(0.42, '#F2B880');
    sky.addColorStop(0.62, '#7FB3B0');
    sky.addColorStop(1, '#14535A');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, D);
    // dawn sun + glow
    const glow = ctx.createRadialGradient(828, 238, 10, 828, 238, 300);
    glow.addColorStop(0, 'rgba(255,236,190,0.95)');
    glow.addColorStop(1, 'rgba(255,236,190,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(480, 0, 600, 560);
    circle(828, 238, 74, '#FFF3D6');
    // far bank tree line
    ctx.fillStyle = '#3E5F52';
    ctx.beginPath();
    ctx.moveTo(0, 560);
    for (let i = 0; i <= 12; i++)
      ctx.lineTo((W * i) / 12, 560 - 18 - hash01(i, 96) * 34);
    ctx.lineTo(W, 560);
    ctx.closePath();
    ctx.fill();
    // river sheen lines
    for (let r = 0; r < 9; r++) {
      const y = 606 + r * 36;
      const inset = hash01(r, 97) * 260;
      line(50 + inset, y, 430 + inset, y, 'rgba(255,240,205,0.5)', 4);
      line(620 + inset * 0.5, y + 14, 1010, y + 14, 'rgba(220,245,240,0.4)', 4);
    }
    logoAt(48, 40, 46, true);
    dateAt(W - 48, 62, '#5C4326');
    pill(badge || cat || 'নদী ও বাজার', W / 2, 104, '#14535A', '#FFF7E6', `800 21px ${ui}`, 'center', 40);
    headline(90, 164, W - 180, 210, 'center', '#26343A', '#B44120', '#5C4A36', true);
    // cast net: translucent sector with radial + arc mesh
    const nx = 660;
    const ny = 520;
    const nr = 286;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(nx, ny);
    ctx.arc(nx, ny, nr, 0.15, Math.PI * 0.92);
    ctx.closePath();
    ctx.fillStyle = 'rgba(255,255,255,0.16)';
    ctx.fill();
    ctx.clip();
    ctx.strokeStyle = 'rgba(255,255,255,0.65)';
    ctx.lineWidth = 2;
    for (let i = 0; i <= 12; i++) {
      const a = 0.15 + (i / 12) * (Math.PI * 0.92 - 0.15);
      ctx.beginPath();
      ctx.moveTo(nx, ny);
      ctx.lineTo(nx + Math.cos(a) * nr, ny + Math.sin(a) * nr);
      ctx.stroke();
    }
    [0.3, 0.55, 0.8, 1].forEach((f) => {
      ctx.beginPath();
      ctx.arc(nx, ny, nr * f, 0.15, Math.PI * 0.92);
      ctx.stroke();
    });
    ctx.restore();
    // silver fish shapes leaping / in the net
    const fish = (x: number, y: number, len: number, angle: number, flip = 1) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(angle);
      ctx.scale(flip, 1);
      const g = ctx.createLinearGradient(0, -len * 0.22, 0, len * 0.22);
      g.addColorStop(0, '#EDF4F6');
      g.addColorStop(0.55, '#B9CDD4');
      g.addColorStop(1, '#7E9AA6');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(0, 0, len / 2, len * 0.21, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-len / 2 + 4, 0);
      ctx.lineTo(-len / 2 - len * 0.3, -len * 0.24);
      ctx.lineTo(-len / 2 - len * 0.3, len * 0.24);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(70,100,112,0.6)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(len * 0.22, 0, len * 0.17, -1.1, 1.1);
      ctx.stroke();
      circle(len * 0.34, -len * 0.05, 4.5, '#26343A');
      ctx.restore();
    };
    fish(742, 676, 128, -0.5);
    fish(612, 742, 104, 0.35, -1);
    fish(856, 756, 92, -0.9);
    fish(238, 700, 112, -0.65);
    // fishing boat + fisherman silhouette
    const bx = 330;
    const by = 724;
    ctx.fillStyle = '#26343A';
    ctx.beginPath();
    ctx.moveTo(bx - 238, by);
    ctx.quadraticCurveTo(bx, by + 92, bx + 238, by);
    ctx.lineTo(bx + 178, by - 34);
    ctx.lineTo(bx - 178, by - 34);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#8A5A33';
    ctx.fillRect(bx - 178, by - 44, 356, 14);
    // woven basket of fish on the boat
    ctx.fillStyle = '#B07B45';
    ctx.beginPath();
    ctx.moveTo(bx - 150, by - 44);
    ctx.lineTo(bx - 52, by - 44);
    ctx.lineTo(bx - 66, by - 104);
    ctx.lineTo(bx - 136, by - 104);
    ctx.closePath();
    ctx.fill();
    fish(bx - 104, by - 112, 84, -0.25);
    [-132, -104, -76].forEach((dx) =>
      line(bx + dx, by - 100, bx + dx + 8, by - 48, 'rgba(90,55,25,0.65)', 4)
    );
    // fisherman casting toward the net
    circle(bx + 92, by - 176, 25, '#B97A4A');
    ctx.save();
    ctx.fillStyle = '#26343A';
    ctx.beginPath();
    ctx.ellipse(bx + 92, by - 192, 30, 13, 0, Math.PI, 0);
    ctx.fill();
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#7C3F1A';
    ctx.lineWidth = 27;
    ctx.beginPath();
    ctx.moveTo(bx + 90, by - 150);
    ctx.quadraticCurveTo(bx + 102, by - 96, bx + 92, by - 46);
    ctx.stroke();
    ctx.strokeStyle = '#B97A4A';
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.moveTo(bx + 98, by - 134);
    ctx.quadraticCurveTo(bx + 196, by - 168, bx + 292, by - 204);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(bx + 88, by - 122);
    ctx.quadraticCurveTo(bx + 38, by - 92, bx + 10, by - 50);
    ctx.stroke();
    ctx.restore();
    line(bx + 292, by - 204, nx, ny, 'rgba(38,52,58,0.7)', 3.5);
    rowChips(D - 150, 'rgba(255,247,230,0.92)', '#7A5A34', '#14535A', 64, W - 128, 88);
    footLine(D - 36, 'rgba(255,247,230,0.9)', '#F5B544', 64);
    return done({ x: 90, y: 430, w: W - 180, h: 380 });
  }

  /* 3 · Monsoon umbrella — scalloped canopy, rain, puddle reflections */
  if (variant === 'redo9_monsoon') {
    const bg = ctx.createLinearGradient(0, 0, 0, D);
    bg.addColorStop(0, '#DCE8EC');
    bg.addColorStop(0.6, '#AEC6D2');
    bg.addColorStop(1, '#7E9DB0');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, D);
    // rain streaks (deterministic)
    for (let i = 0; i < 150; i++) {
      const x = hash01(i, 101) * (W + 120) - 60;
      const y = hash01(i, 102) * D;
      const len = 34 + hash01(i, 103) * 46;
      line(x, y, x - len * 0.28, y + len, 'rgba(70,110,135,0.4)', 3);
    }
    // soft clouds
    [[170, 120, 120], [880, 96, 140], [540, 66, 100]].forEach(([x, y, r]) => {
      ellipse(x, y, r, r * 0.42, 'rgba(255,255,255,0.75)');
      ellipse(x + r * 0.5, y + 12, r * 0.7, r * 0.36, 'rgba(255,255,255,0.65)');
    });
    logoAt(48, 40, 46, true);
    dateAt(W - 48, 62, '#3D5A6B');
    // big umbrella canopy with alternating panels + scalloped edge
    const ux = W / 2;
    const uy = 430;
    const ur = 470;
    const panelCols = ['#0F766E', '#E4572E', '#F2B544', '#155E75'];
    const panels = 8;
    for (let i = 0; i < panels; i++) {
      const a0 = Math.PI + (i / panels) * Math.PI;
      const a1 = Math.PI + ((i + 1) / panels) * Math.PI;
      ctx.fillStyle = panelCols[i % 4];
      ctx.beginPath();
      ctx.moveTo(ux, uy);
      ctx.arc(ux, uy, ur, a0, a1);
      ctx.closePath();
      ctx.fill();
    }
    // scallops along the rim
    for (let i = 0; i < panels; i++) {
      const a = Math.PI + ((i + 0.5) / panels) * Math.PI;
      const sx = ux + Math.cos(a) * ur;
      const sy = uy + Math.sin(a) * ur;
      circle(sx, sy, 34, panelCols[i % 4]);
    }
    // ribs + finial + shaft + hook handle
    for (let i = 0; i <= panels; i++) {
      const a = Math.PI + (i / panels) * Math.PI;
      line(ux, uy, ux + Math.cos(a) * ur, uy + Math.sin(a) * ur, 'rgba(20,40,50,0.45)', 4);
    }
    line(ux, uy - ur - 34, ux, uy - ur + 6, '#26343A', 9);
    circle(ux, uy - ur - 42, 13, '#E4572E');
    line(ux, uy, ux, uy + 64, '#26343A', 11);
    ctx.save();
    ctx.strokeStyle = '#26343A';
    ctx.lineWidth = 11;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(ux - 30, uy + 64, 30, 0, Math.PI, false);
    ctx.stroke();
    ctx.restore();
    // drips off the rim
    for (let i = 0; i < 10; i++) {
      const a = Math.PI + ((i + 0.5) / 10) * Math.PI;
      const sx = ux + Math.cos(a) * (ur + 6);
      const sy = uy + Math.sin(a) * (ur + 6);
      line(sx, sy + 16, sx - 5, sy + 52, 'rgba(70,110,135,0.75)', 4);
      circle(sx - 6, sy + 60, 5, 'rgba(70,110,135,0.8)');
    }
    pill(badge || cat || 'আবহাওয়া', W / 2, 530, '#155E75', '#FFFFFF', `800 21px ${ui}`, 'center', 40);
    headline(90, 590, W - 180, 204, 'center', '#17303E', '#C2410C', '#3D5A6B', true);
    // photo strip under the headline
    const px = 90;
    const py = 812;
    const pw = W - 180;
    const ph = 208;
    ctx.fillStyle = '#FFFFFF';
    roundRect(ctx, px - 8, py - 8, pw + 16, ph + 16, 18);
    ctx.fill();
    drawPhotoArea(ctx, rc, px, py, pw, ph, 12, 'storm');
    credit(px + 16, py + ph - 12);
    // puddles with ripples + colour reflections
    [[240, 1092, 168], [620, 1118, 210], [920, 1086, 140]].forEach(([x, y, rx], pi) => {
      ellipse(x, y, rx, 30, 'rgba(220,238,246,0.85)');
      [0.72, 0.48, 0.26].forEach((f) =>
        ellipse(x, y, rx * f, 30 * f, undefined, 'rgba(70,110,135,0.55)', 2.5)
      );
      ellipse(x - rx * 0.3, y - 4, rx * 0.34, 8, ['rgba(228,87,46,0.5)', 'rgba(15,118,110,0.5)', 'rgba(242,181,68,0.55)'][pi]);
    });
    rowChips(D - 118, 'rgba(255,255,255,0.92)', '#5A7A8C', '#155E75', 64, W - 128, 72);
    footLine(D - 30, '#17303E', '#C2410C', 64);
    return done({ x: px, y: py, w: pw, h: ph }, py + ph);
  }

  /* 4 · Baul ektara — gourd instrument, saffron earth, melody swirls */
  if (variant === 'redo9_baul') {
    const bg = ctx.createLinearGradient(0, 0, W, D);
    bg.addColorStop(0, '#F8E7C4');
    bg.addColorStop(0.6, '#F0D29A');
    bg.addColorStop(1, '#E3B878');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, D);
    overlayPaperGrain(ctx, s, 0, 0, W, D);
    // swirling melody lines
    for (let r = 0; r < 6; r++) {
      ctx.save();
      ctx.strokeStyle = r % 2 ? 'rgba(180,83,9,0.4)' : 'rgba(122,82,32,0.35)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(760, 470, 120 + r * 74, Math.PI * 0.7, Math.PI * 2.15);
      ctx.stroke();
      ctx.restore();
    }
    // music notes (drawn, not font glyphs)
    const note = (x: number, y: number, scale: number, color: string) => {
      ellipse(x, y, 17 * scale, 12 * scale, color, undefined, 2, -0.35);
      line(x + 15 * scale, y - 4 * scale, x + 15 * scale, y - 58 * scale, color, 5 * scale);
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(x + 15 * scale, y - 58 * scale);
      ctx.quadraticCurveTo(x + 44 * scale, y - 48 * scale, x + 40 * scale, y - 22 * scale);
      ctx.quadraticCurveTo(x + 30 * scale, y - 38 * scale, x + 15 * scale, y - 40 * scale);
      ctx.closePath();
      ctx.fill();
    };
    note(852, 300, 1.15, '#9A3412');
    note(948, 470, 0.9, '#7A521F');
    note(790, 640, 0.8, '#B45309');
    note(150, 240, 0.85, '#9A3412');
    logoAt(48, 40, 46, true);
    dateAt(W - 48, 62, '#7A5A34');
    // sun disc behind the instrument
    circle(318, 560, 252, 'rgba(232,134,46,0.32)');
    circle(318, 560, 206, 'rgba(232,134,46,0.3)');
    // ektara: bamboo neck, gourd resonator, string, pegs, tassel
    ctx.save();
    ctx.translate(318, 560);
    ctx.rotate(0.16);
    // neck
    ctx.fillStyle = '#8A5A33';
    roundRect(ctx, -17, -392, 34, 470, 14);
    ctx.fill();
    ctx.fillStyle = '#6E4525';
    [-300, -190, -80].forEach((y) => ctx.fillRect(-17, y, 34, 9));
    // head + tuning pegs
    circle(0, -404, 30, '#6E4525');
    line(-52, -404, 52, -404, '#4A2E17', 11);
    circle(-58, -404, 13, '#4A2E17');
    circle(58, -404, 13, '#4A2E17');
    // gourd resonator
    const gourd = ctx.createRadialGradient(-52, 96, 20, 0, 150, 220);
    gourd.addColorStop(0, '#C97B3D');
    gourd.addColorStop(0.65, '#A65A28');
    gourd.addColorStop(1, '#7C3F1A');
    ctx.fillStyle = gourd;
    ctx.beginPath();
    ctx.ellipse(0, 152, 168, 188, 0, 0, Math.PI * 2);
    ctx.fill();
    // sound hole + painted ring
    circle(0, 118, 62, '#3A2110');
    circle(0, 118, 74, undefined, '#F2C063', 7);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      circle(Math.cos(a) * 92, 118 + Math.sin(a) * 92, 7, '#F2C063');
    }
    // bridge + single string
    ctx.fillStyle = '#4A2E17';
    ctx.fillRect(-44, 236, 88, 16);
    line(0, -398, 0, 244, 'rgba(255,244,214,0.95)', 4);
    // tassel threads
    for (let i = -2; i <= 2; i++)
      line(i * 13, 330, i * 19, 404, i % 2 ? '#C2410C' : '#B45309', 6);
    ctx.restore();
    // small hand drum at the base
    ellipse(150, 912, 86, 30, '#E8D9B8', '#7C3F1A', 5);
    ctx.fillStyle = '#A65A28';
    ctx.beginPath();
    ctx.moveTo(64, 912);
    ctx.quadraticCurveTo(84, 996, 150, 1004);
    ctx.quadraticCurveTo(216, 996, 236, 912);
    ctx.closePath();
    ctx.fill();
    for (let i = 0; i < 6; i++)
      line(78 + i * 29, 918, 92 + i * 23, 990, 'rgba(255,240,210,0.7)', 4);
    pill(badge || cat || 'লোকসংগীত', 548, 196, '#9A3412', '#FFF3DC', `800 21px ${ui}`, 'left', 40);
    headline(548, 262, W - 548 - 56, 330, 'left', '#3A2410', '#C2410C', '#7A5A34', true);
    // lyric strip
    ctx.fillStyle = 'rgba(255,248,232,0.85)';
    roundRect(ctx, 548, 648, W - 548 - 56, 118, 16);
    ctx.fill();
    ctx.strokeStyle = 'rgba(154,52,18,0.5)';
    ctx.lineWidth = 2.5;
    roundRect(ctx, 548, 648, W - 548 - 56, 118, 16);
    ctx.stroke();
    text('♪ মাটির সুর, মানুষের গান ♪', 548 + (W - 548 - 56) / 2, 690, `800 27px ${ui}`, '#9A3412', 'center', W - 548 - 96);
    text('একতারা · দোতারা · খমক', 548 + (W - 548 - 56) / 2, 730, `600 21px ${ui}`, '#7A5A34', 'center', W - 548 - 96);
    rowChips(1018, 'rgba(255,248,232,0.92)', '#9A6A3A', '#7C3F1A');
    footLine(D - 48, '#7A5A34', '#9A3412', 64);
    return done({ x: 120, y: 300, w: 400, h: 560 });
  }

  /* 5 · Pitha festival — clay plate, bhapa/chitoi/rolls, steam */
  if (variant === 'redo9_pitha') {
    const bg = ctx.createLinearGradient(0, 0, 0, D);
    bg.addColorStop(0, '#F7E3C8');
    bg.addColorStop(0.55, '#EFCEA6');
    bg.addColorStop(1, '#E2B183');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, D);
    overlayPaperGrain(ctx, s, 0, 0, W, D);
    // woven mat stripes behind the plate
    for (let i = 0; i < 12; i++) {
      ctx.fillStyle = i % 2 ? 'rgba(180,83,9,0.12)' : 'rgba(122,82,32,0.1)';
      ctx.fillRect(0, 470 + i * 46, W, 23);
    }
    logoAt(48, 40, 46, true);
    dateAt(W - 48, 62, '#7A5A34');
    pill(badge || cat || 'শীতের স্বাদ', W / 2, 104, '#B44120', '#FFF3DC', `800 21px ${ui}`, 'center', 40);
    headline(90, 166, W - 180, 210, 'center', '#3E2412', '#B44120', '#7A5A34', true);
    // steam curls
    [-210, -70, 80, 220].forEach((dx, i) => {
      ctx.save();
      ctx.strokeStyle = 'rgba(255,252,246,0.9)';
      ctx.lineWidth = 9;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(W / 2 + dx, 560);
      ctx.bezierCurveTo(
        W / 2 + dx - 42, 500,
        W / 2 + dx + 42, 452,
        W / 2 + dx - 8, 392 - (i % 2) * 26
      );
      ctx.stroke();
      ctx.restore();
    });
    // clay plate (concentric ellipses)
    const pcx = W / 2;
    const pcy = 800;
    ellipse(pcx, pcy + 26, 452, 196, 'rgba(90,50,25,0.28)');
    ellipse(pcx, pcy, 452, 202, '#A65A33');
    ellipse(pcx, pcy - 8, 414, 182, '#BC7040');
    ellipse(pcx, pcy - 12, 356, 152, '#8A4A28');
    ellipse(pcx, pcy - 14, 330, 140, '#9C5830');
    // painted rim dots
    for (let i = 0; i < 28; i++) {
      const a = (i / 28) * Math.PI * 2;
      circle(pcx + Math.cos(a) * 428, pcy - 4 + Math.sin(a) * 188, 7, '#F2C063');
    }
    // bhapa pitha domes (white, gur-coconut centre)
    const bhapa = (x: number, y: number, r: number) => {
      ctx.fillStyle = '#FFF8EC';
      ctx.beginPath();
      ctx.ellipse(x, y, r, r * 0.72, 0, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      ellipse(x, y, r, r * 0.2, '#F3E3C8');
      circle(x, y - r * 0.52, r * 0.3, '#B45309');
      circle(x - r * 0.1, y - r * 0.6, r * 0.12, '#D97706');
      for (let i = 0; i < 7; i++)
        circle(x + (hash01(i, 111) - 0.5) * r * 1.2, y - hash01(i, 112) * r * 0.4, 3.5, 'rgba(180,140,90,0.6)');
    };
    bhapa(pcx - 196, pcy - 6, 104);
    bhapa(pcx + 8, pcy - 44, 118);
    bhapa(pcx + 214, pcy - 2, 98);
    // chitoi discs with pitted tops
    const chitoi = (x: number, y: number, r: number) => {
      ellipse(x, y + 8, r, r * 0.42, '#C89B62');
      ellipse(x, y, r, r * 0.44, '#EFD9AE');
      for (let i = 0; i < 9; i++)
        circle(
          x + (hash01(i, 113) - 0.5) * r * 1.3,
          y + (hash01(i, 114) - 0.5) * r * 0.5,
          4.5,
          'rgba(160,110,60,0.55)'
        );
    };
    chitoi(pcx - 268, pcy + 74, 78);
    chitoi(pcx - 84, pcy + 96, 86);
    // patisapta rolls
    const roll = (x: number, y: number, angle: number) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(angle);
      ctx.fillStyle = '#F3D9A8';
      roundRect(ctx, -96, -27, 192, 54, 27);
      ctx.fill();
      ctx.strokeStyle = 'rgba(160,110,60,0.6)';
      ctx.lineWidth = 3;
      [-52, 0, 52].forEach((dx) => {
        ctx.beginPath();
        ctx.moveTo(dx, -25);
        ctx.quadraticCurveTo(dx + 12, 0, dx, 25);
        ctx.stroke();
      });
      ellipse(92, 0, 15, 25, '#FFF3DC', 'rgba(160,110,60,0.6)', 3);
      ellipse(92, 0, 7, 13, '#B45309');
      ctx.restore();
    };
    roll(pcx + 196, pcy + 84, -0.16);
    roll(pcx + 120, pcy + 126, 0.1);
    // banana-leaf garnish
    leaf(pcx - 330, pcy + 118, 150, 2.75, '#4E7D3A');
    leaf(pcx + 330, pcy + 118, 150, 0.4, '#4E7D3A');
    // menu tags
    rowChips(1052, 'rgba(255,248,232,0.94)', '#9A6A3A', '#7C3F1A');
    footLine(D - 48, '#7A5A34', '#B44120', 64);
    return done({ x: pcx - 452, y: pcy - 220, w: 904, h: 440 });
  }

  /* 6 · Mango season — orchard branches, hanging mangoes, crate */
  if (variant === 'redo9_mango') {
    const bg = ctx.createLinearGradient(0, 0, 0, D);
    bg.addColorStop(0, '#FFF3C4');
    bg.addColorStop(0.55, '#E9E7A8');
    bg.addColorStop(1, '#B7D77A');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, D);
    const mango = (x: number, y: number, r: number, angle = 0.3) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(angle);
      const g = ctx.createRadialGradient(-r * 0.35, -r * 0.4, r * 0.15, 0, 0, r * 1.25);
      g.addColorStop(0, '#FFE08A');
      g.addColorStop(0.55, '#F5B544');
      g.addColorStop(1, '#E07B2A');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(0, 0, r * 0.82, r, 0, 0, Math.PI * 2);
      ctx.fill();
      ellipse(-r * 0.34, -r * 0.42, r * 0.2, r * 0.34, 'rgba(255,255,255,0.55)', undefined, 2, -0.5);
      ctx.restore();
      line(x, y - r - 4, x + 8, y - r - 34, '#5C4326', 6);
      leaf(x + 8, y - r - 34, 58, -0.5, '#4E7D3A');
    };
    // branches sweeping in from the top corners
    const branch = (flip: number) => {
      ctx.save();
      ctx.strokeStyle = '#5C4326';
      ctx.lineCap = 'round';
      ctx.lineWidth = 20;
      ctx.beginPath();
      ctx.moveTo(flip > 0 ? -30 : W + 30, 60);
      ctx.quadraticCurveTo(flip > 0 ? 300 : W - 300, 150, flip > 0 ? 470 : W - 470, 118);
      ctx.stroke();
      ctx.lineWidth = 11;
      ctx.beginPath();
      ctx.moveTo(flip > 0 ? 190 : W - 190, 116);
      ctx.quadraticCurveTo(flip > 0 ? 330 : W - 330, 210, flip > 0 ? 430 : W - 430, 226);
      ctx.stroke();
      ctx.restore();
      for (let i = 0; i < 16; i++) {
        const t = i / 15;
        const x = flip > 0 ? 30 + t * 440 : W - 30 - t * 440;
        const y = 84 + Math.sin(t * Math.PI) * 66 + hash01(i, 121) * 44;
        leaf(x, y, 74 + hash01(i, 122) * 40, (flip > 0 ? 0.5 : 2.6) + (hash01(i, 123) - 0.5), i % 2 ? '#5E8F43' : '#47702F');
      }
    };
    branch(1);
    branch(-1);
    mango(196, 268, 62, 0.35);
    mango(392, 306, 52, -0.25);
    mango(W - 204, 272, 60, -0.3);
    mango(W - 398, 312, 50, 0.28);
    logoAt(48, 40, 46, true);
    dateAt(W - 48, 62, '#5C6B34');
    pill(badge || cat || 'কৃষি ও বাজার', W / 2, 300, '#47702F', '#FFF7DC', `800 21px ${ui}`, 'center', 40);
    headline(110, 362, W - 220, 196, 'center', '#33401C', '#C2410C', '#5C6B34', true);
    // orchard photo strip
    const px = 80;
    const py = 584;
    const pw = W - 160;
    const ph = 300;
    ctx.fillStyle = '#FFFDF2';
    roundRect(ctx, px - 9, py - 9, pw + 18, ph + 18, 20);
    ctx.fill();
    drawPhotoArea(ctx, rc, px, py, pw, ph, 14, 'hills');
    credit(px + 16, py + ph - 12);
    mango(px + 66, py + 58, 44, 0.4);
    mango(px + pw - 70, py + 52, 40, -0.35);
    // wooden crate piled with mangoes, bottom-left
    const cx0 = 84;
    const cy0 = 962;
    mango(cx0 + 92, cy0 - 18, 52, 0.3);
    mango(cx0 + 196, cy0 - 30, 58, -0.2);
    mango(cx0 + 300, cy0 - 14, 50, 0.42);
    ctx.fillStyle = '#A9743F';
    ctx.beginPath();
    ctx.moveTo(cx0, cy0);
    ctx.lineTo(cx0 + 392, cy0);
    ctx.lineTo(cx0 + 356, cy0 + 150);
    ctx.lineTo(cx0 + 36, cy0 + 150);
    ctx.closePath();
    ctx.fill();
    [0, 1, 2].forEach((r) => {
      const y = cy0 + 12 + r * 48;
      ctx.fillStyle = r % 2 ? '#96622F' : '#B9834C';
      ctx.beginPath();
      ctx.moveTo(cx0 + 6 + r * 5, y);
      ctx.lineTo(cx0 + 386 - r * 5, y);
      ctx.lineTo(cx0 + 380 - r * 6, y + 36);
      ctx.lineTo(cx0 + 12 + r * 6, y + 36);
      ctx.closePath();
      ctx.fill();
    });
    [70, 196, 322].forEach((dx) => {
      ctx.fillStyle = '#7C4E24';
      ctx.fillRect(cx0 + dx - 11, cy0 + 4, 22, 142);
    });
    text('রাজশাহী', cx0 + 196, cy0 + 78, `800 26px ${ui}`, '#FFF3DC', 'center');
    // fact rows right of the crate
    rows.slice(0, 3).forEach((r, i) => {
      const x = 532;
      const y = 936 + i * 66;
      circle(x + 16, y + 16, 16, ['#E07B2A', '#47702F', '#B45309'][i]);
      text(r.label, x + 48, y + 4, `700 20px ${ui}`, '#5C6B34', 'left', 210);
      text(r.value, x + 48, y + 32, `800 27px ${ui}`, '#33401C', 'left', 430);
    });
    footLine(D - 48, '#5C6B34', '#C2410C', 64);
    return done({ x: px, y: py, w: pw, h: ph }, py + ph);
  }

  /* 7 · Jute golden fiber — bundles, rope bands, export ledger */
  if (variant === 'redo9_jute') {
    const bg = ctx.createLinearGradient(0, 0, 0, D);
    bg.addColorStop(0, '#F0DFB2');
    bg.addColorStop(1, '#DEC68D');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, D);
    overlayPaperGrain(ctx, s, 0, 0, W, D);
    // braided rope bands top + bottom
    const ropeBand = (y: number) => {
      ctx.fillStyle = '#B98A45';
      ctx.fillRect(0, y, W, 44);
      for (let x = -30; x < W + 30; x += 46) {
        ctx.save();
        ctx.strokeStyle = 'rgba(90,60,25,0.75)';
        ctx.lineWidth = 9;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(x, y + 40);
        ctx.lineTo(x + 34, y + 4);
        ctx.stroke();
        ctx.strokeStyle = 'rgba(255,238,195,0.8)';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(x + 14, y + 40);
        ctx.lineTo(x + 48, y + 4);
        ctx.stroke();
        ctx.restore();
      }
    };
    ropeBand(0);
    ropeBand(D - 44);
    logoAt(56, 70, 46, true);
    dateAt(W - 56, 92, '#7A5A2E');
    // golden jute bundles leaning together
    const bundle = (cx: number, topY: number, h: number, w: number, lean: number) => {
      ctx.save();
      ctx.translate(cx, topY + h);
      ctx.rotate(lean);
      const g = ctx.createLinearGradient(-w / 2, 0, w / 2, 0);
      g.addColorStop(0, '#C79A4B');
      g.addColorStop(0.5, '#EAC97E');
      g.addColorStop(1, '#B4833A');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(-w * 0.3, -h);
      ctx.quadraticCurveTo(-w * 0.58, -h * 0.45, -w * 0.5, 0);
      ctx.lineTo(w * 0.5, 0);
      ctx.quadraticCurveTo(w * 0.58, -h * 0.45, w * 0.3, -h);
      ctx.quadraticCurveTo(0, -h - 26, -w * 0.3, -h);
      ctx.closePath();
      ctx.fill();
      // fiber strands
      for (let i = 0; i < 17; i++) {
        const fx = -w * 0.44 + (i / 16) * w * 0.88;
        ctx.strokeStyle = i % 3 ? 'rgba(122,82,32,0.5)' : 'rgba(255,240,200,0.75)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(fx * 0.55, -h + 8);
        ctx.quadraticCurveTo(fx * 1.08, -h * 0.45, fx, -8);
        ctx.stroke();
      }
      // rope ties
      [-h * 0.72, -h * 0.3].forEach((ty) => {
        ctx.fillStyle = '#7C4E24';
        roundRect(ctx, -w * 0.56, ty - 15, w * 1.12, 30, 12);
        ctx.fill();
        ctx.fillStyle = '#96622F';
        roundRect(ctx, -w * 0.56, ty - 15, w * 1.12, 11, 6);
        ctx.fill();
      });
      ctx.restore();
    };
    bundle(196, 300, 650, 215, -0.07);
    bundle(352, 252, 712, 238, 0.03);
    bundle(492, 330, 618, 196, 0.11);
    // loose fiber wisps at the base
    for (let i = 0; i < 14; i++) {
      const x = 90 + hash01(i, 131) * 520;
      ctx.save();
      ctx.strokeStyle = 'rgba(160,116,52,0.8)';
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x, 972);
      ctx.quadraticCurveTo(x + 40, 940, x + 96, 966);
      ctx.stroke();
      ctx.restore();
    }
    pill(badge || cat || 'রপ্তানি বাণিজ্য', 636, 196, '#7C4E24', '#FFF3DC', `800 21px ${ui}`, 'left', 40);
    headline(636, 262, W - 636 - 52, 300, 'left', '#3A2A12', '#B45309', '#7A5A2E', true);
    // export ledger with dotted leaders
    const lx = 636;
    const lw = W - 636 - 52;
    const ly = 612;
    ctx.fillStyle = 'rgba(255,248,232,0.92)';
    roundRect(ctx, lx, ly, lw, 330, 16);
    ctx.fill();
    ctx.strokeStyle = 'rgba(124,78,36,0.55)';
    ctx.lineWidth = 2.5;
    roundRect(ctx, lx, ly, lw, 330, 16);
    ctx.stroke();
    text('রপ্তানি একনজরে', lx + 28, ly + 44, `800 26px ${ui}`, '#7C4E24');
    line(lx + 28, ly + 72, lx + lw - 28, ly + 72, '#C79A4B', 4);
    rows.slice(0, 3).forEach((r, i) => {
      const y = ly + 128 + i * 76;
      text(r.label, lx + 28, y, `700 22px ${ui}`, '#7A5A2E', 'left', lw - 56);
      ctx.save();
      ctx.strokeStyle = 'rgba(160,116,52,0.7)';
      ctx.lineWidth = 3;
      ctx.setLineDash([2, 9]);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(lx + 28, y + 24);
      ctx.lineTo(lx + lw - 28, y + 24);
      ctx.stroke();
      ctx.restore();
      text(r.value, lx + lw - 28, y, `800 27px ${ui}`, '#3A2A12', 'right', lw * 0.52);
    });
    footLine(D - 84, '#7A5A2E', '#B45309', 64);
    return done({ x: 80, y: 250, w: 540, h: 720 });
  }

  /* 8 · Hard-hat safety — crane skyline, helmet hero, checklist */
  if (variant === 'redo9_hardhat') {
    const bg = ctx.createLinearGradient(0, 0, 0, D);
    bg.addColorStop(0, '#EAF1F6');
    bg.addColorStop(0.7, '#D7E3EC');
    bg.addColorStop(1, '#B9CBD9');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, D);
    // distant skyline silhouettes
    const buildings: [number, number, number][] = [
      [0, 150, 300], [140, 110, 220], [240, 170, 360], [620, 130, 260],
      [740, 180, 340], [910, 120, 240], [1010, 90, 300],
    ];
    buildings.forEach(([x, w, h], bi) => {
      ctx.fillStyle = bi % 2 ? 'rgba(90,115,135,0.5)' : 'rgba(70,95,118,0.55)';
      ctx.fillRect(x, D - 120 - h, w, h + 120);
      for (let r = 0; r < 7; r++)
        for (let c = 0; c < 4; c++) {
          if (hash01(bi * 31 + r * 7 + c, 141) < 0.45) continue;
          ctx.fillStyle = 'rgba(255,232,170,0.75)';
          ctx.fillRect(x + 16 + c * (w / 4), D - 100 - h + r * 42, 16, 20);
        }
    });
    // tower crane (right)
    const craneX = 880;
    const craneTop = 150;
    ctx.save();
    ctx.strokeStyle = '#33475B';
    ctx.lineCap = 'round';
    ctx.lineWidth = 13;
    line(craneX, craneTop, craneX, D - 130, '#33475B', 13);
    line(craneX - 330, craneTop + 6, craneX + 150, craneTop + 6, '#33475B', 13);
    line(craneX, craneTop - 62, craneX - 330, craneTop + 6, '#33475B', 6);
    line(craneX, craneTop - 62, craneX + 150, craneTop + 6, '#33475B', 6);
    line(craneX, craneTop - 62, craneX, craneTop + 6, '#33475B', 10);
    // lattice on the mast
    ctx.lineWidth = 5;
    for (let y = craneTop + 40; y < D - 170; y += 64) {
      line(craneX - 22, y, craneX + 22, y + 64, 'rgba(51,71,91,0.8)', 5);
      line(craneX + 22, y, craneX - 22, y + 64, 'rgba(51,71,91,0.8)', 5);
    }
    line(craneX - 22, craneTop + 20, craneX - 22, D - 130, '#33475B', 7);
    line(craneX + 22, craneTop + 20, craneX + 22, D - 130, '#33475B', 7);
    // counterweight + cab
    ctx.fillStyle = '#33475B';
    ctx.fillRect(craneX + 104, craneTop + 12, 52, 66);
    ctx.fillStyle = '#F2B544';
    roundRect(ctx, craneX - 58, craneTop + 14, 54, 48, 8);
    ctx.fill();
    ctx.fillStyle = '#BFE3F2';
    ctx.fillRect(craneX - 50, craneTop + 22, 38, 26);
    // cable, hook and load
    line(craneX - 268, craneTop + 10, craneX - 268, 430, '#33475B', 5);
    ctx.strokeStyle = '#33475B';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.arc(craneX - 268, 452, 20, Math.PI * 0.9, Math.PI * 2.15);
    ctx.stroke();
    line(craneX - 268, 466, craneX - 340, 520, '#33475B', 6);
    line(craneX - 268, 466, craneX - 196, 520, '#33475B', 6);
    ctx.fillStyle = '#8A5A33';
    roundRect(ctx, craneX - 352, 520, 168, 74, 8);
    ctx.fill();
    ctx.fillStyle = '#A9743F';
    ctx.fillRect(craneX - 352, 544, 168, 12);
    ctx.fillRect(craneX - 352, 570, 168, 12);
    ctx.restore();
    logoAt(48, 40, 46, true);
    dateAt(W - 48, 62, '#4A6076');
    pill(badge || cat || 'উন্নয়ন', 56, 108, '#E4572E', '#FFFFFF', `800 21px ${ui}`, 'left', 40);
    headline(56, 170, 600, 250, 'left', '#1E2E3E', '#C2410C', '#4A6076', true);
    // hard-hat hero
    const hx = 268;
    const hy = 620;
    ellipse(hx, hy + 118, 218, 34, 'rgba(30,46,62,0.25)');
    const hatGrad = ctx.createLinearGradient(hx - 190, hy - 190, hx + 190, hy + 90);
    hatGrad.addColorStop(0, '#FFD54F');
    hatGrad.addColorStop(0.6, '#F2B544');
    hatGrad.addColorStop(1, '#DE8A1E');
    ctx.fillStyle = hatGrad;
    ctx.beginPath();
    ctx.ellipse(hx, hy + 62, 196, 168, 0, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    // centre ridge
    ctx.fillStyle = '#F7C65C';
    roundRect(ctx, hx - 30, hy - 122, 60, 192, 28);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    roundRect(ctx, hx - 20, hy - 112, 18, 164, 9);
    ctx.fill();
    // brim
    ellipse(hx, hy + 70, 252, 46, '#E89B2A');
    ellipse(hx, hy + 60, 252, 44, '#F2B544');
    // chin strap + badge
    ctx.save();
    ctx.strokeStyle = '#7A4A16';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(hx, hy + 66, 168, Math.PI * 0.18, Math.PI * 0.82);
    ctx.stroke();
    ctx.restore();
    circle(hx, hy - 6, 40, '#FFFFFF', '#DE8A1E', 5);
    text('✓', hx, hy - 4, '900 44px Inter, sans-serif', '#15803D', 'center');
    // safety checklist card
    const kx = 548;
    const ky = 632;
    const kw = W - kx - 52;
    ctx.fillStyle = 'rgba(255,255,255,0.96)';
    roundRect(ctx, kx, ky, kw, 238, 18);
    ctx.fill();
    ctx.strokeStyle = 'rgba(51,71,91,0.35)';
    ctx.lineWidth = 2.5;
    roundRect(ctx, kx, ky, kw, 238, 18);
    ctx.stroke();
    ctx.fillStyle = '#E4572E';
    roundRect(ctx, kx, ky, kw, 14, 7);
    ctx.fill();
    text('সুরক্ষা তালিকা', kx + 28, ky + 48, `800 26px ${ui}`, '#1E2E3E');
    rows.slice(0, 3).forEach((r, i) => {
      const y = ky + 104 + i * 54;
      circle(kx + 42, y, 17, '#15803D');
      text('✓', kx + 42, y + 1, '900 22px Inter, sans-serif', '#FFFFFF', 'center');
      text(r.label, kx + 76, y, `800 24px ${ui}`, '#1E2E3E', 'left', 190);
      text(r.value, kx + kw - 28, y, `700 22px ${ui}`, '#4A6076', 'right', 190);
    });
    footLine(D - 42, '#33475B', '#C2410C', 56);
    return done({ x: 60, y: 430, w: 470, h: 330 });
  }

  /* 9 · Blood donation — big drop hero, pulse line, donor rows */
  if (variant === 'redo9_blood') {
    ctx.fillStyle = '#FFF8F6';
    ctx.fillRect(0, 0, W, D);
    // soft red halo + faint plus signs
    const halo = ctx.createRadialGradient(310, 470, 40, 310, 470, 430);
    halo.addColorStop(0, 'rgba(220,38,38,0.16)');
    halo.addColorStop(1, 'rgba(220,38,38,0)');
    ctx.fillStyle = halo;
    ctx.fillRect(0, 0, 760, D);
    for (let i = 0; i < 16; i++) {
      const x = 60 + hash01(i, 151) * (W - 120);
      const y = 60 + hash01(i, 152) * (D - 160);
      const a = 0.1 + hash01(i, 153) * 0.14;
      ctx.fillStyle = `rgba(220,38,38,${a.toFixed(2)})`;
      ctx.fillRect(x - 4, y - 15, 8, 30);
      ctx.fillRect(x - 15, y - 4, 30, 8);
    }
    logoAt(48, 40, 46, true);
    dateAt(W - 48, 62, '#8A5A5A');
    // big blood drop
    const dcx = 310;
    const dTop = 196;
    const dBot = 726;
    const dropGrad = ctx.createLinearGradient(dcx - 190, dTop, dcx + 190, dBot);
    dropGrad.addColorStop(0, '#F87171');
    dropGrad.addColorStop(0.55, '#DC2626');
    dropGrad.addColorStop(1, '#991B1B');
    ctx.save();
    ctx.shadowColor = 'rgba(185,28,28,0.4)';
    ctx.shadowBlur = 44;
    ctx.shadowOffsetY = 16;
    ctx.fillStyle = dropGrad;
    ctx.beginPath();
    ctx.moveTo(dcx, dTop);
    ctx.bezierCurveTo(dcx + 58, dTop + 150, dcx + 196, dTop + 268, dcx + 196, dTop + 368);
    ctx.bezierCurveTo(dcx + 196, dBot - 60, dcx + 104, dBot, dcx, dBot);
    ctx.bezierCurveTo(dcx - 104, dBot, dcx - 196, dBot - 60, dcx - 196, dTop + 368);
    ctx.bezierCurveTo(dcx - 196, dTop + 268, dcx - 58, dTop + 150, dcx, dTop);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    // glossy highlight + white cross
    ellipse(dcx - 82, dTop + 330, 34, 84, 'rgba(255,255,255,0.5)', undefined, 2, 0.35);
    ctx.fillStyle = 'rgba(255,255,255,0.94)';
    roundRect(ctx, dcx - 21, dTop + 356, 42, 128, 12);
    ctx.fill();
    roundRect(ctx, dcx - 64, dTop + 399, 128, 42, 12);
    ctx.fill();
    // pulse line running out of the drop
    ctx.save();
    ctx.strokeStyle = '#DC2626';
    ctx.lineWidth = 7;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.beginPath();
    const pulseY = 806;
    ctx.moveTo(56, pulseY);
    ctx.lineTo(210, pulseY);
    ctx.lineTo(252, pulseY - 58);
    ctx.lineTo(302, pulseY + 52);
    ctx.lineTo(344, pulseY - 30);
    ctx.lineTo(386, pulseY);
    ctx.lineTo(560, pulseY);
    ctx.stroke();
    ctx.restore();
    pill(badge || cat || 'মানবিক উদ্যোগ', 580, 196, '#DC2626', '#FFFFFF', `800 21px ${ui}`, 'left', 40);
    headline(580, 262, W - 580 - 52, 290, 'left', '#33181A', '#DC2626', '#8A5A5A', true);
    // donor info rows
    rows.slice(0, 3).forEach((r, i) => {
      const x = 580;
      const y = 596 + i * 92;
      ctx.fillStyle = '#FFFFFF';
      roundRect(ctx, x, y, W - x - 52, 76, 14);
      ctx.fill();
      ctx.strokeStyle = 'rgba(220,38,38,0.35)';
      ctx.lineWidth = 2.5;
      roundRect(ctx, x, y, W - x - 52, 76, 14);
      ctx.stroke();
      circle(x + 42, y + 38, 19, '#FEE2E2');
      ctx.fillStyle = '#DC2626';
      ctx.beginPath();
      ctx.moveTo(x + 42, y + 22);
      ctx.quadraticCurveTo(x + 56, y + 40, x + 42, y + 54);
      ctx.quadraticCurveTo(x + 28, y + 40, x + 42, y + 22);
      ctx.fill();
      text(r.label, x + 78, y + 38, `700 22px ${ui}`, '#8A5A5A', 'left', 190);
      text(r.value, W - 80, y + 38, `800 27px ${ui}`, '#991B1B', 'right', 220);
    });
    footLine(D - 42, '#8A5A5A', '#DC2626', 56);
    return done({ x: dcx - 196, y: dTop, w: 392, h: dBot - dTop });
  }

  /* 10 · Tree plantation — hands holding sapling, soil layers, rings */
  if (variant === 'redo9_sapling') {
    const bg = ctx.createLinearGradient(0, 0, 0, D);
    bg.addColorStop(0, '#F2F7E4');
    bg.addColorStop(0.6, '#DFEDC8');
    bg.addColorStop(1, '#C4DFA6');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, D);
    logoAt(48, 40, 46, true);
    dateAt(W - 48, 62, '#5C7048');
    pill(badge || cat || 'পরিবেশ', W / 2, 104, '#3F6212', '#F4F9E8', `800 21px ${ui}`, 'center', 40);
    headline(90, 166, W - 180, 204, 'center', '#26381A', '#4D7C0F', '#5C7048', true);
    // growth rings behind the sapling
    const scx = W / 2;
    const scy = 610;
    [300, 248, 196, 146].forEach((r, i) => {
      ctx.save();
      ctx.strokeStyle = i % 2 ? 'rgba(101,163,13,0.4)' : 'rgba(63,98,18,0.35)';
      ctx.lineWidth = 5;
      ctx.setLineDash([18, 12]);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(scx, scy, r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    });
    circle(scx, scy, 318, 'rgba(255,255,240,0.35)');
    // sapling stem + leaves
    ctx.save();
    ctx.strokeStyle = '#4A6B2A';
    ctx.lineCap = 'round';
    ctx.lineWidth = 15;
    ctx.beginPath();
    ctx.moveTo(scx, 806);
    ctx.quadraticCurveTo(scx - 14, 660, scx + 6, 512);
    ctx.stroke();
    ctx.lineWidth = 9;
    [[-1, 600], [1, 566], [-1, 528]].forEach(([dir, y]) => {
      ctx.beginPath();
      ctx.moveTo(scx, y);
      ctx.quadraticCurveTo(scx + dir * 70, y - 34, scx + dir * 118, y - 78);
      ctx.stroke();
    });
    ctx.restore();
    leaf(scx + 6, 512, 128, -1.15, '#65A30D');
    leaf(scx + 6, 512, 112, -2.0, '#4D7C0F');
    leaf(scx - 112, 522, 104, 2.85, '#84CC16');
    leaf(scx + 118, 488, 108, -0.35, '#5E9C2E');
    leaf(scx - 118, 566, 92, 3.35, '#4D7C0F');
    leaf(scx + 96, 596, 88, 0.15, '#84CC16');
    circle(scx + 4, 486, 17, '#A3D65C');
    // soil mound cupped in two hands
    ellipse(scx, 838, 238, 92, '#6B4A2E');
    ellipse(scx, 816, 206, 76, '#7D5836');
    for (let i = 0; i < 22; i++)
      circle(
        scx + (hash01(i, 161) - 0.5) * 360,
        800 + hash01(i, 162) * 66,
        4 + hash01(i, 163) * 6,
        i % 3 ? 'rgba(50,32,18,0.55)' : 'rgba(230,205,165,0.8)'
      );
    const hand = (flip: number) => {
      ctx.save();
      ctx.translate(scx, 856);
      ctx.scale(flip, 1);
      const skin = ctx.createLinearGradient(0, -40, 0, 150);
      skin.addColorStop(0, '#D99A68');
      skin.addColorStop(1, '#B97A4A');
      ctx.fillStyle = skin;
      ctx.beginPath();
      ctx.moveTo(-332, 128);
      ctx.quadraticCurveTo(-318, 6, -196, -26);
      ctx.quadraticCurveTo(-92, -52, -24, -8);
      ctx.quadraticCurveTo(28, 26, 6, 76);
      ctx.quadraticCurveTo(-70, 132, -196, 140);
      ctx.quadraticCurveTo(-292, 144, -332, 128);
      ctx.closePath();
      ctx.fill();
      // finger bumps along the cupped edge
      [[-204, -28], [-136, -44], [-68, -38]].forEach(([fx, fy]) =>
        ellipse(fx, fy, 38, 21, '#D99A68', undefined, 2, -0.25)
      );
      // finger separations
      ctx.strokeStyle = 'rgba(120,72,38,0.65)';
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      [[-196, -24, -168, 44], [-128, -40, -104, 34], [-62, -34, -44, 30]].forEach(
        ([x1, y1, x2, y2]) => {
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.quadraticCurveTo((x1 + x2) / 2 - 14, (y1 + y2) / 2, x2, y2);
          ctx.stroke();
        }
      );
      // sleeve cuff
      ctx.fillStyle = flip > 0 ? '#3F6212' : '#B45309';
      ctx.beginPath();
      ctx.moveTo(-374, 70);
      ctx.lineTo(-306, 60);
      ctx.lineTo(-296, 132);
      ctx.lineTo(-364, 140);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    };
    hand(1);
    hand(-1);
    // soil strata with roots at the foot
    const strata: [string, number][] = [
      ['#8A6238', 44], ['#6B4A2E', 40], ['#4E3520', 38], ['#38261A', 34],
    ];
    let sy = D - 156;
    strata.forEach(([color, h]) => {
      ctx.fillStyle = color;
      ctx.fillRect(0, sy, W, h);
      for (let i = 0; i < 26; i++)
        circle(hash01(i, sy) * W, sy + 8 + hash01(i, sy + 3) * (h - 16), 3.5, 'rgba(255,240,210,0.35)');
      sy += h;
    });
    ctx.save();
    ctx.strokeStyle = 'rgba(240,220,180,0.75)';
    ctx.lineCap = 'round';
    ctx.lineWidth = 5;
    [[-120, 0.5], [-50, 0.25], [30, -0.2], [110, -0.45]].forEach(([dx, bend]) => {
      ctx.beginPath();
      ctx.moveTo(scx, D - 158);
      ctx.quadraticCurveTo(scx + dx * 0.4, D - 96, scx + dx + bend * 60, D - 34);
      ctx.stroke();
    });
    ctx.restore();
    // leaf tags with the facts
    rows.slice(0, 3).forEach((r, i) => {
      const x = 96 + i * 316;
      const y = 1006;
      ctx.fillStyle = 'rgba(255,255,246,0.94)';
      roundRect(ctx, x, y, 286, 84, 42);
      ctx.fill();
      leaf(x + 18, y + 52, 52, -0.7, '#65A30D');
      text(r.label, x + 84, y + 28, `700 19px ${ui}`, '#5C7048', 'left', 190);
      text(r.value, x + 84, y + 58, `800 26px ${ui}`, '#26381A', 'left', 190);
    });
    footLine(D - 24, 'rgba(244,249,232,0.92)', '#D9F99D', 56);
    return done({ x: scx - 318, y: scy - 318, w: 636, h: 636 });
  }

  /* 11 · Bookshelf — spine rows with titles, warm library (16:9) */
  if (variant === 'redo9_bookshelf') {
    const bg = ctx.createLinearGradient(0, 0, W, D);
    bg.addColorStop(0, '#2A1A10');
    bg.addColorStop(0.55, '#3B2417');
    bg.addColorStop(1, '#211308');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, D);
    // warm lamp glow over the shelf
    const glow = ctx.createRadialGradient(950, 180, 30, 950, 180, 560);
    glow.addColorStop(0, 'rgba(255,205,120,0.4)');
    glow.addColorStop(1, 'rgba(255,205,120,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(420, 0, W - 420, D);
    logoAt(48, 36, 44, false);
    dateAt(560, 58, 'rgba(245,222,190,0.85)');
    pill(badge || cat || 'শিক্ষা ও সংস্কৃতি', 56, 98, '#B45309', '#FFF3DC', `800 20px ${ui}`, 'left', 38);
    headline(56, 158, 540, 252, 'left', '#F7EBD4', '#F2B544', 'rgba(245,222,190,0.85)', true);
    // library-card fact rows, bottom-left
    rows.slice(0, 3).forEach((r, i) => {
      const y = 452 + i * 52;
      ctx.fillStyle = 'rgba(255,243,220,0.1)';
      roundRect(ctx, 56, y, 500, 42, 9);
      ctx.fill();
      circle(84, y + 21, 7, ['#F2B544', '#84CC16', '#F87171'][i]);
      text(r.label, 108, y + 22, `700 20px ${ui}`, 'rgba(245,222,190,0.85)', 'left', 190);
      text(r.value, 536, y + 22, `800 22px ${ui}`, '#F7EBD4', 'right', 230);
    });
    // bookshelf frame
    const shX = 640;
    const shY = 52;
    const shW = W - shX - 44;
    const shH = D - 104;
    ctx.fillStyle = '#4A2E1B';
    roundRect(ctx, shX - 14, shY - 14, shW + 28, shH + 28, 14);
    ctx.fill();
    ctx.fillStyle = '#2E1B0E';
    ctx.fillRect(shX, shY, shW, shH);
    const spineCols = [
      '#9F2225', '#155E75', '#3F6212', '#B45309', '#6D28D9', '#0F766E',
      '#BE123C', '#1D4ED8', '#A16207', '#7C2D12', '#365314', '#831843',
    ];
    const shelves = 3;
    const shelfH = shH / shelves;
    for (let sh = 0; sh < shelves; sh++) {
      const shelfTop = shY + sh * shelfH;
      const shelfBase = shelfTop + shelfH - 18;
      let bx = shX + 22;
      let bi = sh * 17;
      while (bx < shX + shW - 70) {
        const bw = 34 + hash01(bi, 171) * 30;
        const bh = shelfH - 52 - hash01(bi, 172) * 34;
        const col = spineCols[bi % spineCols.length];
        const lean = hash01(bi, 173) > 0.86 ? 0.1 : 0;
        ctx.save();
        ctx.translate(bx + bw / 2, shelfBase);
        ctx.rotate(lean);
        ctx.fillStyle = col;
        roundRect(ctx, -bw / 2, -bh, bw, bh, 4);
        ctx.fill();
        // spine bands + title marks
        ctx.fillStyle = 'rgba(255,240,205,0.85)';
        ctx.fillRect(-bw / 2 + 5, -bh + 14, bw - 10, 4);
        ctx.fillRect(-bw / 2 + 5, -26, bw - 10, 4);
        ctx.fillStyle = 'rgba(255,240,205,0.65)';
        const titleLines = 2 + Math.floor(hash01(bi, 174) * 3);
        for (let t = 0; t < titleLines; t++)
          ctx.fillRect(-bw / 2 + 8, -bh + 34 + t * 15, bw - 16 - hash01(bi + t, 175) * 12, 5);
        circle(0, -bh / 2 + 18, 6, 'rgba(255,240,205,0.8)');
        ctx.restore();
        bx += bw + 5 + (lean ? 22 : 0);
        bi++;
        // occasional horizontal stack / plant gap
        if (hash01(bi, 176) > 0.88 && bx < shX + shW - 170) {
          const stackW = 104;
          [0, 1, 2].forEach((lv) => {
            ctx.fillStyle = spineCols[(bi + lv * 3) % spineCols.length];
            roundRect(ctx, bx, shelfBase - 30 - lv * 30, stackW - lv * 10, 27, 4);
            ctx.fill();
            ctx.fillStyle = 'rgba(255,240,205,0.8)';
            ctx.fillRect(bx + 10, shelfBase - 20 - lv * 30, stackW - lv * 10 - 44, 5);
          });
          bx += stackW + 16;
        }
      }
      // shelf board
      ctx.fillStyle = '#5C3A21';
      ctx.fillRect(shX - 6, shelfBase, shW + 12, 18);
      ctx.fillStyle = '#75502E';
      ctx.fillRect(shX - 6, shelfBase, shW + 12, 6);
    }
    // reading lamp silhouette on top of the shelf
    line(shX + shW - 90, shY - 14, shX + shW - 90, shY - 44, '#1C1008', 8);
    ctx.fillStyle = '#B45309';
    ctx.beginPath();
    ctx.moveTo(shX + shW - 138, shY - 40);
    ctx.lineTo(shX + shW - 42, shY - 40);
    ctx.lineTo(shX + shW - 66, shY - 84);
    ctx.lineTo(shX + shW - 114, shY - 84);
    ctx.closePath();
    ctx.fill();
    circle(shX + shW - 90, shY - 34, 12, '#FFE3A3');
    footLine(D - 30, 'rgba(245,222,190,0.85)', '#F2B544', 56);
    return done({ x: shX, y: shY, w: shW, h: shH });
  }

  /* 12 · Kite festival — colourful kites, strings, rooftop silhouette */
  if (variant === 'redo9_kite') {
    const sky = ctx.createLinearGradient(0, 0, 0, D);
    sky.addColorStop(0, '#1E2A5A');
    sky.addColorStop(0.45, '#5B4A8A');
    sky.addColorStop(0.75, '#D96C4A');
    sky.addColorStop(1, '#F2A65A');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, D);
    // early stars up top
    for (let i = 0; i < 46; i++) {
      const x = hash01(i, 181) * W;
      const y = hash01(i, 182) * D * 0.34;
      circle(x, y, 1.8 + hash01(i, 183) * 2.2, 'rgba(255,255,255,0.8)');
    }
    // low sun
    const glow = ctx.createRadialGradient(540, 760, 20, 540, 760, 420);
    glow.addColorStop(0, 'rgba(255,214,150,0.85)');
    glow.addColorStop(1, 'rgba(255,214,150,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(80, 320, 920, 700);
    circle(540, 760, 86, '#FFE3A3');
    logoAt(48, 40, 46, false);
    dateAt(W - 48, 62, 'rgba(255,240,220,0.9)');
    const kite = (
      x: number,
      y: number,
      size: number,
      c1: string,
      c2: string,
      angle: number,
      anchorX: number
    ) => {
      // string curving down to a rooftop hand point
      ctx.save();
      ctx.strokeStyle = 'rgba(255,255,255,0.65)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(x, y + size * 0.4);
      ctx.quadraticCurveTo((x + anchorX) / 2 + 70, (y + D) / 2, anchorX, D - 196);
      ctx.stroke();
      ctx.restore();
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(angle);
      // diamond body, two-tone halves
      ctx.fillStyle = c1;
      ctx.beginPath();
      ctx.moveTo(0, -size);
      ctx.lineTo(size * 0.68, 0);
      ctx.lineTo(0, size * 1.18);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = c2;
      ctx.beginPath();
      ctx.moveTo(0, -size);
      ctx.lineTo(-size * 0.68, 0);
      ctx.lineTo(0, size * 1.18);
      ctx.closePath();
      ctx.fill();
      // cross spars
      line(0, -size, 0, size * 1.18, 'rgba(30,20,40,0.55)', 4);
      line(-size * 0.68, 0, size * 0.68, 0, 'rgba(30,20,40,0.55)', 4);
      circle(0, 0, size * 0.13, '#FFF7E6');
      // tail with bows
      ctx.strokeStyle = 'rgba(255,255,255,0.85)';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(0, size * 1.18);
      ctx.quadraticCurveTo(size * 0.5, size * 1.9, -size * 0.24, size * 2.7);
      ctx.stroke();
      for (let i = 1; i <= 4; i++) {
        const t = i / 4;
        const tx = size * 0.5 * Math.sin(t * Math.PI * 0.9) - size * 0.24 * t * t;
        const ty = size * 1.18 + t * size * 1.52;
        ctx.fillStyle = i % 2 ? c1 : c2;
        ctx.beginPath();
        ctx.moveTo(tx, ty);
        ctx.lineTo(tx - 20, ty - 13);
        ctx.lineTo(tx - 20, ty + 13);
        ctx.closePath();
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(tx, ty);
        ctx.lineTo(tx + 20, ty - 13);
        ctx.lineTo(tx + 20, ty + 13);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    };
    kite(250, 300, 104, '#E4572E', '#F2B544', -0.24, 300);
    kite(790, 238, 88, '#0EA5A4', '#F7EBD4', 0.3, 760);
    kite(540, 430, 72, '#BE123C', '#F59E0B', 0.12, 540);
    kite(130, 560, 58, '#65A30D', '#FDE68A', -0.4, 210);
    kite(940, 520, 64, '#7C3AED', '#F472B6', 0.42, 880);
    kite(660, 600, 44, '#0284C7', '#BAE6FD', -0.18, 700);
    pill(badge || cat || 'উৎসব', W / 2, 728, '#BE123C', '#FFF3DC', `800 21px ${ui}`, 'center', 40);
    headline(100, 788, W - 200, 210, 'center', '#FFF7E6', '#FDE68A', 'rgba(255,240,220,0.92)', true);
    // rooftop silhouette band
    const roofY = D - 176;
    ctx.fillStyle = '#1B1430';
    ctx.beginPath();
    ctx.moveTo(0, D);
    ctx.lineTo(0, roofY + 54);
    ctx.lineTo(190, roofY + 54);
    ctx.lineTo(190, roofY + 18);
    ctx.lineTo(430, roofY + 18);
    ctx.lineTo(430, roofY + 66);
    ctx.lineTo(660, roofY + 66);
    ctx.lineTo(660, roofY + 26);
    ctx.lineTo(900, roofY + 26);
    ctx.lineTo(900, roofY + 58);
    ctx.lineTo(W, roofY + 58);
    ctx.lineTo(W, D);
    ctx.closePath();
    ctx.fill();
    // water tanks, antenna, lit windows
    ctx.fillStyle = '#1B1430';
    roundRect(ctx, 96, roofY - 6, 74, 62, 10);
    ctx.fill();
    roundRect(ctx, 742, roofY - 34, 66, 62, 10);
    ctx.fill();
    line(540, roofY + 66, 540, roofY - 58, '#1B1430', 7);
    line(492, roofY - 34, 588, roofY - 34, '#1B1430', 5);
    line(506, roofY - 8, 574, roofY - 8, '#1B1430', 5);
    for (let i = 0; i < 18; i++) {
      const x = 40 + hash01(i, 191) * (W - 90);
      const y = roofY + 92 + hash01(i, 192) * 52;
      ctx.fillStyle = hash01(i, 193) > 0.4 ? 'rgba(255,214,140,0.9)' : 'rgba(160,180,220,0.5)';
      ctx.fillRect(x, y, 17, 22);
    }
    // kite flyers on the roofs
    const flyer = (x: number, y: number, flip: number) => {
      circle(x, y - 58, 15, '#120C22');
      ctx.save();
      ctx.strokeStyle = '#120C22';
      ctx.lineCap = 'round';
      ctx.lineWidth = 13;
      ctx.beginPath();
      ctx.moveTo(x, y - 42);
      ctx.lineTo(x, y + 6);
      ctx.stroke();
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.moveTo(x, y - 30);
      ctx.lineTo(x + flip * 40, y - 62);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x, y + 6);
      ctx.lineTo(x - 16, y + 44);
      ctx.moveTo(x, y + 6);
      ctx.lineTo(x + 18, y + 44);
      ctx.stroke();
      ctx.restore();
      circle(x + flip * 46, y - 66, 12, '#120C22');
    };
    flyer(300, roofY - 26, 1);
    flyer(760, roofY - 18, -1);
    flyer(540, roofY + 22, 1);
    // fact flags above the roofs
    rows.slice(0, 3).forEach((r, i) => {
      const x = 120 + i * 316;
      const y = roofY + 20;
      ctx.fillStyle = ['#E4572E', '#0EA5A4', '#BE123C'][i];
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + 272, y);
      ctx.lineTo(x + 248, y + 34);
      ctx.lineTo(x + 272, y + 68);
      ctx.lineTo(x, y + 68);
      ctx.closePath();
      ctx.fill();
      text(`${r.label} · ${r.value}`, x + 130, y + 35, `800 21px ${ui}`, '#FFF7E6', 'center', 244);
    });
    footLine(D - 34, 'rgba(255,240,220,0.9)', '#FDE68A', 56);
    return done({ x: 120, y: 150, w: W - 240, h: 560 });
  }

  return null;
}
