import {
  DEFAULT_SPONSORS,
  FONT_LIBRARY,
  PALETTES,
  SAMPLE_STORIES,
  STORAGE_KEY_FONTS,
  STORAGE_KEY_PRESETS,
  STORAGE_KEY_SPONSORS,
  TEXT_ELEMENT_META,
} from '../constants/library';
import type {
  CardLang,
  FontDef,
  InfoRowItem,
  PaletteDef,
  SavedPreset,
  SponsorItem,
  StudioState,
  TextAlign,
  TextElementKey,
  TextElementStyle,
} from '../types/studio';

export const DEFAULT_INFO_ROWS: InfoRowItem[] = [
  { label: 'পদসংখ্যা', value: '১৬টি ক্যাটাগরি (৪২০ জন)' },
  { label: 'শিক্ষাগত যোগ্যতা', value: 'স্নাতক / সমমান পাস' },
  { label: 'আবেদনের শেষ সময়', value: '২৫ ডিসেম্বর ২০২৬' },
];

export function getFormattedDate(lang: CardLang): string {
  const d = new Date();
  if (lang === 'en') {
    return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
  }
  const bnDigits = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
  const bnMonths = [
    'জানুয়ারি',
    'ফেব্রুয়ারি',
    'মার্চ',
    'এপ্রিল',
    'মে',
    'জুন',
    'জুলাই',
    'আগস্ট',
    'সেপ্টেম্বর',
    'অক্টোবর',
    'নভেম্বর',
    'ডিসেম্বর',
  ];
  const toBn = (n: number) => String(n).replace(/\d/g, (x) => bnDigits[Number(x)]);
  return `${toBn(d.getDate())} ${bnMonths[d.getMonth()]} ${toBn(d.getFullYear())}`;
}

export function loadSavedCustomFonts(): FontDef[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_FONTS);
    if (raw) {
      const arr = JSON.parse(raw);
      if (Array.isArray(arr)) return arr;
    }
  } catch {
    // ignore storage errors
  }
  return [];
}

export function loadSponsors(): SponsorItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_SPONSORS);
    if (raw) {
      const arr = JSON.parse(raw);
      if (Array.isArray(arr) && arr.length > 0) return arr;
    }
  } catch {
    // ignore
  }
  return JSON.parse(JSON.stringify(DEFAULT_SPONSORS));
}

export function loadSavedPresets(): SavedPreset[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_PRESETS);
    if (raw) {
      const arr = JSON.parse(raw);
      if (Array.isArray(arr)) return arr;
    }
  } catch {
    // ignore
  }
  return [];
}

export function createInitialStudioState(): StudioState {
  const sponsors = loadSponsors();
  return {
    activeTab: 'content',
    previewMode: 'card',
    cardLang: 'bn',
    aspectRatio: '4:5',
    customWidth: null,
    customHeight: null,
    sampleIdx: 0,

    template: 'print_editorial',
    templateFilter: 'all',
    paletteId: 'newsprint_ivory',
    bgColor: '#F3EFE6',
    textColor: '#16181C',
    accentColor: '#B8292F',
    highlightColor: '#B8292F',
    paperGrain: 35,
    fontFilter: 'bn',
    fontId: 'Noto Serif Bengali',
    fontSize: 58,
    lineHeight: 1.28,
    textAlign: 'left',
    highlightStyle: 'color',
    customFonts: loadSavedCustomFonts(),
    headlineFontOverride: null,
    headlineSizeScale: 1,
    headlineColorOverride: null,
    highlightColorOverride: null,
    subheadFontOverride: null,
    subheadSizeScale: 1,
    subheadColorOverride: null,
    activeTextElement: 'headline',
    designFontTarget: 'headline',
    textEditMode: false,
    stageQuickBarOpen: false,
    textStyles: {
      headline: { fontId: 'Noto Serif Bengali', size: 58, bold: true, italic: false, color: 'auto', shapeStyle: 'none', shapeBg: '#0C0E11', shapeOpacity: 75, shapeRadius: 10 },
      subhead: { fontId: 'Hind Siliguri', size: 23, bold: false, italic: false, color: 'auto', shapeStyle: 'none', shapeBg: '#0C0E11', shapeOpacity: 70, shapeRadius: 8 },
      breakingBadge: { fontId: 'Hind Siliguri', size: 28, bold: true, italic: false, color: 'auto', shapeStyle: 'auto', shapeBg: 'auto', shapeOpacity: 100, shapeRadius: 6 },
      category: { fontId: 'Hind Siliguri', size: 20, bold: true, italic: false, color: 'auto', shapeStyle: 'solid', shapeBg: 'auto', shapeOpacity: 100, shapeRadius: 5 },
      date: { fontId: 'Hind Siliguri', size: 19, bold: false, italic: false, color: 'auto', shapeStyle: 'auto', shapeBg: 'auto', shapeOpacity: 82, shapeRadius: 6 },
      time: { fontId: 'Hind Siliguri', size: 19, bold: true, italic: false, color: 'auto', shapeStyle: 'none', shapeBg: 'auto', shapeOpacity: 85, shapeRadius: 6 },
      credit: { fontId: 'Hind Siliguri', size: 18, bold: true, italic: false, color: 'auto', shapeStyle: 'solid', shapeBg: '#0C0E11', shapeOpacity: 80, shapeRadius: 0 },
      domain: { fontId: 'Inter', size: 21, bold: true, italic: false, color: 'auto', shapeStyle: 'none', shapeBg: 'auto', shapeOpacity: 80, shapeRadius: 6 },
      socialHandle: { fontId: 'Inter', size: 20, bold: true, italic: false, color: 'auto', shapeStyle: 'none', shapeBg: 'auto', shapeOpacity: 80, shapeRadius: 6 },
      footerCta: { fontId: 'Hind Siliguri', size: 21, bold: true, italic: false, color: 'auto', shapeStyle: 'subtle', shapeBg: 'auto', shapeOpacity: 90, shapeRadius: 6 },
      qrBadge: { fontId: 'Hind Siliguri', size: 11, bold: true, italic: false, color: 'auto', shapeStyle: 'solid', shapeBg: 'auto', shapeOpacity: 100, shapeRadius: 5 },
      sponsor: { fontId: 'Hind Siliguri', size: 25, bold: true, italic: false, color: 'auto', shapeStyle: 'solid', shapeBg: 'auto', shapeOpacity: 100, shapeRadius: 0 },
    },
    qrBadgeText: 'স্ক্যান করুন',
    breakingBadgeText: '● ব্রেকিং নিউজ',
    sponsorPrefixText: 'সৌজন্যে',
    socialHandleText: '@elakalens',
    timeText: '১০:০৭ PM',
    sideBarShow: true,
    sideBarStyle: 'dual_tone',
    sideBarColorPreset: 'elakalens',
    sideBarCustomColor: '#00B8FF',
    sideBarWidth: 10,
    sideBarGap: 18,

    cornerFrameEnabled: true,
    cornerFrameStyle: 'viewfinder',
    cornerFrameScope: 'full_card',
    cornerFrameColor: 'auto',
    cornerFrameInset: 18,

    showLogo: true,
    customLogoImg: null,
    logoScreenBlend: true,
    logoScale: 100,
    logoMargin: 40,
    logoPos: 'left',
    logoX: 4,
    logoY: 3,

    photoImg: null,
    insetPhotoImg: null,
    photoUrl: '',
    photoGrade: 'editorial_film',
    photoZoom: 100,
    photoPanX: 0,
    photoPanY: 0,
    photoBrightness: 100,
    photoContrast: 100,

    showCategory: true,
    categoryPosMode: 'auto',
    categoryX: 5,
    categoryY: 57,
    category: SAMPLE_STORIES.bn[0].category,
    headline: SAMPLE_STORIES.bn[0].headline,
    subhead: SAMPLE_STORIES.bn[0].subhead,
    showDate: true,
    datePosition: 'above_headline',
    dateX: 25,
    dateY: 57,
    showTopBorder: true,
    dateText: getFormattedDate('bn'),
    showCredit: true,
    creditPosMode: 'auto',
    creditX: 5,
    creditY: 50,
    creditText: SAMPLE_STORIES.bn[0].credit,

    showDomain: true,
    domainText: 'elakalens.com',
    domainPosMode: 'auto',
    domainX: 6,
    domainY: 84,
    domainShowDot: true,
    domainShowBox: false,
    domainFontSize: 21,

    showFooterCta: true,
    footerCta: 'বিস্তারিত কমেন্টে',
    footerCtaShowBox: true,
    footerCtaBoxStyle: 'subtle',
    footerCtaPosMode: 'auto',
    footerCtaX: 48,
    footerCtaY: 84,
    footerCtaFontSize: 21,

    qrUrl: SAMPLE_STORIES.bn[0].url,
    showQr: true,
    qrPosMode: 'auto',
    qrX: 86,
    qrY: 81,
    qrStyle: 'rounded',
    qrFrame: 'scan_pill',
    qrColorMode: 'elakalens',
    qrCustomColor: '#0B6E8A',
    qrSize: 86,

    dragMode: false,
    isExporting: false,
    activeCustomBoxId: 'classic_top',
    activePresetId: null,
    designVariant: null,
    showFooterRule: true,
    headlineOffsetX: 0,
    headlineOffsetY: 0,
    subheadOffsetX: 0,
    subheadOffsetY: 0,
    customPhotoLayout: 'top',
    customPhotoHeightPct: 54,
    customPhotoRadius: 10,
    customOverlayOpacity: 68,

    sponsorEnabled: true,
    sponsorMode: 'fixed',
    sponsorPos: 'bottom',
    sponsorHeight: 134,
    sponsorWidthPct: 100,
    sponsorRadius: 0,
    sponsorFloatingY: 88,
    sponsorShowLogo: true,
    sponsorShowPrefix: true,
    sponsorShowCtaBtn: true,
    sponsorCtaStyle: 'solid',
    sponsorCtaUseCustomColor: false,
    sponsorCtaCustomBg: '#C82333',
    sponsorCtaCustomText: '#FFFFFF',
    sponsorNameFont: null,
    sponsorNameScale: 1,
    sponsorNameColor: null,
    sponsorTaglineScale: 1,
    sponsorTaglineColor: null,
    sponsorBarBg: null,
    sponsors,
    selectedSponsorId: sponsors[0] ? sponsors[0].id : null,
    rotateIndex: 0,
    sponsorFormFormat: 'auto_strip',
    savedPresets: loadSavedPresets(),

    showHeadline: true,
    showSubhead: true,
    showPhoto: true,
    showBreakingBadge: true,
    showTime: true,
    showSocialHandle: true,
    showTemplateChrome: true,
    proCleanBgMode: false,
    cardAlignOverride: 'auto',
    photoFrameScale: 100,
    photoFrameRadiusOverride: null,
    insetPhotoScale: 100,
    deletedElements: [],
    elementOffsets: {},
    subheadAboveHeadline: false,
    infoRows: DEFAULT_INFO_ROWS.map((r) => ({ ...r })),
    customElements: [],
    activeCustomElementId: null,
  };
}

export function getAllFonts(state: StudioState): FontDef[] {
  return FONT_LIBRARY.concat(Array.isArray(state.customFonts) ? state.customFonts : []);
}

export function getTextElementStyle(state: StudioState, elKey: TextElementKey): TextElementStyle {
  if (!state.textStyles[elKey]) {
    const meta = TEXT_ELEMENT_META.find((m) => m.key === elKey) || TEXT_ELEMENT_META[0];
    state.textStyles[elKey] = {
      fontId: elKey === 'headline' ? state.fontId : state.cardLang === 'en' ? 'Inter' : 'Hind Siliguri',
      size: meta.defaultSize,
      bold: meta.defaultBold,
      italic: meta.defaultItalic,
      color: 'auto',
      shapeStyle: 'auto',
      shapeBg: 'auto',
      shapeOpacity: 85,
      shapeRadius: 6,
    };
  }
  return state.textStyles[elKey];
}

export function buildCanvasFontString(state: StudioState, elKey: TextElementKey, overrideSize?: number): string {
  const st = getTextElementStyle(state, elKey);
  const sz = overrideSize || Number(st.size) || 22;
  const stylePart = st.italic ? 'italic ' : '';
  const weightPart = st.bold ? '800' : '500';
  const fName = st.fontId || state.fontId || 'Hind Siliguri';
  return `${stylePart}${weightPart} ${sz}px "${fName}", "Hind Siliguri", Inter, sans-serif`;
}

/** Font string honouring a user font override (headline/subhead/sponsor
    name). With no override this is byte-identical to buildCanvasFontString,
    so untouched cards render exactly as designed. With an override the
    weight comes from the font's own definition — display faces like Galada
    or Tiro Bangla only ship one weight, and asking the canvas for 800 of
    them gives smeared synthetic bold instead of the real letterforms. */
export function buildStyledFontString(
  state: StudioState,
  elKey: TextElementKey,
  size: number,
  fontOverride: string | null | undefined
): string {
  if (!fontOverride) return buildCanvasFontString(state, elKey, size);
  const st = getTextElementStyle(state, elKey);
  const def = getAllFonts(state).find((f) => f.id === fontOverride);
  const defWeight = def?.weight || 700;
  const weight = st.bold ? defWeight : Math.min(500, defWeight);
  const stylePart = st.italic ? 'italic ' : '';
  return `${stylePart}${weight} ${size}px "${fontOverride}", "Hind Siliguri", Inter, sans-serif`;
}

export function getActivePaletteMeta(state: StudioState): PaletteDef {
  return PALETTES.find((p) => p.id === state.paletteId) || PALETTES[0];
}

export function isLightHex(hex: string): boolean {
  const h = (hex || '#ffffff').replace('#', '');
  const full = h.length === 3 ? h.split('').map((c) => c + c).join('') : h.padEnd(6, '0');
  const r = parseInt(full.slice(0, 2), 16) || 0;
  const g = parseInt(full.slice(2, 4), 16) || 0;
  const b = parseInt(full.slice(4, 6), 16) || 0;
  return 0.299 * r + 0.587 * g + 0.114 * b > 145;
}

export function hexToRgba(hex: string, alpha: number): string {
  const h = (hex || '#000000').replace('#', '');
  const full = h.length === 3 ? h.split('').map((c) => c + c).join('') : h.padEnd(6, '0');
  const r = parseInt(full.slice(0, 2), 16) || 0;
  const g = parseInt(full.slice(2, 4), 16) || 0;
  const b = parseInt(full.slice(4, 6), 16) || 0;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number): void {
  const rad = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

export function truncateText(ctx: CanvasRenderingContext2D, text: string, maxW: number): string {
  const s = String(text || '');
  if (ctx.measureText(s).width <= maxW) return s;
  let out = s;
  while (out.length > 1 && ctx.measureText(out + '…').width > maxW) out = out.slice(0, -1);
  return out + '…';
}

export function isSponsorExpired(sp: SponsorItem | null | undefined): boolean {
  if (!sp || !sp.expiresAt) return false;
  const today = new Date().toISOString().slice(0, 10);
  return sp.expiresAt < today;
}

export function resolveActiveSponsor(state: StudioState): SponsorItem | null {
  if (!state.sponsorEnabled || !state.sponsors.length) return null;
  // A canvas-deleted sponsor is not active: without this, legacy states
  // (enabled + deleted) reserved blank bar space that never drew.
  if (Array.isArray(state.deletedElements) && state.deletedElements.includes('sponsor')) {
    return null;
  }
  const valid = state.sponsors.filter((s) => !isSponsorExpired(s));
  if (!valid.length) return null;

  if (state.sponsorMode === 'rotate') {
    return valid[state.rotateIndex % valid.length];
  }
  if (state.sponsorMode === 'category') {
    const cat = (state.category || '').trim().toLowerCase();
    const match = valid.find((s) => s.targetCategory && cat.includes(s.targetCategory.trim().toLowerCase()));
    if (match) return match;
    const fallback = valid.find((s) => !s.targetCategory);
    return fallback || valid[0];
  }
  return valid.find((s) => s.id === state.selectedSponsorId) || valid[0];
}

export interface HeadlineToken {
  text: string;
  hl: boolean;
  space: boolean;
}

export function tokenizeHeadline(raw: string): HeadlineToken[] {
  const tokens: HeadlineToken[] = [];
  const parts = String(raw || '').split(/(\*[^*]+\*)/g);
  parts.forEach((part) => {
    if (!part) return;
    const isHl = part.startsWith('*') && part.endsWith('*') && part.length > 2;
    const clean = isHl ? part.slice(1, -1) : part;
    clean.split(/(\s+)/).forEach((seg) => {
      if (!seg) return;
      if (/^\s+$/.test(seg)) tokens.push({ text: ' ', hl: false, space: true });
      else tokens.push({ text: seg, hl: isHl, space: false });
    });
  });
  return tokens;
}

export function wrapTokens(ctx: CanvasRenderingContext2D, tokens: HeadlineToken[], maxW: number): HeadlineToken[][] {
  const lines: HeadlineToken[][] = [];
  let cur: HeadlineToken[] = [];
  let curW = 0;
  tokens.forEach((tok) => {
    const w = ctx.measureText(tok.text).width;
    if (tok.space && cur.length === 0) return;
    if (!tok.space && cur.length > 0 && curW + w > maxW) {
      while (cur.length && cur[cur.length - 1].space) cur.pop();
      lines.push(cur);
      cur = [tok];
      curW = w;
    } else {
      cur.push(tok);
      curW += w;
    }
  });
  while (cur.length && cur[cur.length - 1].space) cur.pop();
  if (cur.length) lines.push(cur);
  return lines;
}

export function wrapPlainLines(ctx: CanvasRenderingContext2D, text: string, maxW: number): string[] {
  const words = String(text || '').trim().split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let cur = '';
  words.forEach((w) => {
    const test = cur ? `${cur} ${w}` : w;
    if (cur && ctx.measureText(test).width > maxW) {
      lines.push(cur);
      cur = w;
    } else {
      cur = test;
    }
  });
  if (cur) lines.push(cur);
  return lines;
}

export function isElementActive(state: StudioState, key: string): boolean {
  const deleted = Array.isArray(state.deletedElements) ? state.deletedElements : [];
  if (deleted.includes(key)) return false;
  if (key === 'qrBadge' && deleted.includes('qr')) return false;
  if (key === 'qr' && deleted.includes('qrBadge')) return false;
  if (key === 'headline') return state.showHeadline !== false;
  if (key === 'subhead') return state.showSubhead !== false;
  if (key === 'photo') return state.showPhoto !== false;
  if (key === 'insetPhoto') return state.showPhoto !== false && !deleted.includes('insetPhoto');
  if (key === 'breakingBadge') return state.showBreakingBadge !== false;
  if (key === 'category') return Boolean(state.showCategory);
  if (key === 'date') return Boolean(state.showDate);
  if (key === 'time') return state.showTime !== false;
  if (key === 'credit') return Boolean(state.showCredit);
  if (key === 'domain') return Boolean(state.showDomain);
  if (key === 'socialHandle') return state.showSocialHandle !== false;
  if (key === 'footerCta') return Boolean(state.showFooterCta);
  if (key === 'qrBadge' || key === 'qr') return Boolean(state.showQr);
  if (key === 'logo') return Boolean(state.showLogo);
  if (key === 'sponsor') return Boolean(state.sponsorEnabled);
  if (key === 'templateChrome') return state.showTemplateChrome !== false;
  return true;
}

export type ChromeLayerKey =
  | 'chromeHeader'
  | 'chromeFrame'
  | 'chromeCardBox'
  | 'chromeFooterBar'
  | 'chromeAccents';

export function isChromeLayerActive(state: StudioState, layer: ChromeLayerKey): boolean {
  return isElementActive(state, 'templateChrome') && isElementActive(state, layer);
}

export function getElOffset(state: StudioState, key: string): { dx: number; dy: number } {
  const map = state.elementOffsets;
  if (!map || typeof map !== 'object') return { dx: 0, dy: 0 };
  const entry = map[key];
  return {
    dx: Number(entry?.dx) || 0,
    dy: Number(entry?.dy) || 0,
  };
}

export function resolvePhotoBox(
  state: StudioState,
  x: number,
  y: number,
  w: number,
  h: number,
  defaultRadius = 0
): { x: number; y: number; w: number; h: number; r: number } {
  const scale = Math.max(40, Math.min(160, Number(state.photoFrameScale) || 100)) / 100;
  const off = getElOffset(state, 'photo');
  const nw = Math.round(w * scale);
  const nh = Math.round(h * scale);
  const nx = Math.round(x + (w - nw) / 2 + off.dx);
  const ny = Math.round(y + (h - nh) / 2 + off.dy);
  const nr =
    state.photoFrameRadiusOverride !== null && state.photoFrameRadiusOverride !== undefined
      ? Math.max(0, Number(state.photoFrameRadiusOverride) || 0)
      : defaultRadius;
  return { x: nx, y: ny, w: nw, h: nh, r: nr };
}

export function getResolvedAlign(state: StudioState, defaultAlign: TextAlign): TextAlign {
  if (state.cardAlignOverride && state.cardAlignOverride !== 'auto') {
    return state.cardAlignOverride;
  }
  return defaultAlign;
}

export function getElementTextValue(state: StudioState, elKey: TextElementKey): string {
  if (elKey === 'headline') return state.headline || '';
  if (elKey === 'subhead') return state.subhead || '';
  if (elKey === 'breakingBadge') return state.breakingBadgeText || '';
  if (elKey === 'category') return state.category || '';
  if (elKey === 'date') return state.dateText || '';
  if (elKey === 'credit') return state.creditText || '';
  if (elKey === 'domain') return state.domainText || '';
  if (elKey === 'socialHandle') return state.socialHandleText || '';
  if (elKey === 'time') return state.timeText || '';
  if (elKey === 'footerCta') return state.footerCta || '';
  if (elKey === 'qrBadge') return state.qrBadgeText || '';
  if (elKey === 'sponsor') {
    const sp = resolveActiveSponsor(state);
    return sp ? sp.name || '' : '';
  }
  return '';
}

export function getElementVisibleState(state: StudioState, elKey: TextElementKey): boolean {
  return isElementActive(state, elKey);
}

export function buildExportableConfig(state: StudioState): Record<string, unknown> {
  return {
    version: '4.1',
    cardLang: state.cardLang,
    aspectRatio: state.aspectRatio,
    customWidth: state.customWidth ?? null,
    customHeight: state.customHeight ?? null,
    template: state.template,
    paletteId: state.paletteId,
    bgColor: state.bgColor,
    textColor: state.textColor,
    accentColor: state.accentColor,
    highlightColor: state.highlightColor,
    paperGrain: state.paperGrain,
    fontId: state.fontId,
    fontSize: state.fontSize,
    lineHeight: state.lineHeight,
    textAlign: state.textAlign,
    highlightStyle: state.highlightStyle,
    headlineFontOverride: state.headlineFontOverride ?? null,
    headlineSizeScale: state.headlineSizeScale ?? 1,
    headlineColorOverride: state.headlineColorOverride ?? null,
    highlightColorOverride: state.highlightColorOverride ?? null,
    subheadFontOverride: state.subheadFontOverride ?? null,
    subheadSizeScale: state.subheadSizeScale ?? 1,
    subheadColorOverride: state.subheadColorOverride ?? null,
    textStyles: state.textStyles,
    sideBarShow: state.sideBarShow,
    sideBarStyle: state.sideBarStyle,
    sideBarColorPreset: state.sideBarColorPreset,
    sideBarCustomColor: state.sideBarCustomColor,
    sideBarWidth: state.sideBarWidth,
    sideBarGap: state.sideBarGap,
    cornerFrameEnabled: state.cornerFrameEnabled,
    cornerFrameStyle: state.cornerFrameStyle,
    cornerFrameScope: state.cornerFrameScope,
    cornerFrameColor: state.cornerFrameColor,
    cornerFrameInset: state.cornerFrameInset,
    showLogo: state.showLogo,
    logoScreenBlend: state.logoScreenBlend,
    logoScale: state.logoScale,
    logoMargin: state.logoMargin,
    logoPos: state.logoPos,
    logoX: state.logoX,
    logoY: state.logoY,
    photoGrade: state.photoGrade,
    showCategory: state.showCategory,
    categoryPosMode: state.categoryPosMode,
    categoryX: state.categoryX,
    categoryY: state.categoryY,
    showDate: state.showDate,
    datePosition: state.datePosition,
    dateX: state.dateX,
    dateY: state.dateY,
    showTopBorder: state.showTopBorder,
    showCredit: state.showCredit,
    creditPosMode: state.creditPosMode,
    creditX: state.creditX,
    creditY: state.creditY,
    showDomain: state.showDomain,
    domainText: state.domainText,
    socialHandleText: state.socialHandleText,
    timeText: state.timeText,
    domainPosMode: state.domainPosMode,
    domainX: state.domainX,
    domainY: state.domainY,
    domainShowDot: state.domainShowDot,
    domainShowBox: state.domainShowBox,
    domainFontSize: state.domainFontSize,
    showFooterCta: state.showFooterCta,
    footerCta: state.footerCta,
    footerCtaShowBox: state.footerCtaShowBox,
    footerCtaBoxStyle: state.footerCtaBoxStyle,
    footerCtaPosMode: state.footerCtaPosMode,
    footerCtaX: state.footerCtaX,
    footerCtaY: state.footerCtaY,
    footerCtaFontSize: state.footerCtaFontSize,
    qrBadgeText: state.qrBadgeText,
    showQr: state.showQr,
    qrPosMode: state.qrPosMode,
    qrX: state.qrX,
    qrY: state.qrY,
    qrStyle: state.qrStyle,
    qrFrame: state.qrFrame,
    qrColorMode: state.qrColorMode,
    qrCustomColor: state.qrCustomColor,
    qrSize: state.qrSize,
    showFooterRule: state.showFooterRule,
    headlineOffsetX: state.headlineOffsetX,
    headlineOffsetY: state.headlineOffsetY,
    subheadOffsetX: state.subheadOffsetX,
    subheadOffsetY: state.subheadOffsetY,
    customPhotoLayout: state.customPhotoLayout,
    customPhotoHeightPct: state.customPhotoHeightPct,
    customPhotoRadius: state.customPhotoRadius,
    customOverlayOpacity: state.customOverlayOpacity,
    sponsorEnabled: state.sponsorEnabled,
    sponsorMode: state.sponsorMode,
    sponsorPos: state.sponsorPos,
    sponsorHeight: state.sponsorHeight,
    sponsorWidthPct: state.sponsorWidthPct,
    sponsorRadius: state.sponsorRadius,
    sponsorFloatingY: state.sponsorFloatingY,
    sponsorShowLogo: state.sponsorShowLogo,
    sponsorShowPrefix: state.sponsorShowPrefix,
    sponsorShowCtaBtn: state.sponsorShowCtaBtn,
    sponsorCtaStyle: state.sponsorCtaStyle,
    sponsorCtaUseCustomColor: state.sponsorCtaUseCustomColor,
    sponsorCtaCustomBg: state.sponsorCtaCustomBg,
    sponsorCtaCustomText: state.sponsorCtaCustomText,
    sponsorNameFont: state.sponsorNameFont ?? null,
    sponsorNameScale: state.sponsorNameScale ?? 1,
    sponsorNameColor: state.sponsorNameColor ?? null,
    sponsorTaglineScale: state.sponsorTaglineScale ?? 1,
    sponsorTaglineColor: state.sponsorTaglineColor ?? null,
    sponsorBarBg: state.sponsorBarBg ?? null,
    breakingBadgeText: state.breakingBadgeText,
    sponsorPrefixText: state.sponsorPrefixText,
    showHeadline: state.showHeadline,
    showSubhead: state.showSubhead,
    showPhoto: state.showPhoto,
    showBreakingBadge: state.showBreakingBadge,
    showTime: state.showTime,
    showSocialHandle: state.showSocialHandle,
    showTemplateChrome: state.showTemplateChrome,
    proCleanBgMode: state.proCleanBgMode,
    cardAlignOverride: state.cardAlignOverride,
    photoFrameScale: state.photoFrameScale,
    photoFrameRadiusOverride: state.photoFrameRadiusOverride,
    insetPhotoScale: state.insetPhotoScale,
    deletedElements: state.deletedElements,
    elementOffsets: state.elementOffsets,
    designVariant: state.designVariant,
    subheadAboveHeadline: state.subheadAboveHeadline,
    infoRows: state.infoRows,
    customElements: state.customElements,
  };
}
