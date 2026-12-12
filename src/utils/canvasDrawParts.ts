import {
  buildCanvasFontString,
  buildStyledFontString,
  getActivePaletteMeta,
  getElOffset,
  getResolvedAlign,
  getTextElementStyle,
  hexToRgba,
  isChromeLayerActive,
  isElementActive,
  isLightHex,
  resolveActiveSponsor,
  resolvePhotoBox,
  roundRect,
  tokenizeHeadline,
  truncateText,
  wrapPlainLines,
  wrapTokens,
} from './canvasHelpers';
import { PureQR } from './qr';
import type { InteractiveBox, SponsorItem, StudioState, TextAlign } from '../types/studio';

export interface RenderContext {
  s: StudioState;
  W: number;
  H: number;
  deckBottom: number;
  isLightBg: boolean;
  isLogoAuto: boolean;
  dateText: string;
  logoMargin: number;
  interactiveBoxes: Record<string, InteractiveBox>;
  onAsyncLoad: () => void;
}

const imageCache = new Map<string, HTMLImageElement | 'loading' | 'error'>();
let grainCanvasCache: HTMLCanvasElement | null = null;

export function getCachedImage(url: string, onAsyncLoad: () => void): HTMLImageElement | null {
  if (!url) return null;
  const cached = imageCache.get(url);
  if (cached === 'loading' || cached === 'error') return null;
  if (cached) return cached;

  imageCache.set(url, 'loading');
  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.onload = () => {
    imageCache.set(url, img);
    onAsyncLoad();
  };
  img.onerror = () => {
    imageCache.set(url, 'error');
  };
  img.src = url;
  return null;
}

export function getUiBodyFontStack(s: StudioState): string {
  return s.cardLang === 'en'
    ? 'Inter, "Hind Siliguri", sans-serif'
    : '"Hind Siliguri", Inter, sans-serif';
}

export function overlayPaperGrain(
  ctx: CanvasRenderingContext2D,
  s: StudioState,
  x: number,
  y: number,
  w: number,
  h: number
): void {
  const intensity = Number(s.paperGrain) || 0;
  if (intensity <= 0) return;
  if (!grainCanvasCache) {
    const gc = document.createElement('canvas');
    gc.width = 140;
    gc.height = 140;
    const gctx = gc.getContext('2d');
    if (gctx) {
      const imgData = gctx.createImageData(140, 140);
      // Deterministic hash noise (not Math.random): the same card renders the
      // same grain on every preview and export, so the texture feels like
      // paper instead of flickering TV static.
      for (let py = 0; py < 140; py++) {
        for (let px = 0; px < 140; px++) {
          const n = Math.sin(px * 127.1 + py * 311.7) * 43758.5453;
          const v = (n - Math.floor(n)) * 255;
          const i = (py * 140 + px) * 4;
          // Warm-biased grain: slightly brighter red channel reads as paper, not grey dust.
          imgData.data[i] = Math.min(255, v * 1.04);
          imgData.data[i + 1] = v;
          imgData.data[i + 2] = Math.max(0, v * 0.94);
          imgData.data[i + 3] = 28;
        }
      }
      gctx.putImageData(imgData, 0, 0);
      grainCanvasCache = gc;
    }
  }
  if (!grainCanvasCache) return;
  ctx.save();
  ctx.globalAlpha = (intensity / 100) * 0.28;
  const pat = ctx.createPattern(grainCanvasCache, 'repeat');
  if (pat) {
    ctx.fillStyle = pat;
    ctx.fillRect(x, y, w, h);
  }
  ctx.restore();
}

export type PlaceholderScene =
  | 'skyline'
  | 'street'
  | 'river'
  | 'night'
  | 'crowd'
  | 'hills'
  | 'campus'
  | 'portrait'
  | 'coast'
  | 'storm'
  | 'food';

/**
 * Deterministic placeholder scenes. Every card used to show the same fake
 * dark skyline, which is a big part of why the templates read as one generic
 * mould. Each redo-batch family now gets its own scene (street / river /
 * night city / crowd / hills / campus), drawn from fixed geometry so preview
 * and export render identically — no Math.random() anywhere.
 */
function drawPlaceholderScene(
  ctx: CanvasRenderingContext2D,
  s: StudioState,
  scene: PlaceholderScene,
  x: number,
  y: number,
  w: number,
  h: number,
  pad: number
): void {
  const skyGrad = (stops: [number, string][]) => {
    const g = ctx.createLinearGradient(x, y - pad, x, y + h + pad);
    stops.forEach(([o, c]) => g.addColorStop(o, c));
    ctx.fillStyle = g;
    ctx.fillRect(x - pad, y - pad, w + pad * 2, h + pad * 2);
  };
  const sun = (cx: number, cy: number, r: number, color: string) => {
    const g = ctx.createRadialGradient(cx, cy, 2, cx, cy, r * 3.2);
    g.addColorStop(0, color);
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, cy, r * 3.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
  };

  if (scene === 'street') {
    skyGrad([[0, '#7E93A6'], [0.45, '#C8B394'], [0.78, '#E4C9A0'], [1, '#8A6F52']]);
    sun(x + w * 0.52, y + h * 0.34, Math.min(w, h) * 0.055, 'rgba(255,232,190,0.95)');
    const horizon = y + h * 0.62;
    // Receding building rows either side of the road
    const rows: [number, number, string][] = [
      [0, 0.52, '#4A4238'], [0.1, 0.44, '#5C5044'], [0.19, 0.36, '#6E6050'], [0.27, 0.29, '#7D6E5C'],
    ];
    rows.forEach(([off, bh, col]) => {
      ctx.fillStyle = col;
      ctx.fillRect(x + w * off - pad * 0.4, horizon - h * bh, w * 0.11 + pad * 0.4, h * bh);
      ctx.fillRect(x + w * (1 - off - 0.11), horizon - h * bh * 0.94, w * 0.11 + pad * 0.4, h * bh * 0.94);
    });
    // Windows on the building rows (fixed pattern)
    rows.forEach(([off, bh], ri) => {
      for (let r = 0; r < 6; r++) {
        for (let c = 0; c < 3; c++) {
          if (((ri + 2) * (r + 3) * (c + 4)) % 6 < 2) continue;
          ctx.fillStyle = (r + c + ri) % 4 === 0 ? 'rgba(255,226,170,0.95)' : 'rgba(30,28,26,0.55)';
          const wy = horizon - h * bh + h * 0.05 + r * h * bh * 0.14;
          if (wy > horizon - h * 0.1) continue;
          ctx.fillRect(x + w * off + w * 0.018 + c * w * 0.032, wy, w * 0.018, h * 0.032);
          ctx.fillRect(x + w * (1 - off - 0.11) + w * 0.018 + c * w * 0.032, wy, w * 0.018, h * 0.032);
        }
      }
    });
    // Lit shopfronts with awnings at street level
    [0.03, 0.14, 0.82, 0.92].forEach((fx, i) => {
      ctx.fillStyle = 'rgba(255,214,150,0.9)';
      ctx.fillRect(x + w * fx, horizon - h * 0.085, w * 0.055, h * 0.085);
      ctx.fillStyle = i % 2 ? '#8A4A3A' : '#3F5A50';
      ctx.beginPath();
      ctx.moveTo(x + w * fx - w * 0.008, horizon - h * 0.085);
      ctx.lineTo(x + w * fx + w * 0.063, horizon - h * 0.085);
      ctx.lineTo(x + w * fx + w * 0.055, horizon - h * 0.115);
      ctx.lineTo(x + w * fx, horizon - h * 0.115);
      ctx.closePath();
      ctx.fill();
    });
    // Street trees
    [0.3, 0.66].forEach((fx) => {
      const tx = x + w * fx;
      ctx.fillStyle = '#3A2E22';
      ctx.fillRect(tx - 3, horizon - h * 0.09, 6, h * 0.09);
      ctx.fillStyle = '#4E5E3E';
      [[0, -0.16, 0.075], [-0.04, -0.11, 0.055], [0.04, -0.11, 0.058]].forEach(([ox, oy, orr]) => {
        ctx.beginPath();
        ctx.arc(tx + w * ox, horizon + h * oy, Math.min(w, h) * orr, 0, Math.PI * 2);
        ctx.fill();
      });
    });
    // Road in perspective
    ctx.fillStyle = '#3B3630';
    ctx.beginPath();
    ctx.moveTo(x + w * 0.36, horizon);
    ctx.lineTo(x + w * 0.64, horizon);
    ctx.lineTo(x + w * 0.98, y + h + pad);
    ctx.lineTo(x + w * 0.02, y + h + pad);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(244,230,200,0.75)';
    ctx.lineWidth = Math.max(2, w * 0.004);
    ctx.setLineDash([h * 0.045, h * 0.04]);
    ctx.beginPath();
    ctx.moveTo(x + w * 0.5, horizon);
    ctx.lineTo(x + w * 0.5, y + h + pad);
    ctx.stroke();
    ctx.setLineDash([]);
    // Rickshaw silhouette, lower right
    const rx = x + w * 0.7;
    const ry = y + h * 0.9;
    const rs = Math.min(w, h) * 0.16;
    ctx.strokeStyle = '#221D18';
    ctx.fillStyle = '#221D18';
    ctx.lineWidth = Math.max(2.5, rs * 0.045);
    [0, 0.62].forEach((o) => {
      ctx.beginPath();
      ctx.arc(rx + rs * o, ry, rs * 0.21, 0, Math.PI * 2);
      ctx.stroke();
    });
    ctx.beginPath();
    ctx.moveTo(rx, ry);
    ctx.lineTo(rx + rs * 0.3, ry - rs * 0.52);
    ctx.lineTo(rx + rs * 0.62, ry);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(rx + rs * 0.3, ry - rs * 0.52, rs * 0.42, Math.PI, 0);
    ctx.fill();
    // Overhead wires
    ctx.strokeStyle = 'rgba(34,30,26,0.55)';
    ctx.lineWidth = Math.max(1.2, w * 0.002);
    [0.1, 0.16].forEach((fy) => {
      ctx.beginPath();
      ctx.moveTo(x - pad, y + h * fy);
      ctx.quadraticCurveTo(x + w * 0.5, y + h * (fy + 0.07), x + w + pad, y + h * (fy - 0.02));
      ctx.stroke();
    });
    return;
  }

  if (scene === 'river') {
    skyGrad([[0, '#5E7E96'], [0.4, '#A8B8AC'], [0.68, '#E8CFA3'], [1, '#7A8B84']]);
    sun(x + w * 0.24, y + h * 0.3, Math.min(w, h) * 0.05, 'rgba(255,238,200,0.95)');
    const waterY = y + h * 0.68;
    // Far bank tree line
    ctx.fillStyle = '#46584C';
    ctx.beginPath();
    ctx.moveTo(x - pad, waterY);
    for (let i = 0; i <= 10; i++) {
      ctx.lineTo(x - pad + ((w + pad * 2) * i) / 10, waterY - h * (0.03 + ((i * 37) % 5) * 0.012));
    }
    ctx.lineTo(x + w + pad, waterY);
    ctx.closePath();
    ctx.fill();
    // Bridge: deck, arch, pillars, hangers
    const deckY = y + h * 0.52;
    ctx.strokeStyle = '#2E3438';
    ctx.fillStyle = '#2E3438';
    ctx.fillRect(x - pad, deckY, w + pad * 2, h * 0.028);
    ctx.lineWidth = Math.max(3, h * 0.012);
    ctx.beginPath();
    ctx.moveTo(x + w * 0.08, deckY);
    ctx.quadraticCurveTo(x + w * 0.5, deckY - h * 0.34, x + w * 0.92, deckY);
    ctx.stroke();
    ctx.lineWidth = Math.max(1.5, h * 0.005);
    for (let i = 1; i < 10; i++) {
      const t = i / 10;
      const ax = x + w * (0.08 + 0.84 * t);
      const ay = deckY - h * 0.34 * 2 * t * (1 - t) * 2 * 0.5 - h * 0.0;
      ctx.beginPath();
      ctx.moveTo(ax, deckY - h * 0.34 * (1 - Math.pow(2 * t - 1, 2)));
      ctx.lineTo(ax, deckY);
      ctx.stroke();
      void ay;
    }
    [0.18, 0.5, 0.82].forEach((fx) => {
      ctx.fillRect(x + w * fx - w * 0.016, deckY, w * 0.032, waterY - deckY + h * 0.1);
    });
    // Water + reflection lines
    const wg = ctx.createLinearGradient(x, waterY, x, y + h + pad);
    wg.addColorStop(0, '#6E8B8A');
    wg.addColorStop(1, '#33484A');
    ctx.fillStyle = wg;
    ctx.fillRect(x - pad, waterY, w + pad * 2, h + pad - (waterY - y));
    ctx.strokeStyle = 'rgba(255,240,205,0.5)';
    ctx.lineWidth = Math.max(1.4, h * 0.004);
    for (let r = 0; r < 6; r++) {
      const ly = waterY + h * (0.05 + r * 0.045);
      const inset = ((r * 53) % 40) / 100;
      ctx.beginPath();
      ctx.moveTo(x + w * (0.08 + inset * 0.3), ly);
      ctx.lineTo(x + w * (0.55 + inset * 0.3), ly);
      ctx.stroke();
    }
    // Boat silhouette
    const bx = x + w * 0.62;
    const by = waterY + h * 0.14;
    const bs = Math.min(w, h) * 0.2;
    ctx.fillStyle = '#232A2C';
    ctx.beginPath();
    ctx.moveTo(bx - bs, by);
    ctx.quadraticCurveTo(bx, by + bs * 0.34, bx + bs, by);
    ctx.lineTo(bx + bs * 0.72, by - bs * 0.12);
    ctx.lineTo(bx - bs * 0.72, by - bs * 0.12);
    ctx.closePath();
    ctx.fill();
    ctx.fillRect(bx - bs * 0.3, by - bs * 0.44, bs * 0.6, bs * 0.34);
    return;
  }

  if (scene === 'night') {
    skyGrad([[0, '#05070D'], [0.5, '#131A26'], [0.8, '#3A1420'], [1, '#0A0A0C']]);
    // Deterministic stars
    ctx.fillStyle = 'rgba(255,255,255,0.8)';
    for (let i = 0; i < 46; i++) {
      const sx = x + ((i * 197) % 100) / 100 * w;
      const sy = y + ((i * 89) % 42) / 100 * h;
      ctx.fillRect(sx, sy, 2.2, 2.2);
    }
    const baseY = y + h * 0.86;
    const bldgs: [number, number, number][] = [
      [0.0, 0.34, 0.1], [0.1, 0.5, 0.09], [0.2, 0.4, 0.11], [0.32, 0.58, 0.09],
      [0.42, 0.44, 0.1], [0.53, 0.64, 0.09], [0.63, 0.47, 0.11], [0.75, 0.56, 0.09], [0.85, 0.38, 0.15],
    ];
    bldgs.forEach(([bx, bh, bw], bi) => {
      ctx.fillStyle = '#0D1016';
      ctx.fillRect(x + w * bx, baseY - h * bh, w * bw, h * bh + h * 0.2);
      // Lit windows, fixed pattern per building
      for (let r = 0; r < 9; r++) {
        for (let c = 0; c < 4; c++) {
          if (((bi + 3) * (r + 2) * (c + 5)) % 7 < 3) continue;
          ctx.fillStyle = (r + c + bi) % 5 === 0 ? 'rgba(255,90,80,0.9)' : 'rgba(255,214,140,0.9)';
          ctx.fillRect(
            x + w * bx + w * bw * (0.14 + c * 0.22),
            baseY - h * bh + h * 0.035 + r * h * bh * 0.1,
            Math.max(3, w * 0.008),
            Math.max(4, h * 0.014)
          );
        }
      }
    });
    // Red horizon glow + searchlight beams
    const glow = ctx.createRadialGradient(x + w * 0.5, baseY, 10, x + w * 0.5, baseY, w * 0.62);
    glow.addColorStop(0, 'rgba(216,38,56,0.4)');
    glow.addColorStop(1, 'rgba(216,38,56,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(x - pad, y - pad, w + pad * 2, h + pad * 2);
    ctx.fillStyle = 'rgba(190,220,255,0.10)';
    [[0.16, 0.78], [0.84, 0.24]].forEach(([fx, tx]) => {
      ctx.beginPath();
      ctx.moveTo(x + w * fx, baseY - h * 0.4);
      ctx.lineTo(x + w * tx - w * 0.05, y - pad);
      ctx.lineTo(x + w * tx + w * 0.05, y - pad);
      ctx.closePath();
      ctx.fill();
    });
    ctx.fillStyle = '#07080A';
    ctx.fillRect(x - pad, baseY, w + pad * 2, h * 0.3);
    return;
  }

  if (scene === 'crowd') {
    skyGrad([[0, '#C9A877'], [0.45, '#E6CDA2'], [0.75, '#D9B98C'], [1, '#9C7B57']]);
    sun(x + w * 0.78, y + h * 0.22, Math.min(w, h) * 0.06, 'rgba(255,240,205,0.95)');
    // Distant rooftops + banner poles
    ctx.fillStyle = 'rgba(110,84,58,0.55)';
    [0.02, 0.2, 0.42, 0.66, 0.86].forEach((fx, i) => {
      const bh = h * (0.1 + ((i * 29) % 4) * 0.03);
      ctx.fillRect(x + w * fx, y + h * 0.46 - bh, w * 0.16, bh);
    });
    ctx.strokeStyle = 'rgba(70,52,36,0.8)';
    ctx.lineWidth = Math.max(2, w * 0.003);
    [0.3, 0.58].forEach((fx) => {
      ctx.beginPath();
      ctx.moveTo(x + w * fx, y + h * 0.46);
      ctx.lineTo(x + w * fx, y + h * 0.16);
      ctx.stroke();
      ctx.fillStyle = hexToRgba(s.accentColor, 0.9);
      ctx.beginPath();
      ctx.moveTo(x + w * fx, y + h * 0.16);
      ctx.lineTo(x + w * fx + w * 0.11, y + h * 0.195);
      ctx.lineTo(x + w * fx, y + h * 0.23);
      ctx.closePath();
      ctx.fill();
    });
    // Rows of head-and-shoulder silhouettes, nearer rows bigger and darker
    const rowsDef: [number, number, string, number][] = [
      [0.52, 0.045, '#7A5F43', 11],
      [0.62, 0.062, '#5E4630', 9],
      [0.74, 0.085, '#42301F', 7],
      [0.9, 0.12, '#2A1D12', 6],
    ];
    rowsDef.forEach(([fy, rScale, col, count], ri) => {
      ctx.fillStyle = col;
      const r = Math.min(w, h) * rScale;
      for (let i = 0; i < count; i++) {
        const cx = x + w * ((i + 0.5 + (ri % 2) * 0.4) / count) + ((i * 41 + ri * 17) % 13 - 6);
        const cy = y + h * fy + ((i * 31) % 9 - 4);
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(cx, cy + r * 1.9, r * 1.55, r * 1.25, 0, Math.PI, 0);
        ctx.fill();
        ctx.fillRect(cx - r * 1.55, cy + r * 1.9, r * 3.1, h);
      }
    });
    return;
  }

  if (scene === 'hills') {
    skyGrad([[0, '#8FA8B8'], [0.38, '#D9C6A4'], [0.66, '#EFDCB8'], [1, '#6E7F6A']]);
    sun(x + w * 0.68, y + h * 0.26, Math.min(w, h) * 0.062, 'rgba(255,242,208,0.98)');
    const ridge = (base: number, amp: number, col: string, phase: number) => {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.moveTo(x - pad, y + h + pad);
      ctx.lineTo(x - pad, y + h * base);
      for (let i = 0; i <= 8; i++) {
        const px = x - pad + ((w + pad * 2) * i) / 8;
        const py = y + h * base - Math.abs(Math.sin(phase + i * 1.15)) * h * amp;
        ctx.lineTo(px, py);
      }
      ctx.lineTo(x + w + pad, y + h + pad);
      ctx.closePath();
      ctx.fill();
    };
    ridge(0.58, 0.16, '#7E927C', 0.6);
    // Mist band between ridges
    ctx.fillStyle = 'rgba(245,240,225,0.5)';
    ctx.fillRect(x - pad, y + h * 0.55, w + pad * 2, h * 0.07);
    ridge(0.72, 0.14, '#55694F', 2.1);
    ctx.fillStyle = 'rgba(245,240,225,0.35)';
    ctx.fillRect(x - pad, y + h * 0.7, w + pad * 2, h * 0.05);
    ridge(0.88, 0.12, '#33402F', 4.0);
    // Pine silhouettes on the near ridge
    ctx.fillStyle = '#222B20';
    [0.12, 0.2, 0.78, 0.87].forEach((fx, i) => {
      const tx = x + w * fx;
      const ty = y + h * (0.86 - (i % 2) * 0.03);
      const th = h * (0.1 + (i % 3) * 0.02);
      ctx.beginPath();
      ctx.moveTo(tx, ty - th);
      ctx.lineTo(tx - th * 0.24, ty);
      ctx.lineTo(tx + th * 0.24, ty);
      ctx.closePath();
      ctx.fill();
      ctx.fillRect(tx - 2, ty, 4, th * 0.18);
    });
    // Birds
    ctx.strokeStyle = 'rgba(40,46,44,0.75)';
    ctx.lineWidth = Math.max(1.6, w * 0.0025);
    [[0.3, 0.2], [0.38, 0.16], [0.46, 0.22]].forEach(([fx, fy]) => {
      const bx = x + w * fx;
      const by = y + h * fy;
      const bs = Math.min(w, h) * 0.022;
      ctx.beginPath();
      ctx.moveTo(bx - bs, by);
      ctx.quadraticCurveTo(bx - bs * 0.4, by - bs * 0.7, bx, by);
      ctx.quadraticCurveTo(bx + bs * 0.4, by - bs * 0.7, bx + bs, by);
      ctx.stroke();
    });
    return;
  }

  if (scene === 'campus') {
    skyGrad([[0, '#93AEC2'], [0.42, '#D8CBA8'], [0.72, '#E9D9B4'], [1, '#7C8B6E']]);
    sun(x + w * 0.16, y + h * 0.2, Math.min(w, h) * 0.05, 'rgba(255,240,205,0.95)');
    const groundY = y + h * 0.8;
    // Main academic block: pediment, columns, steps
    const bx = x + w * 0.2;
    const bw = w * 0.6;
    const by = y + h * 0.3;
    const bh = groundY - by;
    ctx.fillStyle = '#EFE6D2';
    ctx.fillRect(bx, by + bh * 0.16, bw, bh * 0.84);
    ctx.fillStyle = '#C9B48C';
    ctx.beginPath();
    ctx.moveTo(bx - bw * 0.04, by + bh * 0.16);
    ctx.lineTo(bx + bw * 0.5, by - bh * 0.06);
    ctx.lineTo(bx + bw * 1.04, by + bh * 0.16);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#8A6F4D';
    ctx.fillRect(bx - bw * 0.04, by + bh * 0.16, bw * 1.08, bh * 0.045);
    // Columns + dark openings between them
    for (let i = 0; i < 6; i++) {
      const cx = bx + bw * (0.07 + i * 0.172);
      ctx.fillStyle = '#F7F1E0';
      ctx.fillRect(cx, by + bh * 0.24, bw * 0.045, bh * 0.62);
      if (i < 5) {
        ctx.fillStyle = '#4A4034';
        ctx.beginPath();
        const ox = cx + bw * 0.075;
        const ow = bw * 0.085;
        ctx.moveTo(ox, by + bh * 0.86);
        ctx.lineTo(ox, by + bh * 0.4);
        ctx.quadraticCurveTo(ox + ow / 2, by + bh * 0.28, ox + ow, by + bh * 0.4);
        ctx.lineTo(ox + ow, by + bh * 0.86);
        ctx.closePath();
        ctx.fill();
      }
    }
    // Steps + lawn + path
    ctx.fillStyle = '#B8A888';
    ctx.fillRect(bx - bw * 0.06, groundY - bh * 0.05, bw * 1.12, bh * 0.05);
    ctx.fillStyle = '#5E7350';
    ctx.fillRect(x - pad, groundY, w + pad * 2, h + pad - (groundY - y));
    ctx.fillStyle = '#D8C9A4';
    ctx.beginPath();
    ctx.moveTo(x + w * 0.44, groundY);
    ctx.lineTo(x + w * 0.56, groundY);
    ctx.lineTo(x + w * 0.68, y + h + pad);
    ctx.lineTo(x + w * 0.32, y + h + pad);
    ctx.closePath();
    ctx.fill();
    // Tree canopies flanking the block
    const tree = (tx: number, ty: number, tr: number, col: string) => {
      ctx.fillStyle = '#4A3A28';
      ctx.fillRect(tx - tr * 0.07, ty, tr * 0.14, groundY - ty);
      ctx.fillStyle = col;
      [[0, 0, 1], [-0.55, 0.3, 0.72], [0.55, 0.28, 0.76], [0.1, -0.45, 0.7]].forEach(([ox, oy, os]) => {
        ctx.beginPath();
        ctx.arc(tx + ox * tr, ty + oy * tr, tr * os, 0, Math.PI * 2);
        ctx.fill();
      });
    };
    tree(x + w * 0.1, y + h * 0.52, Math.min(w, h) * 0.13, '#4E6844');
    tree(x + w * 0.9, y + h * 0.48, Math.min(w, h) * 0.15, '#42593A');
    return;
  }

  if (scene === 'storm') {
    // Monsoon storm sky: bruised clouds, rain streaks, wet rooftops below.
    skyGrad([[0, '#16283E'], [0.42, '#2E4A66'], [0.74, '#5E7E96'], [1, '#22384E']]);
    const cloud = (cx: number, cy: number, cw: number, col: string) => {
      ctx.fillStyle = col;
      [[0, 0, 0.5], [-0.32, 0.12, 0.36], [0.32, 0.1, 0.4], [-0.14, -0.16, 0.34], [0.16, -0.14, 0.3]].forEach(
        ([ox, oy, orr]) => {
          ctx.beginPath();
          ctx.ellipse(cx + ox * cw, cy + oy * cw * 0.5, orr * cw, orr * cw * 0.52, 0, 0, Math.PI * 2);
          ctx.fill();
        }
      );
    };
    cloud(x + w * 0.26, y + h * 0.16, w * 0.62, '#22364E');
    cloud(x + w * 0.74, y + h * 0.1, w * 0.7, '#1A2C42');
    cloud(x + w * 0.5, y + h * 0.3, w * 0.8, '#2C435F');
    cloud(x + w * 0.14, y + h * 0.42, w * 0.5, 'rgba(70,98,128,0.85)');
    cloud(x + w * 0.88, y + h * 0.4, w * 0.52, 'rgba(62,90,120,0.85)');
    // Rain streaks (fixed pseudo-random pattern)
    ctx.strokeStyle = 'rgba(210,230,248,0.5)';
    ctx.lineWidth = Math.max(1.6, w * 0.0028);
    ctx.lineCap = 'round';
    for (let i = 0; i < 90; i++) {
      const rx = x + ((i * 137) % 100) / 100 * w;
      const ry = y + ((i * 89) % 78) / 100 * h;
      const len = h * (0.035 + ((i * 31) % 4) * 0.012);
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - len * 0.32, ry + len);
      ctx.stroke();
    }
    // Wet rooftops + lit windows along the bottom
    const roofY = y + h * 0.86;
    ctx.fillStyle = '#101E2E';
    [[0.02, 0.16, 0.2], [0.24, 0.1, 0.18], [0.44, 0.19, 0.22], [0.68, 0.12, 0.17], [0.87, 0.15, 0.2]].forEach(
      ([fx, fh, fw], bi) => {
        ctx.fillRect(x + w * fx, roofY - h * fh, w * fw, h * fh + h * 0.2);
        for (let r = 0; r < 3; r++)
          for (let c = 0; c < 3; c++) {
            if (((bi + 1) * (r + 2) * (c + 3)) % 5 < 2) continue;
            ctx.fillStyle = 'rgba(255,214,140,0.92)';
            ctx.fillRect(
              x + w * fx + w * 0.025 + c * w * fw * 0.3,
              roofY - h * fh + h * 0.03 + r * h * fh * 0.28,
              w * 0.02,
              h * 0.026
            );
            ctx.fillStyle = '#101E2E';
          }
      }
    );
    ctx.fillStyle = 'rgba(16,30,46,0.9)';
    ctx.fillRect(x - pad, roofY + h * 0.06, w + pad * 2, h * 0.2);
    return;
  }

  if (scene === 'coast') {
    // Bay-of-Bengal coast at dusk: teal sky, low sun, sea bands, fishing boat.
    skyGrad([[0, '#0E3A4A'], [0.42, '#2E7D8C'], [0.62, '#E8B87A'], [0.66, '#C97E4E'], [1, '#0A2E3A']]);
    sun(x + w * 0.68, y + h * 0.56, Math.min(w, h) * 0.075, '#FFE3B3');
    // Distant headland
    ctx.fillStyle = 'rgba(8,42,52,0.85)';
    ctx.beginPath();
    ctx.moveTo(x - pad, y + h * 0.66);
    ctx.quadraticCurveTo(x + w * 0.3, y + h * 0.52, x + w * 0.52, y + h * 0.66);
    ctx.lineTo(x - pad, y + h * 0.66);
    ctx.closePath();
    ctx.fill();
    // Sea
    const sea = ctx.createLinearGradient(0, y + h * 0.66, 0, y + h + pad);
    sea.addColorStop(0, '#14606E');
    sea.addColorStop(1, '#06222E');
    ctx.fillStyle = sea;
    ctx.fillRect(x - pad, y + h * 0.66, w + pad * 2, h * 0.34 + pad);
    // Sun glitter path + wave flecks (fixed pattern)
    ctx.fillStyle = 'rgba(255,227,179,0.5)';
    for (let i = 0; i < 26; i++) {
      const fy = y + h * (0.68 + ((i * 37) % 28) / 100);
      const spread = w * (0.03 + ((i * 37) % 28) / 100 * 0.35);
      const fx = x + w * 0.68 + (((i * 53) % 100) / 100 - 0.5) * spread * 2;
      ctx.fillRect(fx, fy, w * (0.02 + ((i * 17) % 3) * 0.014), Math.max(2, h * 0.004));
    }
    ctx.strokeStyle = 'rgba(190,235,240,0.35)';
    ctx.lineWidth = Math.max(1.6, w * 0.0026);
    ctx.lineCap = 'round';
    for (let i = 0; i < 22; i++) {
      const wx = x + ((i * 149) % 96) / 100 * w;
      const wy = y + h * (0.7 + ((i * 61) % 27) / 100);
      ctx.beginPath();
      ctx.moveTo(wx, wy);
      ctx.quadraticCurveTo(wx + w * 0.03, wy - h * 0.008, wx + w * 0.06, wy);
      ctx.stroke();
    }
    // Fishing boat silhouette with sail
    const bx = x + w * 0.3;
    const by = y + h * 0.8;
    const bs = Math.min(w, h);
    ctx.fillStyle = '#04161E';
    ctx.beginPath();
    ctx.moveTo(bx - bs * 0.16, by);
    ctx.quadraticCurveTo(bx, by + bs * 0.07, bx + bs * 0.18, by - bs * 0.015);
    ctx.lineTo(bx + bs * 0.13, by + bs * 0.045);
    ctx.quadraticCurveTo(bx, by + bs * 0.1, bx - bs * 0.11, by + bs * 0.045);
    ctx.closePath();
    ctx.fill();
    ctx.fillRect(bx - 2, by - bs * 0.24, 4.5, bs * 0.24);
    ctx.beginPath();
    ctx.moveTo(bx + 6, by - bs * 0.235);
    ctx.quadraticCurveTo(bx + bs * 0.15, by - bs * 0.12, bx + 6, by - bs * 0.02);
    ctx.closePath();
    ctx.fillStyle = 'rgba(255,240,214,0.92)';
    ctx.fill();
    // Birds
    ctx.strokeStyle = 'rgba(6,30,40,0.8)';
    ctx.lineWidth = Math.max(2, w * 0.003);
    [[0.22, 0.2], [0.34, 0.15], [0.82, 0.24]].forEach(([fx, fy]) => {
      const cx = x + w * fx;
      const cy = y + h * fy;
      const r = Math.min(w, h) * 0.022;
      ctx.beginPath();
      ctx.arc(cx - r, cy, r, Math.PI * 1.15, Math.PI * 1.95);
      ctx.arc(cx + r, cy, r, Math.PI * 1.05, Math.PI * 1.85);
      ctx.stroke();
    });
    return;
  }

  if (scene === 'portrait') {
    // Studio portrait placeholder: warm backdrop glow, head-and-shoulders
    // silhouette. Reads as "a person's photo goes here" without faking a face.
    skyGrad([[0, '#3A2418'], [0.5, '#5A3420'], [1, '#241510']]);
    const cx = x + w * 0.5;
    const glow = ctx.createRadialGradient(cx, y + h * 0.38, 10, cx, y + h * 0.38, Math.max(w, h) * 0.62);
    glow.addColorStop(0, 'rgba(255,196,130,0.5)');
    glow.addColorStop(0.55, 'rgba(214,120,60,0.22)');
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(x - pad, y - pad, w + pad * 2, h + pad * 2);
    // Backdrop arc (studio sweep)
    ctx.strokeStyle = 'rgba(255,214,170,0.28)';
    ctx.lineWidth = Math.max(2, w * 0.006);
    ctx.beginPath();
    ctx.arc(cx, y + h * 0.52, Math.min(w, h) * 0.44, Math.PI * 1.08, Math.PI * 1.92);
    ctx.stroke();
    // Shoulders / torso
    const shoulderY = y + h * 0.98;
    ctx.fillStyle = '#17100B';
    ctx.beginPath();
    ctx.moveTo(cx - w * 0.46, y + h + pad);
    ctx.quadraticCurveTo(cx - w * 0.44, shoulderY - h * 0.2, cx - w * 0.17, shoulderY - h * 0.24);
    ctx.lineTo(cx + w * 0.17, shoulderY - h * 0.24);
    ctx.quadraticCurveTo(cx + w * 0.44, shoulderY - h * 0.2, cx + w * 0.46, y + h + pad);
    ctx.closePath();
    ctx.fill();
    // Neck + head
    ctx.fillRect(cx - w * 0.055, y + h * 0.52, w * 0.11, h * 0.16);
    ctx.beginPath();
    ctx.ellipse(cx, y + h * 0.4, w * 0.155, h * 0.165, 0, 0, Math.PI * 2);
    ctx.fill();
    // Rim light on the right side of head + shoulder
    ctx.strokeStyle = 'rgba(255,190,120,0.85)';
    ctx.lineWidth = Math.max(2.5, w * 0.008);
    ctx.beginPath();
    ctx.ellipse(cx, y + h * 0.4, w * 0.155, h * 0.165, 0, -Math.PI * 0.42, Math.PI * 0.38);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx + w * 0.17, shoulderY - h * 0.24);
    ctx.quadraticCurveTo(cx + w * 0.44, shoulderY - h * 0.2, cx + w * 0.455, y + h * 0.96);
    ctx.stroke();
    // Collar V
    ctx.fillStyle = 'rgba(246,231,214,0.9)';
    ctx.beginPath();
    ctx.moveTo(cx - w * 0.075, shoulderY - h * 0.235);
    ctx.lineTo(cx + w * 0.075, shoulderY - h * 0.235);
    ctx.lineTo(cx, shoulderY - h * 0.1);
    ctx.closePath();
    ctx.fill();
    return;
  }
  if (scene === 'food') {
    // Top-down dish: warm table, plate, curry/fruit mounds, herb flecks.
    skyGrad([[0, '#8A5A34'], [0.55, '#A06A3C'], [1, '#6E4525']]);
    const cx = x + w * 0.5;
    const cy = y + h * 0.52;
    const R = Math.min(w, h) * 0.46;
    ctx.fillStyle = 'rgba(60,34,14,0.35)';
    ctx.beginPath();
    ctx.ellipse(cx, cy + R * 0.1, R * 1.04, R * 0.98, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFFDF6';
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(194,65,12,0.4)';
    ctx.lineWidth = Math.max(2, R * 0.02);
    ctx.beginPath();
    ctx.arc(cx, cy, R * 0.86, 0, Math.PI * 2);
    ctx.stroke();
    // Rice base
    ctx.fillStyle = '#F7ECD2';
    ctx.beginPath();
    ctx.arc(cx, cy, R * 0.8, 0, Math.PI * 2);
    ctx.fill();
    // Curry / fruit mounds (fixed arrangement)
    const mounds: [number, number, number, string][] = [
      [-0.34, -0.22, 0.34, '#C2410C'], [0.3, -0.3, 0.3, '#B91C1C'], [0.02, 0.08, 0.38, '#D97706'],
      [-0.4, 0.3, 0.28, '#9A3412'], [0.42, 0.32, 0.3, '#C2592B'], [-0.05, -0.48, 0.24, '#E8B84B'],
    ];
    mounds.forEach(([ox, oy, orr, col]) => {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(cx + R * ox, cy + R * oy, R * orr, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,220,170,0.5)';
      ctx.beginPath();
      ctx.arc(cx + R * (ox - orr * 0.3), cy + R * (oy - orr * 0.35), R * orr * 0.36, 0, Math.PI * 2);
      ctx.fill();
    });
    // Herb flecks + chilli
    ctx.fillStyle = '#3F6212';
    for (let i = 0; i < 26; i++) {
      const a = i * 2.39996;
      const rr = R * (0.18 + ((i * 37) % 55) / 100);
      ctx.save();
      ctx.translate(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr);
      ctx.rotate(a);
      ctx.fillRect(-R * 0.035, -R * 0.012, R * 0.07, R * 0.024);
      ctx.restore();
    }
    ctx.strokeStyle = '#B91C1C';
    ctx.lineWidth = Math.max(3, R * 0.035);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx - R * 0.16, cy - R * 0.05);
    ctx.quadraticCurveTo(cx + R * 0.05, cy - R * 0.2, cx + R * 0.24, cy - R * 0.02);
    ctx.stroke();
    ctx.lineCap = 'butt';
    return;
  }
}

export function drawEditorialPlaceholderPhoto(
  ctx: CanvasRenderingContext2D,
  s: StudioState,
  x: number,
  y: number,
  w: number,
  h: number,
  scene: PlaceholderScene = 'skyline'
): void {
  ctx.save();
  const zoom = (Number(s.photoZoom) || 100) / 100;
  const panShiftX = ((Number(s.photoPanX) || 0) / 100) * w * 0.45;
  const panShiftY = ((Number(s.photoPanY) || 0) / 100) * h * 0.45;
  ctx.translate(x + w / 2 + panShiftX, y + h / 2 + panShiftY);
  ctx.scale(zoom, zoom);
  ctx.translate(-(x + w / 2), -(y + h / 2));

  const pad = Math.max(w, h) * 0.35;
  if (scene !== 'skyline') {
    drawPlaceholderScene(ctx, s, scene, x, y, w, h, pad);
    ctx.fillStyle = hexToRgba(s.accentColor, 0.07);
    ctx.fillRect(x - pad, y - pad, w + pad * 2, h + pad * 2);
    ctx.restore();
  } else {
  const sky = ctx.createLinearGradient(x, y - pad, x, y + h + pad);
  sky.addColorStop(0, '#2F3B47');
  sky.addColorStop(0.45, '#5E6E7D');
  sky.addColorStop(0.75, '#B79C7E');
  sky.addColorStop(1, '#1E2228');
  ctx.fillStyle = sky;
  ctx.fillRect(x - pad, y - pad, w + pad * 2, h + pad * 2);

  const glow = ctx.createRadialGradient(
    x + w * 0.62,
    y + h * 0.64,
    10,
    x + w * 0.62,
    y + h * 0.64,
    w * 0.48
  );
  glow.addColorStop(0, 'rgba(246, 224, 188, 0.45)');
  glow.addColorStop(1, 'rgba(246, 224, 188, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(x - pad, y - pad, w + pad * 2, h + pad * 2);

  const baseY = y + h * 0.84;
  // Skyline varies a little per palette (seeded by the accent colour), so the
  // placeholder does not look like the same stock skyline on every template.
  const accentSeed = (s.accentColor || '#B8292F')
    .split('')
    .reduce((acc, ch) => acc + ch.charCodeAt(0), 7);
  const jitter = (i: number) => {
    const n = Math.sin(accentSeed * 12.9898 + i * 78.233) * 43758.5453;
    return (n - Math.floor(n) - 0.5) * 0.12;
  };
  const bldgs: [number, number, number][] = [
    [0.02, 0.24, 0.08],
    [0.11, 0.34, 0.09],
    [0.22, 0.44, 0.11],
    [0.35, 0.3, 0.08],
    [0.45, 0.38, 0.09],
    [0.57, 0.26, 0.07],
    [0.66, 0.46, 0.1],
    [0.78, 0.32, 0.09],
    [0.89, 0.28, 0.1],
  ];
  ctx.fillStyle = '#20242A';
  bldgs.forEach(([bx, bh, bw], i) => {
    const hj = Math.max(0.12, bh + jitter(i));
    ctx.fillRect(x + w * bx, baseY - h * hj, w * bw, h * hj + h * 0.25);
  });
  ctx.fillStyle = '#14171B';
  ctx.fillRect(x - pad, baseY, w + pad * 2, h * 0.35);
  // A faint wash of the template's own accent colour warms the placeholder so
  // it belongs to the card instead of looking pasted in from another tool.
  ctx.fillStyle = hexToRgba(s.accentColor, 0.1);
  ctx.fillRect(x - pad, y - pad, w + pad * 2, h + pad * 2);
  ctx.restore();
  }

  if (s.isExporting) return;

  const msg =
    s.cardLang === 'en'
      ? 'Sample Photo — Upload Any News Photo on Left'
      : 'স্যাম্পল ফটো — বাম প্যানেল থেকে আসল খবরের ছবি আপলোড করুন';
  ctx.save();
  ctx.font = `500 18px ${getUiBodyFontStack(s)}`;
  const tw = ctx.measureText(msg).width;
  const pw = tw + 34;
  const ph = 34;
  const px = x + (w - pw) / 2;
  const py = y + h - 54;
  ctx.fillStyle = 'rgba(15, 17, 20, 0.72)';
  roundRect(ctx, px, py, pw, ph, 6);
  ctx.fill();
  ctx.fillStyle = '#E5E7EB';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(msg, x + w / 2, py + ph / 2 + 1);
  ctx.restore();
}

export function getPhotoFilterString(s: StudioState): string {
  const b = Number(s.photoBrightness) || 100;
  const c = Number(s.photoContrast) || 100;
  let base = `brightness(${b}%) contrast(${c}%)`;
  if (s.photoGrade === 'editorial_film') base += ' saturate(90%) sepia(8%)';
  else if (s.photoGrade === 'warm_press') base += ' saturate(94%) sepia(18%)';
  else if (s.photoGrade === 'crisp_mono') base += ' grayscale(100%) contrast(112%)';
  else if (s.photoGrade === 'muted_doc') base += ' saturate(68%) contrast(104%)';
  return base;
}

export function drawPhotoArea(
  ctx: CanvasRenderingContext2D,
  rc: RenderContext,
  x: number,
  y: number,
  w: number,
  h: number,
  radius: number,
  scene: PlaceholderScene = 'skyline'
): void {
  const { s } = rc;
  if (!isElementActive(s, 'photo')) {
    return;
  }
  const box = resolvePhotoBox(s, x, y, w, h, radius);
  ctx.save();
  if (box.r > 0) {
    roundRect(ctx, box.x, box.y, box.w, box.h, box.r);
    ctx.clip();
  } else {
    ctx.beginPath();
    ctx.rect(box.x, box.y, box.w, box.h);
    ctx.clip();
  }
  ctx.filter = getPhotoFilterString(s);
  if (s.photoImg) {
    const img = s.photoImg;
    const zoom = (Number(s.photoZoom) || 100) / 100;
    const ir = (img.naturalWidth || 1) / (img.naturalHeight || 1);
    const br = box.w / Math.max(1, box.h);
    let dw: number;
    let dh: number;
    if (ir > br) {
      dh = box.h * zoom;
      dw = dh * ir;
    } else {
      dw = box.w * zoom;
      dh = dw / ir;
    }
    const panShiftX = ((Number(s.photoPanX) || 0) / 100) * box.w;
    const panShiftY = ((Number(s.photoPanY) || 0) / 100) * box.h;
    const dx = box.x + (box.w - dw) / 2 + panShiftX;
    const dy = box.y + (box.h - dh) / 2 + panShiftY;
    ctx.drawImage(img, dx, dy, dw, dh);
  } else {
    drawEditorialPlaceholderPhoto(ctx, s, box.x, box.y, box.w, box.h, scene);
  }
  ctx.restore();
  rc.interactiveBoxes.photo = {
    x: box.x,
    y: box.y,
    w: box.w,
    h: box.h,
    label: 'মূল ছবি / ফ্রেম',
  };
}

export function drawPhotoCredit(
  ctx: CanvasRenderingContext2D,
  rc: RenderContext,
  x: number,
  bottomY: number
): void {
  const { s, interactiveBoxes } = rc;
  if (!isElementActive(s, 'credit')) return;
  const txt = (s.creditText || '').trim();
  if (!txt) return;

  const crSt = getTextElementStyle(s, 'credit');
  const crFs = Math.max(11, Math.min(34, Number(crSt.size) || 18));
  const shape = crSt.shapeStyle || 'solid';
  const fillHex = crSt.shapeBg && crSt.shapeBg !== 'auto' ? crSt.shapeBg : '#0C0E11';
  const op = Math.max(0.1, Math.min(1, (Number(crSt.shapeOpacity) || 80) / 100));
  const rad = Math.max(0, Math.min(24, Number(crSt.shapeRadius) || 0));

  ctx.save();
  ctx.font = buildCanvasFontString(s, 'credit', crFs);
  const tw = ctx.measureText(txt).width;
  const bw = shape === 'none' ? tw + 8 : tw + 26;
  const bh = Math.max(26, crFs + 12);
  const by = bottomY - bh;
  const customCol = crSt.color && crSt.color !== 'auto' ? crSt.color : '#F3F4F6';

  if (shape === 'none') {
    ctx.fillStyle = customCol;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(txt, x + 4, by + bh / 2 + 1);
  } else if (shape === 'outline') {
    ctx.strokeStyle = fillHex;
    ctx.lineWidth = 1.8;
    roundRect(ctx, x, by, bw, bh, rad);
    ctx.stroke();
    ctx.fillStyle = customCol;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(txt, x + bw / 2, by + bh / 2 + 1);
  } else if (shape === 'pill') {
    ctx.fillStyle = hexToRgba(fillHex, op);
    roundRect(ctx, x, by, bw, bh, bh / 2);
    ctx.fill();
    ctx.fillStyle = customCol;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(txt, x + bw / 2, by + bh / 2 + 1);
  } else {
    const useOp = shape === 'subtle' ? op * 0.65 : op;
    ctx.fillStyle = hexToRgba(fillHex, useOp);
    if (rad > 0) {
      roundRect(ctx, x, by, bw, bh, rad);
      ctx.fill();
    } else {
      ctx.fillRect(x, by, bw, bh);
      ctx.fillStyle = s.accentColor;
      ctx.fillRect(x, by, 4, bh);
    }
    ctx.fillStyle = customCol;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(txt, x + 13, by + bh / 2 + 1);
  }

  interactiveBoxes.credit = { x, y: by, w: bw, h: bh, label: 'ছবির সূত্র' };
  ctx.restore();
}

export function drawSocialIconsRow(
  ctx: CanvasRenderingContext2D,
  x: number,
  centerY: number,
  bgCircleCol: string,
  glyphCol: string,
  count = 5
): number {
  const r = 15;
  const gap = 8;
  const labels = ['f', '▶', '𝕏', '◎', '♪'].slice(0, count);
  ctx.save();
  labels.forEach((lbl, idx) => {
    const cx = x + r + idx * (r * 2 + gap);
    ctx.fillStyle = bgCircleCol;
    ctx.beginPath();
    ctx.arc(cx, centerY, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = glyphCol;
    ctx.font = '800 15px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(lbl, cx, centerY + 0.5);
  });
  ctx.restore();
  return count * (r * 2 + gap) - gap;
}

export function drawGlobeIcon(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  color: string
): void {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(cx, cy, r * 0.45, r, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(cx - r, cy);
  ctx.lineTo(cx + r, cy);
  ctx.stroke();
  ctx.restore();
}

export function drawInsetCircularPhoto(
  ctx: CanvasRenderingContext2D,
  rc: RenderContext,
  cx: number,
  cy: number,
  radius: number
): void {
  const { s, interactiveBoxes } = rc;
  if (!isElementActive(s, 'photo') || !isElementActive(s, 'insetPhoto')) return;
  const off = getElOffset(s, 'insetPhoto');
  const scale = Math.max(45, Math.min(180, Number(s.insetPhotoScale) || 100)) / 100;
  const effCx = cx + off.dx;
  const effCy = cy + off.dy;
  const effR = Math.max(24, Math.round(radius * scale));

  ctx.save();
  if (isChromeLayerActive(s, 'chromeFrame')) {
    ctx.shadowColor = 'rgba(0, 0, 0, 0.45)';
    ctx.shadowBlur = 22;
    ctx.shadowOffsetY = 6;
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(effCx, effCy, effR + 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowColor = 'transparent';
  }

  ctx.beginPath();
  ctx.arc(effCx, effCy, effR, 0, Math.PI * 2);
  ctx.clip();

  const srcImg = s.insetPhotoImg || s.photoImg;
  if (srcImg) {
    const ir = (srcImg.naturalWidth || 1) / (srcImg.naturalHeight || 1);
    const d = effR * 2;
    const zoom = s.insetPhotoImg ? 1.05 : 1.55;
    let dw: number;
    let dh: number;
    if (ir > 1) {
      dh = d * zoom;
      dw = dh * ir;
    } else {
      dw = d * zoom;
      dh = dw / ir;
    }
    ctx.drawImage(srcImg, effCx - dw / 2, effCy - dh / 2, dw, dh);
  } else {
    const g = ctx.createLinearGradient(effCx - effR, effCy - effR, effCx + effR, effCy + effR);
    g.addColorStop(0, '#334155');
    g.addColorStop(1, '#0F172A');
    ctx.fillStyle = g;
    ctx.fillRect(effCx - effR, effCy - effR, effR * 2, effR * 2);
    ctx.fillStyle = '#E2E8F0';
    ctx.font = `600 18px ${getUiBodyFontStack(s)}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(s.cardLang === 'en' ? 'Inset View' : 'ইনসেট ছবি', effCx, effCy);
  }
  ctx.restore();
  interactiveBoxes.insetPhoto = {
    x: effCx - effR - 8,
    y: effCy - effR - 8,
    w: (effR + 8) * 2,
    h: (effR + 8) * 2,
    label: '২য় ইনসেট ছবি',
  };
}

export function drawBrandLogo(
  ctx: CanvasRenderingContext2D,
  rc: RenderContext,
  x: number,
  y: number,
  baseH: number,
  isLightSurface: boolean,
  alignRight: boolean,
  overPhoto: boolean
): void {
  const { s, interactiveBoxes } = rc;
  if (!isElementActive(s, 'logo')) return;
  const scale = (Number(s.logoScale) || 100) / 100;
  const h = Math.round(baseH * scale);

  ctx.save();
  if (s.customLogoImg) {
    const img = s.customLogoImg;
    const ratio = (img.naturalWidth || 1) / (img.naturalHeight || 1);
    const drawH = h;
    const drawW = Math.min(440, Math.round(drawH * ratio));
    const dx = alignRight ? x - drawW : x;
    if (s.logoScreenBlend && (overPhoto || !isLightSurface)) {
      ctx.globalCompositeOperation = 'screen';
    }
    ctx.drawImage(img, dx, y, drawW, drawH);
    interactiveBoxes.logo = { x: dx, y, w: drawW, h: drawH, label: 'লোগো' };
    ctx.restore();
    return;
  }

  const iconS = h;
  const wordSize = Math.round(h * 0.5);
  const subSize = Math.round(h * 0.27);
  ctx.font = `800 ${wordSize}px Inter, "Space Grotesk", sans-serif`;
  const elakaW = ctx.measureText('ELAKA').width;
  const lensW = ctx.measureText('LENS').width;
  const totalW = iconS + 14 + elakaW + lensW;
  const startX = alignRight ? x - totalW : x;

  if (overPhoto) {
    ctx.fillStyle = 'rgba(10, 14, 20, 0.76)';
    roundRect(ctx, startX - 12, y - 8, totalW + 24, h + 16, 10);
    ctx.fill();
  }

  const cx = startX + iconS * 0.44;
  const cy = y + iconS * 0.46;
  const r = iconS * 0.34;
  ctx.strokeStyle = '#00B8FF';
  ctx.lineWidth = Math.max(3, iconS * 0.085);
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(cx + r * 0.72, cy + r * 0.72);
  ctx.lineTo(startX + iconS * 0.9, y + iconS * 0.92);
  ctx.lineCap = 'round';
  ctx.stroke();

  ctx.fillStyle = '#10D96B';
  ctx.beginPath();
  ctx.arc(cx, cy - r * 0.14, r * 0.34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(cx - r * 0.36, cy + r * 0.24, r * 0.72, r * 0.32);

  ctx.fillStyle = '#FF3B30';
  ctx.beginPath();
  ctx.arc(cx + r * 0.78, cy - r * 0.68, r * 0.24, 0, Math.PI * 2);
  ctx.fill();

  const tx = startX + iconS + 12;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.font = `800 ${wordSize}px Inter, "Space Grotesk", sans-serif`;
  ctx.fillStyle = isLightSurface && !overPhoto ? '#14181E' : '#FFFFFF';
  ctx.fillText('ELAKA', tx, y + h * 0.06);
  ctx.fillStyle = '#00B8FF';
  ctx.fillText('LENS', tx + elakaW, y + h * 0.06);

  ctx.font = `700 ${subSize}px "Hind Siliguri", sans-serif`;
  ctx.fillStyle = isLightSurface && !overPhoto ? '#0B8A49' : '#10D96B';
  ctx.fillText('এলাকালেন্স', tx + 1, y + h * 0.6);

  interactiveBoxes.logo = { x: startX - 10, y: y - 6, w: totalW + 20, h: h + 12, label: 'লোগো' };
  ctx.restore();
}

export function getSideBarColors(s: StudioState): [string, string] {
  if (s.sideBarColorPreset === 'elakalens') return ['#00B8FF', '#10D96B'];
  if (s.sideBarColorPreset === 'crimson') return ['#DC2626', '#F59E0B'];
  if (s.sideBarColorPreset === 'gold') return ['#D97706', '#FCD34D'];
  if (s.sideBarColorPreset === 'custom') return [s.sideBarCustomColor, s.sideBarCustomColor];
  return [s.accentColor, s.highlightColor];
}

export function drawHeadlineSideBar(
  ctx: CanvasRenderingContext2D,
  s: StudioState,
  x: number,
  topY: number,
  height: number
): void {
  if (!s.sideBarShow || height < 16) return;
  const bw = Math.max(6, Math.min(18, Number(s.sideBarWidth) || 10));
  const [c1, c2] = getSideBarColors(s);
  const st = s.sideBarStyle || 'dual_tone';

  ctx.save();
  if (st === 'dual_tone') {
    const h1 = Math.round(height * 0.66);
    const gap = 8;
    const h2 = Math.max(12, height - h1 - gap);
    ctx.fillStyle = c1;
    roundRect(ctx, x, topY, bw, h1, bw / 2);
    ctx.fill();
    ctx.fillStyle = c2;
    roundRect(ctx, x, topY + h1 + gap, bw, h2, bw / 2);
    ctx.fill();
  } else if (st === 'signal_dot') {
    const r = bw * 0.62;
    ctx.fillStyle = '#FF3B30';
    ctx.beginPath();
    ctx.arc(x + bw / 2, topY + r, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = c1;
    roundRect(ctx, x + 1, topY + r * 2 + 8, Math.max(4, bw - 2), Math.max(16, height - r * 2 - 8), bw / 2);
    ctx.fill();
  } else if (st === 'double_stripe') {
    ctx.fillStyle = c1;
    ctx.fillRect(x, topY, Math.max(4, bw * 0.62), height);
    ctx.fillStyle = c2;
    ctx.fillRect(x + Math.max(4, bw * 0.62) + 4, topY + 6, 3, Math.max(10, height - 12));
  } else if (st === 'bracket') {
    ctx.strokeStyle = c1;
    ctx.lineWidth = Math.max(3, bw * 0.42);
    ctx.lineCap = 'square';
    const arm = 18;
    ctx.beginPath();
    ctx.moveTo(x + arm, topY);
    ctx.lineTo(x, topY);
    ctx.lineTo(x, topY + height);
    ctx.lineTo(x + arm, topY + height);
    ctx.stroke();
  } else {
    ctx.fillStyle = c1;
    ctx.fillRect(x, topY, bw, height);
  }
  ctx.restore();
}

export function drawCategoryBadgeAt(
  ctx: CanvasRenderingContext2D,
  rc: RenderContext,
  x: number,
  y: number,
  isLightBg: boolean
): { w: number; h: number } {
  const { s, interactiveBoxes } = rc;
  if (!isElementActive(s, 'category')) return { w: 0, h: 0 };
  const cat = (s.category || '').trim();
  if (!cat) return { w: 0, h: 0 };

  const catSt = getTextElementStyle(s, 'category');
  const catFs = Math.max(12, Math.min(40, Number(catSt.size) || 20));
  const shape = catSt.shapeStyle || 'solid';
  const fillHex = catSt.shapeBg && catSt.shapeBg !== 'auto' ? catSt.shapeBg : s.accentColor;
  const op = Math.max(0.1, Math.min(1, (Number(catSt.shapeOpacity) || 100) / 100));
  const rad = Math.max(0, Math.min(24, Number(catSt.shapeRadius) || 5));

  ctx.save();
  ctx.font = buildCanvasFontString(s, 'category', catFs);
  const tw = ctx.measureText(cat).width;
  const catW = shape === 'none' ? tw + 8 : tw + 28;
  const badgeH = Math.max(30, catFs + 14);
  const customCol = catSt.color && catSt.color !== 'auto' ? catSt.color : null;

  if (shape === 'none') {
    ctx.fillStyle = customCol || fillHex;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(cat, x + 2, y + badgeH / 2 + 1);
  } else if (shape === 'outline') {
    ctx.strokeStyle = fillHex;
    ctx.lineWidth = 2;
    roundRect(ctx, x, y, catW, badgeH, rad);
    ctx.stroke();
    ctx.fillStyle = customCol || (isLightBg ? fillHex : '#FFFFFF');
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(cat, x + catW / 2, y + badgeH / 2 + 1);
  } else if (shape === 'subtle') {
    ctx.fillStyle = hexToRgba(fillHex, op * 0.22);
    roundRect(ctx, x, y, catW, badgeH, rad);
    ctx.fill();
    ctx.fillStyle = customCol || fillHex;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(cat, x + catW / 2, y + badgeH / 2 + 1);
  } else {
    const useRad = shape === 'pill' ? badgeH / 2 : rad;
    ctx.fillStyle = hexToRgba(fillHex, op);
    roundRect(ctx, x, y, catW, badgeH, useRad);
    ctx.fill();
    ctx.fillStyle = customCol || (isLightHex(fillHex) ? '#141619' : '#FFFFFF');
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(cat, x + catW / 2, y + badgeH / 2 + 1);
  }

  interactiveBoxes.category = { x, y, w: catW, h: badgeH, label: 'ক্যাটাগরি' };
  ctx.restore();
  return { w: catW, h: badgeH };
}

export function drawBorderlessDateBadge(
  ctx: CanvasRenderingContext2D,
  rc: RenderContext,
  x: number,
  y: number,
  align: 'left' | 'center' | 'right',
  overPhoto: boolean,
  isLightBg: boolean,
  isInline: boolean
): void {
  const { s, interactiveBoxes } = rc;
  if (!isElementActive(s, 'date')) return;
  const dt = (s.dateText || '').trim();
  if (!dt) return;
  const dtSt = getTextElementStyle(s, 'date');
  const dtFs = Math.max(12, Math.min(38, Number(dtSt.size) || 19));
  const shape = dtSt.shapeStyle || 'auto';
  const effectiveShape = shape === 'auto' ? (isInline ? 'none' : 'subtle') : shape;
  const fillHex =
    dtSt.shapeBg && dtSt.shapeBg !== 'auto'
      ? dtSt.shapeBg
      : overPhoto
      ? '#0C0E12'
      : s.accentColor;
  const op = Math.max(0.1, Math.min(1, (Number(dtSt.shapeOpacity) || 82) / 100));
  const rad = Math.max(0, Math.min(24, Number(dtSt.shapeRadius) || 6));

  ctx.save();
  ctx.font = buildCanvasFontString(s, 'date', dtFs);
  const tw = ctx.measureText(dt).width;
  const pw = effectiveShape === 'none' ? tw + 8 : tw + 26;
  const ph = Math.max(28, dtFs + 13);
  let px = x;
  if (align === 'right') px = x - pw;
  else if (align === 'center') px = x - pw / 2;

  const defaultTextCol = overPhoto
    ? '#F3F4F6'
    : isLightBg
    ? 'rgba(22, 24, 28, 0.72)'
    : 'rgba(241, 240, 236, 0.78)';
  const customCol = dtSt.color && dtSt.color !== 'auto' ? dtSt.color : null;

  if (effectiveShape === 'none') {
    ctx.fillStyle = customCol || defaultTextCol;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(dt, px + pw / 2, y + ph / 2 + 1);
  } else if (effectiveShape === 'outline') {
    ctx.strokeStyle = fillHex;
    ctx.lineWidth = 1.8;
    roundRect(ctx, px, y, pw, ph, rad);
    ctx.stroke();
    ctx.fillStyle = customCol || defaultTextCol;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(dt, px + pw / 2, y + ph / 2 + 1);
  } else if (effectiveShape === 'solid' || effectiveShape === 'pill') {
    const useRad = effectiveShape === 'pill' ? ph / 2 : rad;
    ctx.fillStyle = hexToRgba(fillHex, op);
    roundRect(ctx, px, y, pw, ph, useRad);
    ctx.fill();
    ctx.fillStyle = customCol || (isLightHex(fillHex) ? '#141619' : '#FFFFFF');
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(dt, px + pw / 2, y + ph / 2 + 1);
  } else {
    ctx.fillStyle =
      dtSt.shapeBg && dtSt.shapeBg !== 'auto'
        ? hexToRgba(fillHex, op * 0.45)
        : overPhoto
        ? 'rgba(12, 14, 18, 0.80)'
        : isLightBg
        ? 'rgba(20,22,25,0.08)'
        : 'rgba(255,255,255,0.12)';
    roundRect(ctx, px, y, pw, ph, rad);
    ctx.fill();
    ctx.fillStyle = customCol || defaultTextCol;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(dt, px + pw / 2, y + ph / 2 + 1);
  }

  interactiveBoxes.date = { x: px, y, w: pw, h: ph, label: 'তারিখ' };
  ctx.restore();
}

export function drawCategoryAndDateRow(
  ctx: CanvasRenderingContext2D,
  rc: RenderContext,
  padX: number,
  W: number,
  y: number,
  isLightBg: boolean,
  forceCenter: boolean
): number {
  const { s } = rc;
  const cat =
    isElementActive(s, 'category') && s.categoryPosMode !== 'custom' ? (s.category || '').trim() : '';
  const dt =
    isElementActive(s, 'date') && s.datePosition === 'above_headline' ? (s.dateText || '').trim() : '';
  if (!cat && !dt) return y;

  const catSt = getTextElementStyle(s, 'category');
  const catFs = Math.max(12, Math.min(40, Number(catSt.size) || 20));
  const dtSt = getTextElementStyle(s, 'date');
  const dtFs = Math.max(12, Math.min(38, Number(dtSt.size) || 19));

  ctx.save();
  const alignCenter = forceCenter || s.textAlign === 'center';
  ctx.font = buildCanvasFontString(s, 'category', catFs);
  const catW = cat ? ctx.measureText(cat).width + (catSt.shapeStyle === 'none' ? 8 : 28) : 0;
  const badgeH = Math.max(30, catFs + 14);
  ctx.font = buildCanvasFontString(s, 'date', dtFs);
  const dtShape = dtSt.shapeStyle || 'auto';
  const hasDtBox = dtShape !== 'auto' && dtShape !== 'none';
  const dtW = dt ? ctx.measureText(dt).width + (hasDtBox ? 22 : 0) : 0;
  const gap = cat && dt ? 16 : 0;
  const totalW = catW + gap + dtW;

  let curX = alignCenter ? (W - totalW) / 2 : padX;
  if (cat) {
    drawCategoryBadgeAt(ctx, rc, curX, y, isLightBg);
    curX += catW + gap;
  }
  if (dt) {
    drawBorderlessDateBadge(
      ctx,
      rc,
      curX,
      y + (badgeH - Math.max(28, dtFs + 12)) / 2,
      'left',
      false,
      isLightBg,
      true
    );
  }
  ctx.restore();
  return y + badgeH + 18;
}

export interface TypographyOpts {
  x: number;
  y: number;
  maxW: number;
  maxH: number;
  align: TextAlign;
  isLightBg: boolean;
  overrideTextColor?: string;
  overrideSubColor?: string;
  overrideHighlightColor?: string;
  overrideSideBarShow?: boolean;
  overrideSideBarStyle?: StudioState['sideBarStyle'];
  overrideHighlightStyle?: StudioState['highlightStyle'];
  overrideSubhead?: string;
  /** 'center' (default) floats the text block in the middle of its zone — the
      old behaviour every template shared. 'top' pins it to the top of the zone,
      which reads like a real headline sitting on its deck instead of floating. */
  anchor?: 'top' | 'center';
}

export function drawEditorialTypography(
  ctx: CanvasRenderingContext2D,
  rc: RenderContext,
  opts: TypographyOpts
): void {
  const { s, interactiveBoxes } = rc;
  const {
    x,
    y,
    maxW,
    maxH,
    align,
    isLightBg,
    overrideTextColor,
    overrideSubColor,
    overrideHighlightColor,
    overrideSideBarShow,
    overrideSideBarStyle,
    overrideHighlightStyle,
    overrideSubhead,
    anchor,
  } = opts;

  const effectiveAlign = getResolvedAlign(s, align);

  const effState: StudioState = {
    ...s,
    sideBarShow:
      isElementActive(s, 'templateChrome') &&
      (overrideSideBarShow !== undefined ? overrideSideBarShow : s.sideBarShow),
    sideBarStyle: overrideSideBarStyle !== undefined ? overrideSideBarStyle : s.sideBarStyle,
    highlightStyle:
      overrideHighlightStyle !== undefined ? overrideHighlightStyle : s.highlightStyle,
  };

  const showHl = isElementActive(effState, 'headline');
  const showSub = isElementActive(effState, 'subhead');
  if (!showHl && !showSub) return;

  const hlSt = getTextElementStyle(effState, 'headline');
  const subSt = getTextElementStyle(effState, 'subhead');
  // User style overrides (থিম ও ফন্ট tab) win over the design's own colours;
  // unset (null) keeps the designed look exactly as before.
  const baseTextColor =
    s.headlineColorOverride ||
    (hlSt.color && hlSt.color !== 'auto'
      ? hlSt.color
      : s.proCleanBgMode
        ? effState.textColor
        : overrideTextColor || effState.textColor);
  const hlColor =
    s.highlightColorOverride ||
    (s.proCleanBgMode
      ? effState.highlightColor
      : overrideHighlightColor || effState.highlightColor);
  const tokens = showHl ? tokenizeHeadline(effState.headline) : [];
  const subText = showSub
    ? (overrideSubhead !== undefined ? overrideSubhead : effState.subhead || '').trim()
    : '';

  if (!tokens.length && !subText) return;

  const sideReserve =
    showHl && effState.sideBarShow
      ? (Number(effState.sideBarWidth) || 10) + (Number(effState.sideBarGap) || 18)
      : 0;
  const textAreaW = Math.max(180, maxW - sideReserve);

  const hlScale = Math.max(0.8, Math.min(1.3, Number(s.headlineSizeScale) || 1));
  const subScale = Math.max(0.7, Math.min(1.5, Number(s.subheadSizeScale) || 1));
  let fs = Math.max(
    20,
    Math.round((Number(hlSt.size) || Number(effState.fontSize) || 58) * hlScale)
  );
  let lines: ReturnType<typeof wrapTokens> = [];
  let lh = fs * (Number(effState.lineHeight) || 1.28);
  const subFs = Math.max(
    12,
    Math.min(54, Math.round(Math.max(14, Math.min(44, Number(subSt.size) || 23)) * subScale))
  );
  const subFontStr = buildStyledFontString(effState, 'subhead', subFs, s.subheadFontOverride);
  ctx.font = subFontStr;
  const subLines = subText ? wrapPlainLines(ctx, subText, textAreaW).slice(0, 2) : [];
  const subLh = Math.round(subFs * 1.38);
  const subGap = showHl && tokens.length && subLines.length ? 14 : 0;
  const subBlockH = subLines.length ? subLines.length * subLh + subGap : 0;

  if (showHl && tokens.length) {
    // Scaling the headline up grants proportionally more height budget, so
    // the control visibly works instead of the fit loop shrinking it back;
    // at scale 1 the budget is exactly the design's zone, as before.
    const fitBudget = maxH * Math.max(1, hlScale, Math.min(1.3, subScale));
    while (fs >= 24) {
      ctx.font = buildStyledFontString(effState, 'headline', fs, s.headlineFontOverride);
      lh = fs * (Number(effState.lineHeight) || 1.28);
      lines = wrapTokens(ctx, tokens, textAreaW);
      if (lines.length * lh + subBlockH <= fitBudget) break;
      fs -= 2;
    }
  }

  ctx.save();
  ctx.font = buildStyledFontString(effState, 'headline', fs, s.headlineFontOverride);
  const lineWidths = lines.map((ln) =>
    ln.reduce((acc, t) => acc + ctx.measureText(t.text).width, 0)
  );
  ctx.font = subFontStr;
  const subLineWidths = subLines.map((ln) => ctx.measureText(ln).width);
  const widestLineW = Math.max(0, ...lineWidths, ...(lines.length ? [] : subLineWidths));
  const headlineH = lines.length * lh;
  const totalH = headlineH + subBlockH;
  const startX = x + (Number(effState.headlineOffsetX) || 0);
  const blockTopY =
    anchor === 'top'
      ? y + (Number(effState.headlineOffsetY) || 0)
      : y + Math.max(0, (maxH - totalH) / 2) + (Number(effState.headlineOffsetY) || 0);

  const subFirst = Boolean(effState.subheadAboveHeadline && lines.length > 0 && subLines.length > 0);
  const subY = subFirst
    ? blockTopY + (Number(effState.subheadOffsetY) || 0)
    : blockTopY + headlineH + (lines.length > 0 ? 12 : 0) + (Number(effState.subheadOffsetY) || 0);
  const hlStartY = subFirst ? blockTopY + subLines.length * subLh + 12 : blockTopY;

  let textAreaX = startX + sideReserve;
  let barX = startX;
  if (effectiveAlign === 'center') {
    const blockW = widestLineW + sideReserve;
    const leftEdge = startX + Math.max(0, (maxW - blockW) / 2);
    barX = leftEdge;
    textAreaX = leftEdge + sideReserve;
  } else if (effectiveAlign === 'right') {
    const rightEdge = startX + maxW;
    textAreaX = rightEdge - widestLineW - sideReserve;
    barX = rightEdge - (Number(effState.sideBarWidth) || 10);
  }

  if (lines.length > 0) {
    const hlShape = hlSt.shapeStyle || 'none';
    if (hlShape !== 'none' && hlShape !== 'auto') {
      const winX = effectiveAlign === 'right' ? textAreaX - 14 : barX - 14;
      const winY = hlStartY - 10;
      const winW = Math.min(maxW + 24, widestLineW + sideReserve + 28);
      const winH = headlineH + 16;
      const winFill = hlSt.shapeBg && hlSt.shapeBg !== 'auto' ? hlSt.shapeBg : '#0C0E11';
      const winOp = Math.max(0.1, Math.min(1, (Number(hlSt.shapeOpacity) || 75) / 100));
      const winRad =
        hlShape === 'pill' ? 24 : Math.max(0, Math.min(24, Number(hlSt.shapeRadius) || 10));
      if (hlShape === 'outline') {
        ctx.strokeStyle = winFill;
        ctx.lineWidth = 2;
        roundRect(ctx, winX, winY, winW, winH, winRad);
        ctx.stroke();
      } else {
        ctx.fillStyle = hexToRgba(winFill, hlShape === 'subtle' ? winOp * 0.55 : winOp);
        roundRect(ctx, winX, winY, winW, winH, winRad);
        ctx.fill();
      }
    }

    if (effState.sideBarShow) {
      drawHeadlineSideBar(ctx, effState, barX, hlStartY + 6, Math.max(30, headlineH - 12));
    }

    ctx.font = buildStyledFontString(effState, 'headline', fs, s.headlineFontOverride);
    ctx.textBaseline = 'top';
    ctx.textAlign = 'left';
    lines.forEach((ln, idx) => {
      const ly = hlStartY + idx * lh;
      const lw = lineWidths[idx];
      let cx =
        effectiveAlign === 'center'
          ? textAreaX + (widestLineW - lw) / 2
          : effectiveAlign === 'right'
            ? textAreaX + (widestLineW - lw)
            : textAreaX;
      ln.forEach((tok) => {
        const tw = ctx.measureText(tok.text).width;
        if (tok.hl && !tok.space) {
          if (effState.highlightStyle === 'marker') {
            ctx.fillStyle = hlColor;
            roundRect(ctx, cx - 5, ly + 2, tw + 10, fs * 1.12, 6);
            ctx.fill();
            ctx.fillStyle = isLightHex(hlColor) ? '#141619' : '#FFFFFF';
            ctx.fillText(tok.text, cx, ly);
          } else if (effState.highlightStyle === 'underline') {
            ctx.fillStyle = baseTextColor;
            ctx.fillText(tok.text, cx, ly);
            ctx.fillStyle = hlColor;
            ctx.fillRect(cx, ly + fs * 1.04, tw, Math.max(4, fs * 0.09));
          } else {
            ctx.fillStyle = hlColor;
            ctx.fillText(tok.text, cx, ly);
          }
        } else {
          ctx.fillStyle = baseTextColor;
          ctx.fillText(tok.text, cx, ly);
        }
        cx += tw;
      });
    });

    const boxLeft = effectiveAlign === 'right' ? textAreaX - 8 : barX - 8;
    interactiveBoxes.headline = {
      x: Math.max(16, boxLeft),
      y: Math.max(16, hlStartY - 8),
      w: Math.min(maxW + 16, Math.max(200, widestLineW + sideReserve + 16)),
      h: Math.max(54, headlineH + 12),
      label: 'মূল শিরোনাম',
    };
  }

  if (subLines.length > 0) {
    const subOffX = Number(effState.subheadOffsetX) || 0;
    const subShape = subSt.shapeStyle || 'none';
    const subFill = subSt.shapeBg && subSt.shapeBg !== 'auto' ? subSt.shapeBg : '#0C0E11';
    const subOp = Math.max(0.1, Math.min(1, (Number(subSt.shapeOpacity) || 70) / 100));
    const subRad =
      subShape === 'pill' ? 18 : Math.max(0, Math.min(24, Number(subSt.shapeRadius) || 8));

    if (subShape !== 'none' && subShape !== 'auto') {
      const swX = textAreaX + subOffX - 10;
      const swY = subY - 6;
      const swW = Math.min(textAreaW + 20, Math.max(180, widestLineW) + 20);
      const swH = subLines.length * subLh + 10;
      if (subShape === 'outline') {
        ctx.strokeStyle = subFill;
        ctx.lineWidth = 1.6;
        roundRect(ctx, swX, swY, swW, swH, subRad);
        ctx.stroke();
      } else {
        ctx.fillStyle = hexToRgba(subFill, subShape === 'subtle' ? subOp * 0.55 : subOp);
        roundRect(ctx, swX, swY, swW, swH, subRad);
        ctx.fill();
      }
    }

    ctx.font = subFontStr;
    ctx.textBaseline = 'top';
    const resolvedSubCol =
      s.subheadColorOverride ||
      (subSt.color && subSt.color !== 'auto'
        ? subSt.color
        : (!s.proCleanBgMode && overrideSubColor) ||
          (isLightBg ? 'rgba(20, 24, 28, 0.72)' : 'rgba(243, 244, 246, 0.76)'));
    ctx.fillStyle = resolvedSubCol;
    ctx.textAlign =
      effectiveAlign === 'center' ? 'center' : effectiveAlign === 'right' ? 'right' : 'left';
    const subX =
      (effectiveAlign === 'center'
        ? textAreaX + widestLineW / 2
        : effectiveAlign === 'right'
          ? textAreaX + widestLineW
          : textAreaX) + subOffX;
    subLines.forEach((line, idx) => ctx.fillText(line, subX, subY + idx * subLh));
    interactiveBoxes.subhead = {
      x: Math.max(16, textAreaX + subOffX - 6),
      y: subY - 4,
      w: Math.min(textAreaW + 12, Math.max(160, widestLineW + 12)),
      h: Math.max(32, subLines.length * subLh + 8),
      label: 'উপ-শিরোনাম',
    };
  }
  ctx.restore();
}

export function getQrWidgetHeight(s: StudioState, size: number): number {
  return s.qrFrame === 'scan_pill' ? size + 26 : size;
}

export function drawQrBox(
  ctx: CanvasRenderingContext2D,
  rc: RenderContext,
  x: number,
  y: number,
  size: number,
  url: string
): void {
  const { s, interactiveBoxes } = rc;
  if (!isElementActive(s, 'qr')) return;
  const qr = PureQR.encode(url || 'https://elakalens.com');
  const n = qr.size;
  const widgetH = getQrWidgetHeight(s, size);
  const isDarkCard = s.qrColorMode === 'dark';

  let fg = '#111317';
  let finderOuter = '#111317';
  let finderInner = '#111317';
  let badgeBg = '#00A8E8';

  if (s.qrColorMode === 'elakalens') {
    fg = '#0D1B2A';
    finderOuter = '#0095D9';
    finderInner = '#0CA858';
    badgeBg = '#0095D9';
  } else if (s.qrColorMode === 'theme') {
    fg = s.accentColor;
    finderOuter = s.accentColor;
    finderInner = s.highlightColor;
    badgeBg = s.accentColor;
  } else if (s.qrColorMode === 'dark') {
    fg = '#F3F4F6';
    finderOuter = '#00B8FF';
    finderInner = '#10D96B';
    badgeBg = '#00B8FF';
  } else if (s.qrColorMode === 'custom') {
    fg = s.qrCustomColor;
    finderOuter = s.qrCustomColor;
    finderInner = s.qrCustomColor;
    badgeBg = s.qrCustomColor;
  }

  ctx.save();
  ctx.shadowColor = 'rgba(0, 0, 0, 0.16)';
  ctx.shadowBlur = 10;
  ctx.shadowOffsetY = 2;

  ctx.fillStyle = isDarkCard ? '#12161D' : '#FFFFFF';
  roundRect(ctx, x, y, size, widgetH, 9);
  ctx.fill();
  ctx.shadowColor = 'transparent';

  if (s.qrFrame === 'branded') {
    ctx.strokeStyle = finderOuter;
    ctx.lineWidth = 2.4;
    roundRect(ctx, x + 1, y + 1, size - 2, widgetH - 2, 9);
    ctx.stroke();
  } else if (s.qrFrame === 'corners') {
    ctx.strokeStyle = finderOuter;
    ctx.lineWidth = 2.6;
    const arm = 12;
    const drawC = (cx: number, cy: number, sx: number, sy: number) => {
      ctx.beginPath();
      ctx.moveTo(cx + sx * arm, cy);
      ctx.lineTo(cx, cy);
      ctx.lineTo(cx, cy + sy * arm);
      ctx.stroke();
    };
    drawC(x + 2, y + 2, 1, 1);
    drawC(x + size - 2, y + 2, -1, 1);
    drawC(x + 2, y + widgetH - 2, 1, -1);
    drawC(x + size - 2, y + widgetH - 2, -1, -1);
  } else {
    ctx.strokeStyle = isDarkCard ? 'rgba(255,255,255,0.18)' : 'rgba(15, 23, 42, 0.12)';
    ctx.lineWidth = 1;
    roundRect(ctx, x, y, size, widgetH, 9);
    ctx.stroke();
  }

  const pad = Math.max(6, Math.round(size * 0.09));
  const inner = size - pad * 2;
  const cell = inner / n;
  const inFinder = (r: number, c: number) =>
    (r < 7 && c < 7) || (r < 7 && c >= n - 7) || (r >= n - 7 && c < 7);

  const drawStyledFinder = (r0: number, c0: number) => {
    const fx = x + pad + c0 * cell;
    const fy = y + pad + r0 * cell;
    const fw = cell * 7;
    const rad = s.qrStyle === 'classic' ? 0 : cell * 1.15;
    ctx.fillStyle = finderOuter;
    roundRect(ctx, fx, fy, fw, fw, rad);
    ctx.fill();
    ctx.fillStyle = isDarkCard ? '#12161D' : '#FFFFFF';
    roundRect(ctx, fx + cell, fy + cell, cell * 5, cell * 5, rad * 0.7);
    ctx.fill();
    ctx.fillStyle = finderInner;
    roundRect(ctx, fx + cell * 2, fy + cell * 2, cell * 3, cell * 3, rad * 0.5);
    ctx.fill();
  };
  drawStyledFinder(0, 0);
  drawStyledFinder(0, n - 7);
  drawStyledFinder(n - 7, 0);

  ctx.fillStyle = fg;
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      if (inFinder(r, c) || !qr.matrix[r][c]) continue;
      const mx = x + pad + c * cell;
      const my = y + pad + r * cell;
      if (s.qrStyle === 'dots') {
        ctx.beginPath();
        ctx.arc(mx + cell / 2, my + cell / 2, cell * 0.42, 0, Math.PI * 2);
        ctx.fill();
      } else if (s.qrStyle === 'diamond') {
        const cx = mx + cell / 2;
        const cy = my + cell / 2;
        const rad = cell * 0.48;
        ctx.beginPath();
        ctx.moveTo(cx, cy - rad);
        ctx.lineTo(cx + rad, cy);
        ctx.lineTo(cx, cy + rad);
        ctx.lineTo(cx - rad, cy);
        ctx.closePath();
        ctx.fill();
      } else if (s.qrStyle === 'rounded') {
        roundRect(ctx, mx + cell * 0.06, my + cell * 0.06, cell * 0.88, cell * 0.88, cell * 0.28);
        ctx.fill();
      } else {
        ctx.fillRect(mx, my, Math.ceil(cell), Math.ceil(cell));
      }
    }
  }

  if (s.qrFrame === 'scan_pill') {
    const pillH = 22;
    const py = y + size + 1;
    const qbSt = getTextElementStyle(s, 'qrBadge');
    const pillFill = qbSt.shapeBg && qbSt.shapeBg !== 'auto' ? qbSt.shapeBg : badgeBg;
    const pillRad = Math.max(0, Math.min(12, Number(qbSt.shapeRadius) || 5));
    if (qbSt.shapeStyle !== 'none') {
      ctx.fillStyle = pillFill;
      roundRect(ctx, x + 3, py, size - 6, pillH, pillRad);
      ctx.fill();
    }
    const qbFs = Math.max(9, Math.min(18, Number(qbSt.size) || 11));
    ctx.fillStyle =
      qbSt.color && qbSt.color !== 'auto'
        ? qbSt.color
        : isLightHex(pillFill)
        ? '#111317'
        : '#FFFFFF';
    ctx.font = buildCanvasFontString(s, 'qrBadge', qbFs);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const badgeLabel =
      (s.qrBadgeText || '').trim() || (s.cardLang === 'en' ? 'SCAN NOW' : 'স্ক্যান করুন');
    ctx.fillText(truncateText(ctx, badgeLabel, size - 10), x + size / 2, py + pillH / 2 + 0.5);
    interactiveBoxes.qrBadge = { x: x + 3, y: py, w: size - 6, h: pillH, label: 'QR স্ক্যান লেখা' };
  }
  ctx.restore();
}

export function drawDomainElement(
  ctx: CanvasRenderingContext2D,
  rc: RenderContext,
  x: number,
  centerY: number,
  maxW: number,
  isLightBg: boolean,
  fgColor: string,
  isCustomPos: boolean
): void {
  const { s, interactiveBoxes } = rc;
  if (!isElementActive(s, 'domain')) return;
  const domain = (s.domainText || '').trim();
  const appendDate =
    !isCustomPos &&
    isElementActive(s, 'date') &&
    s.datePosition === 'footer_meta' &&
    (s.dateText || '').trim()
      ? `  •  ${s.dateText.trim()}`
      : '';
  const fullText = `${domain}${appendDate}`.trim();
  if (!fullText) return;

  const domSt = getTextElementStyle(s, 'domain');
  const fs = Math.max(12, Math.min(42, Number(domSt.size) || Number(s.domainFontSize) || 21));
  const shape = domSt.shapeStyle || (s.domainShowBox ? 'subtle' : 'none');
  const hasBox = shape !== 'none';
  const fillHex = domSt.shapeBg && domSt.shapeBg !== 'auto' ? domSt.shapeBg : s.accentColor;
  const op = Math.max(0.1, Math.min(1, (Number(domSt.shapeOpacity) || 85) / 100));
  const rad = Math.max(0, Math.min(24, Number(domSt.shapeRadius) || 6));

  ctx.save();
  ctx.font = buildCanvasFontString(s, 'domain', fs);
  const displayStr = truncateText(ctx, fullText, maxW);
  const tw = ctx.measureText(displayStr).width;
  const dotReserve = s.domainShowDot ? 18 : 0;
  const padH = hasBox ? 16 : 0;
  const boxW = tw + dotReserve + padH * 2;
  const boxH = Math.max(30, fs + 14);
  const boxY = centerY - boxH / 2;
  let resolvedTextCol = domSt.color && domSt.color !== 'auto' ? domSt.color : fgColor;

  if (hasBox) {
    const useRad = shape === 'pill' ? boxH / 2 : rad;
    if (shape === 'solid' || shape === 'pill') {
      ctx.fillStyle = hexToRgba(fillHex, op);
      roundRect(ctx, x, boxY, boxW, boxH, useRad);
      ctx.fill();
      if (!domSt.color || domSt.color === 'auto') {
        resolvedTextCol = isLightHex(fillHex) ? '#14181C' : '#FFFFFF';
      }
    } else if (shape === 'outline') {
      ctx.strokeStyle = fillHex;
      ctx.lineWidth = 1.8;
      roundRect(ctx, x, boxY, boxW, boxH, useRad);
      ctx.stroke();
    } else {
      ctx.fillStyle =
        domSt.shapeBg && domSt.shapeBg !== 'auto'
          ? hexToRgba(fillHex, op * 0.25)
          : isLightBg
          ? 'rgba(20, 24, 28, 0.08)'
          : 'rgba(15, 18, 22, 0.72)';
      roundRect(ctx, x, boxY, boxW, boxH, useRad);
      ctx.fill();
      ctx.strokeStyle = isLightBg ? 'rgba(20, 24, 28, 0.18)' : 'rgba(255, 255, 255, 0.20)';
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }
  }

  const contentX = x + padH;
  if (s.domainShowDot) {
    ctx.fillStyle = shape === 'solid' || shape === 'pill' ? resolvedTextCol : s.accentColor;
    ctx.beginPath();
    ctx.arc(contentX + 5, centerY, 4.5, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = resolvedTextCol;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(displayStr, contentX + dotReserve, centerY + 1);
  interactiveBoxes.domain = { x: x - 4, y: boxY - 2, w: boxW + 8, h: boxH + 4, label: 'ওয়েবসাইট' };
  ctx.restore();
}

export function drawFooterCtaElement(
  ctx: CanvasRenderingContext2D,
  rc: RenderContext,
  centerX: number,
  centerY: number,
  isLightBg: boolean,
  fgColor: string
): void {
  const { s, interactiveBoxes } = rc;
  if (!isElementActive(s, 'footerCta')) return;
  const cta = (s.footerCta || '').trim();
  if (!cta) return;

  const ctaSt = getTextElementStyle(s, 'footerCta');
  const fs = Math.max(12, Math.min(40, Number(ctaSt.size) || Number(s.footerCtaFontSize) || 21));
  const shape =
    ctaSt.shapeStyle || (s.footerCtaShowBox ? s.footerCtaBoxStyle || 'subtle' : 'none');
  const showBox = shape !== 'none';
  const fillHex = ctaSt.shapeBg && ctaSt.shapeBg !== 'auto' ? ctaSt.shapeBg : s.accentColor;
  const op = Math.max(0.1, Math.min(1, (Number(ctaSt.shapeOpacity) || 90) / 100));
  const rad = Math.max(0, Math.min(24, Number(ctaSt.shapeRadius) || 6));

  ctx.save();
  ctx.font = buildCanvasFontString(s, 'footerCta', fs);
  const tw = ctx.measureText(cta).width;
  const pillW = showBox ? tw + 30 : tw + 8;
  const pillH = Math.max(32, fs + 16);
  const px = centerX - pillW / 2;
  const py = centerY - pillH / 2;

  let textCol =
    ctaSt.color && ctaSt.color !== 'auto' ? ctaSt.color : isLightBg ? s.accentColor : fgColor;

  if (showBox) {
    const useRad = shape === 'pill' ? pillH / 2 : rad;
    if (shape === 'solid' || shape === 'pill') {
      ctx.fillStyle = hexToRgba(fillHex, op);
      roundRect(ctx, px, py, pillW, pillH, useRad);
      ctx.fill();
      if (!ctaSt.color || ctaSt.color === 'auto') {
        textCol = isLightHex(fillHex) ? '#14181C' : '#FFFFFF';
      }
    } else if (shape === 'outline') {
      ctx.strokeStyle = fillHex;
      ctx.lineWidth = 1.8;
      roundRect(ctx, px, py, pillW, pillH, useRad);
      ctx.stroke();
      if (!ctaSt.color || ctaSt.color === 'auto') {
        textCol = isLightBg ? fillHex : '#F3F4F6';
      }
    } else {
      ctx.fillStyle =
        ctaSt.shapeBg && ctaSt.shapeBg !== 'auto'
          ? hexToRgba(fillHex, op * 0.25)
          : isLightBg
          ? 'rgba(20, 24, 28, 0.055)'
          : 'rgba(243, 244, 246, 0.10)';
      roundRect(ctx, px, py, pillW, pillH, useRad);
      ctx.fill();
      ctx.strokeStyle =
        ctaSt.shapeBg && ctaSt.shapeBg !== 'auto'
          ? hexToRgba(fillHex, 0.5)
          : isLightBg
          ? 'rgba(20, 24, 28, 0.16)'
          : 'rgba(243, 244, 246, 0.22)';
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }
  }

  ctx.fillStyle = textCol;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(cta, px + pillW / 2, centerY + 1);
  interactiveBoxes.footerCta = {
    x: px - 2,
    y: py - 2,
    w: pillW + 4,
    h: pillH + 4,
    label: 'বিস্তারিত কমেন্টে',
  };
  ctx.restore();
}

export function drawEditorialFooter(
  ctx: CanvasRenderingContext2D,
  rc: RenderContext,
  W: number,
  deckBottomY: number,
  isLightBg: boolean,
  overrideTextColor?: string
): number {
  const { s, interactiveBoxes } = rc;
  const hasBottomSponsor = Boolean(resolveActiveSponsor(s) && s.sponsorPos === 'bottom');
  const needsBottomCornerClearance = Boolean(
    s.cornerFrameEnabled &&
      (s.cornerFrameScope === 'deck' || (s.cornerFrameScope === 'full_card' && !hasBottomSponsor))
  );
  const cfInset = Math.max(10, Number(s.cornerFrameInset) || 18);
  const bottomSafePad = needsBottomCornerClearance ? Math.max(30, cfInset + 22) : 4;
  const padX = needsBottomCornerClearance ? Math.max(62, cfInset + 40) : 52;

  const autoDomain = Boolean(
    isElementActive(s, 'domain') &&
      s.domainPosMode === 'auto' &&
      ((s.domainText || '').trim() ||
        (isElementActive(s, 'date') && s.datePosition === 'footer_meta'))
  );
  const autoCta = Boolean(
    isElementActive(s, 'footerCta') && s.footerCtaPosMode === 'auto' && (s.footerCta || '').trim()
  );
  const autoQr = Boolean(isElementActive(s, 'qr') && s.qrPosMode === 'auto');

  if (!autoDomain && !autoCta && !autoQr) {
    return deckBottomY - bottomSafePad - 16;
  }

  const rawQrSize = Math.max(68, Math.min(112, Number(s.qrSize) || 86));
  const qrSize = s.aspectRatio === '4:5' ? rawQrSize : Math.round(rawQrSize * 0.88);
  const qrWidgetH = getQrWidgetHeight(s, qrSize);
  const footerH = autoQr ? qrWidgetH + 22 : 58;

  const usableBottomY = deckBottomY - bottomSafePad;
  const ruleY = usableBottomY - footerH;
  const rowMidY = ruleY + footerH / 2;
  const fgColor = overrideTextColor || s.textColor;

  ctx.save();
  if (s.showFooterRule) {
    ctx.fillStyle = isLightBg ? 'rgba(20, 24, 28, 0.14)' : 'rgba(243, 244, 246, 0.16)';
    ctx.fillRect(padX, ruleY, W - padX * 2, 1.5);
  }

  if (autoDomain) drawDomainElement(ctx, rc, padX, rowMidY, W * 0.38, isLightBg, fgColor, false);

  if (autoCta) {
    const centerTarget = autoQr
      ? autoDomain
        ? W * 0.49
        : padX + 120
      : autoDomain
      ? W - padX - 115
      : W / 2;
    drawFooterCtaElement(ctx, rc, centerTarget, rowMidY, isLightBg, fgColor);
  }

  if (autoQr) {
    const qx = W - padX - qrSize;
    const qy = ruleY + (footerH - qrWidgetH) / 2;
    drawQrBox(ctx, rc, qx, qy, qrSize, s.qrUrl);
    interactiveBoxes.qr = { x: qx, y: qy, w: qrSize, h: qrWidgetH, label: 'QR কোড' };
  }

  ctx.restore();
  return ruleY - 12;
}

export function drawCornerFrames(
  ctx: CanvasRenderingContext2D,
  s: StudioState,
  x: number,
  y: number,
  w: number,
  h: number,
  topIsLight: boolean,
  bottomIsLight: boolean,
  topPad: number
): void {
  const inset = Math.max(10, Math.min(42, Number(s.cornerFrameInset) || 18));
  const arm = 34;
  const st = s.cornerFrameStyle || 'viewfinder';

  const pickCol = (isLight: boolean) => {
    if (s.cornerFrameColor === 'accent') return s.accentColor;
    if (s.cornerFrameColor === 'elakalens') return '#00B8FF';
    return isLight ? 'rgba(20, 24, 28, 0.45)' : 'rgba(241, 240, 236, 0.72)';
  };

  const topCol = pickCol(topIsLight);
  const botCol = pickCol(bottomIsLight);

  const x1 = x + inset;
  const y1 = y + inset + topPad;
  const x2 = x + w - inset;
  const y2 = y + h - inset;

  ctx.save();
  if (st === 'double_frame') {
    ctx.strokeStyle = topCol;
    ctx.lineWidth = 2;
    ctx.strokeRect(x1, y1, x2 - x1, y2 - y1);
    ctx.globalAlpha = 0.45;
    ctx.lineWidth = 1;
    ctx.strokeRect(x1 + 7, y1 + 7, x2 - x1 - 14, y2 - y1 - 14);
    ctx.restore();
    return;
  }

  const drawOneCorner = (cx: number, cy: number, sx: number, sy: number, col: string) => {
    ctx.strokeStyle = col;
    ctx.fillStyle = col;
    if (st === 'corner_boxes') {
      ctx.lineWidth = 2.4;
      const b = 18;
      ctx.strokeRect(sx > 0 ? cx : cx - b, sy > 0 ? cy : cy - b, b, b);
      ctx.fillRect(sx > 0 ? cx + 5 : cx - b + 5, sy > 0 ? cy + 5 : cy - b + 5, b - 10, b - 10);
    } else if (st === 'press_mark') {
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx, cy + sy * 22);
      ctx.lineTo(cx, cy);
      ctx.lineTo(cx + sx * 22, cy);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx + sx * 8, cy + sy * 8, 3, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.lineWidth = 3.2;
      ctx.lineCap = 'square';
      ctx.beginPath();
      ctx.moveTo(cx + sx * arm, cy);
      ctx.lineTo(cx, cy);
      ctx.lineTo(cx, cy + sy * arm);
      ctx.stroke();
    }
  };

  drawOneCorner(x1, y1, 1, 1, topCol);
  drawOneCorner(x2, y1, -1, 1, topCol);
  drawOneCorner(x1, y2, 1, -1, botCol);
  drawOneCorner(x2, y2, -1, -1, botCol);
  ctx.restore();
}

export function drawSponsorDock(
  ctx: CanvasRenderingContext2D,
  rc: RenderContext,
  W: number,
  y: number,
  h: number,
  sponsor: SponsorItem,
  isLightBg: boolean
): void {
  const { s, interactiveBoxes, onAsyncLoad } = rc;
  const widthPct = Math.max(50, Math.min(100, Number(s.sponsorWidthPct) || 100));
  const dockW = Math.round(W * (widthPct / 100));
  const dockX = Math.round((W - dockW) / 2);
  const rad = Math.max(0, Math.min(28, Number(s.sponsorRadius) || 0));

  interactiveBoxes.sponsor = { x: dockX, y, w: dockW, h, label: 'অ্যাড / স্পন্সর' };

  ctx.save();
  if (s.sponsorPos === 'floating' || widthPct < 100 || rad > 0) {
    ctx.shadowColor = 'rgba(0, 0, 0, 0.24)';
    ctx.shadowBlur = 16;
    ctx.shadowOffsetY = 4;
  }
  if (rad > 0) {
    roundRect(ctx, dockX, y, dockW, h, rad);
    ctx.clip();
  } else {
    ctx.beginPath();
    ctx.rect(dockX, y, dockW, h);
    ctx.clip();
  }
  ctx.shadowColor = 'transparent';

  if (sponsor.format === 'ready_image') {
    ctx.fillStyle = isLightBg ? '#EAE5D9' : '#1E2126';
    ctx.fillRect(dockX, y, dockW, h);
    const img = getCachedImage(sponsor.bannerUrl, onAsyncLoad);
    if (img) {
      const ir = img.naturalWidth / img.naturalHeight;
      const br = dockW / h;
      let dw = dockW;
      let dh = h;
      if (ir > br) {
        dh = h;
        dw = h * ir;
      } else {
        dw = dockW;
        dh = dockW / ir;
      }
      ctx.drawImage(img, dockX + (dockW - dw) / 2, y + (h - dh) / 2, dw, dh);
    } else {
      ctx.fillStyle = isLightBg ? '#57534E' : '#A9ADB5';
      ctx.font = `500 22px ${getUiBodyFontStack(s)}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`${sponsor.name} — Banner Image`, dockX + dockW / 2, y + h / 2);
    }
    ctx.restore();
    return;
  }

  const pal = getActivePaletteMeta(s);
  const spSt = getTextElementStyle(s, 'sponsor');
  const useCustom = sponsor.toneMode === 'custom';
  const stripAccent = useCustom ? sponsor.accentColor || s.accentColor : s.accentColor;
  // Redo-batch cards get a designed sponsor strip: a clean contrasting band
  // with an accent rule, so the advertising place reads as part of the layout.
  const isRedoStrip = Boolean(s.designVariant);
  // All 12 redo designs carry an unmistakable ADVERTISEMENT place at the
  // bottom — warm cream field, dashed ad frame, 'বিজ্ঞাপন' label — so it
  // reads as space a company pays for, never as house branding. Batch-1
  // designs on a dark card keep their dark character with a warm dark
  // variant of the same ad bar.
  const isAdStrip = isRedoStrip;
  const isDarkAdStrip =
    isAdStrip && !isLightBg && !(s.designVariant || '').startsWith('redo2_');
  // User sponsor-text styling (স্পন্সর tab) wins over the designed strip;
  // unset fields keep the bar exactly as designed.
  const stripBg =
    s.sponsorBarBg ||
    (spSt.shapeBg && spSt.shapeBg !== 'auto'
      ? spSt.shapeBg
      : isDarkAdStrip
      ? '#211407'
      : isAdStrip
      ? '#FFF6E0'
      : isRedoStrip
      ? isLightBg
        ? '#FFFDF7'
        : '#14171C'
      : isLightBg
      ? pal.surface
      : '#1D2025');
  const stripText =
    s.sponsorNameColor ||
    (spSt.color && spSt.color !== 'auto'
      ? spSt.color
      : isDarkAdStrip
      ? '#FFF3D6'
      : isAdStrip
      ? '#2A1D08'
      : isLightBg
      ? '#141619'
      : '#F3F1EC');
  const stripSub =
    s.sponsorTaglineColor ||
    (isDarkAdStrip
      ? '#D8B98A'
      : isAdStrip
      ? '#7A6234'
      : isLightBg
      ? '#4A4E57'
      : '#A9ADB5');

  ctx.fillStyle = stripBg;
  ctx.fillRect(dockX, y, dockW, h);
  overlayPaperGrain(ctx, s, dockX, y, dockW, h);

  ctx.fillStyle = isLightBg ? 'rgba(20, 22, 25, 0.14)' : 'rgba(241, 240, 236, 0.14)';
  ctx.fillRect(dockX, y, dockW, 1.5);
  if (s.sponsorPos === 'top') ctx.fillRect(dockX, y + h - 1.5, dockW, 1.5);
  ctx.fillStyle = stripAccent;
  if (isRedoStrip) {
    // Accent rule across the top of the strip + a heavier spine at the left.
    ctx.fillRect(dockX, y, dockW, 4);
    ctx.fillRect(dockX, y + 4, 12, h - 4);
  } else {
    ctx.fillRect(dockX, y + 1.5, 8, h - 1.5);
  }
  if (isAdStrip) {
    // Dashed inset frame: the classic newspaper "this box is an ad" signal.
    ctx.save();
    ctx.strokeStyle = isDarkAdStrip
      ? 'rgba(245, 158, 11, 0.65)'
      : 'rgba(180, 83, 9, 0.55)';
    ctx.lineWidth = 2;
    ctx.setLineDash([9, 7]);
    ctx.strokeRect(dockX + 22, y + 12, dockW - 34, h - 24);
    ctx.restore();
  }

  const fullCardFrameOn = Boolean(
    s.cornerFrameEnabled && s.cornerFrameScope === 'full_card' && widthPct > 94
  );
  const padX = fullCardFrameOn
    ? Math.max(58, (Number(s.cornerFrameInset) || 18) + 34)
    : Math.max(28, Math.round(dockW * 0.042));
  let leftX = dockX + padX;
  const logoSize = isAdStrip
    ? Math.min(96, Math.max(52, Math.round(h * 0.64)))
    : Math.min(82, Math.max(42, Math.round(h * 0.56)));
  const logoY = y + (h - logoSize) / 2;

  if (s.sponsorShowLogo) {
    const spLogo = getCachedImage(sponsor.logoUrl, onAsyncLoad);
    if (spLogo) {
      ctx.fillStyle = '#FFFFFF';
      roundRect(ctx, leftX, logoY, logoSize, logoSize, 8);
      ctx.fill();
      ctx.save();
      roundRect(ctx, leftX + 5, logoY + 5, logoSize - 10, logoSize - 10, 5);
      ctx.clip();
      const ir = spLogo.naturalWidth / spLogo.naturalHeight;
      let dw = logoSize - 10;
      let dh = logoSize - 10;
      if (ir > 1) dh = dw / ir;
      else dw = dh * ir;
      ctx.drawImage(
        spLogo,
        leftX + 5 + (logoSize - 10 - dw) / 2,
        logoY + 5 + (logoSize - 10 - dh) / 2,
        dw,
        dh
      );
      ctx.restore();
    } else {
      ctx.fillStyle = isAdStrip || isLightBg ? '#FFFFFF' : '#131417';
      roundRect(ctx, leftX, logoY, logoSize, logoSize, 8);
      ctx.fill();
      ctx.strokeStyle = stripAccent;
      ctx.lineWidth = 1.8;
      ctx.stroke();
      ctx.fillStyle = stripAccent;
      ctx.font = `700 ${Math.round(logoSize * 0.44)}px Inter, "Hind Siliguri", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(
        (sponsor.name || 'S').trim().charAt(0).toUpperCase(),
        leftX + logoSize / 2,
        logoY + logoSize / 2 + 1
      );
    }
    leftX += logoSize + 18;
  }

  const ctaStr = (sponsor.cta || '').trim();
  let rightLimit = dockX + dockW - padX;
  if (s.sponsorShowCtaBtn && ctaStr) {
    const btnFontSize = h < 92 ? 17 : 21;
    ctx.font = `600 ${btnFontSize}px Inter, "Hind Siliguri", sans-serif`;
    const ctw = ctx.measureText(ctaStr).width;
    const btnW = Math.min(Math.round(dockW * 0.3), Math.max(135, ctw + 36));
    const btnH = Math.min(50, Math.max(36, Math.round(h * 0.38)));
    const btnX = dockX + dockW - padX - btnW;
    const btnY = y + (h - btnH) / 2;

    const btnBg = s.sponsorCtaUseCustomColor ? s.sponsorCtaCustomBg : stripAccent;
    const btnTxt = s.sponsorCtaUseCustomColor
      ? s.sponsorCtaCustomText
      : isLightHex(btnBg)
      ? '#141619'
      : '#FFFFFF';
    const cStyle = s.sponsorCtaStyle || 'solid';

    if (cStyle === 'solid' || cStyle === 'pill') {
      ctx.fillStyle = btnBg;
      roundRect(ctx, btnX, btnY, btnW, btnH, cStyle === 'pill' ? btnH / 2 : 7);
      ctx.fill();
      ctx.fillStyle = btnTxt;
    } else if (cStyle === 'outline') {
      ctx.strokeStyle = btnBg;
      ctx.lineWidth = 2;
      roundRect(ctx, btnX, btnY, btnW, btnH, 7);
      ctx.stroke();
      ctx.fillStyle = s.sponsorCtaUseCustomColor ? s.sponsorCtaCustomText : btnBg;
    } else {
      ctx.fillStyle = s.sponsorCtaUseCustomColor ? s.sponsorCtaCustomText : btnBg;
    }

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(truncateText(ctx, ctaStr, btnW - 16), btnX + btnW / 2, btnY + btnH / 2 + 1);
    rightLimit = btnX - 20;
  }

  const availW = Math.max(110, rightLimit - leftX);
  const rawPrefix = (s.sponsorPrefixText || '').trim();
  // Ad strips label themselves 'বিজ্ঞাপন' unless the user wrote their own
  // prefix (the untouched default 'সৌজন্যে' counts as unwritten here).
  const sponsorPrefix =
    isAdStrip && (!rawPrefix || rawPrefix === 'সৌজন্যে')
      ? s.cardLang === 'en'
        ? 'ADVERTISEMENT'
        : 'বিজ্ঞাপন'
      : rawPrefix || (s.cardLang === 'en' ? 'PRESENTED BY' : 'সৌজন্যে');
  const hasTagline = Boolean((sponsor.tagline || '').trim());
  const showPrefix = Boolean(s.sponsorShowPrefix);
  const baseSpSize = (Number(spSt.size) || 25) + (isRedoStrip ? 3 : 0);
  const nameScale = Math.max(0.7, Math.min(1.5, Number(s.sponsorNameScale) || 1));
  const tagScale = Math.max(0.7, Math.min(1.6, Number(s.sponsorTaglineScale) || 1));
  const nameSize = Math.max(
    12,
    Math.min(48, Math.round((h < 92 ? Math.min(22, baseSpSize) : baseSpSize) * nameScale))
  );
  const tagSize = Math.max(11, Math.min(32, Math.round((h < 92 ? 15 : 18) * tagScale)));
  const nameFontStr = buildStyledFontString(s, 'sponsor', nameSize, s.sponsorNameFont);

  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';

  const drawPrefix = (cy: number) => {
    ctx.font = `700 14px ${getUiBodyFontStack(s)}`;
    if (isRedoStrip) {
      const pw = ctx.measureText(sponsorPrefix).width + 22;
      ctx.fillStyle = isAdStrip ? '#B45309' : stripAccent;
      roundRect(ctx, leftX, cy - 12, pw, 24, 12);
      ctx.fill();
      ctx.fillStyle = isAdStrip || !isLightHex(stripAccent) ? '#FFFFFF' : '#141619';
      ctx.fillText(sponsorPrefix, leftX + 11, cy + 1);
    } else {
      ctx.font = `600 13px ${getUiBodyFontStack(s)}`;
      ctx.fillStyle = stripAccent;
      ctx.fillText(sponsorPrefix, leftX, cy);
    }
  };

  if (showPrefix && hasTagline) {
    drawPrefix(y + h * 0.22);
    ctx.font = nameFontStr;
    ctx.fillStyle = stripText;
    ctx.fillText(truncateText(ctx, sponsor.name, availW), leftX, y + h * 0.5);
    ctx.font = `500 ${tagSize}px ${getUiBodyFontStack(s)}`;
    ctx.fillStyle = stripSub;
    ctx.fillText(truncateText(ctx, sponsor.tagline, availW), leftX, y + h * 0.78);
  } else if (showPrefix) {
    drawPrefix(y + h * 0.34);
    ctx.font = nameFontStr;
    ctx.fillStyle = stripText;
    ctx.fillText(truncateText(ctx, sponsor.name, availW), leftX, y + h * 0.65);
  } else if (hasTagline) {
    ctx.font = nameFontStr;
    ctx.fillStyle = stripText;
    ctx.fillText(truncateText(ctx, sponsor.name, availW), leftX, y + h * 0.36);
    ctx.font = `500 ${tagSize}px ${getUiBodyFontStack(s)}`;
    ctx.fillStyle = stripSub;
    ctx.fillText(truncateText(ctx, sponsor.tagline, availW), leftX, y + h * 0.68);
  } else {
    ctx.font = nameFontStr;
    ctx.fillStyle = stripText;
    ctx.fillText(truncateText(ctx, sponsor.name, availW), leftX, y + h * 0.5);
  }

  ctx.restore();
}

export function drawCustomElementsLayer(
  ctx: CanvasRenderingContext2D,
  rc: RenderContext
): void {
  const { s, W, H, interactiveBoxes } = rc;
  const items = Array.isArray(s.customElements) ? s.customElements : [];
  if (!items.length) return;

  const drawPolyPoints = (pts: Array<[number, number]>) => {
    if (!pts.length) return;
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.closePath();
  };

  items.forEach((el) => {
    if (!el || el.visible === false) return;
    const cx = Math.round(((Number(el.x) || 50) / 100) * W);
    const cy = Math.round(((Number(el.y) || 50) / 100) * H);
    const op = Math.max(0, Math.min(1, (Number(el.bgOpacity) ?? 90) / 100));
    const rad = Math.max(0, Math.min(200, Number(el.radius) || 0));
    const rotDeg = Number(el.rotation) || 0;
    const boxLabel = el.label || el.text || 'কাস্টম এলিমেন্ট';
    const fillHex = el.bgColor && el.bgColor !== 'auto' ? el.bgColor : s.accentColor;
    const secHex = el.secondaryColor && el.secondaryColor !== 'auto' ? el.secondaryColor : s.highlightColor;
    const autoTextCol = isLightHex(fillHex) ? '#111827' : '#FFFFFF';
    const fs = Math.max(12, Math.min(180, Number(el.fontSize) || 26));
    const fName = el.fontId || s.fontId || 'Hind Siliguri';
    const fontStr = `${el.italic ? 'italic ' : ''}${el.bold ? '800 ' : '500 '}${fs}px "${fName}", "Hind Siliguri", Inter, sans-serif`;
    const textStr = (el.text || '').trim();

    const applyFill = (bx: number, by: number, bw: number, bh: number, useGrad = false) => {
      if (op <= 0.01) return;
      if (useGrad && el.secondaryColor && el.secondaryColor !== el.bgColor) {
        const g = ctx.createLinearGradient(bx, by, bx + bw, by + bh);
        g.addColorStop(0, hexToRgba(fillHex, op));
        g.addColorStop(1, hexToRgba(secHex, op));
        ctx.fillStyle = g;
      } else {
        ctx.fillStyle = hexToRgba(fillHex, op);
      }
      ctx.fill();
    };

    const applyStroke = () => {
      if (el.borderWidth > 0) {
        ctx.strokeStyle = el.borderColor || '#FFFFFF';
        ctx.lineWidth = el.borderWidth;
        ctx.stroke();
      }
    };

    const drawCenteredOptionalText = (tx: number, ty: number, col?: string) => {
      if (!textStr) return;
      ctx.font = fontStr;
      ctx.fillStyle =
        col || (el.textColor && el.textColor !== 'auto' ? el.textColor : autoTextCol);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(textStr, tx, ty + 1);
    };

    ctx.save();
    if (rotDeg !== 0) {
      ctx.translate(cx, cy);
      ctx.rotate((rotDeg * Math.PI) / 180);
      ctx.translate(-cx, -cy);
    }

    if (el.kind === 'divider') {
      const barW = Math.max(40, Math.round((Math.max(5, Math.min(100, Number(el.widthPct) || 50)) / 100) * W));
      const barH = Math.max(2, Math.min(120, Number(el.height) || 6));
      const bx = cx - barW / 2;
      const by = cy - barH / 2;
      roundRect(ctx, bx, by, barW, barH, Math.min(rad, barH / 2));
      applyFill(bx, by, barW, barH, true);
      applyStroke();
      interactiveBoxes[`custom:${el.id}`] = {
        x: bx - 4,
        y: by - 12,
        w: barW + 8,
        h: Math.max(28, barH + 24),
        label: boxLabel,
      };
      ctx.restore();
      return;
    }

    ctx.font = fontStr;
    const txtCol =
      el.textColor && el.textColor !== 'auto'
        ? el.textColor
        : el.kind === 'text' || el.kind === 'quote_mark'
          ? s.textColor
          : autoTextCol;

    if (el.kind === 'circle') {
      const bw = Math.max(36, Math.round((Math.max(4, Math.min(95, Number(el.widthPct) || 18)) / 100) * W));
      const bh = Math.max(36, Math.min(700, Number(el.height) || bw));
      ctx.beginPath();
      ctx.ellipse(cx, cy, bw / 2, bh / 2, 0, 0, Math.PI * 2);
      applyFill(cx - bw / 2, cy - bh / 2, bw, bh, true);
      applyStroke();
      drawCenteredOptionalText(cx, cy, txtCol);
      interactiveBoxes[`custom:${el.id}`] = { x: cx - bw / 2, y: cy - bh / 2, w: bw, h: bh, label: boxLabel };
      ctx.restore();
      return;
    }

    if (el.kind === 'triangle') {
      const bw = Math.max(40, Math.round((Math.max(5, Math.min(95, Number(el.widthPct) || 18)) / 100) * W));
      const bh = Math.max(40, Math.min(600, Number(el.height) || 160));
      const bx = cx - bw / 2;
      const by = cy - bh / 2;
      drawPolyPoints([
        [cx, by],
        [bx + bw, by + bh],
        [bx, by + bh],
      ]);
      applyFill(bx, by, bw, bh, true);
      applyStroke();
      drawCenteredOptionalText(cx, cy + bh * 0.14, txtCol);
      interactiveBoxes[`custom:${el.id}`] = { x: bx, y: by, w: bw, h: bh, label: boxLabel };
      ctx.restore();
      return;
    }

    if (el.kind === 'diamond') {
      const bw = Math.max(40, Math.round((Math.max(5, Math.min(95, Number(el.widthPct) || 17)) / 100) * W));
      const bh = Math.max(40, Math.min(600, Number(el.height) || 170));
      const bx = cx - bw / 2;
      const by = cy - bh / 2;
      drawPolyPoints([
        [cx, by],
        [bx + bw, cy],
        [cx, by + bh],
        [bx, cy],
      ]);
      applyFill(bx, by, bw, bh, true);
      applyStroke();
      drawCenteredOptionalText(cx, cy, txtCol);
      interactiveBoxes[`custom:${el.id}`] = { x: bx, y: by, w: bw, h: bh, label: boxLabel };
      ctx.restore();
      return;
    }

    if (el.kind === 'star') {
      const bw = Math.max(40, Math.round((Math.max(5, Math.min(95, Number(el.widthPct) || 16)) / 100) * W));
      const bh = Math.max(40, Math.min(600, Number(el.height) || bw));
      const outerR = Math.min(bw, bh) / 2;
      const innerR = outerR * 0.44;
      const pts: Array<[number, number]> = [];
      for (let i = 0; i < 10; i++) {
        const ang = -Math.PI / 2 + (i * Math.PI) / 5;
        const r = i % 2 === 0 ? outerR : innerR;
        pts.push([cx + Math.cos(ang) * r, cy + Math.sin(ang) * r]);
      }
      drawPolyPoints(pts);
      applyFill(cx - outerR, cy - outerR, outerR * 2, outerR * 2, true);
      applyStroke();
      drawCenteredOptionalText(cx, cy, txtCol);
      interactiveBoxes[`custom:${el.id}`] = {
        x: cx - outerR,
        y: cy - outerR,
        w: outerR * 2,
        h: outerR * 2,
        label: boxLabel,
      };
      ctx.restore();
      return;
    }

    if (el.kind === 'hexagon') {
      const bw = Math.max(40, Math.round((Math.max(5, Math.min(95, Number(el.widthPct) || 18)) / 100) * W));
      const bh = Math.max(40, Math.min(600, Number(el.height) || 160));
      const rx = bw / 2;
      const ry = bh / 2;
      const pts: Array<[number, number]> = [];
      for (let i = 0; i < 6; i++) {
        const ang = (i * Math.PI) / 3 - Math.PI / 6;
        pts.push([cx + Math.cos(ang) * rx, cy + Math.sin(ang) * ry]);
      }
      drawPolyPoints(pts);
      applyFill(cx - rx, cy - ry, bw, bh, true);
      applyStroke();
      drawCenteredOptionalText(cx, cy, txtCol);
      interactiveBoxes[`custom:${el.id}`] = { x: cx - rx, y: cy - ry, w: bw, h: bh, label: boxLabel };
      ctx.restore();
      return;
    }

    if (el.kind === 'arrow') {
      const bw = Math.max(80, Math.round((Math.max(8, Math.min(95, Number(el.widthPct) || 26)) / 100) * W));
      const bh = Math.max(36, Math.min(260, Number(el.height) || 68));
      const bx = cx - bw / 2;
      const by = cy - bh / 2;
      const headW = Math.min(bw * 0.42, bh * 0.72);
      const shaftInset = bh * 0.22;
      drawPolyPoints([
        [bx, by + shaftInset],
        [bx + bw - headW, by + shaftInset],
        [bx + bw - headW, by],
        [bx + bw, cy],
        [bx + bw - headW, by + bh],
        [bx + bw - headW, by + bh - shaftInset],
        [bx, by + bh - shaftInset],
      ]);
      applyFill(bx, by, bw, bh, true);
      applyStroke();
      drawCenteredOptionalText(bx + (bw - headW * 0.35) / 2, cy, txtCol);
      interactiveBoxes[`custom:${el.id}`] = { x: bx, y: by, w: bw, h: bh, label: boxLabel };
      ctx.restore();
      return;
    }

    if (el.kind === 'callout') {
      const bw = Math.max(120, Math.round((Math.max(12, Math.min(95, Number(el.widthPct) || 44)) / 100) * W));
      const bh = Math.max(48, Math.min(480, Number(el.height) || 84));
      const bx = cx - bw / 2;
      const by = cy - bh / 2;
      const tailH = 18;
      const r = Math.min(rad || 16, bw / 4, bh / 3);
      ctx.beginPath();
      ctx.moveTo(bx + r, by);
      ctx.lineTo(bx + bw - r, by);
      ctx.arcTo(bx + bw, by, bx + bw, by + r, r);
      ctx.lineTo(bx + bw, by + bh - r);
      ctx.arcTo(bx + bw, by + bh, bx + bw - r, by + bh, r);
      ctx.lineTo(bx + 54, by + bh);
      ctx.lineTo(bx + 26, by + bh + tailH);
      ctx.lineTo(bx + 32, by + bh);
      ctx.lineTo(bx + r, by + bh);
      ctx.arcTo(bx, by + bh, bx, by + bh - r, r);
      ctx.lineTo(bx, by + r);
      ctx.arcTo(bx, by, bx + r, by, r);
      ctx.closePath();
      applyFill(bx, by, bw, bh, false);
      applyStroke();
      if (textStr) {
        const lines = wrapPlainLines(ctx, textStr, bw - 28);
        const lh = Math.round(fs * 1.24);
        const startY = by + Math.max(8, (bh - lines.length * lh) / 2);
        ctx.fillStyle = txtCol;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'top';
        lines.forEach((ln, idx) => ctx.fillText(ln, cx, startY + idx * lh));
      }
      interactiveBoxes[`custom:${el.id}`] = { x: bx, y: by, w: bw, h: bh + tailH, label: boxLabel };
      ctx.restore();
      return;
    }

    if (el.kind === 'ribbon') {
      const bw = Math.max(120, Math.round((Math.max(12, Math.min(95, Number(el.widthPct) || 46)) / 100) * W));
      const bh = Math.max(34, Math.min(200, Number(el.height) || 56));
      const bx = cx - bw / 2;
      const by = cy - bh / 2;
      const slant = Math.min(28, bh * 0.42);
      drawPolyPoints([
        [bx + slant, by],
        [bx + bw, by],
        [bx + bw - slant, by + bh],
        [bx, by + bh],
      ]);
      applyFill(bx, by, bw, bh, true);
      applyStroke();
      drawCenteredOptionalText(cx, cy, txtCol);
      interactiveBoxes[`custom:${el.id}`] = { x: bx, y: by, w: bw, h: bh, label: boxLabel };
      ctx.restore();
      return;
    }

    if (el.kind === 'frame') {
      const bw = Math.max(90, Math.round((Math.max(10, Math.min(98, Number(el.widthPct) || 50)) / 100) * W));
      const bh = Math.max(50, Math.min(820, Number(el.height) || 220));
      const bx = cx - bw / 2;
      const by = cy - bh / 2;
      roundRect(ctx, bx, by, bw, bh, rad);
      if (op > 0.02) applyFill(bx, by, bw, bh, false);
      ctx.strokeStyle = el.borderColor || fillHex || '#FACC15';
      ctx.lineWidth = Math.max(2, Number(el.borderWidth) || 5);
      ctx.stroke();
      if (textStr) drawCenteredOptionalText(cx, cy, txtCol);
      interactiveBoxes[`custom:${el.id}`] = { x: bx, y: by, w: bw, h: bh, label: boxLabel };
      ctx.restore();
      return;
    }

    if (el.kind === 'live_dot') {
      const labelTxt = textStr || 'LIVE';
      const tw = ctx.measureText(labelTxt).width;
      const pw = Math.max(96, tw + 56);
      const ph = Math.max(36, fs + 18);
      const bx = cx - pw / 2;
      const by = cy - ph / 2;
      const useRad = rad >= 20 ? ph / 2 : rad;
      roundRect(ctx, bx, by, pw, ph, useRad);
      applyFill(bx, by, pw, ph, false);
      applyStroke();
      ctx.fillStyle = secHex || '#FCA5A5';
      ctx.beginPath();
      ctx.arc(bx + 22, cy, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(bx + 22, cy, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = txtCol;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(labelTxt, bx + 38, cy + 1);
      interactiveBoxes[`custom:${el.id}`] = { x: bx, y: by, w: pw, h: ph, label: boxLabel };
      ctx.restore();
      return;
    }

    if (el.kind === 'verified') {
      const sz = Math.max(44, Math.min(240, Number(el.height) || 92));
      const r = sz / 2;
      const spikes = 12;
      const pts: Array<[number, number]> = [];
      for (let i = 0; i < spikes * 2; i++) {
        const ang = (i * Math.PI) / spikes;
        const radPt = i % 2 === 0 ? r : r * 0.84;
        pts.push([cx + Math.cos(ang) * radPt, cy + Math.sin(ang) * radPt]);
      }
      drawPolyPoints(pts);
      applyFill(cx - r, cy - r, sz, sz, true);
      applyStroke();
      ctx.strokeStyle = el.textColor && el.textColor !== 'auto' ? el.textColor : '#FFFFFF';
      ctx.lineWidth = Math.max(4, sz * 0.11);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(cx - r * 0.36, cy + r * 0.02);
      ctx.lineTo(cx - r * 0.08, cy + r * 0.3);
      ctx.lineTo(cx + r * 0.4, cy - r * 0.28);
      ctx.stroke();
      interactiveBoxes[`custom:${el.id}`] = { x: cx - r, y: cy - r, w: sz, h: sz, label: boxLabel };
      ctx.restore();
      return;
    }

    if (el.kind === 'quote_mark') {
      const qTxt = textStr || '“';
      const qFs = Math.max(42, Math.min(240, Number(el.fontSize) || 96));
      ctx.font = `900 ${qFs}px Georgia, "Noto Serif Bengali", serif`;
      ctx.fillStyle = hexToRgba(
        el.textColor && el.textColor !== 'auto' ? el.textColor : fillHex,
        Math.max(0.2, op || 0.95)
      );
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(qTxt, cx, cy);
      const qw = Math.max(54, ctx.measureText(qTxt).width + 20);
      const qh = Math.max(54, qFs * 0.95);
      interactiveBoxes[`custom:${el.id}`] = {
        x: cx - qw / 2,
        y: cy - qh / 2,
        w: qw,
        h: qh,
        label: boxLabel,
      };
      ctx.restore();
      return;
    }

    if (el.kind === 'glow') {
      const bw = Math.max(80, Math.round((Math.max(10, Math.min(100, Number(el.widthPct) || 38)) / 100) * W));
      const bh = Math.max(80, Math.min(900, Number(el.height) || bw));
      const r = Math.max(bw, bh) / 2;
      const g = ctx.createRadialGradient(cx, cy, r * 0.06, cx, cy, r);
      g.addColorStop(0, hexToRgba(fillHex, Math.max(0.08, op)));
      g.addColorStop(0.55, hexToRgba(secHex || fillHex, op * 0.42));
      g.addColorStop(1, hexToRgba(fillHex, 0));
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
      interactiveBoxes[`custom:${el.id}`] = {
        x: cx - bw / 2,
        y: cy - bh / 2,
        w: bw,
        h: bh,
        label: boxLabel,
      };
      ctx.restore();
      return;
    }

    if (el.kind === 'sticker') {
      const stkStr = textStr || '🔥';
      const tw = ctx.measureText(stkStr).width;
      const padX = op > 0.02 ? 32 : 14;
      const pw = Math.max(56, tw + padX);
      const ph = Math.max(46, fs + (op > 0.02 ? 22 : 14));
      const bx = cx - pw / 2;
      const by = cy - ph / 2;
      const useRad = rad >= 24 ? ph / 2 : rad;
      if (op > 0.02) {
        roundRect(ctx, bx, by, pw, ph, useRad);
        applyFill(bx, by, pw, ph, false);
        applyStroke();
      } else {
        ctx.shadowColor = 'rgba(0,0,0,0.35)';
        ctx.shadowBlur = 12;
        ctx.shadowOffsetY = 3;
      }
      ctx.fillStyle = txtCol;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(stkStr, cx, cy + 2);
      interactiveBoxes[`custom:${el.id}`] = { x: bx, y: by, w: pw, h: ph, label: boxLabel };
      ctx.restore();
      return;
    }

    if (el.kind === 'badge') {
      const tw = ctx.measureText(textStr || 'ব্যাজ').width;
      const pw = Math.max(70, tw + 34);
      const ph = Math.max(32, fs + 18);
      const bx = Math.max(8, Math.min(W - pw - 8, cx - pw / 2));
      const by = Math.max(8, Math.min(H - ph - 8, cy - ph / 2));
      const useRad = rad >= 24 ? ph / 2 : rad;
      if (op > 0) {
        roundRect(ctx, bx, by, pw, ph, useRad);
        applyFill(bx, by, pw, ph, true);
      }
      if (el.borderWidth > 0) {
        roundRect(ctx, bx, by, pw, ph, useRad);
        applyStroke();
      }
      ctx.fillStyle = txtCol;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(textStr || 'ব্যাজ', bx + pw / 2, by + ph / 2 + 1);
      interactiveBoxes[`custom:${el.id}`] = { x: bx, y: by, w: pw, h: ph, label: boxLabel };
      ctx.restore();
      return;
    }

    if (el.kind === 'box') {
      const bw = Math.max(60, Math.round((Math.max(8, Math.min(100, Number(el.widthPct) || 40)) / 100) * W));
      const bh = Math.max(28, Math.min(800, Number(el.height) || 84));
      const bx = cx - bw / 2;
      const by = cy - bh / 2;
      if (op > 0) {
        roundRect(ctx, bx, by, bw, bh, rad);
        applyFill(bx, by, bw, bh, true);
      }
      if (el.borderWidth > 0) {
        roundRect(ctx, bx, by, bw, bh, rad);
        applyStroke();
      }
      if (textStr) {
        const lines = wrapPlainLines(ctx, textStr, bw - 28);
        const lh = Math.round(fs * 1.28);
        const totalH = lines.length * lh;
        const startY = by + Math.max(8, (bh - totalH) / 2);
        ctx.fillStyle = txtCol;
        const tAlign: TextAlign = el.align || 'center';
        ctx.textAlign = tAlign;
        ctx.textBaseline = 'top';
        const tx =
          tAlign === 'center' ? bx + bw / 2 : tAlign === 'right' ? bx + bw - 14 : bx + 14;
        lines.forEach((ln, idx) => ctx.fillText(ln, tx, startY + idx * lh));
      }
      interactiveBoxes[`custom:${el.id}`] = { x: bx, y: by, w: bw, h: bh, label: boxLabel };
      ctx.restore();
      return;
    }

    // kind === 'text'
    const maxW = Math.max(120, Math.round((Math.max(15, Math.min(95, Number(el.widthPct) || 68)) / 100) * W));
    const lines = textStr ? wrapPlainLines(ctx, textStr, maxW) : ['কাস্টম টেক্সট'];
    const lh = Math.round(fs * 1.32);
    const widths = lines.map((ln) => ctx.measureText(ln).width);
    const blockW = Math.max(80, ...widths) + (op > 0.02 ? 28 : 8);
    const blockH = Math.max(32, lines.length * lh + (op > 0.02 ? 16 : 6));
    const bx = Math.max(8, Math.min(W - blockW - 8, cx - blockW / 2));
    const by = Math.max(8, Math.min(H - blockH - 8, cy - blockH / 2));

    if (op > 0.02) {
      roundRect(ctx, bx, by, blockW, blockH, rad);
      applyFill(bx, by, blockW, blockH, true);
    }
    if (el.borderWidth > 0) {
      roundRect(ctx, bx, by, blockW, blockH, rad);
      applyStroke();
    }
    ctx.fillStyle = el.textColor && el.textColor !== 'auto' ? el.textColor : s.textColor;
    const tAlign: TextAlign = el.align || 'center';
    ctx.textAlign = tAlign;
    ctx.textBaseline = 'top';
    const padX = op > 0.02 ? 14 : 4;
    const tx =
      tAlign === 'center'
        ? bx + blockW / 2
        : tAlign === 'right'
          ? bx + blockW - padX
          : bx + padX;
    const ty = by + (op > 0.02 ? 8 : 3);
    lines.forEach((ln, idx) => ctx.fillText(ln, tx, ty + idx * lh));
    interactiveBoxes[`custom:${el.id}`] = { x: bx, y: by, w: blockW, h: blockH, label: boxLabel };
    ctx.restore();
  });
}
