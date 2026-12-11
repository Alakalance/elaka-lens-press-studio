import {
  buildCanvasFontString,
  DEFAULT_INFO_ROWS,
  getElOffset,
  getResolvedAlign,
  getTextElementStyle,
  hexToRgba,
  isChromeLayerActive,
  isElementActive,
  isLightHex,
  resolvePhotoBox,
  roundRect,
  truncateText,
  wrapPlainLines,
} from './canvasHelpers';
import {
  drawBorderlessDateBadge,
  drawBrandLogo,
  drawCategoryAndDateRow,
  drawCategoryBadgeAt,
  drawEditorialFooter,
  drawEditorialPlaceholderPhoto,
  drawEditorialTypography,
  drawPhotoArea,
  drawPhotoCredit,
  drawSocialIconsRow,
  getPhotoFilterString,
  getUiBodyFontStack,
  overlayPaperGrain,
  type RenderContext,
} from './canvasDrawParts';
import type { ProTemplateResult } from './canvasTemplatesProA';
import type { InfoRowItem } from '../types/studio';

function drawCircularOrShapedPhoto(
  ctx: CanvasRenderingContext2D,
  rc: RenderContext,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  borderWidth: number,
  borderColor: string,
  useInsetImageFirst: boolean
): void {
  const { s, interactiveBoxes } = rc;
  if (!isElementActive(s, 'photo')) return;
  const off = getElOffset(s, useInsetImageFirst && s.insetPhotoImg ? 'insetPhoto' : 'photo');
  const scale =
    Math.max(
      45,
      Math.min(
        170,
        Number(useInsetImageFirst && s.insetPhotoImg ? s.insetPhotoScale : s.photoFrameScale) || 100
      )
    ) / 100;
  const effCx = cx + off.dx;
  const effCy = cy + off.dy;
  const effRx = Math.max(24, Math.round(rx * scale));
  const effRy = Math.max(24, Math.round(ry * scale));

  ctx.save();
  if (isChromeLayerActive(s, 'chromeFrame') && borderWidth > 0) {
    ctx.shadowColor = 'rgba(0, 0, 0, 0.24)';
    ctx.shadowBlur = 22;
    ctx.shadowOffsetY = 6;
    ctx.fillStyle = borderColor;
    ctx.beginPath();
    ctx.ellipse(effCx, effCy, effRx + borderWidth, effRy + borderWidth, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowColor = 'transparent';
  }

  ctx.beginPath();
  ctx.ellipse(effCx, effCy, effRx, effRy, 0, 0, Math.PI * 2);
  ctx.clip();

  const srcImg = useInsetImageFirst ? s.insetPhotoImg || s.photoImg : s.photoImg;
  const boxX = effCx - effRx;
  const boxY = effCy - effRy;
  const boxW = effRx * 2;
  const boxH = effRy * 2;

  ctx.filter = getPhotoFilterString(s);
  if (srcImg) {
    const ir = (srcImg.naturalWidth || 1) / (srcImg.naturalHeight || 1);
    const br = boxW / Math.max(1, boxH);
    const zoom = (Number(s.photoZoom) || 100) / 100;
    let dw: number;
    let dh: number;
    if (ir > br) {
      dh = boxH * zoom;
      dw = dh * ir;
    } else {
      dw = boxW * zoom;
      dh = dw / ir;
    }
    const panShiftX = ((Number(s.photoPanX) || 0) / 100) * boxW;
    const panShiftY = ((Number(s.photoPanY) || 0) / 100) * boxH;
    ctx.drawImage(srcImg, boxX + (boxW - dw) / 2 + panShiftX, boxY + (boxH - dh) / 2 + panShiftY, dw, dh);
  } else {
    drawEditorialPlaceholderPhoto(ctx, s, boxX, boxY, boxW, boxH);
  }
  ctx.restore();

  interactiveBoxes.photo = {
    x: boxX - borderWidth,
    y: boxY - borderWidth,
    w: boxW + borderWidth * 2,
    h: boxH + borderWidth * 2,
    label: 'মূল ছবি / পোর্ট্রেট',
  };
}

function resolveRows(rows: InfoRowItem[] | undefined): InfoRowItem[] {
  const valid = Array.isArray(rows)
    ? rows.filter((r) => (r?.label || '').trim() || (r?.value || '').trim())
    : [];
  return valid.length ? valid.slice(0, 6) : DEFAULT_INFO_ROWS;
}

export function renderNewsroomEngine(
  ctx: CanvasRenderingContext2D,
  rc: RenderContext
): ProTemplateResult {
  const { s, W, deckBottom, isLightBg, isLogoAuto, dateText, logoMargin, interactiveBoxes } = rc;
  const tpl = s.template;

  if (!tpl.startsWith('nr_')) {
    return {
      handled: false,
      photoRect: { x: 0, y: 0, w: W, h: Math.round(deckBottom * 0.54) },
      seamY: null,
    };
  }

  const showHeader = isChromeLayerActive(s, 'chromeHeader');
  const showFrame = isChromeLayerActive(s, 'chromeFrame');
  const showCardBox = isChromeLayerActive(s, 'chromeCardBox');
  const showFooterBar = isChromeLayerActive(s, 'chromeFooterBar');
  const showAccents = isChromeLayerActive(s, 'chromeAccents');
  const isWide = W > deckBottom * 1.18;
  const isTall = deckBottom > W * 1.38;

  const drawCreditAuto = (x: number, bottomY: number) => {
    if (isElementActive(s, 'credit') && s.creditPosMode !== 'custom') {
      drawPhotoCredit(ctx, rc, x, bottomY);
    }
  };

  /* --------------------------------------------------------------------------
     1. nr_top_headline_framed — Top Headline & Spacious Framed Bottom Photo
     -------------------------------------------------------------------------- */
  if (tpl === 'nr_top_headline_framed') {
    const padX = isWide ? 48 : 54;
    overlayPaperGrain(ctx, s, 0, 0, W, deckBottom);

    if (showHeader && s.showTopBorder) {
      ctx.fillStyle = s.accentColor;
      ctx.fillRect(0, 0, W, 5);
    }

    const headerY = 26;
    if (isLogoAuto && isElementActive(s, 'logo')) {
      if (s.logoPos === 'right') {
        drawBrandLogo(ctx, rc, W - padX, headerY, 42, isLightBg, true, false);
      } else if (s.logoPos === 'left') {
        drawBrandLogo(ctx, rc, padX, headerY, 42, isLightBg, false, false);
      } else {
        drawBrandLogo(ctx, rc, W / 2 - 108, headerY, 42, isLightBg, false, false);
      }
    }

    const footerTop = drawEditorialFooter(ctx, rc, W, deckBottom, isLightBg);
    const align = getResolvedAlign(s, 'center');
    const kickerY = drawCategoryAndDateRow(ctx, rc, padX, W, 86, isLightBg, align === 'center');
    const textBudgetH = isWide
      ? Math.round((footerTop - kickerY) * 0.42)
      : isTall
        ? Math.round((footerTop - kickerY) * 0.34)
        : Math.round((footerTop - kickerY) * 0.36);

    drawEditorialTypography(ctx, rc, {
      x: padX,
      y: kickerY,
      maxW: W - padX * 2,
      maxH: Math.max(105, textBudgetH),
      align,
      isLightBg,
    });

    const outerPad = 14;
    const frameX = padX;
    const frameY = kickerY + textBudgetH + 14;
    const frameW = W - padX * 2;
    const frameH = Math.max(180, footerTop - frameY - 12);

    if (showCardBox) {
      ctx.save();
      ctx.shadowColor = isLightBg ? 'rgba(15, 23, 42, 0.14)' : 'rgba(0, 0, 0, 0.45)';
      ctx.shadowBlur = 24;
      ctx.shadowOffsetY = 8;
      ctx.fillStyle = isLightBg ? '#FFFFFF' : '#21262E';
      roundRect(ctx, frameX, frameY, frameW, frameH, 16);
      ctx.fill();
      ctx.shadowColor = 'transparent';
      ctx.strokeStyle = isLightBg ? 'rgba(20, 24, 28, 0.10)' : 'rgba(255, 255, 255, 0.10)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.restore();
    }

    const px = frameX + (showCardBox ? outerPad : 0);
    const py = frameY + (showCardBox ? outerPad : 0);
    const pw = frameW - (showCardBox ? outerPad * 2 : 0);
    const ph = frameH - (showCardBox ? outerPad * 2 : 0);
    const photoRect = { x: px, y: py, w: pw, h: ph };
    drawPhotoArea(ctx, rc, px, py, pw, ph, 10);
    drawCreditAuto(px + 14, py + ph - 12);

    return { handled: true, photoRect, seamY: frameY };
  }

  /* --------------------------------------------------------------------------
     2. nr_seam_overlap_card — Overlapping Seam Card + Center Seam Emblem
     -------------------------------------------------------------------------- */
  if (tpl === 'nr_seam_overlap_card') {
    const photoH = Math.round(deckBottom * (isWide ? 0.50 : 0.55));
    const photoRect = { x: 0, y: 0, w: W, h: photoH };
    const seamY = photoH;

    drawPhotoArea(ctx, rc, 0, 0, W, photoH, 0);

    if (isLogoAuto && isElementActive(s, 'logo')) {
      const topScrim = ctx.createLinearGradient(0, 0, 0, 110);
      topScrim.addColorStop(0, 'rgba(10, 12, 16, 0.58)');
      topScrim.addColorStop(1, 'rgba(10, 12, 16, 0)');
      ctx.fillStyle = topScrim;
      ctx.fillRect(0, 0, W, 110);
      const logoRight = s.logoPos === 'right';
      drawBrandLogo(
        ctx,
        rc,
        logoRight ? W - logoMargin : logoMargin,
        24,
        46,
        false,
        logoRight,
        true
      );
    }
    drawCreditAuto(34, photoH - 64);

    // Subtle paper backdrop behind the floating card
    ctx.fillStyle = s.bgColor;
    ctx.fillRect(0, photoH, W, deckBottom - photoH);
    overlayPaperGrain(ctx, s, 0, photoH, W, deckBottom - photoH);

    const cardPadX = 44;
    const overlapUp = isWide ? 42 : 56;
    const cardX = cardPadX;
    const cardY = photoH - overlapUp;
    const cardW = W - cardPadX * 2;
    const footerTop = drawEditorialFooter(ctx, rc, W, deckBottom, isLightBg);
    const cardH = Math.max(180, footerTop - cardY - 8);
    const cardSurface = isLightBg ? '#FFFFFF' : '#1E232B';

    if (showCardBox) {
      ctx.save();
      ctx.shadowColor = 'rgba(0, 0, 0, 0.22)';
      ctx.shadowBlur = 28;
      ctx.shadowOffsetY = 8;
      ctx.fillStyle = cardSurface;
      roundRect(ctx, cardX, cardY, cardW, cardH, 22);
      ctx.fill();
      ctx.shadowColor = 'transparent';
      ctx.strokeStyle = isLightBg ? 'rgba(20, 24, 28, 0.09)' : 'rgba(255, 255, 255, 0.10)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.restore();
    }

    // Center emblem pill sitting RIGHT ON the card top seam
    const align = getResolvedAlign(s, 'center');
    const emblemCenterX = align === 'left' ? cardX + 120 : W / 2;
    if (isElementActive(s, 'category') && s.categoryPosMode !== 'custom' && (s.category || '').trim()) {
      const catTxt = s.category.trim();
      const catSt = getTextElementStyle(s, 'category');
      const catFs = Math.max(13, Math.min(34, Number(catSt.size) || 20));
      ctx.save();
      ctx.font = buildCanvasFontString(s, 'category', catFs);
      const pillW = Math.min(cardW - 60, ctx.measureText(catTxt).width + 44);
      const pillH = Math.max(36, catFs + 16);
      const pillX = align === 'left' ? cardX + 28 : emblemCenterX - pillW / 2;
      const pillY = cardY - pillH / 2;
      ctx.fillStyle = cardSurface;
      roundRect(ctx, pillX - 5, pillY - 5, pillW + 10, pillH + 10, (pillH + 10) / 2);
      ctx.fill();
      ctx.fillStyle = catSt.shapeBg && catSt.shapeBg !== 'auto' ? catSt.shapeBg : s.accentColor;
      roundRect(ctx, pillX, pillY, pillW, pillH, pillH / 2);
      ctx.fill();
      ctx.fillStyle =
        catSt.color && catSt.color !== 'auto'
          ? catSt.color
          : isLightHex(s.accentColor)
            ? '#141619'
            : '#FFFFFF';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(catTxt, pillX + pillW / 2, pillY + pillH / 2 + 1);
      interactiveBoxes.category = { x: pillX, y: pillY, w: pillW, h: pillH, label: 'ক্যাটাগরি' };
      ctx.restore();
    }

    if (isElementActive(s, 'date') && dateText && s.datePosition === 'above_headline') {
      drawBorderlessDateBadge(ctx, rc, W - cardX - 24, cardY + 20, 'right', false, isLightBg, true);
    }

    const innerPad = 32;
    const textTopY = cardY + 34;
    drawEditorialTypography(ctx, rc, {
      x: cardX + innerPad,
      y: textTopY,
      maxW: cardW - innerPad * 2,
      maxH: Math.max(110, cardY + cardH - textTopY - 16),
      align,
      isLightBg: showCardBox ? isLightHex(cardSurface) : isLightBg,
      overrideTextColor: showCardBox && !isLightBg ? '#F5F4F0' : undefined,
    });

    return { handled: true, photoRect, seamY };
  }

  /* --------------------------------------------------------------------------
     3. nr_atmospheric_fullbleed — Full-Bleed Atmospheric Editorial Poster
     -------------------------------------------------------------------------- */
  if (tpl === 'nr_atmospheric_fullbleed') {
    const photoRect = { x: 0, y: 0, w: W, h: deckBottom };
    drawPhotoArea(ctx, rc, 0, 0, W, deckBottom, 0);

    // Smooth atmospheric gradient from top light scrim & rising dark editorial scrim
    const topScrim = ctx.createLinearGradient(0, 0, 0, deckBottom * 0.24);
    topScrim.addColorStop(0, 'rgba(10, 12, 16, 0.56)');
    topScrim.addColorStop(1, 'rgba(10, 12, 16, 0)');
    ctx.fillStyle = topScrim;
    ctx.fillRect(0, 0, W, deckBottom * 0.24);

    const botScrim = ctx.createLinearGradient(0, deckBottom * 0.26, 0, deckBottom);
    botScrim.addColorStop(0, 'rgba(10, 12, 16, 0)');
    botScrim.addColorStop(0.45, 'rgba(10, 12, 16, 0.58)');
    botScrim.addColorStop(0.78, 'rgba(10, 12, 16, 0.88)');
    botScrim.addColorStop(1, 'rgba(10, 12, 16, 0.96)');
    ctx.fillStyle = botScrim;
    ctx.fillRect(0, deckBottom * 0.26, W, deckBottom * 0.74);

    const padX = 52;
    if (isLogoAuto && isElementActive(s, 'logo')) {
      const logoRight = s.logoPos === 'right';
      drawBrandLogo(
        ctx,
        rc,
        logoRight ? W - padX : padX,
        32,
        48,
        false,
        logoRight,
        true
      );
    }

    if (isElementActive(s, 'date') && dateText && s.datePosition === 'above_headline') {
      drawBorderlessDateBadge(
        ctx,
        rc,
        s.logoPos === 'right' ? padX : W - padX,
        38,
        s.logoPos === 'right' ? 'left' : 'right',
        true,
        false,
        false
      );
    }

    drawCreditAuto(padX, Math.round(deckBottom * 0.44));

    const footerTop = drawEditorialFooter(ctx, rc, W, deckBottom, false, '#F5F4F0');
    const textZoneTop = Math.round(deckBottom * (isWide ? 0.34 : 0.45));

    let curY = textZoneTop;
    if (isElementActive(s, 'category') && s.categoryPosMode !== 'custom' && (s.category || '').trim()) {
      const res = drawCategoryBadgeAt(ctx, rc, padX, curY, false);
      curY += res.h + 18;
    }

    const useLightFg = s.proCleanBgMode ? isLightBg : false;
    drawEditorialTypography(ctx, rc, {
      x: padX,
      y: curY,
      maxW: W - padX * 2,
      maxH: Math.max(120, footerTop - curY - 14),
      align: getResolvedAlign(s, 'left'),
      isLightBg: useLightFg,
      overrideTextColor: '#FFFFFF',
      overrideSubColor: 'rgba(243, 244, 246, 0.82)',
      overrideHighlightColor: isLightHex(s.highlightColor) ? s.highlightColor : '#FACC15',
    });

    return { handled: true, photoRect, seamY: null };
  }

  /* --------------------------------------------------------------------------
     4. nr_quote_floating_portrait — Floating Quote Card + Top-Right Circle Portrait
     -------------------------------------------------------------------------- */
  if (tpl === 'nr_quote_floating_portrait') {
    const padX = 52;
    overlayPaperGrain(ctx, s, 0, 0, W, deckBottom);

    if (showAccents) {
      ctx.save();
      ctx.strokeStyle = hexToRgba(s.accentColor, 0.14);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(W, 0, W * 0.48, Math.PI * 0.5, Math.PI);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, deckBottom, W * 0.36, 1.5 * Math.PI, 2 * Math.PI);
      ctx.stroke();
      ctx.restore();
    }

    if (showHeader && s.showTopBorder) {
      ctx.fillStyle = s.accentColor;
      ctx.fillRect(0, 0, W, 5);
    }

    if (isLogoAuto && isElementActive(s, 'logo')) {
      drawBrandLogo(ctx, rc, padX, 28, 44, isLightBg, false, false);
    }

    if (isElementActive(s, 'category') && s.categoryPosMode !== 'custom') {
      drawCategoryBadgeAt(ctx, rc, W - padX - 180, 32, isLightBg);
    }

    // Bottom social strip + domain
    const bottomRowY = deckBottom - 46;
    const footerTop = drawEditorialFooter(ctx, rc, W, deckBottom, isLightBg);
    const cardTop = isWide ? 98 : 132;
    const cardX = padX;
    const cardW = W - padX * 2;
    const cardH = Math.max(220, footerTop - cardTop - 20);
    const cardSurface = isLightBg ? '#FFFFFF' : '#1E232B';
    const cardLight = isLightHex(cardSurface);

    if (showCardBox) {
      ctx.save();
      ctx.shadowColor = 'rgba(0, 0, 0, 0.16)';
      ctx.shadowBlur = 32;
      ctx.shadowOffsetY = 10;
      ctx.fillStyle = cardSurface;
      roundRect(ctx, cardX, cardYOr(cardTop), cardW, cardH, 24);
      ctx.fill();
      ctx.shadowColor = 'transparent';
      ctx.strokeStyle = cardLight ? 'rgba(20, 24, 28, 0.08)' : 'rgba(255, 255, 255, 0.10)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.restore();
    }

    function cardYOr(v: number) {
      return v;
    }

    const portraitR = isWide ? 74 : isTall ? 102 : 92;
    const portraitCx = cardX + cardW - portraitR - 24;
    const portraitCy = cardTop + (isWide ? 24 : 18);

    // Subtle decorative quotation marks inside card
    if (showAccents) {
      ctx.save();
      ctx.fillStyle = hexToRgba(s.accentColor, 0.22);
      ctx.font = `900 ${isWide ? 110 : 140}px Georgia, "Noto Serif Bengali", serif`;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillText('“', cardX + 26, cardTop + 12);
      ctx.fillStyle = hexToRgba(s.accentColor, 0.16);
      ctx.textAlign = 'right';
      ctx.fillText('”', cardX + cardW - 26, cardTop + cardH - (isWide ? 96 : 120));
      ctx.restore();
    }

    // Reserve space away from top-right portrait overlap
    const textX = cardX + 38;
    const textStartY = cardTop + (isWide ? 64 : 88);
    const speakerBoxH = 66;
    const quoteMaxH = Math.max(100, cardTop + cardH - textStartY - speakerBoxH - 22);
    const quoteMaxW = Math.max(240, cardW - 76 - (portraitR * 1.15));

    drawEditorialTypography(ctx, rc, {
      x: textX,
      y: textStartY,
      maxW: quoteMaxW,
      maxH: quoteMaxH,
      align: getResolvedAlign(s, 'left'),
      isLightBg: cardLight,
      overrideTextColor: cardLight ? '#14171C' : '#F4F3EE',
      overrideSubhead: '',
    });

    // Speaker attribution + dark badge pill at bottom of card
    const spY = cardTop + cardH - speakerBoxH - 18;
    if (showFooterBar) {
      ctx.fillStyle = hexToRgba(s.accentColor, 0.35);
      ctx.fillRect(textX, spY, 72, 3);
    }

    const spName = (s.subhead || '').trim() || (s.cardLang === 'en' ? 'Guest Columnist' : 'বিশেষজ্ঞ মতামত');
    if (isElementActive(s, 'subhead')) {
      const subSt = getTextElementStyle(s, 'subhead');
      const spFs = Math.max(16, Math.min(34, Number(subSt.size) || 23));
      ctx.save();
      ctx.font = buildCanvasFontString(s, 'subhead', spFs);
      ctx.fillStyle =
        subSt.color && subSt.color !== 'auto'
          ? subSt.color
          : cardLight
            ? '#16181C'
            : '#F3F4F6';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      const lines = wrapPlainLines(ctx, spName, cardW - 100).slice(0, 1);
      if (lines[0]) ctx.fillText(lines[0], textX, spY + 12);
      interactiveBoxes.subhead = {
        x: textX - 4,
        y: spY + 8,
        w: cardW - 100,
        h: spFs + 14,
        label: 'বক্তার নাম / উপ-শিরোনাম',
      };
      ctx.restore();
    }

    if (isElementActive(s, 'breakingBadge') && (s.breakingBadgeText || '').trim()) {
      const roleTxt = s.breakingBadgeText.replace(/^●\s*/, '').trim();
      ctx.save();
      ctx.font = `700 17px ${getUiBodyFontStack(s)}`;
      const rw = Math.min(320, ctx.measureText(roleTxt).width + 26);
      const rh = 30;
      const rx = cardX + cardW - rw - 28;
      const ry = spY + 12;
      ctx.fillStyle = cardLight ? '#16181C' : s.accentColor;
      roundRect(ctx, rx, ry, rw, rh, 15);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(truncateText(ctx, roleTxt, rw - 16), rx + rw / 2, ry + rh / 2 + 1);
      interactiveBoxes.breakingBadge = { x: rx, y: ry, w: rw, h: rh, label: 'পদবি / ব্যাজ' };
      ctx.restore();
    }

    if (showAccents && isElementActive(s, 'socialHandle')) {
      drawSocialIconsRow(ctx, padX, bottomRowY - 30, hexToRgba(s.accentColor, 0.16), s.accentColor, 4);
    }

    // Draw overlapping circular portrait last so it sits cleanly above the card corner
    drawCircularOrShapedPhoto(
      ctx,
      rc,
      portraitCx,
      portraitCy,
      portraitR,
      portraitR,
      7,
      cardSurface,
      false
    );

    return {
      handled: true,
      photoRect: {
        x: portraitCx - portraitR,
        y: portraitCy - portraitR,
        w: portraitR * 2,
        h: portraitR * 2,
      },
      seamY: null,
    };
  }

  /* --------------------------------------------------------------------------
     5. nr_quote_split_editorial — 45/55 Vertical Split + Feathered Blend Edge
     -------------------------------------------------------------------------- */
  if (tpl === 'nr_quote_split_editorial') {
    const leftW = Math.round(W * (isTall ? 0.42 : 0.45));
    const photoRect = { x: 0, y: 0, w: leftW, h: deckBottom };

    drawPhotoArea(ctx, rc, 0, 0, leftW + 24, deckBottom, 0);

    // Smooth horizontal gradient feather blending portrait seamlessly into right matte panel
    const featherW = Math.round(leftW * 0.34);
    const featherGrad = ctx.createLinearGradient(leftW - featherW, 0, leftW + 4, 0);
    featherGrad.addColorStop(0, hexToRgba(s.bgColor, 0));
    featherGrad.addColorStop(0.65, hexToRgba(s.bgColor, 0.65));
    featherGrad.addColorStop(1, s.bgColor);
    ctx.fillStyle = featherGrad;
    ctx.fillRect(leftW - featherW, 0, featherW + 6, deckBottom);

    ctx.fillStyle = s.bgColor;
    ctx.fillRect(leftW, 0, W - leftW, deckBottom);
    overlayPaperGrain(ctx, s, leftW, 0, W - leftW, deckBottom);

    if (showHeader && s.showTopBorder) {
      ctx.fillStyle = s.accentColor;
      ctx.fillRect(leftW, 0, W - leftW, 5);
    }

    drawCreditAuto(22, deckBottom - 22);

    const rightPad = 36;
    const rightX = leftW + rightPad;
    const rightW = W - rightX - rightPad;

    if (isLogoAuto && isElementActive(s, 'logo')) {
      drawBrandLogo(ctx, rc, rightX, 34, 44, isLightBg, false, false);
    }

    if (showAccents) {
      ctx.save();
      ctx.fillStyle = hexToRgba(s.accentColor, 0.16);
      ctx.font = `900 ${isWide ? 140 : 180}px Georgia, "Noto Serif Bengali", serif`;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillText('“', rightX - 8, 92);
      ctx.restore();
    }

    const footerTop = drawEditorialFooter(ctx, rc, W, deckBottom, isLightBg);
    const kickerY = drawCategoryAndDateRow(ctx, rc, rightX, W, 128, isLightBg, false);

    drawEditorialTypography(ctx, rc, {
      x: rightX,
      y: kickerY + 10,
      maxW: rightW,
      maxH: Math.max(140, footerTop - kickerY - 26),
      align: getResolvedAlign(s, 'left'),
      isLightBg,
    });

    return { handled: true, photoRect, seamY: null };
  }

  /* --------------------------------------------------------------------------
     6. nr_breaking_broadcast_ticker — TV Chyron + Top Live Bar + Ticker Tape
     -------------------------------------------------------------------------- */
  if (tpl === 'nr_breaking_broadcast_ticker') {
    const topBarH = 68;
    const tickerH = showFooterBar ? 42 : 0;
    const padX = 38;
    overlayPaperGrain(ctx, s, 0, 0, W, deckBottom);

    // Top Broadcast Header Bar
    if (showHeader) {
      ctx.fillStyle = isLightBg ? '#13161B' : '#0B0E13';
      ctx.fillRect(0, 0, W, topBarH);
      ctx.fillStyle = s.accentColor;
      ctx.fillRect(0, topBarH - 4, W, 4);
    }

    // Crimson Breaking Ribbon + Live Dot
    if (isElementActive(s, 'breakingBadge')) {
      const bTxt = (s.breakingBadgeText || 'ব্রেকিং নিউজ').replace(/^●\s*/, '').trim();
      const bFs = Math.max(16, Math.min(28, Number(getTextElementStyle(s, 'breakingBadge').size) || 22));
      ctx.save();
      ctx.font = buildCanvasFontString(s, 'breakingBadge', bFs);
      const bW = Math.min(W * 0.48, ctx.measureText(bTxt).width + 64);
      ctx.fillStyle = s.accentColor;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(bW, 0);
      ctx.lineTo(bW - 18, topBarH - 4);
      ctx.lineTo(0, topBarH - 4);
      ctx.closePath();
      ctx.fill();

      // Pulsing dot
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(24, (topBarH - 4) / 2, 6, 0, Math.PI * 2);
      ctx.fill();

      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(truncateText(ctx, bTxt, bW - 56), 38, (topBarH - 4) / 2 + 1);
      interactiveBoxes.breakingBadge = { x: 0, y: 0, w: bW, h: topBarH, label: 'ব্রেকিং রিবন' };
      ctx.restore();
    }

    // Clock timestamp next to logo
    if (isElementActive(s, 'time') && (s.timeText || '').trim()) {
      ctx.save();
      ctx.font = `700 18px ${getUiBodyFontStack(s)}`;
      const tStr = s.timeText.trim();
      const tw = ctx.measureText(tStr).width;
      const tx = W - padX - (isElementActive(s, 'logo') ? 190 : 0) - tw - 12;
      ctx.fillStyle = '#FACC15';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(tStr, Math.max(W * 0.45, tx), (topBarH - 4) / 2 + 1);
      interactiveBoxes.time = { x: Math.max(W * 0.45, tx) - 4, y: 14, w: tw + 8, h: 36, label: 'সময়' };
      ctx.restore();
    }

    if (isLogoAuto && isElementActive(s, 'logo')) {
      drawBrandLogo(ctx, rc, W - padX, 13, 38, false, true, false);
    }

    // Bottom Ticker Tape Bar
    const contentBottom = deckBottom - tickerH;
    if (tickerH > 0) {
      ctx.save();
      ctx.fillStyle = s.accentColor;
      ctx.fillRect(0, contentBottom, W, tickerH);
      ctx.fillStyle = '#111419';
      ctx.fillRect(0, contentBottom, 136, tickerH);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = `800 17px ${getUiBodyFontStack(s)}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(s.cardLang === 'en' ? 'LIVE WIRE' : 'নিউজ টিকার', 68, contentBottom + tickerH / 2 + 1);

      const tapeItems = [
        s.domainText || 'elakalens.com',
        s.socialHandleText || '@elakalens',
        dateText,
        s.footerCta || 'বিস্তারিত কমেন্টে',
      ]
        .filter(Boolean)
        .join('   ◆   ');
      ctx.font = `600 17px ${getUiBodyFontStack(s)}`;
      ctx.textAlign = 'left';
      ctx.fillStyle = isLightHex(s.accentColor) ? '#141619' : '#FFFFFF';
      ctx.fillText(truncateText(ctx, tapeItems, W - 166), 152, contentBottom + tickerH / 2 + 1);
      ctx.restore();
    }

    const chyronH = isWide ? 190 : isTall ? 340 : 255;
    const photoTop = topBarH + 18;
    const photoH = Math.max(190, contentBottom - photoTop - chyronH - 26);
    const photoRect = { x: padX, y: photoTop, w: W - padX * 2, h: photoH };

    if (showFrame) {
      ctx.fillStyle = isLightBg ? '#FFFFFF' : '#1F252E';
      roundRect(ctx, photoRect.x - 4, photoRect.y - 4, photoRect.w + 8, photoRect.h + 8, 12);
      ctx.fill();
    }
    drawPhotoArea(ctx, rc, photoRect.x, photoRect.y, photoRect.w, photoRect.h, 8);
    if (isElementActive(s, 'category') && s.categoryPosMode !== 'custom') {
      drawCategoryBadgeAt(ctx, rc, photoRect.x + 16, photoRect.y + 16, false);
    }
    drawCreditAuto(photoRect.x + 14, photoRect.y + photoRect.h - 12);

    // Lower-Third Broadcast Chyron Box
    const chyronY = photoTop + photoH + 16;
    const chyronSurface = isLightBg ? '#FFFFFF' : '#181C24';
    const chyronLight = isLightHex(chyronSurface);

    if (showCardBox) {
      ctx.save();
      ctx.fillStyle = chyronSurface;
      roundRect(ctx, padX, chyronY, W - padX * 2, chyronH - 8, 12);
      ctx.fill();
      ctx.strokeStyle = hexToRgba(s.accentColor, 0.5);
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = s.accentColor;
      roundRect(ctx, padX, chyronY, 12, chyronH - 8, 6);
      ctx.fill();
      ctx.restore();
    }

    drawEditorialTypography(ctx, rc, {
      x: padX + 26,
      y: chyronY + 14,
      maxW: W - padX * 2 - 44,
      maxH: Math.max(100, chyronH - 36),
      align: getResolvedAlign(s, 'left'),
      isLightBg: chyronLight,
      overrideTextColor: chyronLight ? '#111827' : '#FFFFFF',
    });

    return { handled: true, photoRect, seamY: chyronY };
  }

  /* --------------------------------------------------------------------------
     7. nr_data_table_brief — Economy / Jobs / Stats Structured Data Table Card
     -------------------------------------------------------------------------- */
  if (tpl === 'nr_data_table_brief') {
    const padX = 48;
    overlayPaperGrain(ctx, s, 0, 0, W, deckBottom);

    if (showHeader && s.showTopBorder) {
      ctx.fillStyle = s.accentColor;
      ctx.fillRect(0, 0, W, 6);
    }

    if (isLogoAuto && isElementActive(s, 'logo')) {
      drawBrandLogo(ctx, rc, padX, 26, 44, isLightBg, false, false);
    }

    const catRowY = 30;
    if (isElementActive(s, 'category') && s.categoryPosMode !== 'custom') {
      drawCategoryBadgeAt(ctx, rc, W - padX - 170, catRowY, isLightBg);
    }
    if (isElementActive(s, 'date') && dateText && s.datePosition === 'above_headline') {
      drawBorderlessDateBadge(ctx, rc, W - padX - 185, catRowY + 4, 'right', false, isLightBg, true);
    }

    const footerTop = drawEditorialFooter(ctx, rc, W, deckBottom, isLightBg);
    const topContentY = 94;
    const hasThumb = isElementActive(s, 'photo');
    const thumbW = hasThumb ? (isWide ? 280 : 250) : 0;
    const thumbH = hasThumb ? (isWide ? 185 : 196) : 0;
    const thumbX = W - padX - thumbW;
    const photoRect = { x: thumbX, y: topContentY + 6, w: thumbW, h: thumbH };

    if (hasThumb) {
      if (showFrame) {
        ctx.fillStyle = hexToRgba(s.accentColor, 0.14);
        roundRect(ctx, thumbX - 4, photoRect.y - 4, thumbW + 8, thumbH + 8, 16);
        ctx.fill();
      }
      drawPhotoArea(ctx, rc, thumbX, photoRect.y, thumbW, thumbH, 12);
    }

    const hlMaxW = hasThumb ? W - padX * 2 - thumbW - 26 : W - padX * 2;
    const hlHeight = Math.max(175, thumbH + 10);
    drawEditorialTypography(ctx, rc, {
      x: padX,
      y: topContentY,
      maxW: hlMaxW,
      maxH: hlHeight,
      align: getResolvedAlign(s, 'left'),
      isLightBg,
    });

    // Structured Info Table from s.infoRows
    const rows = resolveRows(s.infoRows);
    const tableTop = topContentY + hlHeight + 18;
    const tableW = W - padX * 2;
    const availH = Math.max(130, footerTop - tableTop - 14);
    const rowH = Math.max(46, Math.min(82, Math.floor(availH / rows.length)));
    const tableH = rowH * rows.length;
    const cardSurface = isLightBg ? '#FFFFFF' : '#1E232B';
    const cardLight = isLightHex(cardSurface);

    ctx.save();
    if (showCardBox) {
      ctx.shadowColor = 'rgba(0,0,0,0.08)';
      ctx.shadowBlur = 18;
      ctx.shadowOffsetY = 4;
      ctx.fillStyle = cardSurface;
      roundRect(ctx, padX, tableTop, tableW, tableH, 14);
      ctx.fill();
      ctx.shadowColor = 'transparent';
    }

    ctx.strokeStyle = cardLight ? 'rgba(20, 24, 28, 0.14)' : 'rgba(255, 255, 255, 0.14)';
    ctx.lineWidth = 1.5;
    roundRect(ctx, padX, tableTop, tableW, tableH, 14);
    ctx.stroke();

    const colSplitX = padX + Math.round(tableW * 0.42);
    ctx.beginPath();
    ctx.moveTo(colSplitX, tableTop);
    ctx.lineTo(colSplitX, tableTop + tableH);
    ctx.stroke();

    rows.forEach((row, idx) => {
      const ry = tableTop + idx * rowH;
      if (idx % 2 === 1) {
        ctx.fillStyle = cardLight ? 'rgba(20, 24, 28, 0.035)' : 'rgba(255, 255, 255, 0.04)';
        ctx.fillRect(padX + 1, ry + 1, tableW - 2, rowH - 2);
      }
      if (idx > 0) {
        ctx.strokeStyle = cardLight ? 'rgba(20, 24, 28, 0.10)' : 'rgba(255, 255, 255, 0.10)';
        ctx.beginPath();
        ctx.moveTo(padX, ry);
        ctx.lineTo(padX + tableW, ry);
        ctx.stroke();
      }

      const fontSz = rowH < 56 ? 19 : 23;
      ctx.font = `600 ${fontSz}px ${getUiBodyFontStack(s)}`;
      ctx.fillStyle = cardLight ? 'rgba(22, 24, 28, 0.72)' : 'rgba(241, 240, 236, 0.76)';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(truncateText(ctx, row.label, colSplitX - padX - 32), padX + 20, ry + rowH / 2 + 1);

      ctx.font = `800 ${fontSz}px ${getUiBodyFontStack(s)}`;
      ctx.fillStyle = idx === rows.length - 1 ? s.accentColor : cardLight ? '#141619' : '#FFFFFF';
      ctx.fillText(
        truncateText(ctx, row.value, padX + tableW - colSplitX - 32),
        colSplitX + 20,
        ry + rowH / 2 + 1
      );
    });
    ctx.restore();

    return { handled: true, photoRect, seamY: tableTop };
  }

  /* --------------------------------------------------------------------------
     8. nr_sports_scoreboard_card — Sports Action Photo + Diagonal Slash + Scorecard
     -------------------------------------------------------------------------- */
  if (tpl === 'nr_sports_scoreboard_card') {
    const padX = 48;
    const photoH = Math.round(deckBottom * (isWide ? 0.42 : 0.45));
    const photoRect = { x: 0, y: 0, w: W, h: photoH };
    const slashH = 44;

    drawPhotoArea(ctx, rc, 0, 0, W, photoH + 16, 0);
    if (isLogoAuto && isElementActive(s, 'logo')) {
      drawBrandLogo(ctx, rc, padX, 24, 44, false, false, true);
    }
    if (isElementActive(s, 'category') && s.categoryPosMode !== 'custom') {
      drawCategoryBadgeAt(ctx, rc, W - padX - 160, 26, false);
    }
    drawCreditAuto(padX, photoH - slashH - 8);

    // Dramatic diagonal sports slash across the photo bottom seam
    ctx.save();
    if (showAccents) {
      ctx.fillStyle = s.accentColor;
      ctx.beginPath();
      ctx.moveTo(0, photoH - slashH);
      ctx.lineTo(W, photoH - slashH - 36);
      ctx.lineTo(W, photoH + 14);
      ctx.lineTo(0, photoH + 14);
      ctx.closePath();
      ctx.fill();
    }

    ctx.fillStyle = s.bgColor;
    ctx.beginPath();
    ctx.moveTo(0, photoH - 6);
    ctx.lineTo(W, photoH - 38);
    ctx.lineTo(W, deckBottom);
    ctx.lineTo(0, deckBottom);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    overlayPaperGrain(ctx, s, 0, photoH - 10, W, deckBottom - photoH + 10);

    const footerTop = drawEditorialFooter(ctx, rc, W, deckBottom, isLightBg);
    const rows = resolveRows(s.infoRows).slice(0, 3);
    const scoreH = isWide ? 86 : 104;
    const scoreY = footerTop - scoreH - 14;

    // Condensed sports headline above scorecard tiles
    const hlTop = photoH + 8;
    drawEditorialTypography(ctx, rc, {
      x: padX,
      y: hlTop,
      maxW: W - padX * 2,
      maxH: Math.max(100, scoreY - hlTop - 14),
      align: getResolvedAlign(s, 'left'),
      isLightBg,
    });

    // Structured Scorecard / Stat Tiles Box
    const gap = 14;
    const tileW = Math.floor((W - padX * 2 - gap * (rows.length - 1)) / Math.max(1, rows.length));
    const tileSurface = isLightBg ? '#FFFFFF' : '#1E232B';
    const tileLight = isLightHex(tileSurface);

    ctx.save();
    rows.forEach((row, idx) => {
      const tx = padX + idx * (tileW + gap);
      ctx.fillStyle = tileSurface;
      roundRect(ctx, tx, scoreY, tileW, scoreH, 12);
      ctx.fill();
      ctx.strokeStyle = hexToRgba(s.accentColor, 0.35);
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.fillStyle = s.accentColor;
      roundRect(ctx, tx, scoreY, tileW, 6, 4);
      ctx.fill();

      ctx.font = `600 17px ${getUiBodyFontStack(s)}`;
      ctx.fillStyle = tileLight ? 'rgba(22, 24, 28, 0.65)' : 'rgba(241, 240, 236, 0.72)';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      ctx.fillText(truncateText(ctx, row.label, tileW - 20), tx + tileW / 2, scoreY + 18);

      ctx.font = `800 ${isWide ? 21 : 25}px ${getUiBodyFontStack(s)}`;
      ctx.fillStyle = tileLight ? '#141619' : '#FFFFFF';
      ctx.fillText(truncateText(ctx, row.value, tileW - 20), tx + tileW / 2, scoreY + 48);
    });
    ctx.restore();

    return { handled: true, photoRect, seamY: photoH };
  }

  /* --------------------------------------------------------------------------
     9. nr_split_interview_faceoff — Edge-to-Edge 50/50 Vertical Faceoff Split
     -------------------------------------------------------------------------- */
  if (tpl === 'nr_split_interview_faceoff') {
    const midX = Math.round(W * 0.5);
    const photoRect = { x: 0, y: 0, w: midX, h: deckBottom };

    drawPhotoArea(ctx, rc, 0, 0, midX, deckBottom, 0);

    // Subtle bottom scrim on photo column for guest/credit pill
    const pScrim = ctx.createLinearGradient(0, deckBottom * 0.72, 0, deckBottom);
    pScrim.addColorStop(0, 'rgba(10, 12, 16, 0)');
    pScrim.addColorStop(1, 'rgba(10, 12, 16, 0.84)');
    ctx.fillStyle = pScrim;
    ctx.fillRect(0, deckBottom * 0.72, midX, deckBottom * 0.28);
    drawCreditAuto(24, deckBottom - 26);

    // Right Matte Column
    ctx.fillStyle = s.bgColor;
    ctx.fillRect(midX, 0, W - midX, deckBottom);
    overlayPaperGrain(ctx, s, midX, 0, W - midX, deckBottom);

    // Vertical Accent Divider Line + Center Emblem
    if (showAccents) {
      ctx.fillStyle = s.accentColor;
      ctx.fillRect(midX - 3, 0, 6, deckBottom);
      const diaY = Math.round(deckBottom * 0.5);
      ctx.save();
      ctx.translate(midX, diaY);
      ctx.rotate(Math.PI / 4);
      ctx.fillStyle = s.bgColor;
      ctx.fillRect(-14, -14, 28, 28);
      ctx.strokeStyle = s.accentColor;
      ctx.lineWidth = 3;
      ctx.strokeRect(-14, -14, 28, 28);
      ctx.restore();
    }

    const rPad = 34;
    const rx = midX + rPad;
    const rw = W - rx - rPad;

    if (isLogoAuto && isElementActive(s, 'logo')) {
      drawBrandLogo(ctx, rc, rx, 36, 44, isLightBg, false, false);
    }

    const footerTop = drawEditorialFooter(ctx, rc, W, deckBottom, isLightBg);
    const textTop = drawCategoryAndDateRow(ctx, rc, rx, W, 114, isLightBg, false);

    drawEditorialTypography(ctx, rc, {
      x: rx,
      y: textTop,
      maxW: rw,
      maxH: Math.max(150, footerTop - textTop - 16),
      align: getResolvedAlign(s, 'left'),
      isLightBg,
    });

    return { handled: true, photoRect, seamY: null };
  }

  /* --------------------------------------------------------------------------
     10. nr_broadsheet_newspaper — Authentic Front-Page Newspaper Broadsheet
     -------------------------------------------------------------------------- */
  if (tpl === 'nr_broadsheet_newspaper') {
    const padX = 48;
    overlayPaperGrain(ctx, s, 0, 0, W, deckBottom);

    // Top Double-Hairline Masthead Bar
    const mastTop = 22;
    const mastH = 74;
    ctx.save();
    ctx.strokeStyle = isLightBg ? 'rgba(20, 24, 28, 0.80)' : 'rgba(241, 240, 236, 0.78)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(padX, mastTop + mastH);
    ctx.lineTo(W - padX, mastTop + mastH);
    ctx.stroke();

    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(padX, mastTop + mastH + 5);
    ctx.lineTo(W - padX, mastTop + mastH + 5);
    ctx.stroke();
    ctx.restore();

    if (isElementActive(s, 'date') && dateText) {
      drawBorderlessDateBadge(ctx, rc, padX, mastTop + 18, 'left', false, isLightBg, true);
    }

    if (isLogoAuto && isElementActive(s, 'logo')) {
      drawBrandLogo(ctx, rc, W / 2 - 115, mastTop + 10, 48, isLightBg, false, false);
    }

    if (isElementActive(s, 'category') && s.categoryPosMode !== 'custom') {
      drawCategoryBadgeAt(ctx, rc, W - padX - 150, mastTop + 18, isLightBg);
    }

    // Large Full-Width Editorial Headline ABOVE Photo
    const hlTop = mastTop + mastH + 22;
    const footerTop = drawEditorialFooter(ctx, rc, W, deckBottom, isLightBg);
    const availH = footerTop - hlTop;
    const hlZoneH = Math.round(availH * (isWide ? 0.40 : 0.35));

    drawEditorialTypography(ctx, rc, {
      x: padX,
      y: hlTop,
      maxW: W - padX * 2,
      maxH: hlZoneH,
      align: getResolvedAlign(s, 'left'),
      isLightBg,
    });

    // Crisp 1px-bordered Newspaper Photo Below + Dedicated Caption Strip
    const photoTop = hlTop + hlZoneH + 14;
    const captionH = isElementActive(s, 'credit') && (s.creditText || '').trim() ? 32 : 0;
    const photoH = Math.max(170, footerTop - photoTop - captionH - 16);
    const photoRect = { x: padX, y: photoTop, w: W - padX * 2, h: photoH };

    drawPhotoArea(ctx, rc, photoRect.x, photoRect.y, photoRect.w, photoRect.h, 0);
    if (showFrame) {
      ctx.save();
      ctx.strokeStyle = isLightBg ? 'rgba(20, 24, 28, 0.35)' : 'rgba(241, 240, 236, 0.32)';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(photoRect.x, photoRect.y, photoRect.w, photoRect.h);
      ctx.restore();
    }

    if (captionH > 0) {
      ctx.save();
      ctx.font = `500 16px ${getUiBodyFontStack(s)}`;
      ctx.fillStyle = isLightBg ? 'rgba(22, 24, 28, 0.68)' : 'rgba(241, 240, 236, 0.72)';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillText(
        truncateText(ctx, `ছবি: ${s.creditText.trim()}`, photoRect.w),
        padX,
        photoTop + photoH + 8
      );
      interactiveBoxes.credit = {
        x: padX,
        y: photoTop + photoH + 4,
        w: 240,
        h: 26,
        label: 'ছবির সূত্র',
      };
      ctx.restore();
    }

    return { handled: true, photoRect, seamY: photoTop };
  }

  /* --------------------------------------------------------------------------
     11. nr_video_reels_frame — Theatre Video Player + Timeline Scrubber + Deck
     -------------------------------------------------------------------------- */
  if (tpl === 'nr_video_reels_frame') {
    const padX = 48;
    const darkStage = !s.proCleanBgMode;
    const stageSurface = darkStage ? '#0D1015' : s.bgColor;
    const stageLight = isLightHex(stageSurface);

    ctx.fillStyle = stageSurface;
    ctx.fillRect(0, 0, W, deckBottom);
    overlayPaperGrain(ctx, s, 0, 0, W, deckBottom);

    if (isLogoAuto && isElementActive(s, 'logo')) {
      drawBrandLogo(ctx, rc, padX, 24, 44, stageLight, false, false);
    }

    // Duration / Video Report Badge at Top Right
    if (isElementActive(s, 'breakingBadge')) {
      const bTxt = (s.breakingBadgeText || '▶ ভিডিও প্রতিবেদন').trim();
      ctx.save();
      ctx.font = `700 18px ${getUiBodyFontStack(s)}`;
      const bw = Math.min(280, ctx.measureText(bTxt).width + 32);
      const bx = W - padX - bw;
      ctx.fillStyle = s.accentColor;
      roundRect(ctx, bx, 28, bw, 34, 17);
      ctx.fill();
      ctx.fillStyle = isLightHex(s.accentColor) ? '#141619' : '#FFFFFF';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(truncateText(ctx, bTxt, bw - 16), bx + bw / 2, 46);
      interactiveBoxes.breakingBadge = { x: bx, y: 28, w: bw, h: 34, label: 'ভিডিও ব্যাজ' };
      ctx.restore();
    }

    const footerTop = drawEditorialFooter(
      ctx,
      rc,
      W,
      deckBottom,
      stageLight,
      stageLight ? s.textColor : '#F5F4F0'
    );
    const playerY = 82;
    const playerH = Math.round((footerTop - playerY) * (isWide ? 0.56 : 0.54));
    const photoRect = { x: padX, y: playerY, w: W - padX * 2, h: playerH };

    drawPhotoArea(ctx, rc, photoRect.x, photoRect.y, photoRect.w, photoRect.h, 16);

    // Cinema Bottom Timeline Scrubber + Glass Play Button
    if (showFrame) {
      ctx.save();
      const box = resolvePhotoBox(s, photoRect.x, photoRect.y, photoRect.w, photoRect.h, 16);
      const cx = box.x + box.w / 2;
      const cy = box.y + box.h / 2;
      const playR = Math.min(48, Math.round(Math.min(box.w, box.h) * 0.14));

      ctx.fillStyle = 'rgba(12, 15, 20, 0.56)';
      ctx.beginPath();
      ctx.arc(cx, cy, playR, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.88)';
      ctx.lineWidth = 3;
      ctx.stroke();

      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.moveTo(cx - playR * 0.24, cy - playR * 0.36);
      ctx.lineTo(cx + playR * 0.44, cy);
      ctx.lineTo(cx - playR * 0.24, cy + playR * 0.36);
      ctx.closePath();
      ctx.fill();

      // Timeline scrubber bar
      const scrubPad = 24;
      const scrubY = box.y + box.h - 24;
      const scrubW = box.w - scrubPad * 2;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.28)';
      roundRect(ctx, box.x + scrubPad, scrubY, scrubW, 5, 2.5);
      ctx.fill();
      ctx.fillStyle = s.accentColor;
      roundRect(ctx, box.x + scrubPad, scrubY, scrubW * 0.44, 5, 2.5);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(box.x + scrubPad + scrubW * 0.44, scrubY + 2.5, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    if (isElementActive(s, 'time') && (s.timeText || '').trim()) {
      ctx.save();
      const dur = s.timeText.trim();
      ctx.font = `700 15px Inter, sans-serif`;
      const dw = ctx.measureText(dur).width + 18;
      const dx = photoRect.x + photoRect.w - dw - 16;
      const dy = photoRect.y + photoRect.h - 56;
      ctx.fillStyle = 'rgba(10, 12, 16, 0.78)';
      roundRect(ctx, dx, dy, dw, 26, 6);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(dur, dx + dw / 2, dy + 14);
      interactiveBoxes.time = { x: dx, y: dy, w: dw, h: 26, label: 'সময়' };
      ctx.restore();
    }

    const deckTop = playerY + playerH + 18;
    const catTop = drawCategoryAndDateRow(ctx, rc, padX, W, deckTop, stageLight, false);
    drawEditorialTypography(ctx, rc, {
      x: padX,
      y: catTop,
      maxW: W - padX * 2,
      maxH: Math.max(95, footerTop - catTop - 10),
      align: getResolvedAlign(s, 'left'),
      isLightBg: stageLight,
      overrideTextColor: stageLight ? s.textColor : '#FFFFFF',
      overrideSubColor: stageLight ? undefined : 'rgba(229, 231, 235, 0.80)',
    });

    return { handled: true, photoRect, seamY: playerY + playerH };
  }

  /* --------------------------------------------------------------------------
     12. nr_ornamental_literature — Book Margin Frame + Medallion + Floral Rule
     -------------------------------------------------------------------------- */
  if (tpl === 'nr_ornamental_literature') {
    const padX = 64;
    overlayPaperGrain(ctx, s, 0, 0, W, deckBottom);

    // Double Hairline Book Margin Frame + Geometric Corner Flourishes
    if (showFrame) {
      const m1 = 26;
      const m2 = 34;
      ctx.save();
      ctx.strokeStyle = hexToRgba(s.accentColor, 0.55);
      ctx.lineWidth = 1.8;
      ctx.strokeRect(m1, m1, W - m1 * 2, deckBottom - m1 * 2);

      ctx.strokeStyle = hexToRgba(s.accentColor, 0.28);
      ctx.lineWidth = 1;
      ctx.strokeRect(m2, m2, W - m2 * 2, deckBottom - m2 * 2);

      if (showAccents) {
        const corners = [
          [m1, m1],
          [W - m1, m1],
          [m1, deckBottom - m1],
          [W - m1, deckBottom - m1],
        ];
        corners.forEach(([cx, cy]) => {
          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate(Math.PI / 4);
          ctx.fillStyle = s.accentColor;
          ctx.fillRect(-5, -5, 10, 10);
          ctx.restore();
        });
      }
      ctx.restore();
    }

    if (isLogoAuto && isElementActive(s, 'logo')) {
      drawBrandLogo(ctx, rc, W / 2 - 105, 48, 40, isLightBg, false, false);
    }

    const footerTop = drawEditorialFooter(ctx, rc, W, deckBottom, isLightBg);
    let curY = 104;

    curY = drawCategoryAndDateRow(ctx, rc, padX, W, curY, isLightBg, true);

    const hasPhoto = isElementActive(s, 'photo');
    let photoRect = { x: padX, y: curY, w: W - padX * 2, h: 120 };
    if (hasPhoto) {
      const medRx = isWide ? 115 : 138;
      const medRy = isWide ? 78 : 102;
      const medCx = W / 2;
      const medCy = curY + medRy + 8;
      drawCircularOrShapedPhoto(ctx, rc, medCx, medCy, medRx, medRy, 4, s.accentColor, false);
      photoRect = {
        x: medCx - medRx,
        y: medCy - medRy,
        w: medRx * 2,
        h: medRy * 2,
      };
      curY = medCy + medRy + 26;
    }

    // Centered Diamond / Floral Divider Rule
    if (showAccents) {
      ctx.save();
      const ruleW = Math.min(260, W * 0.34);
      ctx.strokeStyle = hexToRgba(s.accentColor, 0.45);
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(W / 2 - ruleW / 2, curY);
      ctx.lineTo(W / 2 - 14, curY);
      ctx.moveTo(W / 2 + 14, curY);
      ctx.lineTo(W / 2 + ruleW / 2, curY);
      ctx.stroke();

      ctx.translate(W / 2, curY);
      ctx.rotate(Math.PI / 4);
      ctx.fillStyle = s.accentColor;
      ctx.fillRect(-5, -5, 10, 10);
      ctx.restore();
      curY += 22;
    }

    drawEditorialTypography(ctx, rc, {
      x: padX,
      y: curY,
      maxW: W - padX * 2,
      maxH: Math.max(120, footerTop - curY - 14),
      align: getResolvedAlign(s, 'center'),
      isLightBg,
    });

    return { handled: true, photoRect, seamY: null };
  }

  /* --------------------------------------------------------------------------
     13. nr_photo_first_split — Photo-First Split (Pinterest pattern 1+2+3)
     Photo fills the top ~58%, a solid headline deck sits below it, and the
     category badge straddles the seam between the two — the card reads
     photo-first on a Facebook feed instead of card-first.
     -------------------------------------------------------------------------- */
  if (tpl === 'nr_photo_first_split') {
    const padX = isWide ? 44 : 48;
    const photoH = Math.round(deckBottom * (isWide ? 0.52 : 0.58));
    const photoRect = { x: 0, y: 0, w: W, h: photoH };
    drawPhotoArea(ctx, rc, 0, 0, W, photoH, 0);

    const topScrim = ctx.createLinearGradient(0, 0, 0, 120);
    topScrim.addColorStop(0, 'rgba(10, 12, 16, 0.55)');
    topScrim.addColorStop(1, 'rgba(10, 12, 16, 0)');
    ctx.fillStyle = topScrim;
    ctx.fillRect(0, 0, W, 120);

    if (isLogoAuto && isElementActive(s, 'logo')) {
      const logoRight = s.logoPos === 'right';
      drawBrandLogo(ctx, rc, logoRight ? W - padX : padX, 26, 44, false, logoRight, true);
    }

    if (isElementActive(s, 'date') && dateText && s.datePosition === 'above_headline') {
      drawBorderlessDateBadge(ctx, rc, W - padX, 30, 'right', true, false, false);
    }
    drawCreditAuto(padX, photoH - 16);

    // Solid headline deck below the photo (not a floating card).
    ctx.fillStyle = s.bgColor;
    ctx.fillRect(0, photoH, W, deckBottom - photoH);
    overlayPaperGrain(ctx, s, 0, photoH, W, deckBottom - photoH);

    const footerTop = drawEditorialFooter(ctx, rc, W, deckBottom, isLightBg);

    // Category badge straddling the photo/deck seam, bottom-left.
    if (isElementActive(s, 'category') && s.categoryPosMode !== 'custom' && (s.category || '').trim()) {
      drawCategoryBadgeAt(ctx, rc, padX, photoH - 18, isLightBg);
    }

    // Short accent rule, then the headline pinned to the top of its deck.
    if (showAccents) {
      ctx.fillStyle = s.accentColor;
      ctx.fillRect(padX, photoH + 42, 72, 4);
    }
    const textTop = photoH + 62;
    drawEditorialTypography(ctx, rc, {
      x: padX,
      y: textTop,
      maxW: W - padX * 2,
      maxH: Math.max(110, footerTop - textTop - 10),
      align: getResolvedAlign(s, 'left'),
      isLightBg,
      anchor: 'top',
    });

    return { handled: true, photoRect, seamY: photoH };
  }

  /* --------------------------------------------------------------------------
     14. nr_magazine_stack — Magazine Stack (Pinterest pattern 5+8, 9:16)
     Full-bleed portrait photo, centred masthead on top, headline sitting in
     the lower third on a dark scrim. Built for Reels / Shorts covers and
     tall feature cards — not a shrunken front page.
     -------------------------------------------------------------------------- */
  if (tpl === 'nr_magazine_stack') {
    const padX = 48;
    const photoRect = { x: 0, y: 0, w: W, h: deckBottom };
    drawPhotoArea(ctx, rc, 0, 0, W, deckBottom, 0);

    const topScrim = ctx.createLinearGradient(0, 0, 0, deckBottom * 0.22);
    topScrim.addColorStop(0, 'rgba(10, 12, 16, 0.62)');
    topScrim.addColorStop(1, 'rgba(10, 12, 16, 0)');
    ctx.fillStyle = topScrim;
    ctx.fillRect(0, 0, W, deckBottom * 0.22);

    const botScrim = ctx.createLinearGradient(0, deckBottom * 0.38, 0, deckBottom);
    botScrim.addColorStop(0, 'rgba(10, 12, 16, 0)');
    botScrim.addColorStop(0.5, 'rgba(10, 12, 16, 0.62)');
    botScrim.addColorStop(1, 'rgba(10, 12, 16, 0.94)');
    ctx.fillStyle = botScrim;
    ctx.fillRect(0, deckBottom * 0.38, W, deckBottom * 0.62);

    if (isLogoAuto && isElementActive(s, 'logo')) {
      drawBrandLogo(ctx, rc, W / 2 - 108, 28, 44, false, false, true);
    }

    if (isElementActive(s, 'date') && dateText) {
      drawBorderlessDateBadge(ctx, rc, W / 2, 88, 'center', true, false, false);
    }

    if (isElementActive(s, 'category') && s.categoryPosMode !== 'custom' && (s.category || '').trim()) {
      drawCategoryBadgeAt(ctx, rc, padX, 132, false);
    }
    drawCreditAuto(padX, Math.round(deckBottom * 0.46));

    const footerTop = drawEditorialFooter(ctx, rc, W, deckBottom, false, '#F5F4F0');
    const textZoneTop = Math.round(deckBottom * (isWide ? 0.42 : 0.52));

    if (showAccents) {
      ctx.fillStyle = s.highlightColor && isLightHex(s.highlightColor) ? s.highlightColor : '#FACC15';
      ctx.fillRect(padX, textZoneTop - 24, 56, 4);
    }

    drawEditorialTypography(ctx, rc, {
      x: padX,
      y: textZoneTop,
      maxW: W - padX * 2,
      maxH: Math.max(120, footerTop - textZoneTop - 12),
      align: getResolvedAlign(s, 'left'),
      isLightBg: false,
      overrideTextColor: '#FFFFFF',
      overrideSubColor: 'rgba(243, 244, 246, 0.85)',
      overrideHighlightColor: isLightHex(s.highlightColor) ? s.highlightColor : '#FACC15',
    });

    return { handled: true, photoRect, seamY: null };
  }

  /* --------------------------------------------------------------------------
     15. nr_kicker_lead — Kicker-Led Editorial (Pinterest pattern 4+6)
     Generous white space, a plain-text kicker with a short accent rule, one
     huge headline pinned to the top of its zone, and the photo below it on a
     slightly offset accent edge — like a print laid down by hand, not a
     centred box floating in the middle of the card.
     -------------------------------------------------------------------------- */
  if (tpl === 'nr_kicker_lead') {
    const padX = isWide ? 56 : 52;
    overlayPaperGrain(ctx, s, 0, 0, W, deckBottom);

    if (showHeader && s.showTopBorder) {
      ctx.fillStyle = s.accentColor;
      ctx.fillRect(0, 0, W, 5);
    }

    if (isLogoAuto && isElementActive(s, 'logo')) {
      drawBrandLogo(ctx, rc, padX, 26, 44, isLightBg, false, false);
    }
    if (isElementActive(s, 'date') && dateText) {
      drawBorderlessDateBadge(ctx, rc, W - padX, 30, 'right', false, isLightBg, true);
    }

    const footerTop = drawEditorialFooter(ctx, rc, W, deckBottom, isLightBg);

    // Plain-text kicker (badgeShape 'none' on these presets) + short rule.
    if (isElementActive(s, 'category') && s.categoryPosMode !== 'custom' && (s.category || '').trim()) {
      drawCategoryBadgeAt(ctx, rc, padX, 96, isLightBg);
    }
    if (showAccents) {
      ctx.fillStyle = s.accentColor;
      ctx.fillRect(padX, 140, 64, 4);
    }

    const hlTop = 162;
    const hlZoneH = Math.round((footerTop - hlTop) * 0.3);
    drawEditorialTypography(ctx, rc, {
      x: padX,
      y: hlTop,
      maxW: W - padX * 2,
      maxH: Math.max(120, hlZoneH),
      align: getResolvedAlign(s, 'left'),
      isLightBg,
      anchor: 'top',
    });

    // Photo below the headline, on a slightly offset accent edge.
    const photoTop = hlTop + hlZoneH + 18;
    const captionH = isElementActive(s, 'credit') && (s.creditText || '').trim() ? 32 : 0;
    const photoH = Math.max(170, footerTop - photoTop - captionH - 16);
    const photoRect = { x: padX, y: photoTop, w: W - padX * 2, h: photoH };

    if (showFrame) {
      ctx.fillStyle = hexToRgba(s.accentColor, 0.9);
      ctx.fillRect(photoRect.x + 10, photoRect.y + 10, photoRect.w, photoRect.h);
    }
    drawPhotoArea(ctx, rc, photoRect.x, photoRect.y, photoRect.w, photoRect.h, 4);

    if (captionH > 0) {
      ctx.save();
      ctx.font = `500 16px ${getUiBodyFontStack(s)}`;
      ctx.fillStyle = isLightBg ? 'rgba(22, 24, 28, 0.68)' : 'rgba(241, 240, 236, 0.72)';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillText(
        truncateText(ctx, `ছবি: ${s.creditText.trim()}`, photoRect.w),
        padX,
        photoTop + photoH + 8
      );
      interactiveBoxes.credit = {
        x: padX,
        y: photoTop + photoH + 4,
        w: 240,
        h: 26,
        label: 'ছবির সূত্র',
      };
      ctx.restore();
    }

    return { handled: true, photoRect, seamY: photoTop };
  }

  return {
    handled: false,
    photoRect: { x: 0, y: 0, w: W, h: Math.round(deckBottom * 0.54) },
    seamY: null,
  };
}
