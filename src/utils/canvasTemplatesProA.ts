import {
  buildCanvasFontString,
  getActivePaletteMeta,
  getElOffset,
  getTextElementStyle,
  hexToRgba,
  isChromeLayerActive,
  isElementActive,
  isLightHex,
  resolvePhotoBox,
  roundRect,
  truncateText,
} from './canvasHelpers';
import {
  drawBrandLogo,
  drawCategoryAndDateRow,
  drawEditorialFooter,
  drawEditorialTypography,
  drawGlobeIcon,
  drawInsetCircularPhoto,
  drawPhotoArea,
  drawPhotoCredit,
  drawQrBox,
  drawSocialIconsRow,
  getQrWidgetHeight,
  getUiBodyFontStack,
  overlayPaperGrain,
  type RenderContext,
} from './canvasDrawParts';

export interface ProTemplateResult {
  handled: boolean;
  photoRect: { x: number; y: number; w: number; h: number };
  seamY: number | null;
}

export function renderProTemplateA(
  ctx: CanvasRenderingContext2D,
  rc: RenderContext
): ProTemplateResult {
  const { s, W, deckBottom, isLightBg, isLogoAuto, dateText, interactiveBoxes } = rc;
  const tpl = s.template;
  const pal = getActivePaletteMeta(s);

  const showChrome = isElementActive(s, 'templateChrome');
  const showHeader = isChromeLayerActive(s, 'chromeHeader');
  const showFrame = isChromeLayerActive(s, 'chromeFrame');
  const showCardBox = isChromeLayerActive(s, 'chromeCardBox');
  const showFooterBar = isChromeLayerActive(s, 'chromeFooterBar');
  const showAccents = isChromeLayerActive(s, 'chromeAccents');
  const cleanBg = Boolean(s.proCleanBgMode);

  const drawPhotoCreditAuto = (x: number, bottomY: number) => {
    if (!isElementActive(s, 'credit') || s.creditPosMode === 'custom') return;
    drawPhotoCredit(ctx, rc, x, bottomY);
  };

  if (tpl === 'angled_breaking_deck') {
    const photoH = Math.round(deckBottom * 0.52);
    const photoRect = { x: 0, y: 0, w: W, h: photoH };
    const seamY = photoH;
    drawPhotoArea(ctx, rc, 0, 0, W, photoH, 0);
    drawPhotoCreditAuto(32, photoH - 18);

    if (showHeader || (isLogoAuto && isElementActive(s, 'logo'))) {
      const mastW = 420;
      const mastH = 114;
      ctx.save();
      if (showHeader) {
        ctx.fillStyle = s.accentColor;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(mastW + 14, 0);
        ctx.lineTo(mastW - 46, mastH);
        ctx.lineTo(0, mastH);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = cleanBg ? s.bgColor : isLightBg ? '#111827' : s.bgColor;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(mastW, 0);
        ctx.lineTo(mastW - 60, mastH);
        ctx.lineTo(0, mastH);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
      if (isLogoAuto && isElementActive(s, 'logo')) {
        drawBrandLogo(ctx, rc, 28, 28, 52, cleanBg ? isLightBg : false, false, !showHeader);
      }
    }

    ctx.save();
    if (showAccents) {
      ctx.fillStyle = 'rgba(255,255,255,0.75)';
      for (let r = 0; r < 5; r++) {
        for (let c = 0; c < 6; c++) {
          ctx.beginPath();
          ctx.arc(460 + c * 14, 18 + r * 14, 2.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
    if (isElementActive(s, 'category') && s.categoryPosMode !== 'custom' && (s.category || '').trim()) {
      const catTxt = s.category.trim();
      const catSt = getTextElementStyle(s, 'category');
      const catOff = getElOffset(s, 'category');
      ctx.font = buildCanvasFontString(s, 'category', Math.max(18, Number(catSt.size) || 26));
      const catW = Math.max(280, ctx.measureText(catTxt).width + 90);
      const ribH = 66;
      const ribY = 18 + catOff.dy;
      const ribX = W - catW + catOff.dx;
      ctx.fillStyle = catSt.shapeBg && catSt.shapeBg !== 'auto' ? catSt.shapeBg : s.accentColor;
      ctx.beginPath();
      ctx.moveTo(ribX, ribY);
      ctx.lineTo(ribX + catW, ribY);
      ctx.lineTo(ribX + catW, ribY + ribH);
      ctx.lineTo(ribX + 26, ribY + ribH);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle =
        catSt.color && catSt.color !== 'auto'
          ? catSt.color
          : isLightHex(s.accentColor)
          ? '#141619'
          : '#FFFFFF';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(catTxt, ribX + catW / 2 + 8, ribY + ribH / 2 + 1);
      interactiveBoxes.category = { x: ribX, y: ribY, w: catW, h: ribH, label: 'ক্যাটাগরি' };
    }
    ctx.restore();

    if (showFooterBar) {
      ctx.fillStyle = s.accentColor;
      ctx.fillRect(0, photoH, W, 6);
    }

    const socialBarH = s.aspectRatio === '4:5' ? 76 : 66;
    const metaRowH = 56;
    const deckY = photoH + 6;
    const deckBg = cleanBg ? s.bgColor : isLightBg ? '#0B1220' : s.bgColor;
    const deckIsLight = cleanBg ? isLightBg : false;
    ctx.fillStyle = deckBg;
    ctx.fillRect(0, deckY, W, deckBottom - deckY);
    overlayPaperGrain(ctx, s, 0, deckY, W, deckBottom - deckY);

    const metaTopY = deckBottom - socialBarH - metaRowH;
    const hlAreaH = Math.max(110, metaTopY - deckY - 12);
    drawEditorialTypography(ctx, rc, {
      x: 48,
      y: deckY + 12,
      maxW: W - 96,
      maxH: hlAreaH,
      align: 'center',
      isLightBg: deckIsLight,
      overrideTextColor: deckIsLight ? s.textColor : '#FFFFFF',
      overrideSubColor: deckIsLight ? undefined : 'rgba(255,255,255,0.78)',
      overrideHighlightColor: deckIsLight ? s.highlightColor : isLightHex(s.highlightColor) ? s.highlightColor : '#FACC15',
      overrideSideBarShow: false,
    });

    const midMetaY = metaTopY + metaRowH / 2;
    const dtStr =
      isElementActive(s, 'date') && s.datePosition !== 'custom' ? (s.dateText || '').trim() : '';
    const tmStr = isElementActive(s, 'time') ? (s.timeText || '').trim() : '';
    const ctaMetaStr =
      isElementActive(s, 'footerCta') && s.footerCtaPosMode !== 'custom'
        ? (s.footerCta || '').trim()
        : '';

    ctx.save();
    if (showAccents && (dtStr || tmStr || ctaMetaStr)) {
      ctx.fillStyle = deckIsLight ? 'rgba(15,23,42,0.2)' : 'rgba(255,255,255,0.28)';
      ctx.fillRect(W * 0.34, metaTopY + 12, 1.5, metaRowH - 24);
      ctx.fillRect(W * 0.66, metaTopY + 12, 1.5, metaRowH - 24);
    }

    const metaDefaultCol = deckIsLight ? s.textColor : '#F8FAFC';
    if (dtStr) {
      const dtSt = getTextElementStyle(s, 'date');
      const dtOff = getElOffset(s, 'date');
      ctx.font = buildCanvasFontString(s, 'date', Math.max(16, Number(dtSt.size) || 21));
      ctx.fillStyle = dtSt.color && dtSt.color !== 'auto' ? dtSt.color : metaDefaultCol;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`📅 ${dtStr}`, W * 0.18 + dtOff.dx, midMetaY + dtOff.dy);
      interactiveBoxes.date = {
        x: 24 + dtOff.dx,
        y: metaTopY + 6 + dtOff.dy,
        w: W * 0.31,
        h: metaRowH - 12,
        label: 'তারিখ',
      };
    }

    if (tmStr) {
      const tmSt = getTextElementStyle(s, 'time');
      const tmOff = getElOffset(s, 'time');
      ctx.font = buildCanvasFontString(s, 'time', Math.max(16, Number(tmSt.size) || 21));
      ctx.fillStyle = tmSt.color && tmSt.color !== 'auto' ? tmSt.color : metaDefaultCol;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`🕒 ${tmStr}`, W * 0.5 + tmOff.dx, midMetaY + tmOff.dy);
      interactiveBoxes.time = {
        x: W * 0.35 + tmOff.dx,
        y: metaTopY + 6 + tmOff.dy,
        w: W * 0.3,
        h: metaRowH - 12,
        label: 'সময়',
      };
    }

    if (ctaMetaStr) {
      const ctaSt = getTextElementStyle(s, 'footerCta');
      const ctaOff = getElOffset(s, 'footerCta');
      ctx.font = buildCanvasFontString(s, 'footerCta', Math.max(16, Number(ctaSt.size) || 21));
      ctx.fillStyle = ctaSt.color && ctaSt.color !== 'auto' ? ctaSt.color : metaDefaultCol;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`💬 ${ctaMetaStr}`, W * 0.82 + ctaOff.dx, midMetaY + ctaOff.dy);
      interactiveBoxes.footerCta = {
        x: W * 0.67 + ctaOff.dx,
        y: metaTopY + 6 + ctaOff.dy,
        w: W * 0.3,
        h: metaRowH - 12,
        label: 'বিস্তারিত কমেন্টে',
      };
    }
    ctx.restore();

    const sbY = deckBottom - socialBarH;
    const sbMidY = sbY + socialBarH / 2;
    const hasSocial = isElementActive(s, 'socialHandle') && Boolean((s.socialHandleText || '').trim());
    const hasDom =
      isElementActive(s, 'domain') &&
      s.domainPosMode !== 'custom' &&
      Boolean((s.domainText || '').trim());

    ctx.save();
    if (showFooterBar) {
      ctx.fillStyle = s.accentColor;
      ctx.fillRect(0, sbY, W, socialBarH);
    }
    const barFg = showFooterBar ? (isLightHex(s.accentColor) ? '#111827' : '#FFFFFF') : metaDefaultCol;
    if (hasSocial) {
      const hdlOff = getElOffset(s, 'socialHandle');
      const iconsW = showAccents ? drawSocialIconsRow(ctx, 32 + hdlOff.dx, sbMidY + hdlOff.dy, barFg, s.accentColor, 5) : 0;
      const hdl = (s.socialHandleText || '').trim();
      const hdlSt = getTextElementStyle(s, 'socialHandle');
      ctx.font = buildCanvasFontString(s, 'socialHandle', Math.max(16, Number(hdlSt.size) || 21));
      ctx.fillStyle = hdlSt.color && hdlSt.color !== 'auto' ? hdlSt.color : barFg;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(`${showAccents ? '/ ' : ''}${hdl}`, 32 + iconsW + (showAccents ? 14 : 0) + hdlOff.dx, sbMidY + 1 + hdlOff.dy);
      interactiveBoxes.socialHandle = {
        x: 28 + hdlOff.dx,
        y: sbY + 8 + hdlOff.dy,
        w: W * 0.52,
        h: socialBarH - 16,
        label: 'সোশ্যাল হ্যান্ডেল',
      };
    }

    if (showAccents && hasSocial && hasDom) {
      ctx.fillStyle = hexToRgba(barFg, 0.45);
      ctx.fillRect(W * 0.62, sbY + 16, 1.5, socialBarH - 32);
    }

    if (hasDom) {
      const domSt = getTextElementStyle(s, 'domain');
      const domOff = getElOffset(s, 'domain');
      ctx.font = buildCanvasFontString(s, 'domain', Math.max(16, Number(domSt.size) || 21));
      const domCol = domSt.color && domSt.color !== 'auto' ? domSt.color : barFg;
      if (showAccents) drawGlobeIcon(ctx, W * 0.66 + domOff.dx, sbMidY + domOff.dy, 12, domCol);
      ctx.fillStyle = domCol;
      ctx.textAlign = 'left';
      ctx.fillText(s.domainText.trim(), W * 0.66 + (showChrome ? 22 : 0) + domOff.dx, sbMidY + 1 + domOff.dy);
      interactiveBoxes.domain = {
        x: W * 0.63 + domOff.dx,
        y: sbY + 8 + domOff.dy,
        w: W * 0.34,
        h: socialBarH - 16,
        label: 'ওয়েবসাইট',
      };
    }
    if (isElementActive(s, 'qr') && s.qrPosMode === 'auto') {
      const qSize = 68;
      drawQrBox(ctx, rc, W - qSize - 24, photoH - qSize - 18, qSize, s.qrUrl);
      interactiveBoxes.qr = {
        x: W - qSize - 24,
        y: photoH - qSize - 18,
        w: qSize,
        h: getQrWidgetHeight(s, qSize),
        label: 'QR কোড',
      };
    }
    ctx.restore();
    return { handled: true, photoRect, seamY };
  }

  if (tpl === 'seam_logo_overlap') {
    const photoH = Math.round(deckBottom * 0.54);
    const photoRect = { x: 0, y: 0, w: W, h: photoH };
    const seamY = photoH;
    drawPhotoArea(ctx, rc, 0, 0, W, photoH, 0);

    if (isElementActive(s, 'credit') && (s.creditText || '').trim() && s.creditPosMode !== 'custom') {
      drawPhotoCredit(ctx, rc, W - 185, 62);
    }

    const deckBg = cleanBg ? s.bgColor : isLightBg ? '#07223B' : s.bgColor;
    const deckLight = cleanBg ? isLightBg : false;
    ctx.fillStyle = deckBg;
    ctx.fillRect(0, photoH, W, deckBottom - photoH);
    overlayPaperGrain(ctx, s, 0, photoH, W, deckBottom - photoH);

    if (isLogoAuto && isElementActive(s, 'logo')) {
      ctx.save();
      if (showFrame) {
        ctx.fillStyle = deckBg;
        roundRect(ctx, 0, photoH - 42, 370, 76, 14);
        ctx.fill();
      }
      drawBrandLogo(ctx, rc, 36, photoH - 30, 50, deckLight, false, !showFrame);
      ctx.restore();
    }

    const padX = 56;
    const footerTop = drawEditorialFooter(ctx, rc, W, deckBottom, deckLight, deckLight ? s.textColor : '#F8FAFC');
    const textTop = drawCategoryAndDateRow(ctx, rc, padX, W, photoH + 54, deckLight, false);
    drawEditorialTypography(ctx, rc, {
      x: padX,
      y: textTop,
      maxW: W - padX * 2,
      maxH: Math.max(100, footerTop - textTop - 12),
      align: 'left',
      isLightBg: deckLight,
      overrideTextColor: deckLight ? s.textColor : '#FFFFFF',
      overrideSubColor: deckLight ? undefined : 'rgba(226, 232, 240, 0.80)',
    });
    return { handled: true, photoRect, seamY };
  }

  if (tpl === 'mid_band_broadsheet') {
    const photoH = Math.round(deckBottom * 0.54);
    const midBandH = 54;
    const botBandH = 66;
    const photoRect = { x: 0, y: 0, w: W, h: photoH };
    const seamY = photoH;
    drawPhotoArea(ctx, rc, 0, 0, W, photoH, 0);

    if (isLogoAuto && isElementActive(s, 'logo')) {
      ctx.save();
      if (showFrame) {
        ctx.fillStyle = s.accentColor;
        ctx.beginPath();
        ctx.arc(W - 88, 76, 48, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 3.5;
        ctx.stroke();
      }
      drawBrandLogo(ctx, rc, W - 122, 54, 42, false, false, !showFrame);
      ctx.restore();
    }

    const bandFg = showFooterBar ? (isLightHex(s.accentColor) ? '#111827' : '#FFFFFF') : s.textColor;
    const dtPart =
      isElementActive(s, 'date') && s.datePosition !== 'custom' && (s.dateText || '').trim()
        ? s.dateText.trim()
        : '';
    const crPart =
      isElementActive(s, 'credit') && s.creditPosMode !== 'custom' && (s.creditText || '').trim()
        ? `${s.cardLang === 'en' ? 'Photo: ' : 'ছবি: '}${s.creditText.trim()}`
        : '';
    ctx.save();
    if (showFooterBar) {
      ctx.fillStyle = s.accentColor;
      ctx.fillRect(0, photoH, W, midBandH);
    }
    const midY = photoH + midBandH / 2 + 1;
    if (dtPart && crPart) {
      const dtSt = getTextElementStyle(s, 'date');
      const crSt = getTextElementStyle(s, 'credit');
      ctx.font = buildCanvasFontString(s, 'date', Math.max(15, Number(dtSt.size) || 20));
      const dtw = ctx.measureText(dtPart).width;
      ctx.font = buildCanvasFontString(s, 'credit', Math.max(15, Number(crSt.size) || 20));
      const crw = ctx.measureText(crPart).width;
      const gapW = 36;
      const startX = (W - (dtw + gapW + crw)) / 2;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.font = buildCanvasFontString(s, 'date', Math.max(15, Number(dtSt.size) || 20));
      ctx.fillStyle = dtSt.color && dtSt.color !== 'auto' ? dtSt.color : bandFg;
      ctx.fillText(dtPart, startX, midY);
      interactiveBoxes.date = { x: startX - 6, y: photoH + 6, w: dtw + 12, h: midBandH - 12, label: 'তারিখ' };

      ctx.fillStyle = hexToRgba(bandFg, 0.55);
      ctx.fillRect(startX + dtw + gapW / 2 - 1, photoH + 14, 2, midBandH - 28);

      ctx.font = buildCanvasFontString(s, 'credit', Math.max(15, Number(crSt.size) || 20));
      ctx.fillStyle = crSt.color && crSt.color !== 'auto' ? crSt.color : bandFg;
      ctx.fillText(crPart, startX + dtw + gapW, midY);
      interactiveBoxes.credit = {
        x: startX + dtw + gapW - 6,
        y: photoH + 6,
        w: crw + 12,
        h: midBandH - 12,
        label: 'ছবির সূত্র',
      };
    } else if (dtPart) {
      const dtSt = getTextElementStyle(s, 'date');
      ctx.font = buildCanvasFontString(s, 'date', Math.max(15, Number(dtSt.size) || 20));
      const dtw = ctx.measureText(dtPart).width;
      ctx.fillStyle = dtSt.color && dtSt.color !== 'auto' ? dtSt.color : bandFg;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(dtPart, W / 2, midY);
      interactiveBoxes.date = { x: W / 2 - dtw / 2 - 8, y: photoH + 6, w: dtw + 16, h: midBandH - 12, label: 'তারিখ' };
    } else if (crPart) {
      const crSt = getTextElementStyle(s, 'credit');
      ctx.font = buildCanvasFontString(s, 'credit', Math.max(15, Number(crSt.size) || 20));
      const crw = ctx.measureText(crPart).width;
      ctx.fillStyle = crSt.color && crSt.color !== 'auto' ? crSt.color : bandFg;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(crPart, W / 2, midY);
      interactiveBoxes.credit = { x: W / 2 - crw / 2 - 8, y: photoH + 6, w: crw + 16, h: midBandH - 12, label: 'ছবির সূত্র' };
    }
    ctx.restore();

    const bodyY = photoH + midBandH;
    const bodyH = deckBottom - bodyY - botBandH;
    overlayPaperGrain(ctx, s, 0, bodyY, W, bodyH);
    drawEditorialTypography(ctx, rc, {
      x: 64,
      y: bodyY + 14,
      maxW: W - 128,
      maxH: Math.max(90, bodyH - 28),
      align: 'center',
      isLightBg,
      overrideSideBarShow: false,
    });

    const botY = deckBottom - botBandH;
    const botMid = botY + botBandH / 2;
    const hasBotDom =
      isElementActive(s, 'domain') &&
      s.domainPosMode !== 'custom' &&
      Boolean((s.domainText || '').trim());
    const hasBotCta =
      isElementActive(s, 'footerCta') &&
      s.footerCtaPosMode !== 'custom' &&
      Boolean((s.footerCta || '').trim());
    ctx.save();
    if (showFooterBar) {
      ctx.fillStyle = s.accentColor;
      ctx.fillRect(0, botY, W, botBandH);
    }
    if (hasBotDom) {
      const domSt = getTextElementStyle(s, 'domain');
      ctx.font = buildCanvasFontString(s, 'domain', Math.max(16, Number(domSt.size) || 22));
      ctx.fillStyle = domSt.color && domSt.color !== 'auto' ? domSt.color : bandFg;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(s.domainText.trim(), 46, botMid + 1);
      interactiveBoxes.domain = {
        x: 40,
        y: botY + 8,
        w: 320,
        h: botBandH - 16,
        label: 'ওয়েবসাইট',
      };
    }
    if (hasBotCta) {
      const ctaSt = getTextElementStyle(s, 'footerCta');
      ctx.font = buildCanvasFontString(s, 'footerCta', Math.max(16, Number(ctaSt.size) || 24));
      ctx.fillStyle = ctaSt.color && ctaSt.color !== 'auto' ? ctaSt.color : bandFg;
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      ctx.fillText(`${s.footerCta.trim()}...`, W - 46, botMid + 1);
      interactiveBoxes.footerCta = {
        x: W - 360,
        y: botY + 8,
        w: 320,
        h: botBandH - 16,
        label: 'বিস্তারিত কমেন্টে',
      };
    }
    ctx.restore();
    return { handled: true, photoRect, seamY };
  }

  if (tpl === 'campus_portal_frame') {
    overlayPaperGrain(ctx, s, 0, 0, W, deckBottom);
    const padX = 44;
    const topH = 82;
    if (isLogoAuto && isElementActive(s, 'logo')) {
      drawBrandLogo(ctx, rc, padX, 18, 46, isLightBg, false, false);
    }
    if (isElementActive(s, 'date') && dateText && s.datePosition !== 'custom') {
      const dtSt = getTextElementStyle(s, 'date');
      const dtOff = getElOffset(s, 'date');
      ctx.font = buildCanvasFontString(s, 'date', Math.max(16, Number(dtSt.size) || 24));
      ctx.fillStyle = dtSt.color && dtSt.color !== 'auto' ? dtSt.color : s.accentColor;
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      ctx.fillText(dateText, W - padX + dtOff.dx, topH / 2 + 2 + dtOff.dy);
      interactiveBoxes.date = {
        x: W - 320 + dtOff.dx,
        y: 18 + dtOff.dy,
        w: 280,
        h: 46,
        label: 'তারিখ',
      };
    }

    const photoH = Math.round((deckBottom - topH) * 0.56);
    const photoRect = { x: padX, y: topH + 4, w: W - padX * 2, h: photoH };
    const pBox = resolvePhotoBox(s, photoRect.x, photoRect.y, photoRect.w, photoRect.h, 24);
    const seamY = pBox.y + pBox.h;
    drawPhotoArea(ctx, rc, photoRect.x, photoRect.y, photoRect.w, photoRect.h, 24);
    if (isElementActive(s, 'photo') && showFrame) {
      ctx.save();
      ctx.strokeStyle = isLightBg ? 'rgba(20, 24, 28, 0.25)' : 'rgba(255, 255, 255, 0.25)';
      ctx.lineWidth = 4;
      roundRect(ctx, pBox.x, pBox.y, pBox.w, pBox.h, pBox.r);
      ctx.stroke();
      ctx.restore();
    }
    drawPhotoCreditAuto(pBox.x + 18, seamY - 14);

    const footH = 74;
    const bandY = Math.round(topH + 4 + photoH) + 14;
    const bandH = Math.max(115, deckBottom - bandY - footH - 8);
    if (showCardBox) {
      ctx.fillStyle = cleanBg ? s.bgColor : isLightBg ? pal.surface : '#1E232B';
      ctx.fillRect(0, bandY, W, bandH);
    }
    drawEditorialTypography(ctx, rc, {
      x: padX,
      y: bandY + 10,
      maxW: W - padX * 2,
      maxH: bandH - 20,
      align: 'center',
      isLightBg,
      overrideSideBarShow: false,
    });

    const ruleY = bandY + bandH;
    if (showAccents) {
      ctx.fillStyle = isLightBg ? '#1E293B' : '#94A3B8';
      ctx.fillRect(0, ruleY, W * 0.5, 6);
      ctx.fillStyle = s.accentColor;
      ctx.fillRect(W * 0.5, ruleY, W * 0.5, 6);
    }

    const fY = ruleY + 6;
    const fMid = fY + (deckBottom - fY) / 2;
    if (isLogoAuto && isElementActive(s, 'logo')) {
      drawBrandLogo(ctx, rc, padX, fMid - 20, 40, isLightBg, false, false);
    }
    const domStr =
      isElementActive(s, 'domain') && s.domainPosMode !== 'custom' && (s.domainText || '').trim()
        ? s.domainText.trim()
        : '';
    if (domStr) {
      const domSt = getTextElementStyle(s, 'domain');
      ctx.font = buildCanvasFontString(s, 'domain', Math.max(15, Number(domSt.size) || 21));
      const domW = ctx.measureText(domStr).width;
      if (showFooterBar) {
        drawSocialIconsRow(ctx, W - padX - Math.max(165, domW), fMid - 14, s.accentColor, '#FFFFFF', 4);
      }
      ctx.fillStyle = domSt.color && domSt.color !== 'auto' ? domSt.color : s.textColor;
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      ctx.fillText(domStr, W - padX, showFooterBar ? fMid + 16 : fMid);
      interactiveBoxes.domain = {
        x: W - padX - Math.max(180, domW),
        y: fY + 6,
        w: Math.max(180, domW),
        h: 56,
        label: 'ওয়েবসাইট',
      };
    }
    return { handled: true, photoRect: pBox, seamY };
  }

  if (tpl === 'floating_white_card') {
    const photoRect = { x: 0, y: 0, w: W, h: deckBottom };
    drawPhotoArea(ctx, rc, 0, 0, W, deckBottom, 0);

    if (!cleanBg && showAccents) {
      const scrim = ctx.createLinearGradient(0, 0, 0, deckBottom);
      scrim.addColorStop(0, 'rgba(10, 12, 16, 0.52)');
      scrim.addColorStop(0.45, 'rgba(10, 12, 16, 0.18)');
      scrim.addColorStop(1, 'rgba(10, 12, 16, 0.88)');
      ctx.fillStyle = scrim;
      ctx.fillRect(0, 0, W, deckBottom);
    }

    if (isLogoAuto && isElementActive(s, 'logo')) {
      drawBrandLogo(ctx, rc, 56, 48, 48, cleanBg ? isLightBg : false, false, false);
    }

    const cardX = 56;
    const cardW = W - 112;
    const cardH = Math.round(deckBottom * 0.35);
    const cardY = deckBottom - cardH - 96;

    if (isElementActive(s, 'category') && s.categoryPosMode !== 'custom' && (s.category || '').trim()) {
      const catTxt = s.category.trim();
      const catSt = getTextElementStyle(s, 'category');
      ctx.font = buildCanvasFontString(s, 'category', Math.max(16, Number(catSt.size) || 22));
      const tabW = Math.max(220, ctx.measureText(catTxt).width + 64);
      const tabH = 54;
      const tabX = cardX + cardW - tabW;
      const tabY = cardY - tabH + 10;
      ctx.save();
      ctx.fillStyle = catSt.shapeBg && catSt.shapeBg !== 'auto' ? catSt.shapeBg : s.accentColor;
      roundRect(ctx, tabX, tabY, tabW, tabH + 14, 16);
      ctx.fill();
      ctx.fillStyle =
        catSt.color && catSt.color !== 'auto'
          ? catSt.color
          : isLightHex(s.accentColor)
          ? '#141619'
          : '#FFFFFF';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(catTxt, tabX + tabW / 2, tabY + tabH / 2);
      interactiveBoxes.category = { x: tabX, y: tabY, w: tabW, h: tabH, label: 'ক্যাটাগরি' };
      ctx.restore();
    }

    if (showCardBox) {
      ctx.save();
      ctx.shadowColor = 'rgba(0, 0, 0, 0.35)';
      ctx.shadowBlur = 28;
      ctx.shadowOffsetY = 8;
      ctx.fillStyle = cleanBg ? pal.surface : isLightBg ? s.bgColor : '#FFFFFF';
      roundRect(ctx, cardX, cardY, cardW, cardH, 24);
      ctx.fill();
      ctx.restore();
    }

    drawEditorialTypography(ctx, rc, {
      x: cardX + 36,
      y: cardY + 24,
      maxW: cardW - 72,
      maxH: cardH - 48,
      align: 'center',
      isLightBg: !cleanBg && showCardBox ? true : isLightBg,
      overrideTextColor: !cleanBg && showCardBox ? '#111827' : undefined,
      overrideSubColor: !cleanBg && showCardBox ? '#374151' : undefined,
      overrideHighlightColor: !cleanBg && showCardBox ? s.accentColor : undefined,
      overrideSideBarShow: false,
    });

    const botMidY = deckBottom - 46;
    const footAutoCol = cleanBg ? s.textColor : '#F8FAFC';
    if (isElementActive(s, 'socialHandle') && (s.socialHandleText || '').trim()) {
      const hdl = s.socialHandleText.trim();
      const hdlSt = getTextElementStyle(s, 'socialHandle');
      const hdlOff = getElOffset(s, 'socialHandle');
      ctx.font = buildCanvasFontString(s, 'socialHandle', Math.max(16, Number(hdlSt.size) || 22));
      ctx.fillStyle = hdlSt.color && hdlSt.color !== 'auto' ? hdlSt.color : footAutoCol;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(hdl, cardX + hdlOff.dx, botMidY + hdlOff.dy);
      interactiveBoxes.socialHandle = {
        x: cardX - 4 + hdlOff.dx,
        y: botMidY - 18 + hdlOff.dy,
        w: 240,
        h: 36,
        label: 'সোশ্যাল হ্যান্ডেল',
      };
    }

    if (
      isElementActive(s, 'footerCta') &&
      s.footerCtaPosMode !== 'custom' &&
      (s.footerCta || '').trim()
    ) {
      const ctaSt = getTextElementStyle(s, 'footerCta');
      ctx.font = buildCanvasFontString(s, 'footerCta', Math.max(16, Number(ctaSt.size) || 22));
      ctx.fillStyle = ctaSt.color && ctaSt.color !== 'auto' ? ctaSt.color : footAutoCol;
      ctx.textAlign = 'right';
      ctx.fillText(`${s.footerCta.trim()} →`, cardX + cardW, botMidY);
      interactiveBoxes.footerCta = {
        x: cardX + cardW - 280,
        y: botMidY - 18,
        w: 284,
        h: 36,
        label: 'বিস্তারিত কমেন্টে',
      };
    }
    return { handled: true, photoRect, seamY: null };
  }

  if (tpl === 'center_badge_pill_card') {
    const photoH = Math.round(deckBottom * 0.5);
    const photoRect = { x: 0, y: 0, w: W, h: photoH };
    const seamY = photoH;
    drawPhotoArea(ctx, rc, 0, 0, W, photoH, 0);

    if (isLogoAuto && isElementActive(s, 'logo')) {
      ctx.save();
      if (showHeader) {
        ctx.fillStyle = s.accentColor;
        roundRect(ctx, W / 2 - 190, -16, 380, 118, 28);
        ctx.fill();
      }
      drawBrandLogo(ctx, rc, W / 2 - 125, 22, 48, false, false, !showHeader);
      ctx.restore();
    }

    const lowerBg = cleanBg ? s.bgColor : isLightBg ? '#072A5E' : s.bgColor;
    ctx.fillStyle = lowerBg;
    ctx.fillRect(0, photoH, W, deckBottom - photoH);

    const innerX = 76;
    const innerW = W - 152;
    const innerY = photoH + 34;
    const innerH = deckBottom - innerY - 110;
    if (showCardBox) {
      ctx.save();
      ctx.fillStyle = cleanBg ? pal.surface : '#F8FAFC';
      roundRect(ctx, innerX, innerY, innerW, innerH, 26);
      ctx.fill();
      ctx.restore();
    }

    let pillBottom = innerY + 12;
    if (isElementActive(s, 'category') && s.categoryPosMode !== 'custom' && (s.category || '').trim()) {
      const catTxt = s.category.trim();
      const catSt = getTextElementStyle(s, 'category');
      const catFs = Math.max(18, Number(catSt.size) || 32);
      ctx.font = buildCanvasFontString(s, 'category', catFs);
      const pillW = Math.min(W - 180, Math.max(360, ctx.measureText(catTxt).width + 110));
      const pillH = Math.max(60, catFs + 38);
      const pillX = (W - pillW) / 2;
      const pillY = photoH - 22;
      pillBottom = pillY + pillH;
      ctx.save();
      ctx.shadowColor = 'rgba(0,0,0,0.28)';
      ctx.shadowBlur = 16;
      ctx.fillStyle = catSt.shapeBg && catSt.shapeBg !== 'auto' ? catSt.shapeBg : s.accentColor;
      roundRect(ctx, pillX, pillY, pillW, pillH, 22);
      ctx.fill();
      ctx.shadowColor = 'transparent';
      ctx.fillStyle =
        catSt.color && catSt.color !== 'auto'
          ? catSt.color
          : isLightHex(s.accentColor)
          ? '#141619'
          : '#FFFFFF';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(catTxt, W / 2, pillY + pillH / 2 + 1);
      interactiveBoxes.category = { x: pillX, y: pillY, w: pillW, h: pillH, label: 'ক্যাটাগরি' };
      ctx.restore();
    }

    const useDefaultCardColors = !cleanBg && showCardBox;
    drawEditorialTypography(ctx, rc, {
      x: innerX + 34,
      y: pillBottom + 14,
      maxW: innerW - 68,
      maxH: Math.max(95, innerY + innerH - pillBottom - 42),
      align: 'center',
      isLightBg: useDefaultCardColors ? true : isLightBg,
      overrideTextColor: useDefaultCardColors ? s.accentColor : undefined,
      overrideSubColor: useDefaultCardColors ? '#1E293B' : undefined,
      overrideHighlightColor: useDefaultCardColors ? '#DC2626' : undefined,
      overrideSideBarShow: false,
    });

    if (
      isElementActive(s, 'footerCta') &&
      s.footerCtaPosMode !== 'custom' &&
      (s.footerCta || '').trim()
    ) {
      const ctaStr = s.footerCta.trim();
      const ctaSt = getTextElementStyle(s, 'footerCta');
      const ctaFs = Math.max(16, Number(ctaSt.size) || 22);
      ctx.font = buildCanvasFontString(s, 'footerCta', ctaFs);
      const ctaW = Math.min(innerW - 40, Math.max(240, ctx.measureText(ctaStr).width + 72));
      const ctaH = 52;
      const ctaX = (W - ctaW) / 2;
      const ctaY = innerY + innerH - ctaH / 2;
      ctx.save();
      ctx.fillStyle = ctaSt.shapeBg && ctaSt.shapeBg !== 'auto' ? ctaSt.shapeBg : s.accentColor;
      roundRect(ctx, ctaX, ctaY, ctaW, ctaH, ctaH / 2);
      ctx.fill();
      ctx.fillStyle =
        ctaSt.color && ctaSt.color !== 'auto'
          ? ctaSt.color
          : isLightHex(s.accentColor)
          ? '#141619'
          : '#FFFFFF';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(ctaStr, W / 2, ctaY + ctaH / 2 + 1);
      interactiveBoxes.footerCta = {
        x: ctaX,
        y: ctaY,
        w: ctaW,
        h: ctaH,
        label: 'বিস্তারিত কমেন্টে',
      };
      ctx.restore();
    }

    const botY = deckBottom - 40;
    const footFg = cleanBg ? s.textColor : '#F8FAFC';
    if (isElementActive(s, 'socialHandle') && (s.socialHandleText || '').trim()) {
      const hdl = s.socialHandleText.trim();
      const hdlSt = getTextElementStyle(s, 'socialHandle');
      const hdlOff = getElOffset(s, 'socialHandle');
      const socW = showFooterBar
        ? drawSocialIconsRow(ctx, innerX + hdlOff.dx, botY - 14 + hdlOff.dy, s.accentColor, '#FFFFFF', 2)
        : 0;
      ctx.font = buildCanvasFontString(s, 'socialHandle', Math.max(15, Number(hdlSt.size) || 20));
      const hw = ctx.measureText(hdl).width;
      ctx.fillStyle = hdlSt.color && hdlSt.color !== 'auto' ? hdlSt.color : footFg;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(hdl, innerX + socW + (showFooterBar ? 12 : 0) + hdlOff.dx, botY + hdlOff.dy);
      interactiveBoxes.socialHandle = {
        x: innerX + hdlOff.dx - 4,
        y: botY - 20 + hdlOff.dy,
        w: socW + hw + 24,
        h: 40,
        label: 'সোশ্যাল হ্যান্ডেল',
      };
    }
    if (isElementActive(s, 'domain') && s.domainPosMode !== 'custom' && (s.domainText || '').trim()) {
      const domSt = getTextElementStyle(s, 'domain');
      ctx.font = buildCanvasFontString(s, 'domain', Math.max(15, Number(domSt.size) || 20));
      const dw = ctx.measureText(s.domainText.trim()).width;
      ctx.fillStyle = domSt.color && domSt.color !== 'auto' ? domSt.color : footFg;
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      ctx.fillText(s.domainText.trim(), innerX + innerW, botY);
      interactiveBoxes.domain = {
        x: innerX + innerW - dw - 8,
        y: botY - 18,
        w: dw + 16,
        h: 36,
        label: 'ওয়েবসাইট',
      };
    }
    return { handled: true, photoRect, seamY };
  }

  if (tpl === 'left_stripe_editorial') {
    const stripeW = showAccents ? 64 : 0;
    const contentX = stripeW;
    const contentW = W - stripeW;
    const photoH = Math.round(deckBottom * 0.51);

    overlayPaperGrain(ctx, s, 0, 0, W, deckBottom);
    const photoRect = { x: contentX, y: 0, w: contentW, h: photoH };
    const seamY = photoH;
    drawPhotoArea(ctx, rc, contentX, 0, contentW, photoH, 0);

    if (isLogoAuto && isElementActive(s, 'logo')) {
      const logoRight = s.logoPos !== 'left';
      drawBrandLogo(ctx, rc, logoRight ? W - 32 : contentX + 32, 28, 46, false, logoRight, true);
    }

    if (showAccents) {
      ctx.fillStyle = s.accentColor;
      ctx.fillRect(0, 0, stripeW, deckBottom);
    }

    const padX = contentX + 54;
    let nextY = photoH + 38;
    if (isElementActive(s, 'category') && s.categoryPosMode !== 'custom' && (s.category || '').trim()) {
      const catTxt = s.category.trim();
      const catSt = getTextElementStyle(s, 'category');
      ctx.font = buildCanvasFontString(s, 'category', Math.max(18, Number(catSt.size) || 28));
      const boxW = Math.max(240, ctx.measureText(catTxt).width + 64);
      const boxH = 58;
      const boxY = photoH - 28;
      ctx.save();
      ctx.fillStyle = catSt.shapeBg && catSt.shapeBg !== 'auto' ? catSt.shapeBg : s.accentColor;
      ctx.fillRect(padX, boxY, boxW, boxH);
      ctx.fillStyle =
        catSt.color && catSt.color !== 'auto'
          ? catSt.color
          : isLightHex(s.accentColor)
          ? '#141619'
          : '#FFFFFF';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(catTxt, padX + boxW / 2, boxY + boxH / 2 + 1);
      interactiveBoxes.category = { x: padX, y: boxY, w: boxW, h: boxH, label: 'ক্যাটাগরি' };
      ctx.restore();
      nextY = boxY + boxH + 26;
    }

    if (isElementActive(s, 'date') && dateText && s.datePosition !== 'custom') {
      const dtSt = getTextElementStyle(s, 'date');
      ctx.font = buildCanvasFontString(s, 'date', Math.max(16, Number(dtSt.size) || 24));
      ctx.fillStyle =
        dtSt.color && dtSt.color !== 'auto'
          ? dtSt.color
          : isLightBg
          ? 'rgba(20, 24, 28, 0.62)'
          : 'rgba(241, 240, 236, 0.72)';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillText(dateText, padX, nextY);
      interactiveBoxes.date = { x: padX, y: nextY - 2, w: 260, h: 32, label: 'তারিখ' };
      nextY += 42;
    }

    const ruleY = deckBottom - 84;
    drawEditorialTypography(ctx, rc, {
      x: padX,
      y: nextY,
      maxW: W - padX - 48,
      maxH: Math.max(100, ruleY - nextY - 18),
      align: 'left',
      isLightBg,
      overrideSideBarShow: false,
    });

    if (showFooterBar) {
      const barW = W - padX;
      ctx.fillStyle = isLightBg ? '#111827' : '#F8FAFC';
      ctx.fillRect(padX, ruleY, barW * 0.55, 12);
      ctx.fillStyle = s.accentColor;
      ctx.fillRect(padX + barW * 0.55, ruleY, barW * 0.45, 12);
    }

    const srcText =
      isElementActive(s, 'domain') && s.domainPosMode !== 'custom' && (s.domainText || '').trim()
        ? `${s.cardLang === 'en' ? 'Source: ' : 'সূত্র: '}${s.domainText.trim()}`
        : '';
    if (srcText) {
      const domSt = getTextElementStyle(s, 'domain');
      ctx.font = buildCanvasFontString(s, 'domain', Math.max(15, Number(domSt.size) || 20));
      ctx.fillStyle = domSt.color && domSt.color !== 'auto' ? domSt.color : s.textColor;
      ctx.textAlign = 'right';
      ctx.textBaseline = 'top';
      ctx.fillText(srcText, W - 40, ruleY + 22);
      interactiveBoxes.domain = {
        x: W - 380,
        y: ruleY + 18,
        w: 340,
        h: 32,
        label: 'ওয়েবসাইট',
      };
    }
    return { handled: true, photoRect, seamY };
  }

  if (tpl === 'inset_circle_overlay') {
    const photoRect = { x: 0, y: 0, w: W, h: deckBottom };
    drawPhotoArea(ctx, rc, 0, 0, W, deckBottom, 0);

    if (!cleanBg && showAccents) {
      const vig = ctx.createLinearGradient(0, deckBottom * 0.35, 0, deckBottom);
      vig.addColorStop(0, 'rgba(120, 12, 16, 0)');
      vig.addColorStop(0.55, hexToRgba(s.accentColor, 0.86));
      vig.addColorStop(1, '#3B070A');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, W, deckBottom);
    }

    if (isLogoAuto && isElementActive(s, 'logo')) {
      drawBrandLogo(ctx, rc, 36, 32, 48, cleanBg ? isLightBg : false, false, !cleanBg || isElementActive(s, 'photo'));
    }

    if (showAccents) {
      ctx.save();
      ctx.strokeStyle = s.accentColor;
      ctx.lineWidth = 6;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(W - 110, 56);
      ctx.lineTo(W - 44, 56);
      ctx.moveTo(W - 64, 38);
      ctx.lineTo(W - 44, 56);
      ctx.lineTo(W - 64, 74);
      ctx.stroke();
      ctx.restore();
    }

    const circR = s.aspectRatio === '4:5' ? 148 : 122;
    drawInsetCircularPhoto(ctx, rc, 225, s.aspectRatio === '4:5' ? 355 : 295, circR);

    const pillY = Math.round(deckBottom * 0.56);
    let pillH = 0;
    if (isElementActive(s, 'category') && s.categoryPosMode !== 'custom' && (s.category || '').trim()) {
      const catTxt = s.category.trim();
      const catSt = getTextElementStyle(s, 'category');
      const catFs = Math.max(16, Number(catSt.size) || 22);
      ctx.font = buildCanvasFontString(s, 'category', catFs);
      const pillW = Math.min(W - 160, Math.max(260, ctx.measureText(catTxt).width + 80));
      pillH = 48;
      const pillX = (W - pillW) / 2;
      ctx.save();
      ctx.fillStyle = catSt.shapeBg && catSt.shapeBg !== 'auto' ? catSt.shapeBg : s.accentColor;
      roundRect(ctx, pillX, pillY, pillW, pillH, pillH / 2);
      ctx.fill();
      if (showFrame) {
        ctx.strokeStyle = 'rgba(255,255,255,0.45)';
        ctx.lineWidth = 2;
        ctx.stroke();
      }
      ctx.fillStyle = catSt.color && catSt.color !== 'auto' ? catSt.color : '#FFFFFF';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(catTxt, W / 2, pillY + pillH / 2 + 1);
      interactiveBoxes.category = { x: pillX, y: pillY, w: pillW, h: pillH, label: 'ক্যাটাগরি' };
      ctx.restore();
    }

    const botBarH = 60;
    drawEditorialTypography(ctx, rc, {
      x: 56,
      y: pillY + pillH + 16,
      maxW: W - 112,
      maxH: Math.max(100, deckBottom - botBarH - (pillY + pillH) - 24),
      align: 'center',
      isLightBg: cleanBg ? isLightBg : false,
      overrideTextColor: cleanBg ? undefined : '#FFFFFF',
      overrideSubColor: cleanBg ? undefined : 'rgba(255,255,255,0.88)',
      overrideHighlightColor: cleanBg ? undefined : '#FDE047',
      overrideSideBarShow: false,
    });

    const bY = deckBottom - botBarH;
    const bMid = bY + botBarH / 2;
    const hasDom =
      isElementActive(s, 'domain') &&
      s.domainPosMode !== 'custom' &&
      Boolean((s.domainText || '').trim());
    const hasSoc = isElementActive(s, 'socialHandle') && Boolean((s.socialHandleText || '').trim());

    ctx.save();
    if (showFooterBar) {
      ctx.fillStyle = s.accentColor;
      ctx.fillRect(0, bY, W, botBarH);
    }
    const fg = showFooterBar
      ? isLightHex(s.accentColor)
        ? '#141619'
        : '#FFFFFF'
      : cleanBg
        ? s.textColor
        : '#FFFFFF';
    if (hasDom) {
      const domSt = getTextElementStyle(s, 'domain');
      const domCol = domSt.color && domSt.color !== 'auto' ? domSt.color : fg;
      if (showFooterBar) drawGlobeIcon(ctx, 48, bMid, 12, domCol);
      ctx.font = buildCanvasFontString(s, 'domain', Math.max(15, Number(domSt.size) || 20));
      const dw = ctx.measureText(s.domainText.trim()).width;
      ctx.fillStyle = domCol;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(s.domainText.trim(), showFooterBar ? 70 : 40, bMid + 1);
      interactiveBoxes.domain = {
        x: 36,
        y: bY + 8,
        w: dw + 50,
        h: botBarH - 16,
        label: 'ওয়েবসাইট',
      };
    }
    if (hasSoc) {
      const hdl = s.socialHandleText.trim();
      const hdlSt = getTextElementStyle(s, 'socialHandle');
      const hdlOff = getElOffset(s, 'socialHandle');
      const icW = showFooterBar
        ? drawSocialIconsRow(ctx, W - 360 + hdlOff.dx, bMid + hdlOff.dy, fg, s.accentColor, 4)
        : 0;
      ctx.font = buildCanvasFontString(s, 'socialHandle', Math.max(15, Number(hdlSt.size) || 19));
      const str = `/${hdl.replace(/^@/, '')}`;
      const hw = ctx.measureText(str).width;
      ctx.fillStyle = hdlSt.color && hdlSt.color !== 'auto' ? hdlSt.color : fg;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(str, W - 360 + icW + 10 + hdlOff.dx, bMid + 1 + hdlOff.dy);
      interactiveBoxes.socialHandle = {
        x: W - 364 + hdlOff.dx,
        y: bY + 8 + hdlOff.dy,
        w: icW + hw + 24,
        h: botBarH - 16,
        label: 'সোশ্যাল হ্যান্ডেল',
      };
    }
    ctx.restore();
    return { handled: true, photoRect, seamY: null };
  }

  if (tpl === 'lower_third_signal') {
    const photoH = Math.round(deckBottom * 0.66);
    const photoRect = { x: 0, y: 0, w: W, h: photoH };
    drawPhotoArea(ctx, rc, 0, 0, W, photoH, 0);

    if (!cleanBg && showAccents) {
      const fade = ctx.createLinearGradient(0, photoH * 0.55, 0, deckBottom);
      fade.addColorStop(0, 'rgba(10, 11, 14, 0)');
      fade.addColorStop(0.45, 'rgba(10, 11, 14, 0.92)');
      fade.addColorStop(1, '#090A0D');
      ctx.fillStyle = fade;
      ctx.fillRect(0, 0, W, deckBottom);
    }

    if (isLogoAuto && isElementActive(s, 'logo')) {
      ctx.save();
      if (showHeader) {
        ctx.fillStyle = s.accentColor;
        ctx.fillRect(0, 56, 360, 78);
      }
      drawBrandLogo(ctx, rc, 36, 70, 48, cleanBg ? isLightBg : false, false, !showHeader);
      ctx.restore();
    }

    const padX = 64;
    const ribY = Math.round(deckBottom * 0.54);
    const showCat =
      isElementActive(s, 'category') && s.categoryPosMode !== 'custom' && Boolean((s.category || '').trim());
    const showBrk = isElementActive(s, 'breakingBadge') && Boolean((s.breakingBadgeText || '').trim());
    let ribCursorX = 0;

    if (showCat) {
      const catTxt = s.category.trim();
      const catSt = getTextElementStyle(s, 'category');
      ctx.save();
      ctx.font = buildCanvasFontString(s, 'category', Math.max(16, Number(catSt.size) || 22));
      const w1 = Math.max(170, ctx.measureText(catTxt).width + 44);
      const rH = 44;
      ctx.fillStyle = catSt.shapeBg && catSt.shapeBg !== 'auto' ? catSt.shapeBg : s.accentColor;
      ctx.fillRect(0, ribY, padX + w1, rH);
      ctx.fillStyle =
        catSt.color && catSt.color !== 'auto'
          ? catSt.color
          : isLightHex(s.accentColor)
          ? '#141619'
          : '#FFFFFF';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(catTxt, padX, ribY + rH / 2 + 1);
      interactiveBoxes.category = { x: 0, y: ribY, w: padX + w1, h: rH, label: 'ক্যাটাগরি' };
      ribCursorX = padX + w1;
      ctx.restore();
    }
    if (showBrk) {
      const brkTxt = s.breakingBadgeText.trim();
      const brkSt = getTextElementStyle(s, 'breakingBadge');
      ctx.save();
      ctx.font = buildCanvasFontString(s, 'breakingBadge', Math.max(15, Number(brkSt.size) || 22));
      const w2 = Math.max(110, ctx.measureText(brkTxt).width + 36);
      const rH = 44;
      const bx = showCat ? ribCursorX : padX;
      ctx.fillStyle = brkSt.shapeBg && brkSt.shapeBg !== 'auto' ? brkSt.shapeBg : '#FFFFFF';
      ctx.fillRect(bx, ribY, w2, rH);
      ctx.fillStyle = brkSt.color && brkSt.color !== 'auto' ? brkSt.color : s.accentColor;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(brkTxt, bx + w2 / 2, ribY + rH / 2 + 1);
      interactiveBoxes.breakingBadge = { x: bx, y: ribY, w: w2, h: rH, label: 'ব্রেকিং ব্যাজ' };
      ctx.restore();
    }

    drawEditorialTypography(ctx, rc, {
      x: padX,
      y: ribY + (showCat || showBrk ? 58 : 16),
      maxW: W - padX * 2,
      maxH: Math.max(110, deckBottom - ribY - 154),
      align: 'left',
      isLightBg: cleanBg ? isLightBg : false,
      overrideTextColor: cleanBg ? undefined : '#FFFFFF',
      overrideSubColor: cleanBg ? undefined : 'rgba(255,255,255,0.78)',
      overrideHighlightColor: cleanBg ? undefined : s.accentColor,
      overrideSideBarShow: false,
      overrideHighlightStyle: 'marker',
    });

    const footRuleY = deckBottom - 84;
    const footMidY = footRuleY + 34;
    const footTextCol = cleanBg ? s.textColor : '#E2E8F0';
    ctx.save();
    if (showFooterBar) {
      ctx.fillStyle = cleanBg && isLightBg ? 'rgba(15,23,42,0.18)' : 'rgba(255,255,255,0.22)';
      ctx.fillRect(padX, footRuleY, W - padX * 2, 1.5);
    }
    if (isElementActive(s, 'domain') && s.domainPosMode !== 'custom' && (s.domainText || '').trim()) {
      const domSt = getTextElementStyle(s, 'domain');
      if (showFooterBar) drawGlobeIcon(ctx, padX + 12, footMidY, 12, footTextCol);
      ctx.font = buildCanvasFontString(s, 'domain', Math.max(15, Number(domSt.size) || 20));
      ctx.fillStyle = domSt.color && domSt.color !== 'auto' ? domSt.color : footTextCol;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(s.domainText.trim(), padX + (showFooterBar ? 34 : 0), footMidY + 1);
      interactiveBoxes.domain = {
        x: padX,
        y: footRuleY + 8,
        w: 320,
        h: 48,
        label: 'ওয়েবসাইট',
      };
    }
    if (isElementActive(s, 'socialHandle') && (s.socialHandleText || '').trim()) {
      const hdl = s.socialHandleText.trim();
      const hdlSt = getTextElementStyle(s, 'socialHandle');
      const hdlOff = getElOffset(s, 'socialHandle');
      ctx.font = buildCanvasFontString(s, 'socialHandle', Math.max(15, Number(hdlSt.size) || 20));
      ctx.fillStyle = hdlSt.color && hdlSt.color !== 'auto' ? hdlSt.color : footTextCol;
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      ctx.fillText(hdl, W - padX + hdlOff.dx, footMidY + 1 + hdlOff.dy);
      interactiveBoxes.socialHandle = {
        x: W - padX - 240 + hdlOff.dx,
        y: footRuleY + 8 + hdlOff.dy,
        w: 240,
        h: 48,
        label: 'সোশ্যাল হ্যান্ডেল',
      };
    }

    if (showFooterBar) {
      ctx.fillStyle = s.accentColor;
      ctx.fillRect(0, deckBottom - 16, W, 16);
    }
    ctx.restore();
    return { handled: true, photoRect, seamY: null };
  }

  if (tpl === 'good_news_marker') {
    const padX = 76;
    overlayPaperGrain(ctx, s, 0, 0, W, deckBottom);

    const topRuleY = 72;
    ctx.save();
    if (showHeader) {
      ctx.fillStyle = isLightBg ? '#18181B' : '#F4F4F5';
      ctx.fillRect(padX, topRuleY, W - padX * 2, 2.5);
    }
    if (isElementActive(s, 'domain') && s.domainPosMode !== 'custom' && (s.domainText || '').trim()) {
      const domSt = getTextElementStyle(s, 'domain');
      const brandTxt = s.domainText
        .replace(/^https?:\/\//i, '')
        .replace(/\/+$/, '')
        .toUpperCase();
      ctx.font = buildCanvasFontString(s, 'domain', Math.max(15, Number(domSt.size) || 20));
      const bw = ctx.measureText(brandTxt).width;
      ctx.fillStyle = domSt.color && domSt.color !== 'auto' ? domSt.color : isLightBg ? '#18181B' : '#F4F4F5';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'bottom';
      ctx.fillText(brandTxt, padX, topRuleY - 10);
      interactiveBoxes.domain = {
        x: padX - 4,
        y: topRuleY - 38,
        w: bw + 12,
        h: 32,
        label: 'ওয়েবসাইট',
      };
    }

    if (isElementActive(s, 'category') && s.categoryPosMode !== 'custom' && (s.category || '').trim()) {
      const catTxt = s.category.trim().toUpperCase();
      const catSt = getTextElementStyle(s, 'category');
      ctx.font = buildCanvasFontString(s, 'category', Math.max(15, Number(catSt.size) || 20));
      ctx.fillStyle =
        catSt.color && catSt.color !== 'auto'
          ? catSt.color
          : isLightBg
          ? '#18181B'
          : '#F4F4F5';
      ctx.textAlign = 'right';
      ctx.fillText(catTxt, W - padX, topRuleY - 10);
      interactiveBoxes.category = {
        x: W - padX - 260,
        y: topRuleY - 38,
        w: 260,
        h: 32,
        label: 'ক্যাটাগরি',
      };
    }
    ctx.restore();

    const photoH = Math.round(deckBottom * 0.36);
    const botRuleY = deckBottom - 76;
    const photoY = botRuleY - photoH - 28;
    drawEditorialTypography(ctx, rc, {
      x: padX,
      y: topRuleY + 24,
      maxW: W - padX * 2,
      maxH: Math.max(140, photoY - topRuleY - 40),
      align: 'left',
      isLightBg,
      overrideHighlightColor: cleanBg ? undefined : isLightHex(s.highlightColor) ? s.highlightColor : '#FACC15',
      overrideSideBarShow: false,
      overrideHighlightStyle: 'marker',
    });

    const photoRect = { x: padX, y: photoY, w: W - padX * 2 - 14, h: photoH };
    const pBox = resolvePhotoBox(s, photoRect.x, photoRect.y, photoRect.w, photoRect.h, 0);
    const seamY = pBox.y + pBox.h;
    if (isElementActive(s, 'photo') && showFrame) {
      ctx.save();
      ctx.fillStyle = s.accentColor;
      if (pBox.r > 0) {
        roundRect(ctx, pBox.x + 14, pBox.y + 14, pBox.w, pBox.h, pBox.r);
        ctx.fill();
      } else {
        ctx.fillRect(pBox.x + 14, pBox.y + 14, pBox.w, pBox.h);
      }
      ctx.restore();
    }
    drawPhotoArea(ctx, rc, photoRect.x, photoRect.y, photoRect.w, photoRect.h, 0);
    drawPhotoCreditAuto(pBox.x + 14, seamY - 12);

    if (showFooterBar) {
      ctx.save();
      ctx.fillStyle = isLightBg ? '#18181B' : '#F4F4F5';
      ctx.fillRect(padX, botRuleY, W - padX * 2 - 96, 2.5);
      const ax = W - padX - 78;
      const ay = botRuleY;
      ctx.strokeStyle = isLightBg ? '#18181B' : '#F4F4F5';
      ctx.lineWidth = 3.5;
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(ax, ay - 8);
      ctx.lineTo(ax + 44, ay - 8);
      ctx.lineTo(ax + 44, ay - 20);
      ctx.lineTo(ax + 74, ay);
      ctx.lineTo(ax + 44, ay + 20);
      ctx.lineTo(ax + 44, ay + 8);
      ctx.lineTo(ax, ay + 8);
      ctx.closePath();
      ctx.stroke();
      ctx.restore();
    }
    return { handled: true, photoRect: pBox, seamY };
  }

  if (tpl === 'speaker_quote_banner') {
    const photoH = Math.round(deckBottom * 0.56);
    const photoRect = { x: 0, y: 0, w: W, h: photoH };
    const seamY = photoH;
    drawPhotoArea(ctx, rc, 0, 0, W, photoH, 0);
    if (isLogoAuto && isElementActive(s, 'logo')) drawBrandLogo(ctx, rc, 28, 24, 46, false, false, true);

    const drawTickerBar = (ty: number, enabled: boolean) => {
      if (!enabled) return;
      ctx.save();
      ctx.fillStyle = isLightBg ? '#14181C' : '#0B0D10';
      ctx.fillRect(0, ty, W, 16);
      ctx.fillStyle = s.accentColor;
      for (let sx = 0; sx < W; sx += 44) {
        ctx.fillRect(sx, ty + 2, 26, 12);
      }
      ctx.restore();
    };
    drawTickerBar(photoH, showAccents);
    drawTickerBar(deckBottom - 16, showFooterBar);

    const deckY = photoH + 16;
    const deckH = deckBottom - deckY - 16;
    overlayPaperGrain(ctx, s, 0, deckY, W, deckH);

    if (showAccents) {
      const qLineY = deckY + 46;
      ctx.save();
      ctx.fillStyle = s.accentColor;
      ctx.fillRect(54, qLineY, W / 2 - 125, 3);
      ctx.fillRect(W / 2 + 71, qLineY, W / 2 - 125, 3);
      ctx.font = '900 112px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      ctx.fillText('“”', W / 2, deckY + 12);
      ctx.restore();
    }

    const speakerTxt = isElementActive(s, 'subhead') ? (s.subhead || '').trim() : '';
    if (speakerTxt) {
      const subSt = getTextElementStyle(s, 'subhead');
      const subOff = getElOffset(s, 'subhead');
      ctx.save();
      ctx.font = buildCanvasFontString(s, 'subhead', Math.max(18, Number(subSt.size) || 28));
      const spW = Math.min(W - 140, Math.max(320, ctx.measureText(speakerTxt).width + 90));
      const spH = 54;
      const spX = (W - spW) / 2 + subOff.dx;
      const spY = deckBottom - 84 + subOff.dy;
      ctx.fillStyle = subSt.shapeBg && subSt.shapeBg !== 'auto' ? subSt.shapeBg : s.accentColor;
      ctx.fillRect(spX, spY, spW, spH);
      ctx.fillStyle =
        subSt.color && subSt.color !== 'auto'
          ? subSt.color
          : isLightHex(s.accentColor)
          ? '#141619'
          : '#FFFFFF';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(speakerTxt, spX + spW / 2, spY + spH / 2 + 1);
      interactiveBoxes.subhead = { x: spX, y: spY, w: spW, h: spH, label: 'বক্তার নাম' };
      ctx.restore();
    }

    drawEditorialTypography(ctx, rc, {
      x: 68,
      y: deckY + (showAccents ? 86 : 26),
      maxW: W - 136,
      maxH: Math.max(95, deckBottom - (speakerTxt ? 98 : 32) - (deckY + (showAccents ? 86 : 26))),
      align: 'center',
      isLightBg,
      overrideSideBarShow: false,
      overrideSubhead: '',
    });
    return { handled: true, photoRect, seamY };
  }

  if (tpl === 'world_map_breaking') {
    const photoH = Math.round(deckBottom * 0.64);
    const footH = 66;
    const photoRect = { x: 18, y: 12, w: W - 36, h: photoH };
    const seamY = photoRect.y + photoRect.h;

    if (showHeader) {
      ctx.fillStyle = s.accentColor;
      ctx.fillRect(0, 0, W, 12);
    }
    drawPhotoArea(ctx, rc, photoRect.x, photoRect.y, photoRect.w, photoRect.h, 22);

    if (isLogoAuto && isElementActive(s, 'logo')) drawBrandLogo(ctx, rc, 40, 32, 48, false, false, true);

    if (showAccents) {
      ctx.save();
      ctx.strokeStyle = s.accentColor;
      ctx.lineWidth = 6;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(W - 115, 58);
      ctx.lineTo(W - 46, 58);
      ctx.moveTo(W - 66, 40);
      ctx.lineTo(W - 46, 58);
      ctx.lineTo(W - 66, 76);
      ctx.stroke();
      ctx.restore();
    }

    const deckY = seamY;
    const deckH = deckBottom - deckY - footH;
    overlayPaperGrain(ctx, s, 0, deckY, W, deckH);
    if (showAccents) {
      ctx.save();
      ctx.fillStyle = isLightBg ? 'rgba(20, 24, 28, 0.06)' : 'rgba(255, 255, 255, 0.06)';
      for (let gy = deckY + 24; gy < deckBottom - footH - 12; gy += 14) {
        for (let gx = 40; gx < W - 40; gx += 14) {
          if (Math.sin(gx * 0.015) * Math.cos(gy * 0.02) > 0.05) {
            ctx.beginPath();
            ctx.arc(gx, gy, 2.3, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }
      ctx.restore();
    }

    let pillBottom = seamY + 12;
    if (isElementActive(s, 'category') && s.categoryPosMode !== 'custom' && (s.category || '').trim()) {
      const catTxt = s.category.trim();
      const catSt = getTextElementStyle(s, 'category');
      const catFs = Math.max(16, Number(catSt.size) || 28);
      ctx.font = buildCanvasFontString(s, 'category', catFs);
      const pillW = Math.min(W - 200, Math.max(300, ctx.measureText(catTxt).width + 90));
      const pillH = 62;
      const pillX = (W - pillW) / 2;
      const pillY = seamY - pillH / 2;
      pillBottom = pillY + pillH;
      ctx.save();
      ctx.fillStyle = catSt.shapeBg && catSt.shapeBg !== 'auto' ? catSt.shapeBg : s.accentColor;
      roundRect(ctx, pillX, pillY, pillW, pillH, 16);
      ctx.fill();
      ctx.fillStyle =
        catSt.color && catSt.color !== 'auto'
          ? catSt.color
          : isLightHex(s.accentColor)
          ? '#141619'
          : '#FFFFFF';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(catTxt, W / 2, pillY + pillH / 2 + 1);
      interactiveBoxes.category = { x: pillX, y: pillY, w: pillW, h: pillH, label: 'ক্যাটাগরি' };
      ctx.restore();
    }

    drawEditorialTypography(ctx, rc, {
      x: 48,
      y: pillBottom + 16,
      maxW: W - 96,
      maxH: Math.max(100, deckBottom - footH - pillBottom - 24),
      align: 'left',
      isLightBg,
      overrideSideBarShow: true,
      overrideSideBarStyle: 'solid',
    });

    const fY = deckBottom - footH;
    const fMid = fY + footH / 2;
    const hasDom =
      isElementActive(s, 'domain') &&
      s.domainPosMode !== 'custom' &&
      Boolean((s.domainText || '').trim());
    const hasSoc = isElementActive(s, 'socialHandle') && Boolean((s.socialHandleText || '').trim());
    ctx.save();
    if (showFooterBar) {
      ctx.fillStyle = s.accentColor;
      ctx.fillRect(0, fY, W, footH);
    }
    const fg = showFooterBar
      ? isLightHex(s.accentColor)
        ? '#141619'
        : '#FFFFFF'
      : s.textColor;
    if (hasDom) {
      const domSt = getTextElementStyle(s, 'domain');
      const domCol = domSt.color && domSt.color !== 'auto' ? domSt.color : fg;
      if (showFooterBar) drawGlobeIcon(ctx, 54, fMid, 13, domCol);
      ctx.font = buildCanvasFontString(s, 'domain', Math.max(15, Number(domSt.size) || 21));
      const dw = ctx.measureText(s.domainText.trim()).width;
      ctx.fillStyle = domCol;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(s.domainText.trim(), showFooterBar ? 78 : 48, fMid + 1);
      interactiveBoxes.domain = {
        x: 40,
        y: fY + 8,
        w: dw + 54,
        h: footH - 16,
        label: 'ওয়েবসাইট',
      };
    }
    if (hasSoc) {
      const hdl = s.socialHandleText.trim();
      const hdlSt = getTextElementStyle(s, 'socialHandle');
      const hdlOff = getElOffset(s, 'socialHandle');
      const icW = showFooterBar
        ? drawSocialIconsRow(ctx, W - 400 + hdlOff.dx, fMid + hdlOff.dy, fg, s.accentColor, 5)
        : 0;
      ctx.font = buildCanvasFontString(s, 'socialHandle', Math.max(15, Number(hdlSt.size) || 20));
      const str = `/${hdl.replace(/^@/, '')}`;
      const hw = ctx.measureText(str).width;
      ctx.fillStyle = hdlSt.color && hdlSt.color !== 'auto' ? hdlSt.color : fg;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(str, W - 400 + icW + 10 + hdlOff.dx, fMid + 1 + hdlOff.dy);
      interactiveBoxes.socialHandle = {
        x: W - 404 + hdlOff.dx,
        y: fY + 8 + hdlOff.dy,
        w: icW + hw + 24,
        h: footH - 16,
        label: 'সোশ্যাল হ্যান্ডেল',
      };
    }
    ctx.restore();
    return { handled: true, photoRect, seamY };
  }

  if (tpl === 'sorboshesh_frame') {
    const bgCol = cleanBg ? s.bgColor : isLightBg ? '#052732' : s.bgColor;
    ctx.fillStyle = bgCol;
    ctx.fillRect(0, 0, W, deckBottom);
    overlayPaperGrain(ctx, s, 0, 0, W, deckBottom);

    ctx.save();
    if (showHeader) {
      ctx.fillStyle = s.accentColor;
      ctx.fillRect(26, 22, 42, 74);
      ctx.fillRect(76, 22, 10, 74);
      ctx.fillRect(94, 22, 6, 74);
    }

    if (isElementActive(s, 'category') && s.categoryPosMode !== 'custom' && (s.category || '').trim()) {
      const catTxt = s.category.trim();
      const catSt = getTextElementStyle(s, 'category');
      const catFs = Math.max(22, Number(catSt.size) || 46);
      ctx.font = buildCanvasFontString(s, 'category', catFs);
      const cw = ctx.measureText(catTxt).width;
      ctx.fillStyle = catSt.color && catSt.color !== 'auto' ? catSt.color : cleanBg ? s.textColor : '#FFFFFF';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillText(catTxt, showHeader ? 122 : 34, 24);
      interactiveBoxes.category = { x: showHeader ? 118 : 30, y: 20, w: Math.max(200, cw + 16), h: catFs + 18, label: 'ক্যাটাগরি' };
    }

    if (isElementActive(s, 'subhead') && (s.subhead || '').trim()) {
      const subSt = getTextElementStyle(s, 'subhead');
      const subOff = getElOffset(s, 'subhead');
      const bx = 26 + subOff.dx;
      const by = 98 + subOff.dy;
      ctx.fillStyle = subSt.shapeBg && subSt.shapeBg !== 'auto' ? subSt.shapeBg : '#090B0E';
      ctx.fillRect(bx, by, 690, 48);
      if (showAccents) {
        ctx.fillStyle = s.accentColor;
        ctx.fillRect(bx + 534, by - 10, 156, 10);
      }
      const subLine = s.subhead.trim();
      ctx.font = buildCanvasFontString(s, 'subhead', Math.max(14, Number(subSt.size) || 22));
      ctx.fillStyle = subSt.color && subSt.color !== 'auto' ? subSt.color : '#F8FAFC';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(truncateText(ctx, subLine, 640), bx + 50, by + 24);
      interactiveBoxes.subhead = { x: bx, y: by, w: 690, h: 48, label: 'উপ-শিরোনাম' };
    }

    if (isElementActive(s, 'date') && dateText && s.datePosition !== 'custom') {
      const dtSt = getTextElementStyle(s, 'date');
      const dtW = 285;
      const dtH = 54;
      const dtX = W - dtW - 28;
      const dtY = 88;
      ctx.fillStyle = dtSt.shapeBg && dtSt.shapeBg !== 'auto' ? dtSt.shapeBg : '#FFFFFF';
      ctx.fillRect(dtX, dtY, dtW, dtH);
      if (showFrame) {
        ctx.strokeStyle = s.accentColor;
        ctx.lineWidth = 4;
        ctx.strokeRect(dtX, dtY, dtW, dtH);
      }
      ctx.font = buildCanvasFontString(s, 'date', Math.max(15, Number(dtSt.size) || 24));
      ctx.fillStyle = dtSt.color && dtSt.color !== 'auto' ? dtSt.color : '#111827';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(dateText, dtX + dtW / 2, dtY + dtH / 2 + 1);
      interactiveBoxes.date = { x: dtX, y: dtY, w: dtW, h: dtH, label: 'তারিখ' };
    }
    ctx.restore();

    const photoX = 66;
    const photoY = 216;
    const photoW = W - 132;
    const photoH = Math.round(deckBottom * 0.44);
    const photoRect = { x: photoX, y: photoY, w: photoW, h: photoH };
    const pBox = resolvePhotoBox(s, photoX, photoY, photoW, photoH, 0);
    const seamY = pBox.y + pBox.h;
    drawPhotoArea(ctx, rc, photoX, photoY, photoW, photoH, 0);
    if (isElementActive(s, 'photo') && showFrame) {
      ctx.save();
      ctx.strokeStyle = s.accentColor;
      ctx.lineWidth = 5;
      if (pBox.r > 0) {
        roundRect(ctx, pBox.x, pBox.y, pBox.w, pBox.h, pBox.r);
        ctx.stroke();
      } else {
        ctx.strokeRect(pBox.x, pBox.y, pBox.w, pBox.h);
      }
      ctx.restore();
    }
    if (isLogoAuto && isElementActive(s, 'logo')) {
      ctx.save();
      if (showCardBox) {
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(pBox.x + pBox.w - 260, seamY - 76, 255, 71);
      }
      drawBrandLogo(ctx, rc, pBox.x + pBox.w - 248, seamY - 64, 46, showCardBox ? true : isLightBg, false, !showCardBox);
      ctx.restore();
    }

    const trapH = 74;
    drawEditorialTypography(ctx, rc, {
      x: 64,
      y: seamY + 24,
      maxW: W - 128,
      maxH: Math.max(100, deckBottom - trapH - seamY - 38),
      align: 'center',
      isLightBg: cleanBg ? isLightBg : false,
      overrideTextColor: cleanBg ? undefined : '#FFFFFF',
      overrideHighlightColor: cleanBg ? undefined : '#FACC15',
      overrideSideBarShow: false,
      overrideSubhead: '',
    });

    const bY = deckBottom - trapH;
    const hasCta =
      isElementActive(s, 'footerCta') &&
      s.footerCtaPosMode !== 'custom' &&
      Boolean((s.footerCta || '').trim());
    ctx.save();
    if (showFooterBar) {
      ctx.fillStyle = s.accentColor;
      ctx.fillRect(0, deckBottom - 26, W, 26);
    }
    if (hasCta) {
      const ctaSt = getTextElementStyle(s, 'footerCta');
      const tw = 610;
      const tx1 = (W - tw) / 2;
      ctx.fillStyle = ctaSt.shapeBg && ctaSt.shapeBg !== 'auto' ? ctaSt.shapeBg : s.accentColor;
      ctx.beginPath();
      ctx.moveTo(tx1, deckBottom);
      ctx.lineTo(tx1 + 36, bY);
      ctx.lineTo(tx1 + tw - 36, bY);
      ctx.lineTo(tx1 + tw, deckBottom);
      ctx.closePath();
      ctx.fill();

      const ctaStr = s.footerCta.trim();
      ctx.font = buildCanvasFontString(s, 'footerCta', Math.max(18, Number(ctaSt.size) || 34));
      ctx.fillStyle =
        ctaSt.color && ctaSt.color !== 'auto'
          ? ctaSt.color
          : isLightHex(s.accentColor)
          ? '#141619'
          : '#FFFFFF';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(ctaStr, W / 2, bY + trapH / 2 + 4);
      interactiveBoxes.footerCta = {
        x: tx1,
        y: bY,
        w: tw,
        h: trapH,
        label: 'বিস্তারিত কমেন্টে',
      };
    }
    ctx.restore();
    return { handled: true, photoRect: pBox, seamY };
  }

  if (tpl === 'live_breaking_bullet') {
    ctx.fillStyle = cleanBg ? s.bgColor : '#050608';
    ctx.fillRect(0, 0, W, deckBottom);
    const photoH = Math.round(deckBottom * 0.48);
    const photoRect = { x: 0, y: 0, w: W, h: photoH };
    drawPhotoArea(ctx, rc, 0, 0, W, photoH, 0);

    if (!cleanBg && showAccents) {
      const fade = ctx.createLinearGradient(0, photoH * 0.45, 0, photoH);
      fade.addColorStop(0, 'rgba(5, 6, 8, 0)');
      fade.addColorStop(1, '#050608');
      ctx.fillStyle = fade;
      ctx.fillRect(0, 0, W, photoH);
    }

    if (isLogoAuto && isElementActive(s, 'logo')) {
      drawBrandLogo(ctx, rc, 44, 34, 46, cleanBg ? isLightBg : false, false, !cleanBg || isElementActive(s, 'photo'));
    }

    if (showHeader) {
      ctx.save();
      const liveW = 148;
      const liveH = 44;
      const liveX = W - liveW - 44;
      const liveY = 42;
      ctx.fillStyle = s.accentColor;
      roundRect(ctx, liveX, liveY, liveW, liveH, liveH / 2);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(liveX + 24, liveY + liveH / 2, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = s.accentColor;
      ctx.beginPath();
      ctx.moveTo(liveX + 20, liveY + liveH / 2 - 6);
      ctx.lineTo(liveX + 30, liveY + liveH / 2);
      ctx.lineTo(liveX + 20, liveY + liveH / 2 + 6);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '800 20px Inter, sans-serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText('LIVE', liveX + 46, liveY + liveH / 2 + 1);
      ctx.restore();
    }

    const ribY = Math.round(deckBottom * 0.38);
    const ribH = 88;
    const hasBrk = isElementActive(s, 'breakingBadge') && Boolean((s.breakingBadgeText || '').trim());
    if (hasBrk) {
      const brkTxt = s.breakingBadgeText.trim();
      const brkSt = getTextElementStyle(s, 'breakingBadge');
      const brkOff = getElOffset(s, 'breakingBadge');
      const by = ribY + brkOff.dy;
      const bx = brkOff.dx;
      ctx.save();
      ctx.fillStyle = brkSt.shapeBg && brkSt.shapeBg !== 'auto' ? brkSt.shapeBg : s.accentColor;
      ctx.beginPath();
      ctx.moveTo(bx, by);
      ctx.lineTo(bx + 660, by);
      ctx.lineTo(bx + 632, by + ribH);
      ctx.lineTo(bx, by + ribH);
      ctx.closePath();
      ctx.fill();
      if (showAccents) {
        ctx.beginPath();
        ctx.moveTo(bx + 676, by);
        ctx.lineTo(bx + 718, by);
        ctx.lineTo(bx + 690, by + ribH);
        ctx.lineTo(bx + 648, by + ribH);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.moveTo(bx + 734, by);
        ctx.lineTo(bx + 776, by);
        ctx.lineTo(bx + 748, by + ribH);
        ctx.lineTo(bx + 706, by + ribH);
        ctx.closePath();
        ctx.fill();
      }
      ctx.font = buildCanvasFontString(s, 'breakingBadge', Math.max(24, Number(brkSt.size) || 46));
      ctx.fillStyle = brkSt.color && brkSt.color !== 'auto' ? brkSt.color : '#FFFFFF';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(truncateText(ctx, brkTxt, 520), bx + 72, by + ribH / 2 + 2);
      interactiveBoxes.breakingBadge = {
        x: bx,
        y: by,
        w: 660,
        h: ribH,
        label: 'ব্রেকিং ব্যাজ',
      };
      ctx.restore();
    }

    if (isElementActive(s, 'category') && s.categoryPosMode !== 'custom' && (s.category || '').trim()) {
      const catTxt = s.category.trim().toUpperCase();
      const catSt = getTextElementStyle(s, 'category');
      ctx.save();
      ctx.fillStyle = catSt.shapeBg && catSt.shapeBg !== 'auto' ? catSt.shapeBg : '#FFFFFF';
      ctx.beginPath();
      ctx.moveTo(395, ribY + ribH);
      ctx.lineTo(748, ribY + ribH);
      ctx.lineTo(718, ribY + ribH + 78);
      ctx.lineTo(365, ribY + ribH + 78);
      ctx.closePath();
      ctx.fill();
      ctx.font = buildCanvasFontString(s, 'category', Math.max(22, Number(catSt.size) || 40));
      ctx.fillStyle = catSt.color && catSt.color !== 'auto' ? catSt.color : s.accentColor;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(truncateText(ctx, catTxt, 310), 558, ribY + ribH + 40);
      interactiveBoxes.category = {
        x: 365,
        y: ribY + ribH,
        w: 380,
        h: 78,
        label: 'ক্যাটাগরি',
      };
      ctx.restore();
    }

    const boxX = 64;
    const boxY = ribY + ribH + 104;
    const boxW = W - 128;
    const boxH = deckBottom - boxY - 56;
    ctx.save();
    if (showCardBox) {
      ctx.strokeStyle = cleanBg && isLightBg ? 'rgba(15,23,42,0.45)' : 'rgba(255,255,255,0.72)';
      ctx.lineWidth = 2.5;
      ctx.strokeRect(boxX, boxY, boxW, boxH);

      if (showAccents) {
        for (let i = 0; i < 3; i++) {
          const sx = boxX - 10 + i * 24;
          ctx.fillStyle = cleanBg && isLightBg ? '#111827' : '#FFFFFF';
          ctx.beginPath();
          ctx.moveTo(sx, boxY - 14);
          ctx.lineTo(sx + 12, boxY - 14);
          ctx.lineTo(sx + 4, boxY + 14);
          ctx.lineTo(sx - 8, boxY + 14);
          ctx.closePath();
          ctx.fill();
        }
        ctx.fillStyle = s.accentColor;
        ctx.beginPath();
        ctx.moveTo(boxX + 72, boxY - 14);
        ctx.lineTo(boxX + 265, boxY - 14);
        ctx.lineTo(boxX + 255, boxY + 14);
        ctx.lineTo(boxX + 62, boxY + 14);
        ctx.closePath();
        ctx.fill();
      }
    }

    if (isElementActive(s, 'socialHandle') && (s.socialHandleText || '').trim()) {
      const hdl = s.socialHandleText.trim();
      const hdlSt = getTextElementStyle(s, 'socialHandle');
      const hdlOff = getElOffset(s, 'socialHandle');
      const tagW = 290;
      const tagH = 38;
      const tagX = boxX + boxW - tagW - 18 + hdlOff.dx;
      const tagY = boxY + boxH - tagH / 2 + hdlOff.dy;
      ctx.fillStyle = hdlSt.shapeBg && hdlSt.shapeBg !== 'auto' ? hdlSt.shapeBg : s.accentColor;
      ctx.beginPath();
      ctx.moveTo(tagX + 12, tagY);
      ctx.lineTo(tagX + tagW, tagY);
      ctx.lineTo(tagX + tagW - 12, tagY + tagH);
      ctx.lineTo(tagX, tagY + tagH);
      ctx.closePath();
      ctx.fill();
      ctx.font = buildCanvasFontString(s, 'socialHandle', Math.max(14, Number(hdlSt.size) || 18));
      ctx.fillStyle = hdlSt.color && hdlSt.color !== 'auto' ? hdlSt.color : '#FFFFFF';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(hdl, tagX + tagW / 2, tagY + tagH / 2 + 1);
      interactiveBoxes.socialHandle = {
        x: tagX,
        y: tagY,
        w: tagW,
        h: tagH,
        label: 'সোশ্যাল হ্যান্ডেল',
      };
    }
    ctx.restore();

    drawEditorialTypography(ctx, rc, {
      x: boxX + 36,
      y: boxY + 26,
      maxW: boxW - 72,
      maxH: Math.max(100, boxH - 58),
      align: 'left',
      isLightBg: cleanBg ? isLightBg : false,
      overrideTextColor: cleanBg ? undefined : s.accentColor,
      overrideSubColor: cleanBg ? undefined : '#E5E7EB',
      overrideHighlightColor: cleanBg ? undefined : '#FFFFFF',
      overrideSideBarShow: false,
    });
    return { handled: true, photoRect, seamY: null };
  }

  return { handled: false, photoRect: { x: 0, y: 0, w: W, h: deckBottom }, seamY: null };
}
