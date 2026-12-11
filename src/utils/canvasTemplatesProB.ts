import {
  buildCanvasFontString,
  getActivePaletteMeta,
  getElOffset,
  getTextElementStyle,
  hexToRgba,
  isChromeLayerActive,
  isElementActive,
  isLightHex,
  resolveActiveSponsor,
  resolvePhotoBox,
  roundRect,
  truncateText,
} from './canvasHelpers';
import {
  drawBorderlessDateBadge,
  drawBrandLogo,
  drawEditorialTypography,
  drawInsetCircularPhoto,
  drawPhotoArea,
  drawPhotoCredit,
  drawQrBox,
  getQrWidgetHeight,
  getUiBodyFontStack,
  overlayPaperGrain,
  type RenderContext,
} from './canvasDrawParts';
import type { ProTemplateResult } from './canvasTemplatesProA';

export function renderProTemplateB(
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
    if (s.creditPosMode === 'custom' || !isElementActive(s, 'credit')) return;
    drawPhotoCredit(ctx, rc, x, bottomY);
  };

  if (tpl === 'crimson_world_deck') {
    const borderW = showFrame ? 18 : 0;
    const photoH = Math.round(deckBottom * 0.56);
    const photoRect = { x: borderW, y: borderW, w: W - borderW * 2, h: photoH - borderW };
    const seamY = photoH;

    ctx.fillStyle = showFrame && !cleanBg ? s.accentColor : s.bgColor;
    ctx.fillRect(0, 0, W, photoH + 10);
    drawPhotoArea(ctx, rc, photoRect.x, photoRect.y, photoRect.w, photoRect.h, 0);

    if (isElementActive(s, 'date') && s.datePosition !== 'custom' && dateText) {
      const off = getElOffset(s, 'date');
      const dtSt = getTextElementStyle(s, 'date');
      ctx.save();
      ctx.fillStyle = dtSt.shapeBg && dtSt.shapeBg !== 'auto' ? dtSt.shapeBg : s.accentColor;
      ctx.fillRect(off.dx, off.dy, 235, 58);
      ctx.font = buildCanvasFontString(s, 'date', Number(dtSt.size) || 21);
      ctx.fillStyle = dtSt.color && dtSt.color !== 'auto' ? dtSt.color : '#FFFFFF';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(dateText, 118 + off.dx, 30 + off.dy);
      interactiveBoxes.date = { x: off.dx, y: off.dy, w: 235, h: 58, label: 'তারিখ' };
      ctx.restore();
    }

    if (isLogoAuto && isElementActive(s, 'logo')) {
      ctx.save();
      if (showHeader) {
        ctx.fillStyle = s.accentColor;
        ctx.fillRect(W - 140, 0, 140, 134);
      }
      drawBrandLogo(ctx, rc, W - 126, 36, 46, cleanBg && !showHeader ? isLightBg : false, false, !showHeader);
      ctx.restore();
    }

    const deckY = photoH + 10;
    const footH = 58;
    if (cleanBg) {
      ctx.fillStyle = s.bgColor;
    } else {
      const grad = ctx.createLinearGradient(0, deckY, 0, deckBottom);
      grad.addColorStop(0, s.accentColor);
      grad.addColorStop(0.35, '#6B0B0E');
      grad.addColorStop(1, '#3B0507');
      ctx.fillStyle = grad;
    }
    ctx.fillRect(0, deckY, W, deckBottom - deckY);

    drawEditorialTypography(ctx, rc, {
      x: 56,
      y: deckY + 20,
      maxW: W - 112,
      maxH: Math.max(110, deckBottom - footH - deckY - 82),
      align: 'center',
      isLightBg: cleanBg ? isLightBg : false,
      overrideTextColor: cleanBg ? undefined : '#FFFFFF',
      overrideSubColor: cleanBg ? undefined : 'rgba(255,255,255,0.82)',
      overrideHighlightColor: cleanBg ? undefined : '#FACC15',
      overrideSideBarShow: false,
    });

    if (isElementActive(s, 'footerCta') && s.footerCtaPosMode !== 'custom' && (s.footerCta || '').trim()) {
      const off = getElOffset(s, 'footerCta');
      const ctaSt = getTextElementStyle(s, 'footerCta');
      const ctaStr = s.footerCta.trim();
      const cW = Math.max(250, ctaStr.length * 16 + 70);
      const cH = 44;
      const cX = (W - cW) / 2 + off.dx;
      const cY = deckBottom - footH - cH - 14 + off.dy;
      ctx.save();
      ctx.fillStyle = ctaSt.shapeBg && ctaSt.shapeBg !== 'auto' ? ctaSt.shapeBg : 'rgba(20, 4, 6, 0.78)';
      roundRect(ctx, cX, cY, cW, cH, 12);
      ctx.fill();
      ctx.font = buildCanvasFontString(s, 'footerCta', Number(ctaSt.size) || 21);
      ctx.fillStyle = ctaSt.color && ctaSt.color !== 'auto' ? ctaSt.color : '#FFFFFF';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(ctaStr, cX + cW / 2, cY + cH / 2 + 1);
      interactiveBoxes.footerCta = {
        x: cX,
        y: cY,
        w: cW,
        h: cH,
        label: 'বিস্তারিত কমেন্টে',
      };
      ctx.restore();
    }

    const showDom = isElementActive(s, 'domain') && s.domainPosMode !== 'custom' && (s.domainText || '').trim();
    const showHdl = isElementActive(s, 'socialHandle') && (s.socialHandleText || '').trim();
    const footAutoFg = cleanBg && !showFooterBar ? s.textColor : '#FFFFFF';
    if (showFooterBar || showDom || showHdl) {
      const fY = deckBottom - footH;
      const fMid = fY + footH / 2;
      ctx.save();
      if (showFooterBar) {
        ctx.fillStyle = 'rgba(0,0,0,0.38)';
        ctx.fillRect(0, fY, W, footH);
      }
      if (showHdl) {
        const hdlOff = getElOffset(s, 'socialHandle');
        const hdlSt = getTextElementStyle(s, 'socialHandle');
        const hdlClean = s.socialHandleText.trim().replace(/^@/, '').toUpperCase();
        ctx.font = buildCanvasFontString(s, 'socialHandle', Math.min(24, Number(hdlSt.size) || 14));
        ctx.fillStyle = hdlSt.color && hdlSt.color !== 'auto' ? hdlSt.color : footAutoFg;
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillText(`ⓕ  FACEBOOK.COM/${hdlClean}   •   ▶  YOUTUBE.COM/@${hdlClean}`, 44 + hdlOff.dx, fMid + hdlOff.dy);
        interactiveBoxes.socialHandle = {
          x: 38 + hdlOff.dx,
          y: fY + 6 + hdlOff.dy,
          w: W * 0.58,
          h: footH - 12,
          label: 'সোশ্যাল হ্যান্ডেল',
        };
      }
      if (showDom) {
        const domOff = getElOffset(s, 'domain');
        const domSt = getTextElementStyle(s, 'domain');
        const dom = s.domainText
          .trim()
          .replace(/^https?:\/\//i, '')
          .replace(/\/+$/, '')
          .toUpperCase();
        ctx.font = buildCanvasFontString(s, 'domain', Math.min(24, Number(domSt.size) || 14));
        ctx.fillStyle = domSt.color && domSt.color !== 'auto' ? domSt.color : footAutoFg;
        ctx.textAlign = 'right';
        ctx.textBaseline = 'middle';
        ctx.fillText(`🌐  ${dom}`, W - 44 + domOff.dx, fMid + domOff.dy);
        interactiveBoxes.domain = {
          x: W - 340 + domOff.dx,
          y: fY + 6 + domOff.dy,
          w: 300,
          h: footH - 12,
          label: 'ওয়েবসাইট',
        };
      }
      ctx.restore();
    }
    return { handled: true, photoRect, seamY };
  }

  if (tpl === 'alap_quote_portrait') {
    const topBg = cleanBg ? s.bgColor : '#141517';
    ctx.fillStyle = topBg;
    ctx.fillRect(0, 0, W, deckBottom);
    const photoY = Math.round(deckBottom * 0.48);
    const photoH = deckBottom - photoY;
    const photoRect = { x: 0, y: photoY, w: W, h: photoH };
    drawPhotoArea(ctx, rc, 0, photoY, W, photoH, 0);

    if (!cleanBg && showAccents) {
      const fade = ctx.createLinearGradient(0, photoY - 20, 0, photoY + photoH * 0.45);
      fade.addColorStop(0, '#141517');
      fade.addColorStop(1, 'rgba(20, 21, 23, 0)');
      ctx.fillStyle = fade;
      ctx.fillRect(0, photoY - 20, W, photoH * 0.5);
    }
    overlayPaperGrain(ctx, s, 0, 0, W, photoY + 60);

    if (isLogoAuto && isElementActive(s, 'logo')) {
      drawBrandLogo(ctx, rc, 48, 36, 54, cleanBg ? isLightBg : false, false, false);
    }

    if (isElementActive(s, 'date') && s.datePosition !== 'custom' && dateText) {
      const off = getElOffset(s, 'date');
      const dtSt = getTextElementStyle(s, 'date');
      ctx.save();
      if (showAccents) {
        ctx.fillStyle = s.accentColor;
        ctx.fillRect(W - 265 + off.dx, 58 + off.dy, 5, 28);
      }
      ctx.font = buildCanvasFontString(s, 'date', Number(dtSt.size) || 22);
      ctx.fillStyle = dtSt.color && dtSt.color !== 'auto' ? dtSt.color : cleanBg ? s.textColor : '#F8FAFC';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(dateText, W - 250 + off.dx, 72 + off.dy);
      interactiveBoxes.date = { x: W - 265 + off.dx, y: 54 + off.dy, w: 230, h: 36, label: 'তারিখ' };
      ctx.restore();
    }

    if (showAccents) {
      ctx.save();
      ctx.fillStyle = s.accentColor;
      ctx.font = '900 130px Georgia, serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillText('“', 64, 150);
      ctx.restore();
    }

    const pillW = 660;
    const pillH = 114;
    const pillX = (W - pillW) / 2;
    const pillY = Math.round(deckBottom * 0.44);
    drawEditorialTypography(ctx, rc, {
      x: 64,
      y: 215,
      maxW: W - 128,
      maxH: Math.max(110, pillY - 228),
      align: 'center',
      isLightBg: cleanBg ? isLightBg : false,
      overrideTextColor: cleanBg ? undefined : '#FACC15',
      overrideHighlightColor: cleanBg ? undefined : '#FFFFFF',
      overrideSideBarShow: false,
      overrideSubhead: '',
    });

    const spName = isElementActive(s, 'subhead') ? (s.subhead || '').trim() : '';
    const spRole =
      isElementActive(s, 'category') && s.categoryPosMode !== 'custom' ? (s.category || '').trim() : '';
    if (spName || spRole) {
      const subSt = getTextElementStyle(s, 'subhead');
      const catSt = getTextElementStyle(s, 'category');
      const off = spName ? getElOffset(s, 'subhead') : getElOffset(s, 'category');
      const px = pillX + off.dx;
      const py = pillY + off.dy;
      ctx.save();
      if (showCardBox) {
        ctx.fillStyle = subSt.shapeBg && subSt.shapeBg !== 'auto' ? subSt.shapeBg : s.accentColor;
        roundRect(ctx, px, py, pillW, pillH, 24);
        ctx.fill();
      }
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      if (spName) {
        ctx.fillStyle = subSt.color && subSt.color !== 'auto' ? subSt.color : '#FFFFFF';
        ctx.font = buildCanvasFontString(s, 'subhead', Math.min(44, Number(subSt.size) || 36));
        ctx.fillText(truncateText(ctx, spName, pillW - 40), px + pillW / 2, spRole ? py + 40 : py + pillH / 2);
        interactiveBoxes.subhead = {
          x: px,
          y: py,
          w: pillW,
          h: spRole ? pillH * 0.54 : pillH,
          label: 'বক্তার নাম',
        };
      }
      if (spRole) {
        ctx.font = buildCanvasFontString(s, 'category', Math.min(34, Number(catSt.size) || 25));
        ctx.fillStyle = catSt.color && catSt.color !== 'auto' ? catSt.color : 'rgba(255,255,255,0.92)';
        ctx.fillText(truncateText(ctx, spRole, pillW - 40), px + pillW / 2, spName ? py + 84 : py + pillH / 2);
        interactiveBoxes.category = {
          x: px,
          y: spName ? py + pillH * 0.54 : py,
          w: pillW,
          h: spName ? pillH * 0.46 : pillH,
          label: 'পদবী / ক্যাটাগরি',
        };
      }
      ctx.restore();
    }

    if (showFooterBar) {
      const segY = deckBottom - 14;
      ctx.fillStyle = '#D97706';
      ctx.fillRect(0, segY, W * 0.16, 14);
      ctx.fillStyle = '#6B7280';
      ctx.fillRect(W * 0.16, segY, W * 0.51, 14);
      ctx.fillStyle = s.accentColor;
      ctx.fillRect(W * 0.67, segY, W * 0.16, 14);
      ctx.fillStyle = '#6B7280';
      ctx.fillRect(W * 0.83, segY, W * 0.17, 14);
    }
    return { handled: true, photoRect, seamY: null };
  }

  if (tpl === 'break_news_ribbon_box') {
    if (cleanBg) {
      ctx.fillStyle = s.bgColor;
    } else {
      const grad = ctx.createLinearGradient(0, 0, W, deckBottom);
      grad.addColorStop(0, '#071E3D');
      grad.addColorStop(0.55, '#0F172A');
      grad.addColorStop(1, '#7F1D1D');
      ctx.fillStyle = grad;
    }
    ctx.fillRect(0, 0, W, deckBottom);

    const topTitle = (s.breakingBadgeText || '').replace(/^●\s*/, '').trim();
    if (isElementActive(s, 'breakingBadge') && topTitle) {
      const brkOff = getElOffset(s, 'breakingBadge');
      const brkSt = getTextElementStyle(s, 'breakingBadge');
      const sz = Math.max(24, Number(brkSt.size) || 54);
      ctx.save();
      ctx.font = buildCanvasFontString(s, 'breakingBadge', sz);
      ctx.fillStyle = brkSt.color && brkSt.color !== 'auto' ? brkSt.color : cleanBg ? s.textColor : '#FFFFFF';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      ctx.fillText(topTitle, W / 2 + brkOff.dx, 42 + brkOff.dy);
      const tw = Math.max(260, ctx.measureText(topTitle).width + 40);
      interactiveBoxes.breakingBadge = {
        x: W / 2 - tw / 2 + brkOff.dx,
        y: 36 + brkOff.dy,
        w: tw,
        h: sz + 14,
        label: 'ব্রেকিং / টপ ব্যাজ',
      };
      ctx.restore();
    }

    const photoX = 96;
    const photoY = 126;
    const photoW = W - 192;
    const photoH = Math.round(deckBottom * 0.43);
    const photoRect = { x: photoX, y: photoY, w: photoW, h: photoH };
    const pBox = resolvePhotoBox(s, photoX, photoY, photoW, photoH, 0);
    const seamY = pBox.y + pBox.h;
    drawPhotoArea(ctx, rc, photoX, photoY, photoW, photoH, 0);
    if (showFrame && isElementActive(s, 'photo')) {
      ctx.save();
      ctx.strokeStyle = cleanBg && isLightBg ? s.accentColor : '#FFFFFF';
      ctx.lineWidth = 4;
      if (pBox.r > 0) {
        roundRect(ctx, pBox.x, pBox.y, pBox.w, pBox.h, pBox.r);
        ctx.stroke();
      } else {
        ctx.strokeRect(pBox.x, pBox.y, pBox.w, pBox.h);
      }
      ctx.restore();
    }

    const ribW = photoW - 90;
    const ribH = 84;
    const ribX = photoX + 60;
    const ribY = photoY + photoH - 18;
    const catTxt =
      isElementActive(s, 'category') && s.categoryPosMode !== 'custom' ? (s.category || '').trim() : '';
    if (catTxt) {
      const catOff = getElOffset(s, 'category');
      const catSt = getTextElementStyle(s, 'category');
      const rx = ribX + catOff.dx;
      const ry = ribY + catOff.dy;
      const bgHex = catSt.shapeBg && catSt.shapeBg !== 'auto' ? catSt.shapeBg : s.accentColor;
      ctx.save();
      if (showAccents) {
        for (let i = 0; i < 4; i++) {
          const sx = rx - 38 + i * 16;
          ctx.fillStyle = bgHex;
          ctx.beginPath();
          ctx.moveTo(sx + 10, ry);
          ctx.lineTo(sx + 18, ry);
          ctx.lineTo(sx + 6, ry + ribH);
          ctx.lineTo(sx - 2, ry + ribH);
          ctx.closePath();
          ctx.fill();
        }
      }
      ctx.fillStyle = bgHex;
      ctx.beginPath();
      ctx.moveTo(rx + 26, ry);
      ctx.lineTo(rx + ribW, ry);
      ctx.lineTo(rx + ribW - 18, ry + ribH);
      ctx.lineTo(rx + 8, ry + ribH);
      ctx.closePath();
      ctx.fill();

      ctx.font = buildCanvasFontString(s, 'category', Math.min(54, Number(catSt.size) || 46));
      ctx.fillStyle = catSt.color && catSt.color !== 'auto' ? catSt.color : '#FFFFFF';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(catTxt.toUpperCase(), rx + ribW / 2 + 8, ry + ribH / 2 + 2);
      interactiveBoxes.category = { x: rx, y: ry, w: ribW, h: ribH, label: 'ক্যাটাগরি' };
      ctx.restore();
    }

    drawEditorialTypography(ctx, rc, {
      x: 84,
      y: ribY + ribH + 22,
      maxW: W - 168,
      maxH: Math.max(100, deckBottom - 84 - (ribY + ribH) - 24),
      align: 'center',
      isLightBg: cleanBg ? isLightBg : false,
      overrideTextColor: cleanBg ? undefined : '#FFFFFF',
      overrideSubColor: cleanBg ? undefined : 'rgba(255,255,255,0.85)',
      overrideHighlightColor: cleanBg ? undefined : '#FACC15',
      overrideSideBarShow: false,
    });

    if (isElementActive(s, 'domain') && s.domainPosMode !== 'custom' && (s.domainText || '').trim()) {
      const off = getElOffset(s, 'domain');
      const domSt = getTextElementStyle(s, 'domain');
      ctx.save();
      ctx.font = buildCanvasFontString(s, 'domain', Number(domSt.size) || 22);
      ctx.fillStyle = domSt.color && domSt.color !== 'auto' ? domSt.color : cleanBg ? s.textColor : 'rgba(255,255,255,0.85)';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(
        `www.${s.domainText.trim().replace(/^www\./i, '')}`,
        W / 2 + off.dx,
        deckBottom - 44 + off.dy
      );
      interactiveBoxes.domain = {
        x: W / 2 - 180 + off.dx,
        y: deckBottom - 62 + off.dy,
        w: 360,
        h: 36,
        label: 'ওয়েবসাইট',
      };
      ctx.restore();
    }
    return { handled: true, photoRect: pBox, seamY };
  }


  /* Redo batch: Dark BBC Breaking — hard TV anchor: a red BREAKING banner
     locked to the top of the card, night-city photo under it, black deck
     with dual pills and a huge left-aligned headline. */
  if (tpl === 'dark_bbc_breaking' && s.designVariant === 'redo_dark_bbc') {
    ctx.fillStyle = '#070709';
    ctx.fillRect(0, 0, W, deckBottom);

    // Top breaking banner
    const bannerH = 92;
    ctx.fillStyle = s.accentColor;
    ctx.fillRect(0, 0, W, bannerH);
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.fillRect(0, bannerH, W, 4);
    const brkTxt = (s.breakingBadgeText || '').replace(/^●\s*/, '').trim() || 'BREAKING';
    ctx.save();
    ctx.textBaseline = 'middle';
    if (isElementActive(s, 'breakingBadge')) {
      // Pulsing-style LIVE dot (static) + BREAKING wordmark
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(58, bannerH / 2, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = s.accentColor;
      ctx.beginPath();
      ctx.arc(58, bannerH / 2, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.font = `800 44px ${getUiBodyFontStack(s)}`;
      ctx.fillStyle = '#FFFFFF';
      ctx.textAlign = 'left';
      ctx.fillText(truncateText(ctx, brkTxt.toUpperCase(), W * 0.52), 88, bannerH / 2 + 2);
      interactiveBoxes.breakingBadge = { x: 40, y: 14, w: 420, h: bannerH - 28, label: 'ব্রেকিং / টপ ব্যাজ' };
    }
    ctx.restore();
    if (isLogoAuto && isElementActive(s, 'logo')) {
      drawBrandLogo(ctx, rc, W - 48, 22, 48, false, true, true);
    }

    // Night-city photo under the banner
    const photoTop = bannerH + 4;
    const photoH = Math.round((deckBottom - photoTop) * 0.5);
    const photoRect = { x: 0, y: photoTop, w: W, h: photoH };
    drawPhotoArea(ctx, rc, 0, photoTop, W, photoH, 0, 'night');
    const fade = ctx.createLinearGradient(0, photoTop + photoH * 0.45, 0, photoTop + photoH);
    fade.addColorStop(0, 'rgba(7,7,9,0)');
    fade.addColorStop(1, 'rgba(7,7,9,0.92)');
    ctx.fillStyle = fade;
    ctx.fillRect(0, photoTop + photoH * 0.45, W, photoH * 0.55);
    if (isElementActive(s, 'date') && dateText) {
      drawBorderlessDateBadge(ctx, rc, W - 48, photoTop + 22, 'right', true, false, false);
    }
    drawPhotoCreditAuto(48, photoTop + photoH - 60);

    // Black deck: dual pills, headline, footer row
    const padX = 56;
    const deckY = photoTop + photoH;
    ctx.fillStyle = '#070709';
    ctx.fillRect(0, deckY, W, deckBottom - deckY);
    ctx.fillStyle = s.accentColor;
    ctx.fillRect(0, deckY, W, 5);

    const pillY = deckY + 30;
    const pillH = 46;
    let pillX = padX;
    ctx.save();
    ctx.textBaseline = 'middle';
    const drawPill = (text: string, bg: string, fg: string, key: string) => {
      ctx.font = `800 25px ${getUiBodyFontStack(s)}`;
      const pw = Math.min(W - padX * 2, ctx.measureText(text).width + 44);
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.moveTo(pillX, pillY);
      ctx.lineTo(pillX + pw, pillY);
      ctx.lineTo(pillX + pw - 14, pillY + pillH);
      ctx.lineTo(pillX - 14, pillY + pillH);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = fg;
      ctx.textAlign = 'center';
      ctx.fillText(truncateText(ctx, text, pw - 30), pillX + pw / 2 - 7, pillY + pillH / 2 + 1);
      interactiveBoxes[key] = { x: pillX, y: pillY, w: pw, h: pillH, label: key };
      pillX += pw + 16;
    };
    if (isElementActive(s, 'breakingBadge')) drawPill('LIVE', s.accentColor, '#FFFFFF', 'breakingBadge');
    const catTxt =
      isElementActive(s, 'category') && s.categoryPosMode !== 'custom' ? (s.category || '').trim() : '';
    if (catTxt) drawPill(catTxt, '#FFFFFF', '#111827', 'category');
    if (showAccents) {
      ctx.fillStyle = s.accentColor;
      for (let d = 0; d < 3; d++) {
        ctx.beginPath();
        ctx.arc(W - padX - 64 + d * 32, pillY + pillH / 2, 10, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();

    const botAreaY = deckBottom - 104;
    drawEditorialTypography(ctx, rc, {
      x: padX,
      y: pillY + pillH + 24,
      maxW: W - padX * 2,
      maxH: Math.max(110, botAreaY - (pillY + pillH) - 36),
      align: 'left',
      isLightBg: false,
      overrideTextColor: '#FFFFFF',
      overrideSubColor: 'rgba(255,255,255,0.82)',
      overrideHighlightColor: '#FACC15',
      overrideSideBarShow: false,
      anchor: 'top',
    });

    ctx.save();
    const btnH = 44;
    if (isElementActive(s, 'footerCta') && s.footerCtaPosMode !== 'custom' && (s.footerCta || '').trim()) {
      const ctaStr = s.footerCta.trim();
      ctx.font = `700 22px ${getUiBodyFontStack(s)}`;
      const b1W = Math.max(230, ctx.measureText(ctaStr).width + 56);
      ctx.fillStyle = s.accentColor;
      roundRect(ctx, padX, botAreaY, b1W, btnH, btnH / 2);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(ctaStr, padX + b1W / 2, botAreaY + btnH / 2 + 1);
      interactiveBoxes.footerCta = { x: padX, y: botAreaY, w: b1W, h: btnH, label: 'বিস্তারিত কমেন্টে' };
    }
    if (isElementActive(s, 'domain') && s.domainPosMode !== 'custom' && (s.domainText || '').trim()) {
      const srcStr = `${s.cardLang === 'en' ? 'Source : ' : 'সূত্র : '}${s.domainText.trim().replace(/^www\./i, '')}`;
      ctx.font = `600 22px ${getUiBodyFontStack(s)}`;
      const b2W = Math.max(300, ctx.measureText(srcStr).width + 56);
      const b2X = W - padX - b2W;
      ctx.strokeStyle = 'rgba(255,255,255,0.4)';
      ctx.lineWidth = 1.5;
      roundRect(ctx, b2X, botAreaY, b2W, btnH, btnH / 2);
      ctx.stroke();
      ctx.fillStyle = '#F3F4F6';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(truncateText(ctx, srcStr, b2W - 28), b2X + b2W / 2, botAreaY + btnH / 2 + 1);
      interactiveBoxes.domain = { x: b2X, y: botAreaY, w: b2W, h: btnH, label: 'ওয়েবসাইট' };
    }
    ctx.restore();
    return { handled: true, photoRect, seamY: deckY };
  }

  if (tpl === 'dark_bbc_breaking') {
    ctx.fillStyle = cleanBg ? s.bgColor : '#070709';
    ctx.fillRect(0, 0, W, deckBottom);
    const photoH = Math.round(deckBottom * 0.58);
    const photoRect = { x: 0, y: 0, w: W, h: photoH };
    drawPhotoArea(ctx, rc, 0, 0, W, photoH, 0);

    if (!cleanBg && showAccents) {
      const vig = ctx.createLinearGradient(0, photoH * 0.55, 0, deckBottom);
      vig.addColorStop(0, 'rgba(7, 7, 9, 0)');
      vig.addColorStop(0.35, 'rgba(15, 5, 7, 0.94)');
      vig.addColorStop(1, '#58080C');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, W, deckBottom);
    }

    if (isLogoAuto && isElementActive(s, 'logo')) {
      drawBrandLogo(ctx, rc, W - 56, 52, 48, cleanBg ? isLightBg : false, true, !cleanBg || isElementActive(s, 'photo'));
    }

    const padX = 96;
    const ribY = Math.round(deckBottom * 0.56);
    const ribH = 48;
    const brkTxt = (s.breakingBadgeText || '').replace(/^●\s*/, '').trim();
    const showBrk = isElementActive(s, 'breakingBadge') && Boolean(brkTxt);
    const catTxt =
      isElementActive(s, 'category') && s.categoryPosMode !== 'custom' ? (s.category || '').trim() : '';

    ctx.save();
    if (showBrk) {
      const brkOff = getElOffset(s, 'breakingBadge');
      const brkSt = getTextElementStyle(s, 'breakingBadge');
      ctx.fillStyle = brkSt.shapeBg && brkSt.shapeBg !== 'auto' ? brkSt.shapeBg : s.accentColor;
      ctx.beginPath();
      ctx.moveTo(padX + brkOff.dx, ribY + brkOff.dy);
      ctx.lineTo(padX + 290 + brkOff.dx, ribY + brkOff.dy);
      ctx.lineTo(padX + 302 + brkOff.dx, ribY + ribH + brkOff.dy);
      ctx.lineTo(padX + 12 + brkOff.dx, ribY + ribH + brkOff.dy);
      ctx.closePath();
      ctx.fill();
      ctx.font = buildCanvasFontString(s, 'breakingBadge', Math.min(34, Number(brkSt.size) || 28));
      ctx.fillStyle = brkSt.color && brkSt.color !== 'auto' ? brkSt.color : '#FFFFFF';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(truncateText(ctx, brkTxt, 255), padX + 150 + brkOff.dx, ribY + ribH / 2 + 1 + brkOff.dy);
      interactiveBoxes.breakingBadge = {
        x: padX + brkOff.dx,
        y: ribY + brkOff.dy,
        w: 300,
        h: ribH,
        label: 'ব্রেকিং / টপ ব্যাজ',
      };
    }

    if (catTxt) {
      const catOff = getElOffset(s, 'category');
      const catSt = getTextElementStyle(s, 'category');
      const cx0 = (showBrk ? padX + 296 : padX) + catOff.dx;
      const cy0 = ribY + catOff.dy;
      ctx.fillStyle = catSt.shapeBg && catSt.shapeBg !== 'auto' ? catSt.shapeBg : '#FFFFFF';
      ctx.beginPath();
      ctx.moveTo(cx0, cy0);
      ctx.lineTo(cx0 + 169, cy0);
      ctx.lineTo(cx0 + 181, cy0 + ribH);
      ctx.lineTo(cx0 + 12, cy0 + ribH);
      ctx.closePath();
      ctx.fill();
      if (showAccents) {
        ctx.beginPath();
        ctx.moveTo(cx0 + 176, cy0);
        ctx.lineTo(cx0 + 186, cy0);
        ctx.lineTo(cx0 + 198, cy0 + ribH);
        ctx.lineTo(cx0 + 188, cy0 + ribH);
        ctx.closePath();
        ctx.fill();
      }
      ctx.fillStyle = catSt.color && catSt.color !== 'auto' ? catSt.color : '#111827';
      ctx.font = buildCanvasFontString(s, 'category', Math.min(30, Number(catSt.size) || 26));
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(truncateText(ctx, catTxt.toUpperCase(), 155), cx0 + 90, cy0 + ribH / 2 + 1);
      interactiveBoxes.category = {
        x: cx0,
        y: cy0,
        w: 185,
        h: ribH,
        label: 'ক্যাটাগরি',
      };
    }

    if (showAccents) {
      ctx.fillStyle = s.accentColor;
      for (let d = 0; d < 3; d++) {
        ctx.beginPath();
        ctx.arc(W - padX - 68 + d * 34, ribY + ribH / 2, 11, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();

    const botAreaY = deckBottom - 116;
    drawEditorialTypography(ctx, rc, {
      x: padX,
      y: ribY + ribH + 18,
      maxW: W - padX * 2,
      maxH: Math.max(100, botAreaY - (ribY + ribH) - 28),
      align: 'left',
      isLightBg: cleanBg ? isLightBg : false,
      overrideTextColor: cleanBg ? undefined : '#FFFFFF',
      overrideSubColor: cleanBg ? undefined : 'rgba(255,255,255,0.82)',
      overrideHighlightColor: cleanBg ? undefined : '#FACC15',
      overrideSideBarShow: false,
    });

    ctx.save();
    const btnH = 42;
    if (isElementActive(s, 'footerCta') && s.footerCtaPosMode !== 'custom' && (s.footerCta || '').trim()) {
      const off = getElOffset(s, 'footerCta');
      const ctaSt = getTextElementStyle(s, 'footerCta');
      const ctaStr = s.footerCta.trim();
      const b1W = 255;
      const bx = padX + off.dx;
      const by = botAreaY + off.dy;
      ctx.fillStyle = ctaSt.shapeBg && ctaSt.shapeBg !== 'auto' ? ctaSt.shapeBg : s.accentColor;
      roundRect(ctx, bx, by, b1W, btnH, btnH / 2);
      ctx.fill();
      ctx.font = buildCanvasFontString(s, 'footerCta', Number(ctaSt.size) || 20);
      ctx.fillStyle = ctaSt.color && ctaSt.color !== 'auto' ? ctaSt.color : '#FFFFFF';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(ctaStr, bx + b1W / 2, by + btnH / 2 + 1);
      interactiveBoxes.footerCta = {
        x: bx,
        y: by,
        w: b1W,
        h: btnH,
        label: 'বিস্তারিত কমেন্টে',
      };
    }
    if (isElementActive(s, 'domain') && s.domainPosMode !== 'custom' && (s.domainText || '').trim()) {
      const off = getElOffset(s, 'domain');
      const domSt = getTextElementStyle(s, 'domain');
      const srcStr = `${s.cardLang === 'en' ? 'Source : www.' : 'সূত্র : '}${s.domainText
        .trim()
        .replace(/^www\./i, '')}`;
      const b2W = 480;
      const b2X = W - padX - b2W + off.dx;
      const b2Y = botAreaY + off.dy;
      ctx.fillStyle = domSt.shapeBg && domSt.shapeBg !== 'auto' ? domSt.shapeBg : s.accentColor;
      roundRect(ctx, b2X, b2Y, b2W, btnH, btnH / 2);
      ctx.fill();
      ctx.font = buildCanvasFontString(s, 'domain', Number(domSt.size) || 20);
      ctx.fillStyle = domSt.color && domSt.color !== 'auto' ? domSt.color : '#FFFFFF';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(truncateText(ctx, srcStr, b2W - 28), b2X + b2W / 2, b2Y + btnH / 2 + 1);
      interactiveBoxes.domain = {
        x: b2X,
        y: b2Y,
        w: b2W,
        h: btnH,
        label: 'ওয়েবসাইট',
      };
    }
    ctx.restore();
    return { handled: true, photoRect, seamY: null };
  }

  if (tpl === 'news_update_poster') {
    const photoRect = { x: 0, y: 0, w: W, h: deckBottom };
    drawPhotoArea(ctx, rc, 0, 0, W, deckBottom, 0);

    if (!cleanBg && showAccents) {
      const scrim = ctx.createLinearGradient(0, deckBottom * 0.42, 0, deckBottom);
      scrim.addColorStop(0, 'rgba(0, 0, 0, 0)');
      scrim.addColorStop(0.55, 'rgba(0, 0, 0, 0.88)');
      scrim.addColorStop(1, '#000000');
      ctx.fillStyle = scrim;
      ctx.fillRect(0, 0, W, deckBottom);
    }

    let titleEndLeft = W * 0.48;
    const rawBrk = (s.breakingBadgeText || '').replace(/^●\s*/, '').trim();
    if (isElementActive(s, 'breakingBadge') && rawBrk) {
      const brkOff = getElOffset(s, 'breakingBadge');
      const brkSt = getTextElementStyle(s, 'breakingBadge');
      const sz = Math.max(36, Math.min(112, Number(brkSt.size) || 96));
      ctx.save();
      ctx.font = buildCanvasFontString(s, 'breakingBadge', sz);
      const parts = rawBrk.split(/\s+/);
      const w1 = parts.length > 1 ? parts.slice(0, -1).join(' ') + ' ' : rawBrk;
      const w2 = parts.length > 1 ? parts[parts.length - 1] : '';
      const tw1 = ctx.measureText(w1).width;
      const tw2 = w2 ? ctx.measureText(w2).width : 0;
      const totalW = tw1 + tw2;
      const startX = (W - totalW) / 2 + brkOff.dx;
      const startY = 128 + brkOff.dy;
      titleEndLeft = startX + tw1;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillStyle = brkSt.color && brkSt.color !== 'auto' ? brkSt.color : cleanBg ? s.textColor : '#FFFFFF';
      ctx.fillText(w1, startX, startY);
      if (w2) {
        ctx.fillStyle = s.accentColor;
        ctx.fillText(w2, startX + tw1, startY);
      }
      interactiveBoxes.breakingBadge = {
        x: startX - 10,
        y: startY - 6,
        w: totalW + 20,
        h: sz + 14,
        label: 'ব্রেকিং / টপ ব্যাজ',
      };
      ctx.restore();
    }

    if (isElementActive(s, 'category') && s.categoryPosMode !== 'custom' && (s.category || '').trim()) {
      const catOff = getElOffset(s, 'category');
      const catSt = getTextElementStyle(s, 'category');
      const catTxt = s.category.trim();
      ctx.save();
      ctx.font = buildCanvasFontString(s, 'category', Math.min(44, Number(catSt.size) || 34));
      const boxW = Math.max(240, ctx.measureText(catTxt).width + 70);
      const boxH = 64;
      const boxX = titleEndLeft + 30 + catOff.dx;
      const boxY = 248 + catOff.dy;
      const bgHex = catSt.shapeBg && catSt.shapeBg !== 'auto' ? catSt.shapeBg : s.accentColor;
      ctx.fillStyle = hexToRgba(bgHex, 0.88);
      ctx.fillRect(boxX, boxY, boxW, boxH);
      ctx.fillStyle = catSt.color && catSt.color !== 'auto' ? catSt.color : '#FFFFFF';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(catTxt, boxX + boxW / 2, boxY + boxH / 2 + 1);
      interactiveBoxes.category = {
        x: boxX,
        y: boxY,
        w: boxW,
        h: boxH,
        label: 'ক্যাটাগরি',
      };
      ctx.restore();
    }

    const padX = 92;
    drawEditorialTypography(ctx, rc, {
      x: padX,
      y: Math.round(deckBottom * 0.52),
      maxW: W * 0.56,
      maxH: Math.round(deckBottom * 0.3),
      align: 'left',
      isLightBg: cleanBg ? isLightBg : false,
      overrideTextColor: cleanBg ? undefined : '#FFFFFF',
      overrideHighlightColor: cleanBg ? undefined : s.accentColor,
      overrideSideBarShow: false,
      overrideSubhead: '',
    });

    if (isElementActive(s, 'credit') && s.creditPosMode !== 'custom' && (s.creditText || '').trim()) {
      const off = getElOffset(s, 'credit');
      const crSt = getTextElementStyle(s, 'credit');
      ctx.save();
      ctx.font = buildCanvasFontString(s, 'credit', Number(crSt.size) || 22);
      ctx.fillStyle = crSt.color && crSt.color !== 'auto' ? crSt.color : cleanBg ? s.textColor : 'rgba(255,255,255,0.88)';
      ctx.textAlign = 'right';
      ctx.textBaseline = 'bottom';
      ctx.fillText(
        `${s.cardLang === 'en' ? 'Source : ' : 'সূত্র : '}${s.creditText.trim()}`,
        W - padX + off.dx,
        deckBottom - 165 + off.dy
      );
      interactiveBoxes.credit = {
        x: W - padX - 300 + off.dx,
        y: deckBottom - 200 + off.dy,
        w: 300,
        h: 38,
        label: 'ছবির সূত্র',
      };
      ctx.restore();
    }

    const botY = deckBottom - 96;
    const showDom = isElementActive(s, 'domain') && s.domainPosMode !== 'custom' && (s.domainText || '').trim();
    const showHdl = isElementActive(s, 'socialHandle') && (s.socialHandleText || '').trim();
    const footFg = cleanBg ? s.textColor : '#FFFFFF';
    if (showDom || showHdl) {
      ctx.save();
      if (showDom) {
        const domOff = getElOffset(s, 'domain');
        const domSt = getTextElementStyle(s, 'domain');
        const domLabel = s.domainText.trim();
        ctx.font = buildCanvasFontString(s, 'domain', Number(domSt.size) || 22);
        ctx.fillStyle = domSt.color && domSt.color !== 'auto' ? domSt.color : footFg;
        ctx.textAlign = showHdl ? 'right' : 'center';
        ctx.textBaseline = 'middle';
        const dx = (showHdl ? W - padX : W / 2) + domOff.dx;
        const dy = botY + domOff.dy;
        ctx.fillText(`🌐  ${domLabel}`, dx, dy);
        interactiveBoxes.domain = {
          x: showHdl ? W - padX - 320 + domOff.dx : W / 2 - 180 + domOff.dx,
          y: dy - 22,
          w: 320,
          h: 44,
          label: 'ওয়েবসাইট',
        };
      }
      if (showHdl) {
        const hdlOff = getElOffset(s, 'socialHandle');
        const hdlSt = getTextElementStyle(s, 'socialHandle');
        const hdl = s.socialHandleText.trim();
        ctx.font = buildCanvasFontString(s, 'socialHandle', Number(hdlSt.size) || 22);
        ctx.fillStyle = hdlSt.color && hdlSt.color !== 'auto' ? hdlSt.color : footFg;
        ctx.textAlign = showDom ? 'left' : 'center';
        ctx.textBaseline = 'middle';
        const hx = (showDom ? padX : W / 2) + hdlOff.dx;
        const hy = botY + hdlOff.dy;
        ctx.fillText(`ⓕ  ${hdl}    𝕏  ${hdl}`, hx, hy);
        interactiveBoxes.socialHandle = {
          x: showDom ? padX + hdlOff.dx : W / 2 - 190 + hdlOff.dx,
          y: hy - 22,
          w: 380,
          h: 44,
          label: 'সোশ্যাল হ্যান্ডেল',
        };
      }
      ctx.restore();
    }
    return { handled: true, photoRect, seamY: null };
  }

  if (tpl === 'shadhinjanapad_portal') {
    overlayPaperGrain(ctx, s, 0, 0, W, deckBottom);
    const padX = 84;
    const topMidY = 74;

    if (isElementActive(s, 'date') && s.datePosition !== 'custom' && dateText) {
      const off = getElOffset(s, 'date');
      const dtSt = getTextElementStyle(s, 'date');
      ctx.save();
      ctx.fillStyle = '#15803D';
      ctx.beginPath();
      ctx.arc(padX + 18 + off.dx, topMidY + off.dy, 19, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '800 16px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('📅', padX + 18 + off.dx, topMidY + 1 + off.dy);

      ctx.font = buildCanvasFontString(s, 'date', Math.max(18, Number(dtSt.size) || 23));
      ctx.fillStyle = dtSt.color && dtSt.color !== 'auto' ? dtSt.color : '#15803D';
      ctx.textAlign = 'left';
      ctx.fillText(dateText, padX + 46 + off.dx, topMidY + 1 + off.dy);
      interactiveBoxes.date = {
        x: padX + off.dx,
        y: topMidY - 22 + off.dy,
        w: 260,
        h: 44,
        label: 'তারিখ',
      };
      ctx.restore();
    }

    const domStr = (s.domainText || '').trim();
    const showDom = isElementActive(s, 'domain') && s.domainPosMode !== 'custom' && Boolean(domStr);
    if (showDom) {
      const off = getElOffset(s, 'domain');
      const domSt = getTextElementStyle(s, 'domain');
      ctx.save();
      ctx.font = buildCanvasFontString(s, 'domain', Number(domSt.size) || 20);
      const pillW = Math.min(340, Math.max(245, ctx.measureText(domStr).width + 82));
      const pillH = 44;
      const pillX = W / 2 - pillW / 2 - 12 + off.dx;
      const pillY = topMidY - pillH / 2 + off.dy;
      ctx.fillStyle =
        domSt.shapeBg && domSt.shapeBg !== 'auto'
          ? domSt.shapeBg
          : isLightBg
            ? 'rgba(20, 24, 28, 0.08)'
            : 'rgba(255, 255, 255, 0.14)';
      roundRect(ctx, pillX, pillY, pillW, pillH, pillH / 2);
      ctx.fill();
      ctx.fillStyle = domSt.color && domSt.color !== 'auto' ? domSt.color : isLightBg ? '#111827' : '#F8FAFC';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(domStr, pillX + (pillW - 34) / 2, topMidY + 1 + off.dy);

      ctx.fillStyle = '#1D4ED8';
      ctx.beginPath();
      ctx.arc(pillX + pillW - 14, topMidY + off.dy, 26, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(pillX + pillW - 17, topMidY - 3 + off.dy, 9, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(pillX + pillW - 10, topMidY + 4 + off.dy);
      ctx.lineTo(pillX + pillW - 4, topMidY + 10 + off.dy);
      ctx.stroke();
      interactiveBoxes.domain = {
        x: pillX,
        y: pillY - 6,
        w: pillW + 14,
        h: pillH + 12,
        label: 'ওয়েবসাইট',
      };
      ctx.restore();
    }

    if (isLogoAuto && isElementActive(s, 'logo')) {
      drawBrandLogo(ctx, rc, W - padX, topMidY - 24, 48, isLightBg, true, false);
    }

    const photoY = 142;
    const photoH = Math.round(deckBottom * 0.45);
    const photoRect = { x: padX, y: photoY, w: W - padX * 2, h: photoH };
    const seamY = photoY + photoH;
    drawPhotoArea(ctx, rc, photoRect.x, photoRect.y, photoRect.w, photoRect.h, 36);
    drawPhotoCreditAuto(photoRect.x + 22, seamY - 14);

    const ribY = deckBottom - 196;
    drawEditorialTypography(ctx, rc, {
      x: padX,
      y: seamY + 16,
      maxW: W - padX * 2,
      maxH: Math.max(95, ribY - seamY - 26),
      align: 'center',
      isLightBg,
      overrideTextColor: cleanBg ? undefined : isLightBg ? '#1E3A8A' : s.textColor,
      overrideSideBarShow: false,
      overrideSubhead: '',
    });

    if (isElementActive(s, 'footerCta') && s.footerCtaPosMode !== 'custom' && (s.footerCta || '').trim()) {
      const off = getElOffset(s, 'footerCta');
      const ctaSt = getTextElementStyle(s, 'footerCta');
      const ctaStr = s.footerCta.trim();
      const rW = 310;
      const rH = 48;
      const rX = (W - rW) / 2 + 12 + off.dx;
      const rY = ribY + off.dy;
      ctx.save();
      ctx.fillStyle = ctaSt.shapeBg && ctaSt.shapeBg !== 'auto' ? ctaSt.shapeBg : '#0F172A';
      ctx.fillRect(rX, rY, rW, rH);
      if (showAccents) {
        ctx.fillStyle = '#CA8A04';
        ctx.beginPath();
        ctx.moveTo(rX - 38, rY + rH / 2);
        ctx.lineTo(rX - 6, rY - 8);
        ctx.lineTo(rX + 26, rY + rH / 2);
        ctx.lineTo(rX - 6, rY + rH + 8);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#0F172A';
        ctx.lineWidth = 4;
        [rX + rW + 8, rX + rW + 19].forEach((cx) => {
          ctx.beginPath();
          ctx.moveTo(cx, rY + 2);
          ctx.lineTo(cx + 10, rY + rH / 2);
          ctx.lineTo(cx, rY + rH - 2);
          ctx.stroke();
        });
      }

      ctx.font = buildCanvasFontString(s, 'footerCta', Number(ctaSt.size) || 24);
      ctx.fillStyle = ctaSt.color && ctaSt.color !== 'auto' ? ctaSt.color : '#FFFFFF';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(ctaStr, rX + rW / 2 + 8, rY + rH / 2 + 1);
      interactiveBoxes.footerCta = {
        x: rX - 38,
        y: rY - 8,
        w: rW + 70,
        h: rH + 16,
        label: 'বিস্তারিত কমেন্টে',
      };
      ctx.restore();
    }

    const midRowY = deckBottom - 102;
    const showSub = isElementActive(s, 'subhead') && Boolean((s.subhead || '').trim());
    const showHdl = isElementActive(s, 'socialHandle') && Boolean((s.socialHandleText || '').trim());
    ctx.save();
    if (showAccents) {
      ctx.fillStyle = '#E11D48';
      roundRect(ctx, padX - 18, midRowY - 18, 175, 36, 18);
      ctx.fill();
      ctx.font = '800 17px Inter, sans-serif';
      ctx.fillStyle = '#FFFFFF';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('FOLLOW US', padX + 69, midRowY + 1);
    }

    if (showSub) {
      const subOff = getElOffset(s, 'subhead');
      const subSt = getTextElementStyle(s, 'subhead');
      ctx.font = buildCanvasFontString(s, 'subhead', Math.min(24, Number(subSt.size) || 16));
      ctx.fillStyle = subSt.color && subSt.color !== 'auto' ? subSt.color : '#DC2626';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const sx = W - padX - 135 + subOff.dx;
      const sy = midRowY - 30 + subOff.dy;
      ctx.fillText(truncateText(ctx, s.subhead.trim(), 340), sx, sy);
      interactiveBoxes.subhead = {
        x: sx - 170,
        y: sy - 14,
        w: 340,
        h: 28,
        label: 'উপ-শিরোনাম',
      };
    }

    if (showDom) {
      const off = getElOffset(s, 'domain');
      const domSt = getTextElementStyle(s, 'domain');
      const bx = W - padX - 275 + off.dx;
      const by = midRowY - 18 + off.dy;
      ctx.fillStyle =
        domSt.shapeBg && domSt.shapeBg !== 'auto'
          ? domSt.shapeBg
          : isLightBg
            ? 'rgba(20, 24, 28, 0.08)'
            : 'rgba(255, 255, 255, 0.14)';
      roundRect(ctx, bx, by, 290, 38, 19);
      ctx.fill();
      ctx.fillStyle = '#0284C7';
      ctx.beginPath();
      ctx.arc(bx + 17, by + 19, 21, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(bx + 15, by + 17, 7, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(bx + 21, by + 23);
      ctx.lineTo(bx + 26, by + 28);
      ctx.stroke();

      ctx.font = buildCanvasFontString(s, 'domain', Number(domSt.size) || 19);
      ctx.fillStyle = domSt.color && domSt.color !== 'auto' ? domSt.color : isLightBg ? '#111827' : '#F8FAFC';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(domStr, bx + 47, by + 20);
    }

    if (showHdl) {
      const hdlOff = getElOffset(s, 'socialHandle');
      const hdlSt = getTextElementStyle(s, 'socialHandle');
      const hdlClean = s.socialHandleText.trim().replace(/^@/, '');
      const botStripY = deckBottom - 40 + hdlOff.dy;
      ctx.font = buildCanvasFontString(s, 'socialHandle', Math.min(24, Number(hdlSt.size) || 17));
      ctx.fillStyle =
        hdlSt.color && hdlSt.color !== 'auto' ? hdlSt.color : isLightBg ? '#1E293B' : '#E2E8F0';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const stripTxt = `${showDom ? `🌐 ${domStr}   ` : ''}Ⓟ ${hdlClean}   ◎ ${hdlClean}   𝕏 ${hdlClean}   ⓕ ${hdlClean}`;
      ctx.fillText(stripTxt, W / 2 + hdlOff.dx, botStripY);
      interactiveBoxes.socialHandle = {
        x: 64 + hdlOff.dx,
        y: botStripY - 18,
        w: W - 128,
        h: 36,
        label: 'সোশ্যাল হ্যান্ডেল',
      };
    }
    ctx.restore();
    return { handled: true, photoRect, seamY };
  }

  if (tpl === 'defense_sky_poster') {
    if (cleanBg) {
      ctx.fillStyle = s.bgColor;
    } else {
      const radGrad = ctx.createRadialGradient(
        W / 2,
        deckBottom * 0.56,
        60,
        W / 2,
        deckBottom * 0.5,
        W * 0.85
      );
      radGrad.addColorStop(0, '#93C5FD');
      radGrad.addColorStop(0.45, '#2563EB');
      radGrad.addColorStop(1, '#082F49');
      ctx.fillStyle = radGrad;
    }
    ctx.fillRect(0, 0, W, deckBottom);

    const padX = 56;
    const skyFg = cleanBg ? s.textColor : '#FFFFFF';
    ctx.save();
    if (isElementActive(s, 'date') && s.datePosition !== 'custom' && dateText) {
      const off = getElOffset(s, 'date');
      const dtSt = getTextElementStyle(s, 'date');
      ctx.font = buildCanvasFontString(s, 'date', Math.max(17, Number(dtSt.size) || 21));
      ctx.fillStyle = dtSt.color && dtSt.color !== 'auto' ? dtSt.color : skyFg;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillText(dateText.toUpperCase(), padX + off.dx, 42 + off.dy);
      interactiveBoxes.date = { x: padX + off.dx, y: 38 + off.dy, w: 280, h: 32, label: 'তারিখ' };
    }
    if (isElementActive(s, 'credit') && s.creditPosMode !== 'custom' && (s.creditText || '').trim()) {
      const off = getElOffset(s, 'credit');
      const crSt = getTextElementStyle(s, 'credit');
      ctx.font = buildCanvasFontString(s, 'credit', Math.max(17, Number(crSt.size) || 21));
      ctx.fillStyle = crSt.color && crSt.color !== 'auto' ? crSt.color : skyFg;
      ctx.textAlign = 'right';
      ctx.textBaseline = 'top';
      ctx.fillText(`SOURCE: ${s.creditText.trim().toUpperCase()}`, W - padX + off.dx, 42 + off.dy);
      interactiveBoxes.credit = {
        x: W - padX - 340 + off.dx,
        y: 38 + off.dy,
        w: 340,
        h: 32,
        label: 'ছবির সূত্র',
      };
    }
    ctx.restore();

    drawEditorialTypography(ctx, rc, {
      x: padX,
      y: 92,
      maxW: W - padX * 2,
      maxH: Math.round(deckBottom * 0.3),
      align: 'center',
      isLightBg: cleanBg ? isLightBg : false,
      overrideTextColor: cleanBg ? undefined : '#FFFFFF',
      overrideHighlightColor: cleanBg ? undefined : isLightHex(s.highlightColor) ? s.highlightColor : '#BAE6FD',
      overrideSideBarShow: false,
      overrideSubhead: '',
    });

    const embY = Math.round(deckBottom * 0.56);
    drawInsetCircularPhoto(ctx, rc, W * 0.44, embY, 132);

    const photoY = Math.round(deckBottom * 0.44);
    const photoH = deckBottom - photoY;
    const photoRect = { x: 44, y: photoY, w: W - 88, h: photoH - 28 };
    drawPhotoArea(ctx, rc, photoRect.x, photoRect.y, photoRect.w, photoRect.h, 24);

    if (isLogoAuto && isElementActive(s, 'logo')) {
      drawBrandLogo(ctx, rc, W - 56, deckBottom - 84, 44, cleanBg ? isLightBg : false, true, !cleanBg || isElementActive(s, 'photo'));
    }

    if (showAccents) {
      ctx.save();
      ctx.fillStyle = '#0F172A';
      ctx.beginPath();
      ctx.moveTo(0, deckBottom - 108);
      ctx.lineTo(135, deckBottom);
      ctx.lineTo(0, deckBottom);
      ctx.closePath();
      ctx.fill();
      const curlGrad = ctx.createLinearGradient(0, deckBottom - 108, 115, deckBottom);
      curlGrad.addColorStop(0, '#F8FAFC');
      curlGrad.addColorStop(0.55, '#CBD5E1');
      curlGrad.addColorStop(1, '#64748B');
      ctx.fillStyle = curlGrad;
      ctx.beginPath();
      ctx.moveTo(0, deckBottom - 108);
      ctx.quadraticCurveTo(85, deckBottom - 85, 135, deckBottom);
      ctx.quadraticCurveTo(65, deckBottom - 12, 0, deckBottom - 108);
      ctx.fill();
      ctx.restore();
    }
    return { handled: true, photoRect, seamY: null };
  }

  if (tpl === 'double_tilted_frame') {
    if (cleanBg) {
      ctx.fillStyle = s.bgColor;
    } else {
      const bgGrad = ctx.createLinearGradient(0, 0, 0, deckBottom);
      bgGrad.addColorStop(0, '#F3F4F6');
      bgGrad.addColorStop(0.45, '#CBD5E1');
      bgGrad.addColorStop(0.72, '#6B141A');
      bgGrad.addColorStop(1, '#3F090D');
      ctx.fillStyle = bgGrad;
    }
    ctx.fillRect(0, 0, W, deckBottom);

    const padX = 52;
    if (isLogoAuto && isElementActive(s, 'logo')) {
      drawBrandLogo(ctx, rc, padX, 34, 46, cleanBg ? isLightBg : true, false, false);
    }
    if (isElementActive(s, 'date') && s.datePosition !== 'custom' && dateText) {
      const off = getElOffset(s, 'date');
      const dtSt = getTextElementStyle(s, 'date');
      ctx.save();
      ctx.font = buildCanvasFontString(s, 'date', Math.max(18, Number(dtSt.size) || 22));
      ctx.fillStyle = dtSt.color && dtSt.color !== 'auto' ? dtSt.color : cleanBg ? s.textColor : '#111827';
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      ctx.fillText(dateText, W - padX + off.dx, 56 + off.dy);
      interactiveBoxes.date = { x: W - padX - 280 + off.dx, y: 36 + off.dy, w: 280, h: 40, label: 'তারিখ' };
      ctx.restore();
    }

    const catTxt =
      isElementActive(s, 'category') && s.categoryPosMode !== 'custom' ? (s.category || '').trim() : '';
    if (catTxt) {
      const off = getElOffset(s, 'category');
      const catSt = getTextElementStyle(s, 'category');
      ctx.save();
      ctx.font = buildCanvasFontString(s, 'category', Math.min(64, Math.max(24, Number(catSt.size) || 56)));
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      ctx.fillStyle = 'rgba(0, 0, 0, 0.16)';
      ctx.fillText(catTxt.toUpperCase(), W / 2 + 4 + off.dx, 116 + off.dy);
      ctx.fillStyle = catSt.color && catSt.color !== 'auto' ? catSt.color : s.accentColor;
      ctx.fillText(catTxt.toUpperCase(), W / 2 + off.dx, 112 + off.dy);
      interactiveBoxes.category = { x: 160 + off.dx, y: 108 + off.dy, w: W - 320, h: 66, label: 'ক্যাটাগরি' };
      ctx.restore();
    }

    const fx = 165;
    const fy = 205;
    const fw = W - 330;
    const fh = Math.round(deckBottom * 0.43);
    const pBox = resolvePhotoBox(s, fx, fy, fw, fh, 30);
    const seamY = pBox.y + pBox.h;

    if (showFrame && isElementActive(s, 'photo')) {
      ctx.save();
      ctx.translate(pBox.x + pBox.w / 2, pBox.y + pBox.h / 2);
      ctx.rotate(-0.065);
      ctx.fillStyle = s.accentColor;
      roundRect(ctx, -pBox.w / 2, -pBox.h / 2, pBox.w, pBox.h, Math.max(10, pBox.r + 4));
      ctx.fill();
      ctx.rotate(0.125);
      ctx.strokeStyle = s.accentColor;
      ctx.lineWidth = 3.5;
      roundRect(ctx, -pBox.w / 2, -pBox.h / 2, pBox.w, pBox.h, Math.max(10, pBox.r + 4));
      ctx.stroke();
      ctx.restore();
    }

    drawPhotoArea(ctx, rc, fx, fy, fw, fh, 30);

    const sp = isElementActive(s, 'sponsor') ? resolveActiveSponsor(s) : null;
    const tickerH = sp ? 54 : 0;
    drawEditorialTypography(ctx, rc, {
      x: 84,
      y: seamY + 26,
      maxW: W - 168,
      maxH: Math.max(90, deckBottom - tickerH - seamY - 118),
      align: 'center',
      isLightBg: cleanBg ? isLightBg : false,
      overrideTextColor: cleanBg ? undefined : '#FFFFFF',
      overrideHighlightColor: cleanBg ? undefined : '#FACC15',
      overrideSideBarShow: false,
      overrideSubhead: '',
    });

    if (isElementActive(s, 'footerCta') && s.footerCtaPosMode !== 'custom' && (s.footerCta || '').trim()) {
      const off = getElOffset(s, 'footerCta');
      const ctaSt = getTextElementStyle(s, 'footerCta');
      const ctaStr = s.footerCta.trim();
      const bW = Math.max(250, ctaStr.length * 16 + 80);
      const bH = 52;
      const bX = (W - bW) / 2 + off.dx;
      const bY = deckBottom - tickerH - bH - 22 + off.dy;
      ctx.save();
      ctx.fillStyle = ctaSt.shapeBg && ctaSt.shapeBg !== 'auto' ? ctaSt.shapeBg : 'rgba(0, 0, 0, 0.35)';
      roundRect(ctx, bX, bY, bW, bH, 16);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.font = buildCanvasFontString(s, 'footerCta', Number(ctaSt.size) || 24);
      ctx.fillStyle = ctaSt.color && ctaSt.color !== 'auto' ? ctaSt.color : '#FFFFFF';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(ctaStr, bX + bW / 2, bY + bH / 2 + 1);
      interactiveBoxes.footerCta = {
        x: bX,
        y: bY,
        w: bW,
        h: bH,
        label: 'বিস্তারিত কমেন্টে',
      };
      ctx.restore();
    }

    if (isElementActive(s, 'domain') && s.domainPosMode !== 'custom' && (s.domainText || '').trim()) {
      const off = getElOffset(s, 'domain');
      const domSt = getTextElementStyle(s, 'domain');
      ctx.save();
      ctx.font = buildCanvasFontString(s, 'domain', Number(domSt.size) || 22);
      ctx.fillStyle = domSt.color && domSt.color !== 'auto' ? domSt.color : cleanBg ? s.textColor : '#FDE047';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'bottom';
      ctx.fillText(s.domainText.trim(), 42 + off.dx, deckBottom - tickerH - 16 + off.dy);
      interactiveBoxes.domain = {
        x: 38 + off.dx,
        y: deckBottom - tickerH - 46 + off.dy,
        w: 260,
        h: 34,
        label: 'ওয়েবসাইট',
      };
      ctx.restore();
    }
    if (isElementActive(s, 'qr') && s.qrPosMode === 'auto') {
      const qSz = 66;
      drawQrBox(ctx, rc, W - qSz - 36, deckBottom - tickerH - qSz - 14, qSz, s.qrUrl);
      interactiveBoxes.qr = {
        x: W - qSz - 36,
        y: deckBottom - tickerH - qSz - 14,
        w: qSz,
        h: getQrWidgetHeight(s, qSz),
        label: 'QR কোড',
      };
    }

    if (sp) {
      const tY = deckBottom - tickerH;
      const adTxt = sp.name;
      const spSt = getTextElementStyle(s, 'sponsor');
      ctx.save();
      ctx.fillStyle = spSt.shapeBg && spSt.shapeBg !== 'auto' ? spSt.shapeBg : '#F8FAFC';
      ctx.fillRect(0, tY, W, tickerH);
      ctx.font = buildCanvasFontString(s, 'sponsor', Math.min(24, Number(spSt.size) || 18));
      ctx.fillStyle = spSt.color && spSt.color !== 'auto' ? spSt.color : '#111827';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`${adTxt}    •    ${adTxt}    •    ${adTxt}`, W / 2, tY + tickerH / 2 + 1);
      interactiveBoxes.sponsor = {
        x: 0,
        y: tY,
        w: W,
        h: tickerH,
        label: 'স্পন্সর / অ্যাড',
      };
      ctx.restore();
    }
    return { handled: true, photoRect: pBox, seamY };
  }

  if (tpl === 'sorboshesh_globe_frame') {
    if (cleanBg) {
      ctx.fillStyle = s.bgColor;
    } else {
      const bgGrad = ctx.createLinearGradient(0, 0, W * 0.4, deckBottom);
      bgGrad.addColorStop(0, '#091A3A');
      bgGrad.addColorStop(0.5, '#1E1B4B');
      bgGrad.addColorStop(1, '#7F1D1D');
      ctx.fillStyle = bgGrad;
    }
    ctx.fillRect(0, 0, W, deckBottom);

    if (showAccents) {
      ctx.save();
      ctx.strokeStyle = cleanBg && isLightBg ? 'rgba(15, 23, 42, 0.08)' : 'rgba(255, 255, 255, 0.08)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(140, deckBottom * 0.62, 340, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(140, deckBottom * 0.62, 180, 340, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    ctx.save();
    const catTxt =
      isElementActive(s, 'category') && s.categoryPosMode !== 'custom' ? (s.category || '').trim() : '';
    if (catTxt) {
      const off = getElOffset(s, 'category');
      const catSt = getTextElementStyle(s, 'category');
      const bgHex = catSt.shapeBg && catSt.shapeBg !== 'auto' ? catSt.shapeBg : s.accentColor;
      if (showAccents) {
        for (let i = 0; i < 3; i++) {
          const sx = 32 + i * 16 + off.dx;
          ctx.fillStyle = bgHex;
          ctx.beginPath();
          ctx.moveTo(sx + 10, 36 + off.dy);
          ctx.lineTo(sx + 18, 36 + off.dy);
          ctx.lineTo(sx + 6, 86 + off.dy);
          ctx.lineTo(sx - 2, 86 + off.dy);
          ctx.closePath();
          ctx.fill();
        }
      }
      ctx.fillStyle = bgHex;
      ctx.beginPath();
      ctx.moveTo(86 + off.dx, 36 + off.dy);
      ctx.lineTo(485 + off.dx, 36 + off.dy);
      ctx.lineTo(468 + off.dx, 86 + off.dy);
      ctx.lineTo(72 + off.dx, 86 + off.dy);
      ctx.closePath();
      ctx.fill();

      ctx.font = buildCanvasFontString(s, 'category', Math.min(42, Number(catSt.size) || 34));
      ctx.fillStyle = catSt.color && catSt.color !== 'auto' ? catSt.color : '#FFFFFF';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(truncateText(ctx, catTxt, 370), 278 + off.dx, 62 + off.dy);
      interactiveBoxes.category = { x: 72 + off.dx, y: 36 + off.dy, w: 413, h: 50, label: 'ক্যাটাগরি' };
    }

    const rBoxX = 548;
    const rBoxY = 44;
    const rBoxW = W - rBoxX - 48;
    const rBoxH = 40;
    const globeFg = cleanBg ? s.textColor : '#FFFFFF';
    if (isElementActive(s, 'subhead') && (s.subhead || '').trim()) {
      const off = getElOffset(s, 'subhead');
      const subSt = getTextElementStyle(s, 'subhead');
      const bx = rBoxX + off.dx;
      const by = rBoxY + off.dy;
      if (showFrame) {
        ctx.strokeStyle = globeFg;
        ctx.lineWidth = 2;
        ctx.strokeRect(bx, by, rBoxW, rBoxH);
      }
      ctx.font = buildCanvasFontString(s, 'subhead', Math.min(26, Number(subSt.size) || 21));
      ctx.fillStyle = subSt.color && subSt.color !== 'auto' ? subSt.color : globeFg;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(truncateText(ctx, s.subhead.trim(), rBoxW - 18), bx + rBoxW / 2, by + rBoxH / 2 + 1);
      interactiveBoxes.subhead = { x: bx, y: by, w: rBoxW, h: rBoxH, label: 'উপ-শিরোনাম' };
    }

    if (isElementActive(s, 'domain') && s.domainPosMode !== 'custom' && (s.domainText || '').trim()) {
      const off = getElOffset(s, 'domain');
      const domSt = getTextElementStyle(s, 'domain');
      ctx.font = buildCanvasFontString(s, 'domain', Number(domSt.size) || 18);
      ctx.fillStyle = domSt.color && domSt.color !== 'auto' ? domSt.color : cleanBg ? s.textColor : 'rgba(255,255,255,0.88)';
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      const dy = rBoxY + rBoxH + 16 + off.dy;
      ctx.fillText(`www.${s.domainText.trim().replace(/^www\./i, '')}`, W - 48 + off.dx, dy);
      interactiveBoxes.domain = {
        x: W - 340 + off.dx,
        y: dy - 14,
        w: 292,
        h: 28,
        label: 'ওয়েবসাইট',
      };
    }
    ctx.restore();

    if (isElementActive(s, 'date') && s.datePosition !== 'custom' && dateText) {
      const off = getElOffset(s, 'date');
      const dtSt = getTextElementStyle(s, 'date');
      const dtW = 240;
      const dtH = 48;
      const dtX = (W - dtW) / 2 + off.dx;
      const dtY = 140 + off.dy;
      ctx.save();
      ctx.fillStyle = dtSt.shapeBg && dtSt.shapeBg !== 'auto' ? dtSt.shapeBg : '#FFFFFF';
      roundRect(ctx, dtX, dtY, dtW, dtH, 10);
      ctx.fill();
      if (showFrame) {
        ctx.strokeStyle = s.accentColor;
        ctx.lineWidth = 4;
        ctx.stroke();
      }
      ctx.font = buildCanvasFontString(s, 'date', Number(dtSt.size) || 24);
      ctx.fillStyle = dtSt.color && dtSt.color !== 'auto' ? dtSt.color : '#111827';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(dateText, dtX + dtW / 2, dtY + dtH / 2 + 1);
      interactiveBoxes.date = { x: dtX, y: dtY, w: dtW, h: dtH, label: 'তারিখ' };
      ctx.restore();
    }

    const photoX = 66;
    const photoY = 212;
    const photoW = W - 132;
    const photoH = Math.round(deckBottom * 0.44);
    const pBox = resolvePhotoBox(s, photoX, photoY, photoW, photoH, 0);
    const seamY = pBox.y + pBox.h;
    drawPhotoArea(ctx, rc, photoX, photoY, photoW, photoH, 0);
    ctx.save();
    if (showFrame && isElementActive(s, 'photo')) {
      ctx.strokeStyle = s.accentColor;
      ctx.lineWidth = 5;
      if (pBox.r > 0) {
        roundRect(ctx, pBox.x, pBox.y, pBox.w, pBox.h, pBox.r);
        ctx.stroke();
      } else {
        ctx.strokeRect(pBox.x, pBox.y, pBox.w, pBox.h);
      }
    }
    if (isLogoAuto && isElementActive(s, 'logo')) {
      if (showCardBox) {
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(pBox.x + pBox.w - 260, seamY - 76, 255, 71);
      }
      drawBrandLogo(ctx, rc, pBox.x + pBox.w - 248, seamY - 64, 46, showCardBox ? true : isLightBg, false, !showCardBox);
    }
    ctx.restore();

    const trapH = 74;
    drawEditorialTypography(ctx, rc, {
      x: 64,
      y: seamY + 22,
      maxW: W - 128,
      maxH: Math.max(100, deckBottom - trapH - seamY - 36),
      align: 'center',
      isLightBg: cleanBg ? isLightBg : false,
      overrideTextColor: cleanBg ? undefined : '#FFFFFF',
      overrideHighlightColor: cleanBg ? undefined : '#FACC15',
      overrideSideBarShow: false,
      overrideSubhead: '',
    });

    const showCta = isElementActive(s, 'footerCta') && s.footerCtaPosMode !== 'custom' && Boolean((s.footerCta || '').trim());
    if (showFooterBar || showCta) {
      const bY = deckBottom - trapH;
      ctx.save();
      if (showFooterBar) {
        ctx.fillStyle = s.accentColor;
        ctx.fillRect(0, deckBottom - 26, W, 26);
      }
      if (showCta) {
        const off = getElOffset(s, 'footerCta');
        const ctaSt = getTextElementStyle(s, 'footerCta');
        const tw = 610;
        const tx1 = (W - tw) / 2 + off.dx;
        const ty1 = bY + off.dy;
        ctx.fillStyle = ctaSt.shapeBg && ctaSt.shapeBg !== 'auto' ? ctaSt.shapeBg : s.accentColor;
        ctx.beginPath();
        ctx.moveTo(tx1, ty1 + trapH);
        ctx.lineTo(tx1 + 36, ty1);
        ctx.lineTo(tx1 + tw - 36, ty1);
        ctx.lineTo(tx1 + tw, ty1 + trapH);
        ctx.closePath();
        ctx.fill();
        ctx.font = buildCanvasFontString(s, 'footerCta', Number(ctaSt.size) || 34);
        ctx.fillStyle = ctaSt.color && ctaSt.color !== 'auto' ? ctaSt.color : '#FFFFFF';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(s.footerCta.trim(), tx1 + tw / 2, ty1 + trapH / 2 + 4);
        interactiveBoxes.footerCta = {
          x: tx1,
          y: ty1,
          w: tw,
          h: trapH,
          label: 'বিস্তারিত কমেন্টে',
        };
      }
      ctx.restore();
    }
    return { handled: true, photoRect: pBox, seamY };
  }


  /* Redo batch: Torn Paper Collage — a hand-made collage: rotated torn
     headline paper with tape strips and a category stamp, crowd photo
     pinned bottom-right like a print. */
  if (tpl === 'torn_paper_collage' && s.designVariant === 'redo_torn') {
    // Warm paper ground with grain
    ctx.fillStyle = s.bgColor;
    ctx.fillRect(0, 0, W, deckBottom);
    overlayPaperGrain(ctx, s, 0, 0, W, deckBottom);
    // Faint desk grid, like graph paper under the collage
    ctx.save();
    ctx.strokeStyle = isLightBg ? 'rgba(90,64,40,0.10)' : 'rgba(255,255,255,0.07)';
    ctx.lineWidth = 1;
    for (let gx = 56; gx < W; gx += 56) {
      ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, deckBottom); ctx.stroke();
    }
    for (let gy = 56; gy < deckBottom; gy += 56) {
      ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(W, gy); ctx.stroke();
    }
    ctx.restore();

    if (isLogoAuto && isElementActive(s, 'logo')) {
      drawBrandLogo(ctx, rc, 48, 34, 48, isLightBg, false, false);
    }
    if (isElementActive(s, 'date') && dateText) {
      drawBorderlessDateBadge(ctx, rc, W - 48, 40, 'right', false, isLightBg, true);
    }

    // Photo print pinned bottom-right, slight rotation, white border
    const printW = Math.round(W * 0.70);
    const printH = Math.round(deckBottom * 0.42);
    const printX = W - printW - 36;
    const printY = deckBottom - printH - 44;
    const photoRect = { x: printX + 16, y: printY + 16, w: printW - 32, h: printH - 84 };
    ctx.save();
    ctx.translate(printX + printW / 2, printY + printH / 2);
    ctx.rotate(0.016);
    ctx.translate(-(printX + printW / 2), -(printY + printH / 2));
    ctx.shadowColor = 'rgba(40,26,14,0.35)';
    ctx.shadowBlur = 26;
    ctx.shadowOffsetY = 10;
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(printX, printY, printW, printH);
    ctx.shadowColor = 'transparent';
    ctx.restore();
    drawPhotoArea(ctx, rc, photoRect.x, photoRect.y, photoRect.w, photoRect.h, 2, 'crowd');
    if (isElementActive(s, 'credit') && (s.creditText || '').trim()) {
      ctx.save();
      ctx.font = `italic 600 19px ${getUiBodyFontStack(s)}`;
      ctx.fillStyle = '#4A4034';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(
        truncateText(ctx, `ছবি: ${s.creditText.trim()}`, printW - 60),
        printX + printW / 2,
        printY + printH - 34
      );
      ctx.restore();
    }

    // Torn headline paper, rotated the other way, taped at the corners
    const tpX = 56;
    const tpY = 128;
    const tpW = W - 150;
    const tpH = Math.round(deckBottom * 0.4);
    ctx.save();
    ctx.translate(tpX + tpW / 2, tpY + tpH / 2);
    ctx.rotate(-0.021);
    ctx.translate(-(tpX + tpW / 2), -(tpY + tpH / 2));
    ctx.shadowColor = 'rgba(40,26,14,0.32)';
    ctx.shadowBlur = 24;
    ctx.shadowOffsetY = 9;
    ctx.fillStyle = '#FFFDF6';
    ctx.beginPath();
    const jag = (i: number) => ((i * 37) % 11) - 5;
    ctx.moveTo(tpX, tpY + 6);
    for (let x = tpX, i = 0; x <= tpX + tpW; x += 34, i++) ctx.lineTo(x, tpY + 6 + jag(i));
    ctx.lineTo(tpX + tpW, tpY + tpH - 6);
    for (let x = tpX + tpW, i = 0; x >= tpX; x -= 30, i++) ctx.lineTo(x, tpY + tpH - 6 + jag(i + 3));
    ctx.closePath();
    ctx.fill();
    ctx.shadowColor = 'transparent';
    // Tape strips
    ctx.fillStyle = 'rgba(232,197,132,0.82)';
    [[tpX + 34, tpY - 14, -0.5], [tpX + tpW - 150, tpY - 16, 0.42]].forEach(([tx, ty, rot]) => {
      ctx.save();
      ctx.translate(tx + 58, ty + 15);
      ctx.rotate(rot);
      ctx.fillRect(-58, -15, 116, 30);
      ctx.restore();
    });
    // Category stamp, outlined and tilted, top-right of the paper
    const catTxt =
      isElementActive(s, 'category') && s.categoryPosMode !== 'custom' ? (s.category || '').trim() : '';
    if (catTxt) {
      ctx.save();
      ctx.translate(tpX + tpW - 128, tpY + tpH - 54);
      ctx.rotate(0.09);
      ctx.font = `800 23px ${getUiBodyFontStack(s)}`;
      const sw = ctx.measureText(catTxt).width + 36;
      ctx.strokeStyle = s.accentColor;
      ctx.lineWidth = 3;
      roundRect(ctx, -sw / 2, -24, sw, 48, 6);
      ctx.stroke();
      ctx.fillStyle = s.accentColor;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(catTxt, 0, 1);
      ctx.restore();
      interactiveBoxes.category = { x: tpX + tpW - 128 - sw / 2, y: tpY + tpH - 78, w: sw, h: 48, label: 'ক্যাটাগরি' };
    }
    drawEditorialTypography(ctx, rc, {
      x: tpX + 44,
      y: tpY + 58,
      maxW: tpW - 88,
      maxH: tpH - 96,
      align: 'left',
      isLightBg: true,
      overrideTextColor: '#1C1712',
      overrideSubColor: 'rgba(28,23,18,0.72)',
      overrideHighlightColor: '#F5C518',
      overrideSideBarShow: false,
      overrideHighlightStyle: 'marker',
      anchor: 'top',
    });
    ctx.restore();

    // Footer CTA as a marker underline note, bottom-left on the desk
    if (isElementActive(s, 'footerCta') && s.footerCtaPosMode !== 'custom' && (s.footerCta || '').trim()) {
      ctx.save();
      ctx.font = `800 25px ${getUiBodyFontStack(s)}`;
      const cta = s.footerCta.trim();
      const cw = ctx.measureText(cta).width;
      const cx = 56;
      const cy = deckBottom - 62;
      ctx.fillStyle = 'rgba(245,197,24,0.75)';
      ctx.fillRect(cx - 6, cy - 4, cw + 12, 16);
      ctx.fillStyle = isLightBg ? '#1C1712' : '#F5F4F0';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(cta, cx, cy - 8);
      ctx.font = `600 20px ${getUiBodyFontStack(s)}`;
      ctx.fillStyle = isLightBg ? 'rgba(28,23,18,0.66)' : 'rgba(245,244,240,0.75)';
      ctx.fillText(s.domainText || 'elakalens.com', cx, cy + 30);
      interactiveBoxes.footerCta = { x: cx, y: cy - 26, w: cw + 12, h: 40, label: 'বিস্তারিত কমেন্টে' };
      ctx.restore();
    }
    return { handled: true, photoRect, seamY: null };
  }

  if (tpl === 'torn_paper_collage') {
    const splitY = Math.round(deckBottom * 0.44);
    if (cleanBg) {
      ctx.fillStyle = s.bgColor;
      ctx.fillRect(0, 0, W, deckBottom);
      overlayPaperGrain(ctx, s, 0, 0, W, deckBottom);
    } else {
      ctx.fillStyle = isLightBg ? s.bgColor : '#F4F4F5';
      ctx.fillRect(0, 0, W, splitY);
      overlayPaperGrain(ctx, s, 0, 0, W, splitY);
      ctx.fillStyle = s.accentColor;
      ctx.fillRect(0, splitY, W, deckBottom - splitY);
    }
    const photoY = Math.round(deckBottom * 0.56);
    const photoRect = { x: 48, y: photoY, w: W - 96, h: deckBottom - photoY };
    drawPhotoArea(ctx, rc, photoRect.x, photoRect.y, photoRect.w, photoRect.h, 18);

    if (isLogoAuto && isElementActive(s, 'logo')) {
      drawBrandLogo(ctx, rc, W / 2 - 120, 44, 48, cleanBg ? isLightBg : true, false, false);
    }
    if (isElementActive(s, 'date') && s.datePosition !== 'custom' && dateText) {
      const off = getElOffset(s, 'date');
      const dtSt = getTextElementStyle(s, 'date');
      ctx.save();
      ctx.font = buildCanvasFontString(s, 'date', Number(dtSt.size) || 18);
      ctx.fillStyle = dtSt.color && dtSt.color !== 'auto' ? dtSt.color : cleanBg ? s.textColor : '#374151';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      ctx.fillText(dateText, W / 2 + off.dx, 102 + off.dy);
      if (showHeader) {
        ctx.fillStyle = cleanBg && !isLightBg ? 'rgba(255,255,255,0.22)' : 'rgba(0,0,0,0.18)';
        ctx.fillRect(W / 2 - 140 + off.dx, 128 + off.dy, 280, 1.5);
      }
      interactiveBoxes.date = { x: W / 2 - 140 + off.dx, y: 98 + off.dy, w: 280, h: 34, label: 'তারিখ' };
      ctx.restore();
    }

    const tpX = 88;
    const tpY = 175;
    const tpW = W - 176;
    const tpH = Math.round(deckBottom * 0.31);
    const hasCat = isElementActive(s, 'category') && s.categoryPosMode !== 'custom' && Boolean((s.category || '').trim());
    const hasCredit = isElementActive(s, 'credit') && s.creditPosMode !== 'custom' && Boolean((s.creditText || '').trim());
    if (showCardBox) {
      ctx.save();
      ctx.shadowColor = 'rgba(0, 0, 0, 0.25)';
      ctx.shadowBlur = 22;
      ctx.shadowOffsetY = 8;
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.moveTo(tpX, tpY + 8);
      for (let x = tpX; x <= tpX + tpW; x += 28) {
        ctx.lineTo(x, tpY + ((x / 28) % 2 === 0 ? 0 : 9));
      }
      ctx.lineTo(tpX + tpW, tpY + tpH - 6);
      for (let x = tpX + tpW; x >= tpX; x -= 26) {
        ctx.lineTo(x, tpY + tpH + ((x / 26) % 2 === 0 ? 7 : -3));
      }
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    const paperLight = showCardBox ? true : isLightBg;
    const paperFg = showCardBox ? '#111827' : s.textColor;
    if (hasCat) {
      const off = getElOffset(s, 'category');
      const catSt = getTextElementStyle(s, 'category');
      ctx.save();
      ctx.font = buildCanvasFontString(s, 'category', Number(catSt.size) || 26);
      ctx.fillStyle = catSt.color && catSt.color !== 'auto' ? catSt.color : paperFg;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      ctx.fillText(s.category.trim(), W / 2 + off.dx, tpY + 24 + off.dy);
      interactiveBoxes.category = {
        x: tpX + 80 + off.dx,
        y: tpY + 20 + off.dy,
        w: tpW - 160,
        h: 36,
        label: 'ক্যাটাগরি',
      };
      ctx.restore();
    }

    drawEditorialTypography(ctx, rc, {
      x: tpX + 28,
      y: tpY + 64,
      maxW: tpW - 56,
      maxH: tpH - 118,
      align: 'center',
      isLightBg: paperLight,
      overrideTextColor: showCardBox && !cleanBg ? '#111827' : showCardBox ? '#111827' : undefined,
      overrideHighlightColor: showCardBox && !cleanBg ? '#FACC15' : undefined,
      overrideSideBarShow: false,
      overrideHighlightStyle: 'marker',
      overrideSubhead: '',
    });

    if (hasCredit) {
      const off = getElOffset(s, 'credit');
      const crSt = getTextElementStyle(s, 'credit');
      ctx.save();
      ctx.font = buildCanvasFontString(s, 'credit', Number(crSt.size) || 18);
      ctx.fillStyle = crSt.color && crSt.color !== 'auto' ? crSt.color : showCardBox ? '#374151' : s.textColor;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'bottom';
      ctx.fillText(`▪ Source: ${s.creditText.trim()}`, W / 2 + off.dx, tpY + tpH - 18 + off.dy);
      interactiveBoxes.credit = {
        x: W / 2 - 150 + off.dx,
        y: tpY + tpH - 42 + off.dy,
        w: 300,
        h: 28,
        label: 'ছবির সূত্র',
      };
      ctx.restore();
    }
    if (showAccents) {
      ctx.save();
      ctx.fillStyle = '#22C55E';
      roundRect(ctx, W / 2 - 22, tpY + tpH - 14, 44, 44, 10);
      ctx.fill();
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(W / 2 - 10, tpY + tpH + 8);
      ctx.lineTo(W / 2 - 2, tpY + tpH + 16);
      ctx.lineTo(W / 2 + 12, tpY + tpH);
      ctx.stroke();
      ctx.restore();
    }

    if (isElementActive(s, 'subhead') && (s.subhead || '').trim()) {
      const off = getElOffset(s, 'subhead');
      const subSt = getTextElementStyle(s, 'subhead');
      ctx.save();
      ctx.font = buildCanvasFontString(s, 'subhead', Number(subSt.size) || 24);
      ctx.fillStyle = subSt.color && subSt.color !== 'auto' ? subSt.color : cleanBg ? s.textColor : '#FFFFFF';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      ctx.fillText(truncateText(ctx, s.subhead.trim(), W - 120), W / 2 + off.dx, tpY + tpH + 38 + off.dy);
      interactiveBoxes.subhead = {
        x: 60 + off.dx,
        y: tpY + tpH + 34 + off.dy,
        w: W - 120,
        h: 36,
        label: 'উপ-শিরোনাম',
      };
      ctx.restore();
    }
    return { handled: true, photoRect, seamY: null };
  }

  if (tpl === 'bdexpress_quote_fade') {
    const baseBg = cleanBg ? s.bgColor : isLightBg ? s.bgColor : '#FFFFFF';
    ctx.fillStyle = baseBg;
    ctx.fillRect(0, 0, W, deckBottom);

    if (showAccents) {
      ctx.save();
      ctx.strokeStyle = cleanBg && !isLightBg ? 'rgba(255, 255, 255, 0.06)' : 'rgba(15, 23, 42, 0.055)';
      ctx.lineWidth = 1;
      const gridH = Math.round(deckBottom * 0.56);
      for (let gx = 64; gx < W; gx += 64) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, gridH);
        ctx.stroke();
      }
      for (let gy = 64; gy < gridH; gy += 64) {
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(W, gy);
        ctx.stroke();
      }
      ctx.restore();
    }

    const photoY = Math.round(deckBottom * 0.44);
    const photoH = deckBottom - photoY;
    const photoRect = { x: 0, y: photoY, w: W, h: photoH };
    drawPhotoArea(ctx, rc, 0, photoY, W, photoH, 0);

    if (!cleanBg && showAccents) {
      const fade = ctx.createLinearGradient(0, photoY, 0, photoY + photoH * 0.38);
      fade.addColorStop(0, baseBg);
      fade.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = fade;
      ctx.fillRect(0, photoY, W, photoH * 0.4);
    }

    const padX = 72;
    if (isLogoAuto && isElementActive(s, 'logo')) {
      drawBrandLogo(ctx, rc, padX, 54, 46, cleanBg ? isLightBg : true, false, false);
    }

    drawEditorialTypography(ctx, rc, {
      x: padX,
      y: 136,
      maxW: W - padX * 2,
      maxH: Math.round(deckBottom * 0.3),
      align: 'left',
      isLightBg: cleanBg ? isLightBg : true,
      overrideTextColor: cleanBg ? undefined : '#111827',
      overrideHighlightColor: cleanBg ? undefined : s.accentColor,
      overrideSideBarShow: false,
      overrideHighlightStyle: 'marker',
      overrideSubhead: '',
    });

    const attrY = Math.round(deckBottom * 0.46);
    const spName = isElementActive(s, 'subhead') ? (s.subhead || '').trim() : '';
    const spRole =
      isElementActive(s, 'category') && s.categoryPosMode !== 'custom' ? (s.category || '').trim() : '';
    ctx.save();
    if (spName) {
      const off = getElOffset(s, 'subhead');
      const subSt = getTextElementStyle(s, 'subhead');
      ctx.font = buildCanvasFontString(s, 'subhead', Number(subSt.size) || 26);
      ctx.fillStyle = subSt.color && subSt.color !== 'auto' ? subSt.color : cleanBg ? s.textColor : '#111827';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillText(truncateText(ctx, spName, W * 0.55), padX + off.dx, attrY + off.dy);
      interactiveBoxes.subhead = { x: padX + off.dx, y: attrY - 4 + off.dy, w: 380, h: 36, label: 'বক্তার নাম' };
    }
    if (spRole) {
      const off = getElOffset(s, 'category');
      const catSt = getTextElementStyle(s, 'category');
      const roleY = attrY + (spName ? 34 : 0) + off.dy;
      ctx.font = buildCanvasFontString(s, 'category', Number(catSt.size) || 20);
      ctx.fillStyle = catSt.color && catSt.color !== 'auto' ? catSt.color : cleanBg ? s.textColor : '#374151';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillText(truncateText(ctx, spRole, W * 0.55), padX + off.dx, roleY);
      interactiveBoxes.category = { x: padX + off.dx, y: roleY - 4, w: 360, h: 32, label: 'পদবী / ক্যাটাগরি' };
    }
    ctx.restore();

    if (showAccents && isElementActive(s, 'domain') && (s.domainText || '').trim()) {
      ctx.save();
      ctx.fillStyle = '#FFFFFF';
      roundRect(ctx, padX, Math.round(deckBottom * 0.66), 58, 58, 10);
      ctx.fill();
      ctx.font = '900 38px Inter, sans-serif';
      ctx.fillStyle = s.accentColor;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(
        s.domainText.trim().charAt(0).toLowerCase(),
        padX + 29,
        Math.round(deckBottom * 0.66) + 30
      );
      ctx.restore();
    }
    return { handled: true, photoRect, seamY: null };
  }

  if (tpl === 'red_top_inset_quote') {
    const splitY = Math.round(deckBottom * 0.45);
    if (cleanBg) {
      ctx.fillStyle = s.bgColor;
      ctx.fillRect(0, 0, W, deckBottom);
      overlayPaperGrain(ctx, s, 0, 0, W, deckBottom);
    } else {
      ctx.fillStyle = s.accentColor;
      ctx.fillRect(0, 0, W, splitY);
      const botBg = isLightBg ? s.bgColor : '#F8FAFC';
      ctx.fillStyle = botBg;
      ctx.fillRect(0, splitY, W, deckBottom - splitY);
      overlayPaperGrain(ctx, s, 0, splitY, W, deckBottom - splitY);
    }

    if (showHeader) {
      ctx.save();
      const tabW = 92;
      const tabH = 126;
      const tabX = (W - tabW) / 2;
      ctx.fillStyle = '#FFFFFF';
      roundRect(ctx, tabX, -14, tabW, tabH + 14, 18);
      ctx.fill();
      ctx.font = '900 92px Georgia, serif';
      ctx.fillStyle = s.accentColor;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      ctx.fillText('”', W / 2, 22);
      ctx.restore();
    }

    if (isLogoAuto && isElementActive(s, 'logo')) {
      drawBrandLogo(ctx, rc, 42, 30, 44, cleanBg ? isLightBg : false, false, false);
    }

    if (showAccents) {
      ctx.save();
      ctx.fillStyle = hexToRgba(s.accentColor, 0.35);
      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 6; c++) {
          ctx.beginPath();
          ctx.arc(58 + c * 15, splitY + 34 + r * 15, 2.3, 0, Math.PI * 2);
          ctx.fill();
          ctx.beginPath();
          ctx.arc(W - 140 + c * 15, splitY + 34 + r * 15, 2.3, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
    }

    const photoX = 188;
    const photoY = 185;
    const photoW = W - 376;
    const photoH = Math.round(deckBottom * 0.36);
    const pBox = resolvePhotoBox(s, photoX, photoY, photoW, photoH, 0);
    const seamY = pBox.y + pBox.h;
    drawPhotoArea(ctx, rc, photoX, photoY, photoW, photoH, 0);
    if (showFrame && isElementActive(s, 'photo')) {
      ctx.save();
      ctx.strokeStyle = cleanBg && isLightBg ? s.accentColor : '#FFFFFF';
      ctx.lineWidth = 6;
      if (pBox.r > 0) {
        roundRect(ctx, pBox.x, pBox.y, pBox.w, pBox.h, pBox.r);
        ctx.stroke();
      } else {
        ctx.strokeRect(pBox.x, pBox.y, pBox.w, pBox.h);
      }
      ctx.restore();
    }

    drawInsetCircularPhoto(ctx, rc, photoX + 115, photoY + photoH * 0.56, 78);

    const showHdl = isElementActive(s, 'socialHandle') && Boolean((s.socialHandleText || '').trim());
    const footH = showFooterBar || showHdl ? 54 : 0;
    drawEditorialTypography(ctx, rc, {
      x: 84,
      y: seamY + 36,
      maxW: W - 168,
      maxH: Math.max(110, deckBottom - footH - seamY - 52),
      align: 'center',
      isLightBg: cleanBg ? isLightBg : true,
      overrideTextColor: cleanBg ? undefined : '#1E3A2F',
      overrideHighlightColor: cleanBg ? undefined : s.accentColor,
      overrideSideBarShow: false,
      overrideSubhead: '',
    });

    if (showFooterBar || showHdl) {
      const bY = deckBottom - 54;
      ctx.save();
      if (showFooterBar) {
        ctx.fillStyle = s.accentColor;
        ctx.fillRect(0, bY, W, 54);
      }
      if (showHdl) {
        const off = getElOffset(s, 'socialHandle');
        const hdlSt = getTextElementStyle(s, 'socialHandle');
        const hdl = s.socialHandleText.trim().replace(/^@/, '');
        ctx.font = buildCanvasFontString(s, 'socialHandle', Number(hdlSt.size) || 20);
        ctx.fillStyle =
          hdlSt.color && hdlSt.color !== 'auto'
            ? hdlSt.color
            : showFooterBar
              ? '#FFFFFF'
              : cleanBg
                ? s.textColor
                : '#111827';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(`ⓕ  ✈  ${hdl}`, W / 2 + off.dx, bY + 28 + off.dy);
        interactiveBoxes.socialHandle = {
          x: W / 2 - 180 + off.dx,
          y: bY + 6 + off.dy,
          w: 360,
          h: 42,
          label: 'সোশ্যাল হ্যান্ডেল',
        };
      }
      ctx.restore();
    }
    return { handled: true, photoRect: pBox, seamY };
  }

  if (tpl === 'news24_circle_quote') {
    if (cleanBg) {
      ctx.fillStyle = s.bgColor;
    } else {
      const bgGrad = ctx.createLinearGradient(0, 0, 0, deckBottom);
      bgGrad.addColorStop(0, '#F1F5F9');
      bgGrad.addColorStop(0.55, '#E2E8F0');
      bgGrad.addColorStop(1, '#CBD5E1');
      ctx.fillStyle = bgGrad;
    }
    ctx.fillRect(0, 0, W, deckBottom);

    if (showAccents) {
      ctx.save();
      ctx.strokeStyle = cleanBg && !isLightBg ? 'rgba(255, 255, 255, 0.28)' : 'rgba(15, 23, 42, 0.35)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(32, deckBottom - 70);
      ctx.lineTo(32, 68);
      ctx.quadraticCurveTo(32, 32, 68, 32);
      ctx.lineTo(240, 32);
      ctx.stroke();
      ctx.restore();
    }

    if (isElementActive(s, 'date') && s.datePosition !== 'custom' && dateText) {
      const off = getElOffset(s, 'date');
      const dtSt = getTextElementStyle(s, 'date');
      const dtW = 225;
      const dtH = 44;
      const dtX = W - dtW - 48 + off.dx;
      const dtY = 30 + off.dy;
      ctx.save();
      if (showFrame) {
        ctx.strokeStyle = cleanBg && !isLightBg ? 'rgba(255, 255, 255, 0.38)' : 'rgba(15, 23, 42, 0.4)';
        ctx.lineWidth = 1.8;
        roundRect(ctx, dtX, dtY, dtW, dtH, dtH / 2);
        ctx.stroke();
      }
      ctx.font = buildCanvasFontString(s, 'date', Number(dtSt.size) || 21);
      ctx.fillStyle = dtSt.color && dtSt.color !== 'auto' ? dtSt.color : cleanBg ? s.textColor : '#1E293B';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(dateText, dtX + dtW / 2, dtY + dtH / 2 + 1);
      interactiveBoxes.date = { x: dtX, y: dtY, w: dtW, h: dtH, label: 'তারিখ' };
      ctx.restore();
    }

    const circR = s.aspectRatio === '4:5' ? 198 : 162;
    const circCx = W / 2;
    const circCy = s.aspectRatio === '4:5' ? 286 : 235;
    const baseRect = { x: circCx - circR, y: circCy - circR, w: circR * 2, h: circR * 2 };
    const pBox = resolvePhotoBox(s, baseRect.x, baseRect.y, baseRect.w, baseRect.h, circR);
    if (showFrame && isElementActive(s, 'photo')) {
      ctx.save();
      ctx.fillStyle = '#94A3B8';
      roundRect(ctx, pBox.x - 10, pBox.y - 10, pBox.w + 20, pBox.h + 20, pBox.r + 10);
      ctx.fill();
      ctx.restore();
    }
    drawPhotoArea(ctx, rc, baseRect.x, baseRect.y, baseRect.w, baseRect.h, circR);

    const qBoxX = 104;
    const qBoxY = circCy + circR - 24;
    const qBoxW = W - 208;
    const qBoxH = Math.round(deckBottom * 0.28);
    if (showCardBox) {
      ctx.save();
      ctx.fillStyle = cleanBg ? pal.surface : 'rgba(241, 245, 249, 0.90)';
      roundRect(ctx, qBoxX, qBoxY, qBoxW, qBoxH, 16);
      ctx.fill();
      ctx.strokeStyle = s.accentColor;
      ctx.lineWidth = 3;
      ctx.stroke();

      if (showAccents) {
        ctx.fillStyle = s.accentColor;
        ctx.font = '900 105px Georgia, serif';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'top';
        ctx.fillText('“', qBoxX + 36, qBoxY - 34);
        ctx.textAlign = 'right';
        ctx.fillText('”', qBoxX + qBoxW - 36, qBoxY + qBoxH - 36);
      }
      ctx.restore();
    }

    const useLightQuote = !cleanBg && showCardBox;
    drawEditorialTypography(ctx, rc, {
      x: qBoxX + 36,
      y: qBoxY + 34,
      maxW: qBoxW - 72,
      maxH: qBoxH - 68,
      align: 'center',
      isLightBg: useLightQuote ? true : isLightBg,
      overrideTextColor: useLightQuote ? '#1E293B' : undefined,
      overrideHighlightColor: useLightQuote ? s.accentColor : undefined,
      overrideSideBarShow: false,
      overrideSubhead: '',
    });

    const footH = 54;
    const spY = deckBottom - footH - 96;
    const spName = isElementActive(s, 'subhead') ? (s.subhead || '').trim() : '';
    const spRole =
      isElementActive(s, 'category') && s.categoryPosMode !== 'custom' ? (s.category || '').trim() : '';
    ctx.save();
    if (spName) {
      const off = getElOffset(s, 'subhead');
      const subSt = getTextElementStyle(s, 'subhead');
      ctx.font = buildCanvasFontString(s, 'subhead', Math.min(44, Number(subSt.size) || 34));
      ctx.fillStyle = subSt.color && subSt.color !== 'auto' ? subSt.color : s.accentColor;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillText(truncateText(ctx, spName, W * 0.55), qBoxX + off.dx, spY + off.dy);
      interactiveBoxes.subhead = { x: qBoxX + off.dx, y: spY - 4 + off.dy, w: 360, h: 42, label: 'বক্তার নাম' };
    }
    if (spRole) {
      const off = getElOffset(s, 'category');
      const catSt = getTextElementStyle(s, 'category');
      const roleY = spY + (spName ? 42 : 0) + off.dy;
      ctx.font = buildCanvasFontString(s, 'category', Number(catSt.size) || 24);
      ctx.fillStyle = catSt.color && catSt.color !== 'auto' ? catSt.color : cleanBg ? s.textColor : '#1E293B';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillText(truncateText(ctx, spRole, W * 0.55), qBoxX + off.dx, roleY);
      interactiveBoxes.category = { x: qBoxX + off.dx, y: roleY - 4, w: 340, h: 34, label: 'পদবী / ক্যাটাগরি' };
    }
    ctx.restore();

    if (isLogoAuto && isElementActive(s, 'logo')) {
      drawBrandLogo(ctx, rc, W - qBoxX, spY + 12, 48, cleanBg ? isLightBg : true, true, false);
    }

    const showDom = isElementActive(s, 'domain') && s.domainPosMode !== 'custom' && Boolean((s.domainText || '').trim());
    const showHdl = isElementActive(s, 'socialHandle') && Boolean((s.socialHandleText || '').trim());
    if (showFooterBar || showDom || showHdl) {
      const fY = deckBottom - footH;
      const fMid = fY + footH / 2;
      const footFg = showFooterBar
        ? isLightHex(s.accentColor)
          ? '#141619'
          : '#FFFFFF'
        : cleanBg
          ? s.textColor
          : '#1E293B';
      ctx.save();
      if (showFooterBar) {
        ctx.fillStyle = s.accentColor;
        ctx.fillRect(0, fY, W, footH);
      }
      if (showHdl) {
        const off = getElOffset(s, 'socialHandle');
        const hdlSt = getTextElementStyle(s, 'socialHandle');
        const hdlClean = s.socialHandleText.trim().replace(/^@/, '');
        ctx.font = buildCanvasFontString(s, 'socialHandle', Math.min(24, Number(hdlSt.size) || 17));
        ctx.fillStyle = hdlSt.color && hdlSt.color !== 'auto' ? hdlSt.color : footFg;
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillText(`ⓕ  facebook.com/${hdlClean}   •   ▶  youtube.com/@${hdlClean}`, 64 + off.dx, fMid + off.dy);
        interactiveBoxes.socialHandle = {
          x: 56 + off.dx,
          y: fY + 6 + off.dy,
          w: W * 0.58,
          h: footH - 12,
          label: 'সোশ্যাল হ্যান্ডেল',
        };
      }
      if (showDom) {
        const off = getElOffset(s, 'domain');
        const domSt = getTextElementStyle(s, 'domain');
        const dom = s.domainText.trim();
        ctx.font = buildCanvasFontString(s, 'domain', Math.min(24, Number(domSt.size) || 17));
        ctx.fillStyle = domSt.color && domSt.color !== 'auto' ? domSt.color : footFg;
        ctx.textAlign = 'right';
        ctx.textBaseline = 'middle';
        ctx.fillText(`🌐  ${dom}`, W - 64 + off.dx, fMid + off.dy);
        interactiveBoxes.domain = {
          x: W - 340 + off.dx,
          y: fY + 6 + off.dy,
          w: 280,
          h: footH - 12,
          label: 'ওয়েবসাইট',
        };
      }
      ctx.restore();
    }
    return { handled: true, photoRect: pBox, seamY: null };
  }

  if (tpl === 'protifolon_center_emblem') {
    ctx.fillStyle = cleanBg ? s.bgColor : isLightBg ? s.bgColor : '#FFFFFF';
    ctx.fillRect(0, 0, W, deckBottom);
    overlayPaperGrain(ctx, s, 0, 0, W, deckBottom);

    const padX = 56;
    if (isLogoAuto && isElementActive(s, 'logo')) {
      drawBrandLogo(ctx, rc, padX, 24, 44, cleanBg ? isLightBg : true, false, false);
    }

    const photoY = 92;
    const photoH = Math.round(deckBottom * 0.47);
    const pBox = resolvePhotoBox(s, padX, photoY, W - padX * 2, photoH, 38);
    const seamY = pBox.y + pBox.h;
    drawPhotoArea(ctx, rc, padX, photoY, W - padX * 2, photoH, 38);

    const embSz = 112;
    const embX = pBox.x + (pBox.w - embSz) / 2;
    const embY = seamY - embSz / 2;
    if (showFrame && isElementActive(s, 'photo')) {
      ctx.save();
      ctx.strokeStyle = s.accentColor;
      ctx.lineWidth = 9;
      roundRect(ctx, pBox.x, pBox.y, pBox.w, pBox.h, pBox.r);
      ctx.stroke();
      ctx.restore();
    }
    if (showCardBox) {
      ctx.save();
      ctx.shadowColor = 'rgba(0, 0, 0, 0.18)';
      ctx.shadowBlur = 14;
      ctx.shadowOffsetY = 4;
      ctx.fillStyle = '#FFFFFF';
      roundRect(ctx, embX, embY, embSz, embSz, 18);
      ctx.fill();
      ctx.shadowColor = 'transparent';
      ctx.strokeStyle = s.accentColor;
      ctx.lineWidth = 4;
      ctx.stroke();

      const brandInitial = ((s.domainText || 'এ').trim().charAt(0) || 'এ').toUpperCase();
      ctx.font = '900 58px "Noto Serif Bengali", Inter, sans-serif';
      ctx.fillStyle = s.accentColor;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(brandInitial, embX + embSz / 2, embY + embSz / 2 + 2);
      ctx.restore();
    }

    const footH = 56;
    drawEditorialTypography(ctx, rc, {
      x: padX + 16,
      y: seamY + (showCardBox ? embSz / 2 + 18 : 24),
      maxW: W - (padX + 16) * 2,
      maxH: Math.max(100, deckBottom - footH - (seamY + (showCardBox ? embSz / 2 : 0)) - 74),
      align: 'center',
      isLightBg: cleanBg ? isLightBg : true,
      overrideTextColor: cleanBg ? undefined : s.accentColor,
      overrideHighlightColor: cleanBg ? undefined : '#111827',
      overrideSideBarShow: false,
      overrideSubhead: '',
    });

    if (isElementActive(s, 'footerCta') && s.footerCtaPosMode !== 'custom' && (s.footerCta || '').trim()) {
      const off = getElOffset(s, 'footerCta');
      const ctaSt = getTextElementStyle(s, 'footerCta');
      ctx.save();
      ctx.font = buildCanvasFontString(s, 'footerCta', Number(ctaSt.size) || 25);
      ctx.fillStyle = ctaSt.color && ctaSt.color !== 'auto' ? ctaSt.color : cleanBg ? s.textColor : '#111827';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'bottom';
      ctx.fillText(`${s.footerCta.trim()} 📌`, W / 2 + off.dx, deckBottom - footH - 14 + off.dy);
      interactiveBoxes.footerCta = {
        x: W / 2 - 180 + off.dx,
        y: deckBottom - footH - 48 + off.dy,
        w: 360,
        h: 36,
        label: 'বিস্তারিত কমেন্টে',
      };
      ctx.restore();
    }

    const catStr = isElementActive(s, 'category') && s.categoryPosMode !== 'custom' ? (s.category || '').trim() : '';
    const dtStr = isElementActive(s, 'date') && s.datePosition !== 'custom' ? dateText : '';
    const domStr = isElementActive(s, 'domain') && s.domainPosMode !== 'custom' ? (s.domainText || '').trim() : '';
    if (showFooterBar || catStr || dtStr || domStr) {
      const fY = deckBottom - footH;
      const fMid = fY + footH / 2;
      ctx.save();
      if (showFooterBar) {
        ctx.fillStyle = s.accentColor;
        ctx.fillRect(0, fY, W, footH);
      }
      const fg = showFooterBar
        ? isLightHex(s.accentColor)
          ? '#141619'
          : '#FFFFFF'
        : cleanBg
          ? s.textColor
          : '#111827';
      let curX = 42;
      if (catStr) {
        const off = getElOffset(s, 'category');
        const catSt = getTextElementStyle(s, 'category');
        ctx.font = buildCanvasFontString(s, 'category', Number(catSt.size) || 21);
        ctx.fillStyle = catSt.color && catSt.color !== 'auto' ? catSt.color : fg;
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillText(catStr, curX + off.dx, fMid + 1 + off.dy);
        const w = Math.max(80, ctx.measureText(catStr).width + 12);
        interactiveBoxes.category = { x: curX - 6 + off.dx, y: fY + 6 + off.dy, w, h: footH - 12, label: 'ক্যাটাগরি' };
        curX += w + 16;
      }
      if (dtStr) {
        const off = getElOffset(s, 'date');
        const dtSt = getTextElementStyle(s, 'date');
        ctx.font = buildCanvasFontString(s, 'date', Number(dtSt.size) || 21);
        ctx.fillStyle = dtSt.color && dtSt.color !== 'auto' ? dtSt.color : fg;
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        const prefix = catStr ? '|  ' : '';
        ctx.fillText(`${prefix}${dtStr}`, curX + off.dx, fMid + 1 + off.dy);
        const w = Math.max(120, ctx.measureText(`${prefix}${dtStr}`).width + 12);
        interactiveBoxes.date = { x: curX - 4 + off.dx, y: fY + 6 + off.dy, w, h: footH - 12, label: 'তারিখ' };
      }
      if (domStr) {
        const off = getElOffset(s, 'domain');
        const domSt = getTextElementStyle(s, 'domain');
        ctx.font = buildCanvasFontString(s, 'domain', Number(domSt.size) || 23);
        ctx.fillStyle = domSt.color && domSt.color !== 'auto' ? domSt.color : fg;
        ctx.textAlign = 'right';
        ctx.textBaseline = 'middle';
        ctx.fillText(domStr, W - 42 + off.dx, fMid + 1 + off.dy);
        interactiveBoxes.domain = {
          x: W - 320 + off.dx,
          y: fY + 6 + off.dy,
          w: 280,
          h: footH - 12,
          label: 'ওয়েবসাইট',
        };
      }
      ctx.restore();
    }
    return { handled: true, photoRect: pBox, seamY };
  }

  return { handled: false, photoRect: { x: 0, y: 0, w: W, h: deckBottom }, seamY: null };
}
