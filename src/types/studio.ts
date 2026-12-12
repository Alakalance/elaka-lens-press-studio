export type AppView = 'home' | 'templates' | 'myworks' | 'learn' | 'editor';
export type ThemeMode = 'dark' | 'light';

export type TabId = 'content' | 'design' | 'layout' | 'sponsors' | 'automation';
export type PreviewMode = 'card' | 'facebook' | 'instagram' | 'youtube';
export type CardLang = 'bn' | 'en';
export type AspectRatio = '4:5' | '1:1' | '16:9' | '9:16';

export type NewsroomCategoryId =
  | 'all'
  | 'signature_default'
  | 'opinion_quote'
  | 'national'
  | 'sara_bangla'
  | 'my_area'
  | 'news'
  | 'breaking_news'
  | 'sports'
  | 'education'
  | 'international'
  | 'newsflash'
  | 'citizen_news'
  | 'economy'
  | 'tech'
  | 'expatriate'
  | 'jobs'
  | 'lifestyle'
  | 'islam'
  | 'business'
  | 'art_literature'
  | 'media'
  | 'interview'
  | 'video';

export interface NewsroomCategoryDef {
  id: NewsroomCategoryId;
  labelBn: string;
  labelEn: string;
}

export type PhotoShape = 'sharp' | 'rounded' | 'circle' | 'arch';

export interface InfoRowItem {
  label: string;
  value: string;
}

export interface CatalogTemplatePreset {
  id: string;
  nameBn: string;
  nameEn: string;
  category: Exclude<NewsroomCategoryId, 'all'>;
  styleTag: string;
  usageNoteBn: string;
  baseRendererId: string;
  aspectRatio: AspectRatio;
  defaultSize: { width: number; height: number };
  palette: {
    name: string;
    bg: string;
    surface: string;
    text: string;
    accent: string;
    highlight: string;
  };
  headlineFont: string;
  accentBarStyle: SideBarStyle | 'none';
  cornerFrameStyle: CornerFrameStyle | 'none';
  badgeText: string;
  footerCta: string;
  showHeadlineSideBar: boolean;
  showCornerFrame: boolean;
  showQr: boolean;
  showSponsor: boolean;
  headlineAlign: TextAlign;
  photoShape: PhotoShape;
  showTopBorder?: boolean;
  sampleHeadline?: string;
  sampleSubhead?: string;
  sampleInfoRows?: InfoRowItem[];
  sampleTimeText?: string;
  /** Humanizing knobs: per-template editorial voice. All optional; unset means keep the studio default. */
  lineHeight?: number;
  paperGrain?: number;
  photoGrade?: PhotoGrade;
  highlightStyle?: HighlightStyle;
  subheadAboveHeadline?: boolean;
  headlineSize?: number;
  badgeShape?: ShapeStyle;
  /** Redo-batch design identity: when set, the renderer draws this preset's
      own bespoke layout instead of the shared engine mould. */
  designVariant?: string;
}

export interface SavedWorkItem {
  id: string;
  title: string;
  templateId: string;
  templateNameBn: string;
  aspectRatio: AspectRatio;
  cardLang: CardLang;
  thumbnailDataUrl: string;
  updatedAt: string;
  config: Record<string, unknown>;
}
export type TextElementKey =
  | 'headline'
  | 'subhead'
  | 'breakingBadge'
  | 'category'
  | 'date'
  | 'time'
  | 'credit'
  | 'domain'
  | 'socialHandle'
  | 'footerCta'
  | 'qrBadge'
  | 'sponsor';

export type CustomElementKind =
  | 'text'
  | 'badge'
  | 'box'
  | 'divider'
  | 'circle'
  | 'triangle'
  | 'diamond'
  | 'star'
  | 'hexagon'
  | 'arrow'
  | 'callout'
  | 'ribbon'
  | 'frame'
  | 'live_dot'
  | 'verified'
  | 'quote_mark'
  | 'glow'
  | 'sticker';

export interface CustomCanvasElement {
  id: string;
  kind: CustomElementKind;
  label: string;
  text: string;
  x: number;
  y: number;
  widthPct: number;
  height: number;
  fontId: string;
  fontSize: number;
  bold: boolean;
  italic: boolean;
  textColor: string;
  bgColor: string;
  secondaryColor?: string;
  bgOpacity: number;
  borderColor: string;
  borderWidth: number;
  radius: number;
  rotation?: number;
  align: TextAlign;
  visible: boolean;
}

export type ShapeStyle = 'auto' | 'none' | 'subtle' | 'solid' | 'outline' | 'pill';
export type SideBarStyle = 'dual_tone' | 'signal_dot' | 'double_stripe' | 'bracket' | 'solid';
export type SideBarColorPreset = 'elakalens' | 'auto' | 'crimson' | 'gold' | 'custom';
export type CornerFrameStyle = 'viewfinder' | 'corner_boxes' | 'double_frame' | 'press_mark';
export type CornerFrameScope = 'full_card' | 'deck' | 'photo';
export type CornerFrameColor = 'auto' | 'accent' | 'elakalens';
export type LogoPos = 'left' | 'right' | 'masthead' | 'custom';
export type PhotoGrade = 'natural' | 'editorial_film' | 'warm_press' | 'crisp_mono' | 'muted_doc';
export type DatePosition = 'above_headline' | 'photo_corner' | 'divider_pill' | 'footer_meta' | 'custom';
export type QrStyle = 'rounded' | 'dots' | 'diamond' | 'classic';
export type QrFrame = 'scan_pill' | 'clean' | 'corners' | 'branded';
export type QrColorMode = 'elakalens' | 'ink' | 'theme' | 'dark' | 'custom';
export type CustomPhotoLayout = 'top' | 'bottom' | 'full_bg' | 'inset' | 'none';
export type SponsorMode = 'fixed' | 'rotate' | 'category';
export type SponsorPos = 'bottom' | 'top' | 'floating' | 'left' | 'right';
export type SponsorCtaStyle = 'solid' | 'pill' | 'outline' | 'text_only';
export type SponsorFormat = 'auto_strip' | 'ready_image';
export type FontFilter = 'bn' | 'en' | 'custom' | 'all';
export type TemplateFilter = 'all' | 'new' | 'classic' | 'newsroom';
export type HighlightStyle = 'color' | 'underline' | 'marker';
export type TextAlign = 'left' | 'center' | 'right';
export type CardAlignOverride = 'auto' | 'left' | 'center' | 'right';
export type PosMode = 'auto' | 'custom';
export type CtaBoxStyle = 'subtle' | 'solid' | 'outline';

export interface FontDef {
  id: string;
  label: string;
  lang: 'bn' | 'en';
  weight: number;
  sample: string;
  cssUrl?: string;
}

export interface TemplateDef {
  id: string;
  isNew?: boolean;
  isNewsroom?: boolean;
  nameBn: string;
  descBn: string;
  icon?: string;
}

export interface CustomLayoutBoxDef {
  id: string;
  nameBn: string;
  descBn: string;
  photoLayout: CustomPhotoLayout;
  photoHeightPct: number;
  photoRadius: number;
  overlayOpacity: number;
  logoPos: LogoPos;
  textAlign: TextAlign;
  iconSvg: string;
}

export interface PaletteDef {
  id: string;
  name: string;
  bg: string;
  surface: string;
  text: string;
  accent: string;
  highlight: string;
}

export interface TextElementStyle {
  fontId: string;
  size: number;
  bold: boolean;
  italic: boolean;
  color: string;
  shapeStyle: ShapeStyle;
  shapeBg: string;
  shapeOpacity: number;
  shapeRadius: number;
}

export interface SponsorItem {
  id: string;
  format: SponsorFormat;
  name: string;
  tagline: string;
  cta: string;
  accentColor: string;
  toneMode: 'theme' | 'custom';
  logoUrl: string;
  bannerUrl: string;
  targetCategory: string;
  expiresAt: string;
}

export interface SavedPreset {
  id: string;
  name: string;
  isCustomBox?: boolean;
  config: Record<string, unknown>;
}

export interface InteractiveBox {
  x: number;
  y: number;
  w: number;
  h: number;
  label: string;
}

export interface StudioState {
  activeTab: TabId;
  previewMode: PreviewMode;
  cardLang: CardLang;
  aspectRatio: AspectRatio;
  customWidth?: number | null;
  customHeight?: number | null;
  sampleIdx: number;

  template: string;
  templateFilter: TemplateFilter;
  paletteId: string;
  bgColor: string;
  textColor: string;
  accentColor: string;
  highlightColor: string;
  paperGrain: number;
  fontFilter: FontFilter;
  fontId: string;
  fontSize: number;
  lineHeight: number;
  textAlign: TextAlign;
  highlightStyle: HighlightStyle;
  customFonts: FontDef[];
  /** User headline/subhead style overrides (থিম ও ফন্ট tab). null / scale 1
      means "টেমপ্লেটের নিজের" — the design renders exactly as drawn.
      Applying a template preset never wipes these; ডিফল্ট resets them. */
  headlineFontOverride: string | null;
  headlineSizeScale: number;
  headlineColorOverride: string | null;
  highlightColorOverride: string | null;
  subheadFontOverride: string | null;
  subheadSizeScale: number;
  subheadColorOverride: string | null;
  activeTextElement: TextElementKey;
  designFontTarget: TextElementKey | 'all';
  textEditMode: boolean;
  stageQuickBarOpen: boolean;
  textStyles: Record<TextElementKey, TextElementStyle>;
  qrBadgeText: string;
  breakingBadgeText: string;
  sponsorPrefixText: string;
  socialHandleText: string;
  timeText: string;
  sideBarShow: boolean;
  sideBarStyle: SideBarStyle;
  sideBarColorPreset: SideBarColorPreset;
  sideBarCustomColor: string;
  sideBarWidth: number;
  sideBarGap: number;

  cornerFrameEnabled: boolean;
  cornerFrameStyle: CornerFrameStyle;
  cornerFrameScope: CornerFrameScope;
  cornerFrameColor: CornerFrameColor;
  cornerFrameInset: number;

  showLogo: boolean;
  customLogoImg: HTMLImageElement | null;
  logoScreenBlend: boolean;
  logoScale: number;
  logoMargin: number;
  logoPos: LogoPos;
  logoX: number;
  logoY: number;

  photoImg: HTMLImageElement | null;
  insetPhotoImg: HTMLImageElement | null;
  photoUrl: string;
  photoGrade: PhotoGrade;
  photoZoom: number;
  photoPanX: number;
  photoPanY: number;
  photoBrightness: number;
  photoContrast: number;

  showCategory: boolean;
  categoryPosMode: PosMode;
  categoryX: number;
  categoryY: number;
  category: string;
  headline: string;
  subhead: string;
  showDate: boolean;
  datePosition: DatePosition;
  dateX: number;
  dateY: number;
  showTopBorder: boolean;
  dateText: string;
  showCredit: boolean;
  creditPosMode: PosMode;
  creditX: number;
  creditY: number;
  creditText: string;

  showDomain: boolean;
  domainText: string;
  domainPosMode: PosMode;
  domainX: number;
  domainY: number;
  domainShowDot: boolean;
  domainShowBox: boolean;
  domainFontSize: number;

  showFooterCta: boolean;
  footerCta: string;
  footerCtaShowBox: boolean;
  footerCtaBoxStyle: CtaBoxStyle;
  footerCtaPosMode: PosMode;
  footerCtaX: number;
  footerCtaY: number;
  footerCtaFontSize: number;

  qrUrl: string;
  showQr: boolean;
  qrPosMode: PosMode;
  qrX: number;
  qrY: number;
  qrStyle: QrStyle;
  qrFrame: QrFrame;
  qrColorMode: QrColorMode;
  qrCustomColor: string;
  qrSize: number;

  dragMode: boolean;
  isExporting: boolean;
  activeCustomBoxId: string;
  activePresetId: string | null;
  /** Bespoke redo-batch layout identity carried from the applied catalog
      preset; null for the shared engine mould. */
  designVariant: string | null;
  showFooterRule: boolean;
  headlineOffsetX: number;
  headlineOffsetY: number;
  subheadOffsetX: number;
  subheadOffsetY: number;
  customPhotoLayout: CustomPhotoLayout;
  customPhotoHeightPct: number;
  customPhotoRadius: number;
  customOverlayOpacity: number;

  sponsorEnabled: boolean;
  sponsorMode: SponsorMode;
  sponsorPos: SponsorPos;
  sponsorHeight: number;
  sponsorWidthPct: number;
  sponsorRadius: number;
  sponsorFloatingY: number;
  sponsorShowLogo: boolean;
  sponsorShowPrefix: boolean;
  sponsorShowCtaBtn: boolean;
  sponsorCtaStyle: SponsorCtaStyle;
  sponsorCtaUseCustomColor: boolean;
  sponsorCtaCustomBg: string;
  sponsorCtaCustomText: string;
  /** Sponsor bar text styling (স্পন্সর tab, "স্পন্সর লেখার স্টাইল").
      null / scale 1 = the bar's designed default look. */
  sponsorNameFont: string | null;
  sponsorNameScale: number;
  sponsorNameColor: string | null;
  sponsorTaglineScale: number;
  sponsorTaglineColor: string | null;
  sponsorBarBg: string | null;
  sponsors: SponsorItem[];
  selectedSponsorId: string | null;
  rotateIndex: number;
  sponsorFormFormat: SponsorFormat;
  savedPresets: SavedPreset[];

  showHeadline: boolean;
  showSubhead: boolean;
  showPhoto: boolean;
  showBreakingBadge: boolean;
  showTime: boolean;
  showSocialHandle: boolean;
  showTemplateChrome: boolean;
  proCleanBgMode: boolean;
  cardAlignOverride: CardAlignOverride;
  photoFrameScale: number;
  photoFrameRadiusOverride: number | null;
  insetPhotoScale: number;
  deletedElements: string[];
  elementOffsets: Record<string, { dx: number; dy: number }>;
  subheadAboveHeadline: boolean;
  infoRows: InfoRowItem[];
  customElements: CustomCanvasElement[];
  activeCustomElementId: string | null;
}
