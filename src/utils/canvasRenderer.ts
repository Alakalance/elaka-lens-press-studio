import {
  buildCanvasFontString,
  getActivePaletteMeta,
  getElOffset,
  getResolvedAlign,
  getTextElementStyle,
  hexToRgba,
  isChromeLayerActive,
  isElementActive,
  isLightHex,
  resolveActiveSponsor,
  roundRect,
  truncateText,
} from './canvasHelpers';
import {
  drawBorderlessDateBadge,
  drawBrandLogo,
  drawCategoryAndDateRow,
  drawCategoryBadgeAt,
  drawCornerFrames,
  drawCustomElementsLayer,
  drawDomainElement,
  drawEditorialFooter,
  drawEditorialTypography,
  drawFooterCtaElement,
  drawPhotoArea,
  drawPhotoCredit,
  drawQrBox,
  drawSponsorDock,
  getQrWidgetHeight,
  getUiBodyFontStack,
  overlayPaperGrain,
  type RenderContext,
} from './canvasDrawParts';
import { renderNewsroomEngine } from './canvasNewsroomEngines';
import { renderRedo4 } from './canvasRedo4';
import { renderRedo5 } from './canvasRedo5';
import { renderRedo6 } from './canvasRedo6';
import { renderRedo7 } from './canvasRedo7';
import { renderRedo8 } from './canvasRedo8';
import { renderRedo9 } from './canvasRedo9';
import { renderRedo10 } from './canvasRedo10';
import { renderRedo11 } from './canvasRedo11';
import { renderRedo12 } from './canvasRedo12';
import { renderRedo13 } from './canvasRedo13';
import { renderProTemplateA } from './canvasTemplatesProA';
import { renderProTemplateB } from './canvasTemplatesProB';
import type { InteractiveBox, StudioState } from '../types/studio';

export function resolveCanvasDimensions(state: StudioState): { W: number; H: number } {
  const cw = Number(state.customWidth);
  const ch = Number(state.customHeight);
  if (cw >= 400 && cw <= 4500 && ch >= 400 && ch <= 4500) {
    return { W: Math.round(cw), H: Math.round(ch) };
  }
  if (state.aspectRatio === '4:5') return { W: 1080, H: 1350 };
  if (state.aspectRatio === '16:9') return { W: 1280, H: 720 };
  if (state.aspectRatio === '9:16') return { W: 1080, H: 1920 };
  return { W: 1080, H: 1080 };
}

export function renderPressCanvas(
  canvas: HTMLCanvasElement,
  state: StudioState,
  uiState: { hoveredBoxKey: string | null; activeDragKey: string | null },
  onAsyncLoad: () => void
): Record<string, InteractiveBox> {
  const ctx = canvas.getContext('2d');
  const interactiveBoxes: Record<string, InteractiveBox> = {};
  if (!ctx) return interactiveBoxes;

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  const { W: physW, H: physH } = resolveCanvasDimensions(state);
  if (canvas.width !== physW || canvas.height !== physH) {
    canvas.width = physW;
    canvas.height = physH;
  }

  const scaleFactor =
    physW > physH
      ? Math.min(physW / 1280, physH / 720)
      : Math.min(physW / 1080, physH / 1080);
  const W = Math.max(1, Math.round(physW / scaleFactor));
  const H = Math.max(1, Math.round(physH / scaleFactor));
  const scaleX = physW / W;
  const scaleY = physH / H;

  ctx.clearRect(0, 0, physW, physH);
  ctx.save();
  ctx.scale(scaleX, scaleY);

  const activeSponsor = resolveActiveSponsor(state);
  // Advertisements live at the bottom of the card. A leftover left/right
  // position (from an older saved design) falls back to the bottom dock so
  // the sponsor never silently disappears.
  const spPosRaw = state.sponsorPos || 'bottom';
  const spPos = spPosRaw === 'left' || spPosRaw === 'right' ? 'bottom' : spPosRaw;
  const sponsorH = activeSponsor
    ? Math.max(72, Math.min(220, Number(state.sponsorHeight) || 134))
    : 0;
  const deckOffsetY = activeSponsor && spPos === 'top' ? sponsorH : 0;
  const deckBottom = activeSponsor && spPos !== 'floating' ? H - sponsorH : H;
  const isLightBg = isLightHex(state.bgColor);
  const pal = getActivePaletteMeta(state);
  const logoMargin = Number(state.logoMargin) || 40;
  const dateText = isElementActive(state, 'date') ? (state.dateText || '').trim() : '';
  const isLogoAuto = state.logoPos !== 'custom';
  const tpl = state.template;

  const rc: RenderContext = {
    s: state,
    W,
    H,
    deckBottom,
    isLightBg,
    isLogoAuto,
    dateText,
    logoMargin,
    interactiveBoxes,
    onAsyncLoad,
  };

  ctx.fillStyle = state.bgColor;
  ctx.fillRect(0, 0, W, H);

  ctx.save();
  if (deckOffsetY > 0) ctx.translate(0, deckOffsetY);

  let photoRect = { x: 0, y: 0, w: W, h: Math.round(deckBottom * 0.54) };
  let seamY: number | null = null;

  const drawTopAccentLine = (thickness = 5) => {
    if (!state.showTopBorder || !isChromeLayerActive(state, 'chromeHeader')) return;
    ctx.fillStyle = state.accentColor;
    ctx.fillRect(0, 0, W, thickness);
  };

  const drawOverPhotoLogo = (px: number, py: number, pw: number, ph: number) => {
    if (!isElementActive(state, 'logo') || !isLogoAuto || state.logoPos === 'masthead') return;
    const topScrim = ctx.createLinearGradient(0, py, 0, py + ph * 0.24);
    topScrim.addColorStop(0, 'rgba(15, 16, 18, 0.55)');
    topScrim.addColorStop(1, 'rgba(15, 16, 18, 0)');
    ctx.fillStyle = topScrim;
    ctx.fillRect(px, py, pw, ph * 0.24);
    const logoRight = state.logoPos === 'right';
    drawBrandLogo(
      ctx,
      rc,
      logoRight ? px + pw - logoMargin : px + logoMargin,
      py + Math.max(24, logoMargin * 0.72),
      52,
      false,
      logoRight,
      true
    );
  };

  const drawPhotoCreditAuto = (cx: number, cby: number) => {
    if (isElementActive(state, 'credit') && state.creditPosMode !== 'custom') {
      drawPhotoCredit(ctx, rc, cx, cby);
    }
  };

  // Redo batch 4 bespoke layouts (keyed on exact designVariant; dispatched
  // ahead of the template chain because some seeds sit on classic renderers
  // the chain special-cases, e.g. quote_column).
  const redo13 = renderRedo13(ctx, rc);
  const redo12 = redo13 ? null : renderRedo12(ctx, rc);
  const redo11 = redo12 || redo13 ? null : renderRedo11(ctx, rc);
  const redo10 = redo11 || redo12 || redo13 ? null : renderRedo10(ctx, rc);
  const redo9 = redo10 || redo11 || redo12 ? null : renderRedo9(ctx, rc);
  const redo8 = redo9 || redo10 || redo12 ? null : renderRedo8(ctx, rc);
  const redo7 = redo8 || redo9 || redo10 || redo12 ? null : renderRedo7(ctx, rc);
  const redo6 = redo7 || redo8 || redo9 || redo10 || redo12 ? null : renderRedo6(ctx, rc);
  const redo5 = redo6 || redo7 || redo8 || redo9 || redo10 || redo12 ? null : renderRedo5(ctx, rc);
  const redo4 = redo5 || redo6 || redo7 || redo8 || redo9 || redo10 || redo12 ? null : renderRedo4(ctx, rc);
  if (redo13) {
    photoRect = redo13.photoRect;
    seamY = redo13.seamY;
  } else if (redo12) {
    photoRect = redo12.photoRect;
    seamY = redo12.seamY;
  } else if (redo11) {
    photoRect = redo11.photoRect;
    seamY = redo11.seamY;
  } else if (redo10) {
    photoRect = redo10.photoRect;
    seamY = redo10.seamY;
  } else if (redo9) {
    photoRect = redo9.photoRect;
    seamY = redo9.seamY;
  } else if (redo8) {
    photoRect = redo8.photoRect;
    seamY = redo8.seamY;
  } else if (redo7) {
    photoRect = redo7.photoRect;
    seamY = redo7.seamY;
  } else if (redo6) {
    photoRect = redo6.photoRect;
    seamY = redo6.seamY;
  } else if (redo5) {
    photoRect = redo5.photoRect;
    seamY = redo5.seamY;
  } else if (redo4) {
    photoRect = redo4.photoRect;
    seamY = redo4.seamY;
  } else if (tpl === 'custom_builder') {
    const padX = 52;
    const pLayout = state.customPhotoLayout || 'top';
    const pHeightPct = Math.max(25, Math.min(82, Number(state.customPhotoHeightPct) || 54)) / 100;
    const pRad = Math.max(0, Math.min(40, Number(state.customPhotoRadius) || 10));
    overlayPaperGrain(ctx, state, 0, 0, W, deckBottom);

    if (pLayout === 'full_bg') {
      photoRect = { x: 0, y: 0, w: W, h: deckBottom };
      drawPhotoArea(ctx, rc, 0, 0, W, deckBottom, 0);
      drawOverPhotoLogo(0, 0, W, deckBottom);
      const ovAlpha = Math.max(
        0.15,
        Math.min(0.95, (Number(state.customOverlayOpacity) || 68) / 100)
      );
      const scrim = ctx.createLinearGradient(0, 0, 0, deckBottom);
      scrim.addColorStop(0, `rgba(14, 17, 21, ${(ovAlpha * 0.25).toFixed(2)})`);
      scrim.addColorStop(0.45, `rgba(14, 17, 21, ${(ovAlpha * 0.72).toFixed(2)})`);
      scrim.addColorStop(1, `rgba(14, 17, 21, ${Math.min(0.98, ovAlpha + 0.18).toFixed(2)})`);
      ctx.fillStyle = scrim;
      ctx.fillRect(0, 0, W, deckBottom);
      const footerTop = drawEditorialFooter(ctx, rc, W, deckBottom, false, '#F3F4F6');
      const kickerY = drawCategoryAndDateRow(
        ctx,
        rc,
        padX,
        W,
        Math.round(deckBottom * 0.44),
        false,
        false
      );
      drawEditorialTypography(ctx, rc, {
        x: padX,
        y: kickerY,
        maxW: W - padX * 2,
        maxH: Math.max(100, footerTop - kickerY - 10),
        align: getResolvedAlign(state, state.textAlign),
        isLightBg: false,
        overrideTextColor: '#F5F4F0',
        overrideSubColor: 'rgba(243, 244, 246, 0.80)',
        overrideHighlightColor: isLightHex(state.highlightColor) ? state.highlightColor : '#F2C94C',
      });
    } else if (pLayout === 'none') {
      drawTopAccentLine(5);
      if (isLogoAuto && state.showLogo) {
        const logoRight = state.logoPos === 'right';
        drawBrandLogo(
          ctx,
          rc,
          logoRight ? W - padX : padX,
          42,
          50,
          isLightBg,
          logoRight,
          false
        );
      }
      const footerTop = drawEditorialFooter(ctx, rc, W, deckBottom, isLightBg);
      const textTop = drawCategoryAndDateRow(ctx, rc, padX, W, 130, isLightBg, false);
      drawEditorialTypography(ctx, rc, {
        x: padX,
        y: textTop,
        maxW: W - padX * 2,
        maxH: Math.max(120, footerTop - textTop - 16),
        align: getResolvedAlign(state, state.textAlign),
        isLightBg,
      });
      photoRect = { x: padX, y: 40, w: W - padX * 2, h: deckBottom - 80 };
    } else if (pLayout === 'bottom') {
      drawTopAccentLine(5);
      const headerH = isLogoAuto && state.showLogo ? 88 : 22;
      if (isLogoAuto && state.showLogo) {
        const logoRight = state.logoPos === 'right';
        drawBrandLogo(
          ctx,
          rc,
          logoRight ? W - padX : padX,
          24,
          48,
          isLightBg,
          logoRight,
          false
        );
      }
      const footerTop = drawEditorialFooter(ctx, rc, W, deckBottom, isLightBg);
      const availH = footerTop - headerH - 12;
      const photoH = Math.round(availH * pHeightPct);
      const hlZoneH = Math.max(110, availH - photoH - 22);
      const textTop = drawCategoryAndDateRow(ctx, rc, padX, W, headerH + 8, isLightBg, false);
      drawEditorialTypography(ctx, rc, {
        x: padX,
        y: textTop,
        maxW: W - padX * 2,
        maxH: Math.max(85, headerH + hlZoneH - textTop),
        align: getResolvedAlign(state, state.textAlign),
        isLightBg,
      });
      const pPad = pRad > 0 ? Math.min(52, pRad + 22) : 0;
      const photoY = footerTop - photoH - 8;
      photoRect = { x: pPad, y: photoY, w: W - pPad * 2, h: photoH };
      seamY = photoY;
      drawPhotoArea(ctx, rc, photoRect.x, photoRect.y, photoRect.w, photoRect.h, pRad);
      drawPhotoCreditAuto(photoRect.x + 16, photoRect.y + photoRect.h - 14);
    } else if (pLayout === 'inset') {
      drawTopAccentLine(5);
      const pPad = Math.max(36, Math.min(68, pRad + 34));
      const headerH = isLogoAuto && state.showLogo && state.logoPos === 'masthead' ? 86 : 26;
      if (isLogoAuto && state.showLogo && state.logoPos === 'masthead') {
        drawBrandLogo(ctx, rc, pPad, 22, 48, isLightBg, false, false);
      }
      const photoH = Math.round((deckBottom - headerH) * pHeightPct);
      photoRect = { x: pPad, y: headerH + 10, w: W - pPad * 2, h: photoH };
      seamY = photoRect.y + photoRect.h;
      drawPhotoArea(ctx, rc, photoRect.x, photoRect.y, photoRect.w, photoRect.h, pRad);
      drawOverPhotoLogo(photoRect.x, photoRect.y, photoRect.w, photoRect.h);
      drawPhotoCreditAuto(photoRect.x + 16, photoRect.y + photoRect.h - 14);
      const footerTop = drawEditorialFooter(ctx, rc, W, deckBottom, isLightBg);
      const textTop = drawCategoryAndDateRow(ctx, rc, pPad, W, seamY + 24, isLightBg, false);
      drawEditorialTypography(ctx, rc, {
        x: pPad,
        y: textTop,
        maxW: W - pPad * 2,
        maxH: Math.max(85, footerTop - textTop - 8),
        align: getResolvedAlign(state, state.textAlign),
        isLightBg,
      });
    } else {
      const topMastheadH = isLogoAuto && state.logoPos === 'masthead' ? 84 : 0;
      if (topMastheadH > 0) {
        drawTopAccentLine(4);
        drawBrandLogo(ctx, rc, padX, (topMastheadH - 48) / 2 + 2, 48, isLightBg, false, false);
      }
      const photoY = topMastheadH;
      const photoH = Math.round((deckBottom - topMastheadH) * pHeightPct);
      photoRect = { x: 0, y: photoY, w: W, h: photoH };
      seamY = photoY + photoH;
      drawPhotoArea(ctx, rc, 0, photoY, W, photoH, 0);
      drawOverPhotoLogo(0, photoY, W, photoH);
      drawPhotoCreditAuto(padX, photoY + photoH - 18);
      const divH = state.showTopBorder && isChromeLayerActive(state, 'chromeFooterBar') ? 4 : 0;
      if (divH > 0) {
        ctx.fillStyle = state.accentColor;
        ctx.fillRect(0, seamY, W, divH);
      }
      const footerTop = drawEditorialFooter(ctx, rc, W, deckBottom, isLightBg);
      const textTop = drawCategoryAndDateRow(ctx, rc, padX, W, seamY + divH + 22, isLightBg, false);
      drawEditorialTypography(ctx, rc, {
        x: padX,
        y: textTop,
        maxW: W - padX * 2,
        maxH: Math.max(85, footerTop - textTop - 8),
        align: getResolvedAlign(state, state.textAlign),
        isLightBg,
      });
    }
  } else if (tpl === 'masthead_frame') {
    overlayPaperGrain(ctx, state, 0, 0, W, deckBottom);
    const padX = 48;
    const headerH = state.aspectRatio === '4:5' ? 98 : 86;
    drawTopAccentLine(5);
    const logoRight = state.logoPos === 'right';
    if (isLogoAuto) {
      drawBrandLogo(
        ctx,
        rc,
        logoRight ? W - padX : padX,
        (headerH - 50) / 2 + 2,
        50,
        isLightBg,
        logoRight,
        false
      );
    }
    if (isElementActive(state, 'date') && dateText && state.datePosition !== 'custom') {
      const dtSt = getTextElementStyle(state, 'date');
      const dtFs = Math.max(12, Math.min(34, Number(dtSt.size) || 19));
      const dtOff = getElOffset(state, 'date');
      const dtX = (logoRight ? padX : W - padX) + dtOff.dx;
      const dtY = headerH / 2 + 2 + dtOff.dy;
      ctx.fillStyle =
        dtSt.color && dtSt.color !== 'auto'
          ? dtSt.color
          : isLightBg
          ? 'rgba(20,22,25,0.62)'
          : 'rgba(241,240,236,0.7)';
      ctx.font = buildCanvasFontString(state, 'date', dtFs);
      const dtW = ctx.measureText(dateText).width;
      ctx.textAlign = logoRight ? 'left' : 'right';
      ctx.textBaseline = 'middle';
      ctx.fillText(dateText, dtX, dtY);
      interactiveBoxes.date = {
        x: logoRight ? dtX - 4 : dtX - dtW - 4,
        y: dtY - dtFs / 2 - 4,
        w: dtW + 8,
        h: dtFs + 8,
        label: 'তারিখ',
      };
    }
    const photoH = Math.round((deckBottom - headerH) * 0.52);
    photoRect = { x: padX, y: headerH + 6, w: W - padX * 2, h: photoH };
    seamY = photoRect.y + photoRect.h;
    drawPhotoArea(ctx, rc, photoRect.x, photoRect.y, photoRect.w, photoRect.h, 12);
    drawPhotoCreditAuto(photoRect.x + 16, photoRect.y + photoRect.h - 14);
    const footerTop = drawEditorialFooter(ctx, rc, W, deckBottom, isLightBg);
    const textTop = drawCategoryAndDateRow(ctx, rc, padX, W, seamY + 24, isLightBg, false);
    drawEditorialTypography(ctx, rc, {
      x: padX,
      y: textTop,
      maxW: W - padX * 2,
      maxH: Math.max(90, footerTop - textTop - 10),
      align: getResolvedAlign(state, state.textAlign),
      isLightBg,
    });
  } else if (tpl === 'magazine_split') {
    const padX = 52;
    const topBarH = isLogoAuto && state.logoPos === 'masthead' ? 84 : 0;
    if (topBarH > 0) {
      overlayPaperGrain(ctx, state, 0, 0, W, topBarH);
      drawTopAccentLine(4);
      drawBrandLogo(ctx, rc, padX, (topBarH - 48) / 2 + 2, 48, isLightBg, false, false);
    }
    photoRect = { x: 0, y: topBarH, w: W, h: deckBottom - topBarH };
    drawPhotoArea(ctx, rc, 0, topBarH, W, deckBottom - topBarH, 0);
    drawOverPhotoLogo(0, topBarH, W, deckBottom - topBarH);
    const scrim = ctx.createLinearGradient(
      0,
      topBarH + (deckBottom - topBarH) * 0.34,
      0,
      deckBottom
    );
    scrim.addColorStop(0, 'rgba(13, 15, 18, 0)');
    scrim.addColorStop(0.5, 'rgba(13, 15, 18, 0.78)');
    scrim.addColorStop(1, 'rgba(13, 15, 18, 0.96)');
    ctx.fillStyle = scrim;
    ctx.fillRect(0, topBarH, W, deckBottom - topBarH);
    const footerTop = drawEditorialFooter(ctx, rc, W, deckBottom, false, '#F3F4F6');
    const kickerY = drawCategoryAndDateRow(
      ctx,
      rc,
      padX,
      W,
      Math.round(deckBottom * 0.48),
      false,
      false
    );
    drawEditorialTypography(ctx, rc, {
      x: padX,
      y: kickerY,
      maxW: W - padX * 2,
      maxH: Math.max(95, footerTop - kickerY - 10),
      align: getResolvedAlign(state, state.textAlign),
      isLightBg: false,
      overrideTextColor: '#F5F4F0',
      overrideSubColor: 'rgba(243, 244, 246, 0.80)',
      overrideHighlightColor: isLightHex(state.highlightColor) ? state.highlightColor : '#F2C94C',
    });
  } else if (tpl === 'headline_desk') {
    overlayPaperGrain(ctx, state, 0, 0, W, deckBottom);
    const padX = 52;
    const headerH = state.aspectRatio === '4:5' ? 88 : 78;
    drawTopAccentLine(5);
    const logoRight = state.logoPos === 'right';
    if (isLogoAuto) {
      drawBrandLogo(
        ctx,
        rc,
        logoRight ? W - padX : padX,
        (headerH - 46) / 2 + 2,
        46,
        isLightBg,
        logoRight,
        false
      );
    }
    const footerTop = drawEditorialFooter(ctx, rc, W, deckBottom, isLightBg);
    const availH = footerTop - headerH - 16;
    const photoH = Math.round(availH * 0.48);
    const textZoneH = availH - photoH - 22;
    const textTop = drawCategoryAndDateRow(ctx, rc, padX, W, headerH + 8, isLightBg, false);
    drawEditorialTypography(ctx, rc, {
      x: padX,
      y: textTop,
      maxW: W - padX * 2,
      maxH: Math.max(90, headerH + textZoneH - textTop),
      align: getResolvedAlign(state, state.textAlign),
      isLightBg,
    });
    photoRect = { x: padX, y: footerTop - photoH - 8, w: W - padX * 2, h: photoH };
    seamY = photoRect.y;
    drawPhotoArea(ctx, rc, photoRect.x, photoRect.y, photoRect.w, photoRect.h, 10);
    drawPhotoCreditAuto(photoRect.x + 16, photoRect.y + photoRect.h - 14);
  } else if (tpl === 'broadsheet_front') {
    overlayPaperGrain(ctx, state, 0, 0, W, deckBottom);
    const padX = 52;
    drawTopAccentLine(6);
    if (isLogoAuto) drawBrandLogo(ctx, rc, W / 2 - 115, 24, 48, isLightBg, false, false);
    if (isChromeLayerActive(state, 'chromeHeader')) {
      ctx.fillStyle = isLightBg ? 'rgba(20,22,25,0.22)' : 'rgba(241,240,236,0.24)';
      ctx.fillRect(padX, 86, W - padX * 2, 2);
      ctx.fillRect(padX, 92, W - padX * 2, 1);
    }
    const footerTop = drawEditorialFooter(ctx, rc, W, deckBottom, isLightBg);
    const photoH = Math.round((footerTop - 120) * 0.5);
    const textTop = drawCategoryAndDateRow(ctx, rc, padX, W, 106, isLightBg, false);
    drawEditorialTypography(ctx, rc, {
      x: padX,
      y: textTop,
      maxW: W - padX * 2,
      maxH: Math.max(100, footerTop - photoH - textTop - 20),
      align: getResolvedAlign(state, state.textAlign),
      isLightBg,
    });
    photoRect = { x: padX, y: footerTop - photoH - 8, w: W - padX * 2, h: photoH };
    seamY = photoRect.y;
    drawPhotoArea(ctx, rc, photoRect.x, photoRect.y, photoRect.w, photoRect.h, 4);
    drawPhotoCreditAuto(photoRect.x + 14, photoRect.y + photoRect.h - 12);
  } else if (tpl === 'floating_sheet') {
    const photoH = Math.round(deckBottom * 0.62);
    photoRect = { x: 0, y: 0, w: W, h: photoH };
    seamY = photoH;
    drawPhotoArea(ctx, rc, 0, 0, W, photoH, 0);
    drawOverPhotoLogo(0, 0, W, photoH);
    drawPhotoCreditAuto(48, photoH - 44);
    const sheetX = 40;
    const sheetY = photoH - 48;
    const sheetW = W - 80;
    const sheetH = deckBottom - sheetY - 14;
    if (isChromeLayerActive(state, 'chromeCardBox')) {
      ctx.save();
      ctx.shadowColor = 'rgba(0,0,0,0.24)';
      ctx.shadowBlur = 24;
      ctx.shadowOffsetY = -4;
      ctx.fillStyle = state.bgColor;
      roundRect(ctx, sheetX, sheetY, sheetW, sheetH, 14);
      ctx.fill();
      ctx.restore();
      overlayPaperGrain(ctx, state, sheetX, sheetY, sheetW, sheetH);
    }
    const footerTop = drawEditorialFooter(ctx, rc, W, deckBottom - 10, isLightBg);
    const textTop = drawCategoryAndDateRow(ctx, rc, sheetX + 34, W, sheetY + 26, isLightBg, false);
    drawEditorialTypography(ctx, rc, {
      x: sheetX + 34,
      y: textTop,
      maxW: sheetW - 68,
      maxH: Math.max(90, footerTop - textTop - 8),
      align: getResolvedAlign(state, state.textAlign),
      isLightBg,
    });
  } else if (tpl === 'polaroid_press') {
    const showFrame = isChromeLayerActive(state, 'chromeFrame');
    if (showFrame) {
      ctx.fillStyle = pal.surface;
      ctx.fillRect(0, 0, W, deckBottom);
    }
    overlayPaperGrain(ctx, state, 0, 0, W, deckBottom);
    const framePad = showFrame ? 36 : 16;
    if (showFrame) {
      ctx.fillStyle = state.bgColor;
      roundRect(ctx, framePad, framePad, W - framePad * 2, deckBottom - framePad * 2, 10);
      ctx.fill();
    }
    const padX = framePad + 28;
    const photoH = Math.round((deckBottom - framePad * 2) * 0.52);
    photoRect = { x: padX, y: framePad + 26, w: W - padX * 2, h: photoH };
    seamY = photoRect.y + photoRect.h;
    drawPhotoArea(ctx, rc, photoRect.x, photoRect.y, photoRect.w, photoRect.h, 6);
    drawOverPhotoLogo(photoRect.x, photoRect.y, photoRect.w, photoRect.h);
    drawPhotoCreditAuto(photoRect.x + 14, photoRect.y + photoRect.h - 12);
    const footerTop = drawEditorialFooter(ctx, rc, W, deckBottom - framePad, isLightBg);
    const textTop = drawCategoryAndDateRow(ctx, rc, padX, W, seamY + 20, isLightBg, false);
    drawEditorialTypography(ctx, rc, {
      x: padX,
      y: textTop,
      maxW: W - padX * 2,
      maxH: Math.max(85, footerTop - textTop - 8),
      align: getResolvedAlign(state, state.textAlign),
      isLightBg,
    });
  } else if (tpl === 'photo_essay') {
    const padX = 52;
    const photoH = Math.round(deckBottom * 0.65);
    photoRect = { x: 0, y: 0, w: W, h: photoH };
    seamY = photoH;
    drawPhotoArea(ctx, rc, 0, 0, W, photoH, 0);
    drawOverPhotoLogo(0, 0, W, photoH);
    drawPhotoCreditAuto(padX, photoH - 18);
    if (state.showTopBorder && isChromeLayerActive(state, 'chromeFooterBar')) {
      ctx.fillStyle = state.accentColor;
      ctx.fillRect(0, photoH, W, 4);
    }
    overlayPaperGrain(ctx, state, 0, photoH, W, deckBottom - photoH);
    const footerTop = drawEditorialFooter(ctx, rc, W, deckBottom, isLightBg);
    const textTop = drawCategoryAndDateRow(ctx, rc, padX, W, photoH + 22, isLightBg, false);
    drawEditorialTypography(ctx, rc, {
      x: padX,
      y: textTop,
      maxW: W - padX * 2,
      maxH: Math.max(80, footerTop - textTop - 8),
      align: getResolvedAlign(state, state.textAlign),
      isLightBg,
    });
  } else if (tpl === 'side_column') {
    overlayPaperGrain(ctx, state, 0, 0, W, deckBottom);
    drawTopAccentLine(5);
    const pad = 42;
    const footerTop = drawEditorialFooter(ctx, rc, W, deckBottom, isLightBg);
    const colTop = 44;
    const colH = footerTop - colTop - 16;
    const splitW = Math.round((W - pad * 2 - 28) * 0.46);
    photoRect = { x: pad, y: colTop, w: splitW, h: colH };
    drawPhotoArea(ctx, rc, photoRect.x, photoRect.y, photoRect.w, photoRect.h, 10);
    drawPhotoCreditAuto(photoRect.x + 12, photoRect.y + photoRect.h - 12);
    const rightX = pad + splitW + 28;
    const rightW = W - rightX - pad;
    if (isLogoAuto && state.showLogo) {
      drawBrandLogo(ctx, rc, rightX, colTop + 4, 42, isLightBg, false, false);
    }
    const textTop = drawCategoryAndDateRow(ctx, rc, rightX, W, colTop + 78, isLightBg, false);
    drawEditorialTypography(ctx, rc, {
      x: rightX,
      y: textTop,
      maxW: rightW,
      maxH: Math.max(120, footerTop - textTop - 16),
      align: getResolvedAlign(state, 'left'),
      isLightBg,
    });
  } else if (tpl === 'breaking_wire') {
    overlayPaperGrain(ctx, state, 0, 0, W, deckBottom);
    const padX = 52;
    const showChrome = isChromeLayerActive(state, 'chromeHeader');
    const showBrk = isElementActive(state, 'breakingBadge');
    const bannerH = showChrome || showBrk || isElementActive(state, 'logo') ? 82 : 0;
    if (bannerH > 0) {
      if (showChrome) {
        ctx.fillStyle = state.accentColor;
        ctx.fillRect(0, 0, W, bannerH);
      }
      if (isLogoAuto && isElementActive(state, 'logo')) {
        drawBrandLogo(ctx, rc, padX, 16, 48, !showChrome && isLightBg, false, false);
      }
      if (showBrk) {
        const brkSt = getTextElementStyle(state, 'breakingBadge');
        const brkFs = Math.max(14, Math.min(44, Number(brkSt.size) || 24));
        const brkOff = getElOffset(state, 'breakingBadge');
        const brkTxt = (state.breakingBadgeText || '').trim();
        if (brkTxt) {
          ctx.fillStyle =
            brkSt.color && brkSt.color !== 'auto'
              ? brkSt.color
              : showChrome
              ? isLightHex(state.accentColor)
                ? '#141619'
                : '#FFFFFF'
              : state.accentColor;
          ctx.font = buildCanvasFontString(state, 'breakingBadge', brkFs);
          const btw = ctx.measureText(brkTxt).width;
          const bx = W - padX + brkOff.dx;
          const by = bannerH / 2 + 1 + brkOff.dy;
          ctx.textAlign = 'right';
          ctx.textBaseline = 'middle';
          ctx.fillText(brkTxt, bx, by);
          interactiveBoxes.breakingBadge = {
            x: bx - btw - 6,
            y: by - brkFs / 2 - 4,
            w: btw + 12,
            h: brkFs + 10,
            label: 'ব্রেকিং ব্যাজ',
          };
        }
      }
    }
    const photoH = Math.round((deckBottom - bannerH) * 0.5);
    photoRect = { x: 0, y: bannerH, w: W, h: photoH };
    seamY = bannerH + photoH;
    drawPhotoArea(ctx, rc, 0, bannerH, W, photoH, 0);
    drawPhotoCreditAuto(padX, seamY - 16);
    const footerTop = drawEditorialFooter(ctx, rc, W, deckBottom, isLightBg);
    const textTop = drawCategoryAndDateRow(ctx, rc, padX, W, seamY + 22, isLightBg, false);
    drawEditorialTypography(ctx, rc, {
      x: padX,
      y: textTop,
      maxW: W - padX * 2,
      maxH: Math.max(90, footerTop - textTop - 8),
      align: getResolvedAlign(state, state.textAlign),
      isLightBg,
    });
  } else if (tpl === 'quote_column') {
    overlayPaperGrain(ctx, state, 0, 0, W, deckBottom);
    const padX = 58;
    drawTopAccentLine(5);
    if (isLogoAuto) drawBrandLogo(ctx, rc, padX, 36, 46, isLightBg, false, false);
    const footerTop = drawEditorialFooter(ctx, rc, W, deckBottom, isLightBg);
    const photoH = Math.round((footerTop - 120) * 0.36);
    photoRect = { x: padX, y: 108, w: W - padX * 2, h: photoH };
    seamY = photoRect.y + photoRect.h;
    drawPhotoArea(ctx, rc, photoRect.x, photoRect.y, photoRect.w, photoRect.h, 12);
    drawPhotoCreditAuto(photoRect.x + 14, photoRect.y + photoRect.h - 12);
    if (isChromeLayerActive(state, 'chromeAccents')) {
      ctx.fillStyle = hexToRgba(state.accentColor, 0.22);
      ctx.font = '800 130px Georgia, serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillText('“', padX - 8, seamY + 6);
    }
    const textTop = drawCategoryAndDateRow(ctx, rc, padX, W, seamY + 28, isLightBg, false);
    drawEditorialTypography(ctx, rc, {
      x: padX,
      y: textTop,
      maxW: W - padX * 2,
      maxH: Math.max(100, footerTop - textTop - 10),
      align: getResolvedAlign(state, state.textAlign),
      isLightBg,
    });
  } else if (tpl === 'minimal_digest') {
    overlayPaperGrain(ctx, state, 0, 0, W, deckBottom);
    const padX = 64;
    const logoRight = state.logoPos === 'right';
    if (isLogoAuto) {
      drawBrandLogo(
        ctx,
        rc,
        logoRight ? W - padX : padX,
        44,
        44,
        isLightBg,
        logoRight,
        false
      );
    }
    const photoH = Math.round((deckBottom - 120) * 0.48);
    photoRect = { x: padX, y: 112, w: W - padX * 2, h: photoH };
    seamY = photoRect.y + photoRect.h;
    drawPhotoArea(ctx, rc, photoRect.x, photoRect.y, photoRect.w, photoRect.h, 8);
    drawPhotoCreditAuto(photoRect.x + 14, photoRect.y + photoRect.h - 12);
    const footerTop = drawEditorialFooter(ctx, rc, W, deckBottom, isLightBg);
    const textTop = drawCategoryAndDateRow(ctx, rc, padX, W, seamY + 28, isLightBg, false);
    drawEditorialTypography(ctx, rc, {
      x: padX,
      y: textTop,
      maxW: W - padX * 2,
      maxH: Math.max(90, footerTop - textTop - 12),
      align: getResolvedAlign(state, state.textAlign),
      isLightBg,
    });
  } else if (tpl === 'quote_portrait_card') {
    overlayPaperGrain(ctx, state, 0, 0, W, deckBottom);
    drawTopAccentLine(6);
    const padX = 56;
    const isWide = W > H;
    const headerH = isWide ? 82 : 92;
    const logoRight = state.logoPos === 'right';
    if (isLogoAuto) {
      drawBrandLogo(
        ctx,
        rc,
        logoRight ? W - padX : padX,
        isWide ? 20 : 24,
        46,
        isLightBg,
        logoRight,
        false
      );
    }
    const footerTop = drawEditorialFooter(ctx, rc, W, deckBottom, isLightBg);

    if (isWide) {
      const portraitSize = Math.min(340, Math.round(footerTop - headerH - 44));
      const px = padX;
      const py = headerH + Math.round((footerTop - headerH - portraitSize) / 2);
      const rad = Math.round(portraitSize / 2);
      photoRect = { x: px, y: py, w: portraitSize, h: portraitSize };
      drawPhotoArea(ctx, rc, px, py, portraitSize, portraitSize, rad);
      if (isChromeLayerActive(state, 'chromeFrame')) {
        ctx.save();
        ctx.strokeStyle = state.accentColor;
        ctx.lineWidth = 4;
        roundRect(ctx, px - 7, py - 7, portraitSize + 14, portraitSize + 14, rad + 7);
        ctx.stroke();
        ctx.restore();
      }
      drawPhotoCreditAuto(px + 12, py + portraitSize - 12);

      const textX = px + portraitSize + 44;
      const textMaxW = W - textX - padX;
      if (isChromeLayerActive(state, 'chromeAccents')) {
        ctx.fillStyle = hexToRgba(state.accentColor, 0.24);
        ctx.font = '800 132px Georgia, serif';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'top';
        ctx.fillText('“', textX - 8, headerH + 6);
      }
      const textTop = drawCategoryAndDateRow(ctx, rc, textX, W, headerH + 22, isLightBg, false);
      drawEditorialTypography(ctx, rc, {
        x: textX,
        y: textTop,
        maxW: textMaxW,
        maxH: Math.max(120, footerTop - textTop - 16),
        align: getResolvedAlign(state, 'left'),
        isLightBg,
      });
    } else {
      const portraitSize = state.aspectRatio === '4:5' ? 300 : 230;
      const centerX = Math.round((W - portraitSize) / 2);
      const portraitY = headerH + 10;
      const rad = Math.round(portraitSize / 2);
      photoRect = { x: centerX, y: portraitY, w: portraitSize, h: portraitSize };
      seamY = portraitY + portraitSize;
      drawPhotoArea(ctx, rc, centerX, portraitY, portraitSize, portraitSize, rad);
      if (isChromeLayerActive(state, 'chromeFrame')) {
        ctx.save();
        ctx.strokeStyle = state.accentColor;
        ctx.lineWidth = 5;
        roundRect(ctx, centerX - 8, portraitY - 8, portraitSize + 16, portraitSize + 16, rad + 8);
        ctx.stroke();
        ctx.restore();
      }
      drawPhotoCreditAuto(centerX + 12, portraitY + portraitSize - 10);
      if (isChromeLayerActive(state, 'chromeAccents')) {
        ctx.fillStyle = hexToRgba(state.accentColor, 0.22);
        ctx.font = '800 144px Georgia, serif';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'top';
        ctx.fillText('“', padX - 4, seamY + 8);
      }
      const textTop = drawCategoryAndDateRow(ctx, rc, padX, W, seamY + 26, isLightBg, true);
      drawEditorialTypography(ctx, rc, {
        x: padX,
        y: textTop,
        maxW: W - padX * 2,
        maxH: Math.max(110, footerTop - textTop - 12),
        align: getResolvedAlign(state, 'center'),
        isLightBg,
      });
    }
  } else if (tpl === 'breaking_ticker_card') {
    overlayPaperGrain(ctx, state, 0, 0, W, deckBottom);
    const padX = 48;
    const isWide = W > H;
    const showChrome = isChromeLayerActive(state, 'chromeHeader');
    const showBrk = isElementActive(state, 'breakingBadge');
    const bannerH = showChrome || showBrk || isElementActive(state, 'logo') ? (isWide ? 68 : 78) : 0;

    if (bannerH > 0) {
      if (showChrome) {
        ctx.fillStyle = state.accentColor;
        ctx.fillRect(0, 0, W, bannerH);
      }
      if (isLogoAuto && isElementActive(state, 'logo')) {
        drawBrandLogo(ctx, rc, padX, (bannerH - 46) / 2, 46, !showChrome && isLightBg, false, false);
      }
      const bannerTextCol = showChrome
        ? isLightHex(state.accentColor)
          ? '#141619'
          : '#FFFFFF'
        : state.accentColor;

      if (showBrk) {
        const brkSt = getTextElementStyle(state, 'breakingBadge');
        const brkFs = Math.max(14, Math.min(40, Number(brkSt.size) || 24));
        const brkOff = getElOffset(state, 'breakingBadge');
        const brkTxt = (state.breakingBadgeText || '').trim();
        if (brkTxt) {
          ctx.font = buildCanvasFontString(state, 'breakingBadge', brkFs);
          const btw = ctx.measureText(brkTxt).width;
          const bx = W - padX + brkOff.dx;
          const by = bannerH / 2 + 1 + brkOff.dy;
          ctx.fillStyle = brkSt.color && brkSt.color !== 'auto' ? brkSt.color : bannerTextCol;
          ctx.textAlign = 'right';
          ctx.textBaseline = 'middle';
          ctx.fillText(brkTxt, bx, by);
          interactiveBoxes.breakingBadge = {
            x: bx - btw - 6,
            y: by - brkFs / 2 - 4,
            w: btw + 12,
            h: brkFs + 10,
            label: 'ব্রেকিং ব্যাজ',
          };
        }
      }
    }

    const rawFooterTop = drawEditorialFooter(ctx, rc, W, deckBottom, isLightBg);
    const showTicker = isChromeLayerActive(state, 'chromeFooterBar');
    const tickerH = showTicker ? 46 : 0;
    const tickerY = rawFooterTop - tickerH - 8;
    const contentBottom = showTicker ? tickerY - 12 : rawFooterTop - 8;

    if (showTicker) {
      ctx.save();
      ctx.fillStyle = isLightBg ? pal.surface : '#0D1014';
      ctx.fillRect(0, tickerY, W, tickerH);
      ctx.fillStyle = state.accentColor;
      const tagW = 148;
      ctx.fillRect(0, tickerY, tagW, tickerH);
      ctx.fillStyle = isLightHex(state.accentColor) ? '#141619' : '#FFFFFF';
      ctx.font = `800 18px ${getUiBodyFontStack(state)}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(
        truncateText(ctx, (state.category || 'ব্রেকিং').trim(), tagW - 18),
        tagW / 2,
        tickerY + tickerH / 2 + 1
      );
      const tickerInfo = [
        (state.dateText || '').trim(),
        isElementActive(state, 'time') ? (state.timeText || '').trim() : '',
        isElementActive(state, 'socialHandle') ? (state.socialHandleText || '').trim() : '',
      ]
        .filter(Boolean)
        .join('  •  ');
      ctx.fillStyle = isLightBg ? state.textColor : '#E5E7EB';
      ctx.font = `600 18px ${getUiBodyFontStack(state)}`;
      ctx.textAlign = 'left';
      ctx.fillText(
        truncateText(ctx, tickerInfo || state.domainText || 'elakalens.com', W - tagW - padX - 18),
        tagW + 22,
        tickerY + tickerH / 2 + 1
      );
      ctx.restore();
    }

    if (isWide) {
      const photoW = Math.round((W - padX * 2 - 28) * 0.45);
      const photoY = bannerH + 18;
      const photoH = Math.max(180, contentBottom - photoY);
      photoRect = { x: padX, y: photoY, w: photoW, h: photoH };
      drawPhotoArea(ctx, rc, photoRect.x, photoRect.y, photoRect.w, photoRect.h, 8);
      drawPhotoCreditAuto(photoRect.x + 12, photoRect.y + photoRect.h - 12);
      const textX = padX + photoW + 30;
      const textMaxW = W - textX - padX;
      const textTop = drawCategoryAndDateRow(ctx, rc, textX, W, photoY + 4, isLightBg, false);
      drawEditorialTypography(ctx, rc, {
        x: textX,
        y: textTop,
        maxW: textMaxW,
        maxH: Math.max(120, contentBottom - textTop),
        align: getResolvedAlign(state, 'left'),
        isLightBg,
      });
    } else {
      const photoH = Math.round((contentBottom - bannerH) * 0.5);
      photoRect = { x: 0, y: bannerH, w: W, h: photoH };
      seamY = bannerH + photoH;
      drawPhotoArea(ctx, rc, 0, bannerH, W, photoH, 0);
      drawPhotoCreditAuto(padX, seamY - 14);
      const textTop = drawCategoryAndDateRow(ctx, rc, padX, W, seamY + 20, isLightBg, false);
      drawEditorialTypography(ctx, rc, {
        x: padX,
        y: textTop,
        maxW: W - padX * 2,
        maxH: Math.max(95, contentBottom - textTop),
        align: getResolvedAlign(state, state.textAlign),
        isLightBg,
      });
    }
  } else if (tpl === 'video_interview_split') {
    overlayPaperGrain(ctx, state, 0, 0, W, deckBottom);
    drawTopAccentLine(5);
    const padX = 48;
    const isWide = W > H;
    const headerH = isWide ? 74 : 84;
    const logoRight = state.logoPos === 'right';
    if (isLogoAuto) {
      drawBrandLogo(
        ctx,
        rc,
        logoRight ? W - padX : padX,
        (headerH - 46) / 2 + 2,
        46,
        isLightBg,
        logoRight,
        false
      );
    }
    const footerTop = drawEditorialFooter(ctx, rc, W, deckBottom, isLightBg);

    const drawVideoChrome = (vx: number, vy: number, vw: number, vh: number) => {
      if (isChromeLayerActive(state, 'chromeFrame')) {
        ctx.save();
        ctx.strokeStyle = hexToRgba(state.accentColor, 0.85);
        ctx.lineWidth = 3;
        roundRect(ctx, vx, vy, vw, vh, 14);
        ctx.stroke();
        ctx.restore();
      }
      if (isChromeLayerActive(state, 'chromeAccents')) {
        const cx = vx + vw / 2;
        const cy = vy + vh / 2;
        const r = Math.min(54, Math.max(34, Math.round(Math.min(vw, vh) * 0.14)));
        ctx.save();
        ctx.fillStyle = 'rgba(13, 16, 20, 0.72)';
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 3;
        ctx.stroke();
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        const tri = r * 0.44;
        ctx.moveTo(cx - tri * 0.45, cy - tri);
        ctx.lineTo(cx + tri * 0.95, cy);
        ctx.lineTo(cx - tri * 0.45, cy + tri);
        ctx.closePath();
        ctx.fill();

        const badgeTxt = isElementActive(state, 'breakingBadge')
          ? (state.breakingBadgeText || '▶ VIDEO').trim()
          : '▶ VIDEO';
        if (badgeTxt) {
          ctx.font = `700 16px ${getUiBodyFontStack(state)}`;
          const btw = ctx.measureText(badgeTxt).width + 24;
          const bh = 32;
          const bx = vx + vw - btw - 16;
          const by = vy + 16;
          ctx.fillStyle = state.accentColor;
          roundRect(ctx, bx, by, btw, bh, 6);
          ctx.fill();
          ctx.fillStyle = isLightHex(state.accentColor) ? '#141619' : '#FFFFFF';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(badgeTxt, bx + btw / 2, by + bh / 2 + 1);
          interactiveBoxes.breakingBadge = {
            x: bx,
            y: by,
            w: btw,
            h: bh,
            label: 'ভিডিও ব্যাজ',
          };
        }
        ctx.restore();
      }
    };

    if (isWide) {
      const videoW = Math.round((W - padX * 2 - 30) * 0.52);
      const videoY = headerH + 6;
      const videoH = Math.max(200, footerTop - videoY - 14);
      photoRect = { x: padX, y: videoY, w: videoW, h: videoH };
      drawPhotoArea(ctx, rc, photoRect.x, photoRect.y, photoRect.w, photoRect.h, 14);
      drawVideoChrome(photoRect.x, photoRect.y, photoRect.w, photoRect.h);
      drawPhotoCreditAuto(photoRect.x + 14, photoRect.y + photoRect.h - 12);

      const textX = padX + videoW + 30;
      const textMaxW = W - textX - padX;
      const textTop = drawCategoryAndDateRow(ctx, rc, textX, W, videoY + 8, isLightBg, false);
      drawEditorialTypography(ctx, rc, {
        x: textX,
        y: textTop,
        maxW: textMaxW,
        maxH: Math.max(120, footerTop - textTop - 16),
        align: getResolvedAlign(state, 'left'),
        isLightBg,
      });
    } else {
      const videoH = Math.round((footerTop - headerH) * 0.54);
      photoRect = { x: padX, y: headerH + 6, w: W - padX * 2, h: videoH };
      seamY = photoRect.y + photoRect.h;
      drawPhotoArea(ctx, rc, photoRect.x, photoRect.y, photoRect.w, photoRect.h, 14);
      drawVideoChrome(photoRect.x, photoRect.y, photoRect.w, photoRect.h);
      drawPhotoCreditAuto(photoRect.x + 14, photoRect.y + photoRect.h - 12);
      const textTop = drawCategoryAndDateRow(ctx, rc, padX, W, seamY + 22, isLightBg, false);
      drawEditorialTypography(ctx, rc, {
        x: padX,
        y: textTop,
        maxW: W - padX * 2,
        maxH: Math.max(95, footerTop - textTop - 10),
        align: getResolvedAlign(state, state.textAlign),
        isLightBg,
      });
    }
  } else {
    const nrRes = renderNewsroomEngine(ctx, rc);
    if (nrRes.handled) {
      photoRect = nrRes.photoRect;
      seamY = nrRes.seamY;
    } else {
      const proA = renderProTemplateA(ctx, rc);
      if (proA.handled) {
        photoRect = proA.photoRect;
        seamY = proA.seamY;
      } else {
        const proB = renderProTemplateB(ctx, rc);
        if (proB.handled) {
          photoRect = proB.photoRect;
          seamY = proB.seamY;
        } else {
          /* DEFAULT: print_editorial */
        const padX = 52;
        const topMastheadH = isLogoAuto && state.logoPos === 'masthead' ? 84 : 0;
        if (topMastheadH > 0) {
          overlayPaperGrain(ctx, state, 0, 0, W, topMastheadH);
          drawTopAccentLine(4);
          drawBrandLogo(ctx, rc, padX, (topMastheadH - 48) / 2 + 2, 48, isLightBg, false, false);
        }
        const photoY = topMastheadH;
        const photoH = Math.round((deckBottom - topMastheadH) * 0.54);
        photoRect = { x: 0, y: photoY, w: W, h: photoH };
        seamY = photoY + photoH;
        drawPhotoArea(ctx, rc, 0, photoY, W, photoH, 0);
        drawOverPhotoLogo(0, photoY, W, photoH);
        drawPhotoCreditAuto(padX, photoY + photoH - 18);

        const divH = state.showTopBorder && isChromeLayerActive(state, 'chromeFooterBar') ? 4 : 0;
        if (divH > 0) {
          ctx.fillStyle = state.accentColor;
          ctx.fillRect(0, seamY, W, divH);
        }
        const deckY = seamY + divH;
        ctx.fillStyle = state.bgColor;
        ctx.fillRect(0, deckY, W, deckBottom - deckY);
        overlayPaperGrain(ctx, state, 0, deckY, W, deckBottom - deckY);

        const footerTop = drawEditorialFooter(ctx, rc, W, deckBottom, isLightBg);
        const textTop = drawCategoryAndDateRow(
          ctx,
          rc,
          padX,
          W,
          deckY + (state.aspectRatio === '4:5' ? 24 : 16),
          isLightBg,
          false
        );
          drawEditorialTypography(ctx, rc, {
            x: padX,
            y: textTop,
            maxW: W - padX * 2,
            maxH: Math.max(90, footerTop - textTop - 8),
            align: getResolvedAlign(state, state.textAlign),
            isLightBg,
          });
        }
      }
    }
  }

  /* ---- Borderless Date Placements (Photo Corner OR Centered Seam Pill) ---- */
  if (isElementActive(state, 'date') && dateText) {
    if (state.datePosition === 'photo_corner') {
      const onLeft = state.logoPos === 'right' && tpl !== 'masthead_frame';
      drawBorderlessDateBadge(
        ctx,
        rc,
        onLeft ? photoRect.x + 24 : photoRect.x + photoRect.w - 24,
        photoRect.y + 24,
        onLeft ? 'left' : 'right',
        true,
        isLightBg,
        false
      );
    } else if (state.datePosition === 'divider_pill' && seamY !== null) {
      drawBorderlessDateBadge(ctx, rc, W / 2, seamY - 16, 'center', true, isLightBg, false);
    }
  }

  if (!isElementActive(state, 'photo')) {
    delete interactiveBoxes.photo;
  } else if (!interactiveBoxes.photo) {
    interactiveBoxes.photo = {
      x: photoRect.x,
      y: photoRect.y,
      w: photoRect.w,
      h: photoRect.h,
      label: 'মূল ছবি / ফ্রেম',
    };
  }
  if (deckOffsetY > 0) {
    [
      'logo',
      'breakingBadge',
      'category',
      'date',
      'credit',
      'domain',
      'footerCta',
      'qr',
      'qrBadge',
      'headline',
      'subhead',
      'time',
      'socialHandle',
      'photo',
      'insetPhoto',
    ].forEach((k) => {
      if (interactiveBoxes[k]) interactiveBoxes[k].y += deckOffsetY;
    });
  }
  ctx.restore();

  /* ---- Sponsor Dock (Bottom, Top, or Floating) ---- */
  if (activeSponsor && sponsorH > 0 && isElementActive(state, 'sponsor')) {
    let spY = H - sponsorH;
    if (spPos === 'top') spY = 0;
    else if (spPos === 'floating') {
      spY = Math.round(((Number(state.sponsorFloatingY) || 88) / 100) * (H - sponsorH));
    }
    drawSponsorDock(ctx, rc, W, spY, sponsorH, activeSponsor, isLightBg);
  }

  /* ---- Free-Positioned Custom Elements ---- */
  const customFgLight =
    tpl === 'magazine_split' ||
    tpl === 'nr_atmospheric_fullbleed' ||
    tpl === 'nr_magazine_stack' ||
    (tpl === 'nr_video_reels_frame' && !state.proCleanBgMode) ||
    (tpl === 'custom_builder' && state.customPhotoLayout === 'full_bg')
      ? false
      : isLightBg;
  const customTextColor = customFgLight ? state.textColor : '#F5F4F0';

  if (isElementActive(state, 'logo') && state.logoPos === 'custom') {
    const lx = Math.round(((Number(state.logoX) || 4) / 100) * W);
    const ly = Math.round(((Number(state.logoY) || 3) / 100) * H);
    drawBrandLogo(
      ctx,
      rc,
      lx,
      ly,
      52,
      customFgLight,
      false,
      ly < photoRect.y + deckOffsetY + photoRect.h
    );
  }
  if (isElementActive(state, 'category') && state.categoryPosMode === 'custom') {
    const catX = Math.round(((Number(state.categoryX) || 5) / 100) * W);
    const catY = Math.round(((Number(state.categoryY) || 57) / 100) * H);
    drawCategoryBadgeAt(ctx, rc, catX, catY, customFgLight);
  }
  if (isElementActive(state, 'date') && state.datePosition === 'custom' && dateText) {
    const dtX = Math.round(((Number(state.dateX) || 25) / 100) * W);
    const dtY = Math.round(((Number(state.dateY) || 57) / 100) * H);
    drawBorderlessDateBadge(
      ctx,
      rc,
      dtX,
      dtY,
      'left',
      dtY < photoRect.y + deckOffsetY + photoRect.h,
      customFgLight,
      false
    );
  }
  if (isElementActive(state, 'credit') && state.creditPosMode === 'custom') {
    const crX = Math.round(((Number(state.creditX) || 5) / 100) * W);
    const crY = Math.round(((Number(state.creditY) || 50) / 100) * H);
    drawPhotoCredit(ctx, rc, crX, crY);
  }
  if (isElementActive(state, 'domain') && state.domainPosMode === 'custom') {
    const dx = Math.round(((Number(state.domainX) || 6) / 100) * W);
    const dy = Math.round(((Number(state.domainY) || 84) / 100) * H);
    drawDomainElement(ctx, rc, dx, dy, W * 0.65, customFgLight, customTextColor, true);
  }
  if (isElementActive(state, 'footerCta') && state.footerCtaPosMode === 'custom') {
    const cx = Math.round(((Number(state.footerCtaX) || 48) / 100) * W);
    const cy = Math.round(((Number(state.footerCtaY) || 84) / 100) * H);
    drawFooterCtaElement(ctx, rc, cx, cy, customFgLight, customTextColor);
  }
  if (isElementActive(state, 'qr') && state.qrPosMode === 'custom') {
    const rawQrSize = Math.max(68, Math.min(112, Number(state.qrSize) || 86));
    const qrSize = state.aspectRatio === '4:5' ? rawQrSize : Math.round(rawQrSize * 0.88);
    const qrWidgetH = getQrWidgetHeight(state, qrSize);
    const qx = Math.min(
      W - qrSize - 8,
      Math.max(8, Math.round(((Number(state.qrX) || 86) / 100) * W))
    );
    const qy = Math.min(
      H - qrWidgetH - 8,
      Math.max(8, Math.round(((Number(state.qrY) || 81) / 100) * H))
    );
    drawQrBox(ctx, rc, qx, qy, qrSize, state.qrUrl);
    interactiveBoxes.qr = { x: qx, y: qy, w: qrSize, h: qrWidgetH, label: 'QR কোড' };
  }

  /* ---- Four-Corner Frame Marks ---- */
  if (state.cornerFrameEnabled && isChromeLayerActive(state, 'chromeFrame')) {
    const photoStartsAtTop =
      (['print_editorial', 'magazine_split', 'floating_sheet', 'photo_essay'].includes(tpl) &&
        state.logoPos !== 'masthead') ||
      [
        'nr_seam_overlap_card',
        'nr_atmospheric_fullbleed',
        'nr_photo_first_split',
        'nr_magazine_stack',
        'nr_sports_scoreboard_card',
        'nr_split_interview_faceoff',
        'nr_quote_split_editorial',
      ].includes(tpl);
    const topIsLight =
      activeSponsor && spPos === 'top'
        ? isLightBg
        : photoStartsAtTop
        ? false
        : tpl === 'breaking_wire' ||
          tpl === 'breaking_ticker_card' ||
          tpl === 'nr_breaking_broadcast_ticker' ||
          (tpl === 'nr_video_reels_frame' && !state.proCleanBgMode)
        ? false
        : isLightBg;
    const topAccentPad =
      state.showTopBorder &&
      !photoStartsAtTop &&
      tpl !== 'polaroid_press' &&
      tpl !== 'minimal_digest' &&
      !(activeSponsor && spPos === 'top')
        ? 6
        : 0;

    const nrBottomDark =
      tpl === 'nr_atmospheric_fullbleed' ||
      tpl === 'nr_magazine_stack' ||
      tpl === 'nr_breaking_broadcast_ticker' ||
      (tpl === 'nr_video_reels_frame' && !state.proCleanBgMode);

    if (state.cornerFrameScope === 'photo') {
      const pGuide = interactiveBoxes.photo;
      drawCornerFrames(
        ctx,
        state,
        pGuide ? pGuide.x : photoRect.x,
        pGuide ? pGuide.y : photoRect.y + deckOffsetY,
        pGuide ? pGuide.w : photoRect.w,
        pGuide ? pGuide.h : photoRect.h,
        false,
        false,
        0
      );
    } else if (state.cornerFrameScope === 'deck') {
      drawCornerFrames(
        ctx,
        state,
        0,
        deckOffsetY,
        W,
        deckBottom,
        topIsLight,
        tpl === 'magazine_split' || nrBottomDark ? false : isLightBg,
        topAccentPad
      );
    } else {
      const bottomIsLight =
        activeSponsor && spPos === 'bottom'
          ? isLightBg
          : tpl === 'magazine_split' || nrBottomDark
          ? false
          : isLightBg;
      drawCornerFrames(ctx, state, 0, 0, W, H, topIsLight, bottomIsLight, topAccentPad);
    }
  }

  /* ---- User-Added Custom Elements (Top-to-Bottom Free Layer) ---- */
  drawCustomElementsLayer(ctx, rc);

  /* ---- Interactive Hover / Drag / Text-Edit Guides ---- */
  if (!state.isExporting) {
    ctx.save();
    const showAllGuides = state.dragMode || state.textEditMode;
    const customGuideKeys = Object.keys(interactiveBoxes).filter((k) => k.startsWith('custom:'));
    const guideKeys = showAllGuides
      ? [
          'logo',
          'breakingBadge',
          'category',
          'date',
          'credit',
          'headline',
          'subhead',
          'domain',
          'footerCta',
          'qr',
          'qrBadge',
          'sponsor',
          'time',
          'socialHandle',
          'photo',
          'insetPhoto',
          ...customGuideKeys,
        ]
      : Array.from(
          new Set(
            [
              uiState.hoveredBoxKey,
              state.activeCustomElementId ? `custom:${state.activeCustomElementId}` : null,
            ].filter(Boolean) as string[]
          )
        );

    guideKeys.forEach((key) => {
      const box = interactiveBoxes[key];
      if (!box) return;
      const isActive =
        uiState.activeDragKey === key ||
        (state.activeCustomElementId && key === `custom:${state.activeCustomElementId}`) ||
        (!state.activeCustomElementId &&
          state.activeTextElement === key &&
          (state.textEditMode || state.stageQuickBarOpen || uiState.hoveredBoxKey === key));
      ctx.strokeStyle = isActive ? '#34D399' : 'rgba(56, 189, 248, 0.85)';
      ctx.lineWidth = isActive ? 3.5 : 2;
      ctx.setLineDash(isActive ? [] : [8, 6]);
      ctx.strokeRect(box.x, box.y, box.w, box.h);
      ctx.setLineDash([]);
      ctx.font = '600 15px "Hind Siliguri", Inter, sans-serif';
      const badgeTxt = showAllGuides ? box.label : `✎ ${box.label} (ক্লিক/ড্র্যাগ)`;
      const lblW = ctx.measureText(badgeTxt).width + 16;
      const lblY = Math.max(4, box.y - 24);
      ctx.fillStyle = isActive ? '#10B981' : 'rgba(14, 165, 233, 0.92)';
      roundRect(ctx, box.x, lblY, lblW, 22, 4);
      ctx.fill();
      ctx.fillStyle = '#0B1218';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(badgeTxt, box.x + 8, lblY + 11.5);
    });
    ctx.restore();
  }

  ctx.restore();

  if (scaleX !== 1 || scaleY !== 1) {
    Object.keys(interactiveBoxes).forEach((k) => {
      const b = interactiveBoxes[k];
      if (b) {
        interactiveBoxes[k] = {
          ...b,
          x: b.x * scaleX,
          y: b.y * scaleY,
          w: b.w * scaleX,
          h: b.h * scaleY,
        };
      }
    });
  }

  return interactiveBoxes;
}
