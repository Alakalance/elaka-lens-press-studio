import React, { useState } from 'react';
import {
  ELEMENT_SHAPE_LIBRARY,
  STICKER_EMOJI_GROUPS,
  TEMPLATE_ELEMENT_CATALOG,
  TEXT_ELEMENT_META,
} from '../constants/library';
import {
  getAllFonts,
  getElementTextValue,
  getElementVisibleState,
  getTextElementStyle,
  isElementActive,
} from '../utils/canvasHelpers';
import type {
  CustomCanvasElement,
  CustomElementKind,
  DatePosition,
  LogoPos,
  PhotoGrade,
  QrColorMode,
  QrFrame,
  QrStyle,
  ShapeStyle,
  SideBarColorPreset,
  SideBarStyle,
  StudioState,
  TabId,
  TextElementKey,
} from '../types/studio';

interface TabContentProps {
  state: StudioState;
  photoUrlInput: string;
  onPhotoUrlInputChange: (url: string) => void;
  onSelectActiveTextElement: (elKey: TextElementKey, openFloatingBar?: boolean) => void;
  onActiveElementVisibleChange: (checked: boolean) => void;
  onActiveElementTextInput: (val: string) => void;
  onActiveElementFontChange: (fontId: string) => void;
  onStepTextElementSize: (delta: number) => void;
  onToggleTextElementBold: () => void;
  onToggleTextElementItalic: () => void;
  onActiveElementColorChange: (hex: string) => void;
  onResetActiveElementColor: () => void;
  onSetActiveElementShapeStyle: (shape: ShapeStyle) => void;
  onActiveElementShapePropsChange: (patch: {
    shapeBg?: string;
    shapeOpacity?: number;
    shapeRadius?: number;
  }) => void;
  onResetActiveElementShapeBg: () => void;
  onActiveElementXYSlider: (x: number, y: number) => void;
  onResetActiveElementPosition: () => void;
  onResetCurrentElementCustomization: () => void;
  onSyncWebsiteAcrossCard: () => void;
  onUploadLogoFile: (file: File) => void;
  onResetCustomLogo: () => void;
  onUpdateState: (patch: Partial<StudioState>) => void;
  onSetLogoPosition: (pos: LogoPos) => void;
  onSetCustomElementXY: (el: 'logo' | 'domain' | 'footerCta' | 'qr', x: number | null, y: number | null) => void;
  onUploadPhotoFile: (file: File) => void;
  onLoadPhotoFromUrl: () => void;
  onClearNewsPhoto: () => void;
  onUploadInsetPhotoFile: (file: File) => void;
  onClearInsetPhoto: () => void;
  onResetPhotoAdjustments: () => void;
  onSetCategoryPreset: (cat: string) => void;
  onClearHeadline: () => void;
  onUpdateFooterCtaShowBox: (checked: boolean) => void;
  onSwitchTab: (tab: TabId) => void;
  onDeleteTemplateElement: (key: string) => void;
  onRestoreTemplateElement: (key: string) => void;
  onRestoreAllDeletedElements: () => void;
  onAddCustomElement: (kind: CustomElementKind, preset?: Partial<CustomCanvasElement>) => void;
  onUpdateCustomElement: (id: string, patch: Partial<CustomCanvasElement>) => void;
  onDeleteCustomElement: (id: string) => void;
  onDuplicateCustomElement: (id: string) => void;
  onMoveCustomElementOrder: (id: string, dir: 'up' | 'down') => void;
  onSelectCustomElement: (id: string | null) => void;
}

const CATEGORY_PRESETS = ['জাতীয়', 'আমার এলাকা', 'আন্তর্জাতিক', 'অর্থনীতি', 'খেলাধুলা', 'ব্রেকিং'];

const SECTION_LABELS: Record<'top' | 'middle' | 'bottom' | 'decor', string> = {
  top: 'উপর',
  middle: 'মাঝ',
  bottom: 'নিচ',
  decor: 'ডেকোর',
};

export const TabContent: React.FC<TabContentProps> = ({
  state,
  photoUrlInput,
  onPhotoUrlInputChange,
  onSelectActiveTextElement,
  onActiveElementVisibleChange,
  onActiveElementTextInput,
  onActiveElementFontChange,
  onStepTextElementSize,
  onToggleTextElementBold,
  onToggleTextElementItalic,
  onActiveElementColorChange,
  onResetActiveElementColor,
  onSetActiveElementShapeStyle,
  onActiveElementShapePropsChange,
  onResetActiveElementShapeBg,
  onActiveElementXYSlider,
  onResetActiveElementPosition,
  onResetCurrentElementCustomization,
  onSyncWebsiteAcrossCard,
  onUploadLogoFile,
  onResetCustomLogo,
  onUpdateState,
  onSetLogoPosition,
  onSetCustomElementXY,
  onUploadPhotoFile,
  onLoadPhotoFromUrl,
  onClearNewsPhoto,
  onUploadInsetPhotoFile,
  onClearInsetPhoto,
  onResetPhotoAdjustments,
  onSetCategoryPreset,
  onClearHeadline,
  onUpdateFooterCtaShowBox,
  onSwitchTab,
  onDeleteTemplateElement,
  onRestoreTemplateElement,
  onRestoreAllDeletedElements,
  onAddCustomElement,
  onUpdateCustomElement,
  onDeleteCustomElement,
  onDuplicateCustomElement,
  onMoveCustomElementOrder,
  onSelectCustomElement,
}) => {
  const [isDragOverPhoto, setIsDragOverPhoto] = useState(false);
  const [showCatalogGrid, setShowCatalogGrid] = useState(true);
  const [catalogFilter, setCatalogFilter] = useState<'all' | 'decor' | 'top' | 'middle' | 'bottom'>('all');
  const [elementBoxTab, setElementBoxTab] = useState<'shapes' | 'stamps' | 'reactions' | 'topics'>('shapes');

  const elKey = state.activeTextElement || 'headline';
  const activeMeta = TEXT_ELEMENT_META.find((m) => m.key === elKey) || TEXT_ELEMENT_META[0];
  const st = getTextElementStyle(state, elKey);
  const activeTextVal = getElementTextValue(state, elKey);
  const activeVisible = getElementVisibleState(state, elKey);
  const allFonts = getAllFonts(state);
  const curShape = st.shapeStyle || 'auto';

  let px = 50;
  let py = 50;
  let isCustomPos = false;
  if (elKey === 'domain') {
    isCustomPos = state.domainPosMode === 'custom';
    px = state.domainX;
    py = state.domainY;
  } else if (elKey === 'footerCta') {
    isCustomPos = state.footerCtaPosMode === 'custom';
    px = state.footerCtaX;
    py = state.footerCtaY;
  } else if (elKey === 'qrBadge') {
    isCustomPos = state.qrPosMode === 'custom';
    px = state.qrX;
    py = state.qrY;
  } else if (elKey === 'category') {
    isCustomPos = state.categoryPosMode === 'custom';
    px = state.categoryX;
    py = state.categoryY;
  } else if (elKey === 'date') {
    isCustomPos = state.datePosition === 'custom';
    px = state.dateX;
    py = state.dateY;
  } else if (elKey === 'credit') {
    isCustomPos = state.creditPosMode === 'custom';
    px = state.creditX;
    py = state.creditY;
  } else if (elKey === 'headline') {
    isCustomPos = state.headlineOffsetX !== 0 || state.headlineOffsetY !== 0;
    px = Math.max(0, Math.min(94, Math.round(50 + (state.headlineOffsetX || 0) / 5)));
    py = Math.max(0, Math.min(96, Math.round(50 + (state.headlineOffsetY || 0) / 4)));
  } else if (elKey === 'subhead') {
    isCustomPos = state.subheadOffsetX !== 0 || state.subheadOffsetY !== 0;
    px = Math.max(0, Math.min(94, Math.round(50 + (state.subheadOffsetX || 0) / 5)));
    py = Math.max(0, Math.min(96, Math.round(50 + (state.subheadOffsetY || 0) / 4)));
  } else if (elKey === 'sponsor') {
    isCustomPos = state.sponsorPos === 'floating';
    px = 50;
    py = state.sponsorFloatingY;
  } else if (elKey === 'breakingBadge' || elKey === 'time' || elKey === 'socialHandle') {
    const off = state.elementOffsets?.[elKey];
    isCustomPos = !!(off && (off.dx !== 0 || off.dy !== 0));
    px = Math.max(0, Math.min(94, Math.round(50 + (off?.dx || 0) / 5)));
    py = Math.max(0, Math.min(96, Math.round(50 + (off?.dy || 0) / 4)));
  }

  const customElements = state.customElements || [];
  const activeCustomEl =
    customElements.find((c) => c.id === state.activeCustomElementId) ||
    customElements[customElements.length - 1] ||
    null;
  const inactiveCatalogItems = TEMPLATE_ELEMENT_CATALOG.filter(
    (item) => !isElementActive(state, item.key)
  );

  return (
    <div className="space-y-4">
      {/* 0. FULL TEMPLATE ELEMENT MANAGER + ADD CUSTOM ELEMENTS */}
      <section className="rounded-2xl bg-panel border border-[#10D96B]/45 p-4 sm:p-5 space-y-3.5 shadow-lg">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div>
            <h2 className="flex items-center gap-2 text-sm font-bold text-[#8CE6B8] bn-text">
              <svg
                className="w-4 h-4 shrink-0"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
              >
                <rect x="3" y="3" width="7" height="7" rx="1" />
                <rect x="14" y="3" width="7" height="7" rx="1" />
                <rect x="3" y="14" width="7" height="7" rx="1" />
                <path d="M14 17.5h7M17.5 14v7" />
              </svg>
              <span>টেমপ্লেট অংশ ও এলিমেন্ট ম্যানেজার</span>
            </h2>
            <p className="text-[11px] text-inkMuted mt-0.5 bn-text">
              উপর থেকে নিচ সব অংশ বাদ দিন, ফিরিয়ে আনুন অথবা নতুন লেখা, ব্যাজ, বক্স ও লাইন যোগ করুন
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowCatalogGrid((v) => !v)}
            className="px-2.5 py-1 rounded-lg bg-desk hover:bg-elevated border border-hairline text-[11px] font-medium text-inkMuted hover:text-inkLight cursor-pointer bn-text"
          >
            {showCatalogGrid ? '▲ গুটিয়ে রাখুন' : '▼ তালিকা দেখুন'}
          </button>
        </div>

        {/* + Expanded Shape Elements & Sticker / Emoji Studio Box */}
        <div className="rounded-xl bg-desk border border-hairline p-3 space-y-2.5">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <span className="text-xs font-bold text-[#7DD3FC] bn-text">
              + এলিমেন্টস, শেপ ও স্টিকার / ইমোজি বক্স
            </span>
            <span className="text-[10px] text-inkMuted bn-text">
              ক্লিক করলেই কার্ডে বসবে (সব টেমপ্লেটে)
            </span>
          </div>

          <div className="grid grid-cols-4 gap-1 p-1 rounded-xl bg-panel border border-hairline">
            {(
              [
                { id: 'shapes', label: '◆ শেপ ও আইকন' },
                { id: 'stamps', label: '🏷 নিউজ স্টিকার' },
                { id: 'reactions', label: '🔥 রিঅ্যাকশন' },
                { id: 'topics', label: '📰 টপিক ইমোজি' },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setElementBoxTab(t.id)}
                className={
                  elementBoxTab === t.id
                    ? 'py-1.5 px-1 rounded-lg bg-elevated border border-[#00B8FF]/45 text-[10.5px] font-bold text-[#7DD3FC] cursor-pointer bn-text truncate'
                    : 'py-1.5 px-1 rounded-lg text-[10.5px] font-medium text-inkMuted hover:text-inkLight cursor-pointer bn-text truncate'
                }
              >
                {t.label}
              </button>
            ))}
          </div>

          {elementBoxTab === 'shapes' && (
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-1.5 max-h-[210px] overflow-y-auto pr-0.5">
              {ELEMENT_SHAPE_LIBRARY.map((shape) => (
                <button
                  key={shape.id}
                  type="button"
                  onClick={() =>
                    onAddCustomElement(shape.kind, {
                      label: shape.label,
                      text: shape.defaultText,
                      widthPct: shape.widthPct,
                      height: shape.height,
                      fontSize: shape.fontSize,
                      bgColor: shape.bgColor,
                      secondaryColor: shape.secondaryColor,
                      textColor: shape.textColor,
                      borderColor: shape.borderColor,
                      borderWidth: shape.borderWidth,
                      bgOpacity: shape.bgOpacity,
                      radius: shape.radius,
                      rotation: shape.rotation || 0,
                    })
                  }
                  className="flex flex-col items-center justify-center gap-1 py-2 px-1.5 rounded-xl bg-panel hover:bg-elevated border border-hairline hover:border-[#00B8FF]/50 text-center transition cursor-pointer"
                >
                  <span
                    className="w-7 h-7 rounded-lg flex items-center justify-center text-sm font-bold border border-white/15"
                    style={{
                      backgroundColor: shape.bgOpacity > 0 ? shape.bgColor : 'transparent',
                      color: shape.bgOpacity > 0 ? shape.textColor : shape.bgColor,
                    }}
                  >
                    {shape.glyph}
                  </span>
                  <span className="text-[10px] font-semibold text-inkLight leading-tight line-clamp-1 bn-text">
                    {shape.label}
                  </span>
                </button>
              ))}
            </div>
          )}

          {elementBoxTab !== 'shapes' && (
            <div
              className={
                elementBoxTab === 'stamps'
                  ? 'grid grid-cols-2 sm:grid-cols-4 gap-1.5 max-h-[210px] overflow-y-auto pr-0.5'
                  : 'grid grid-cols-6 gap-1.5 max-h-[210px] overflow-y-auto pr-0.5'
              }
            >
              {STICKER_EMOJI_GROUPS.filter((item) => item.group === elementBoxTab).map((stPreset) => (
                <button
                  key={stPreset.id}
                  type="button"
                  onClick={() =>
                    onAddCustomElement('sticker', {
                      label: stPreset.label,
                      text: stPreset.text,
                      bgColor: stPreset.bgColor,
                      textColor: stPreset.textColor,
                      borderColor: stPreset.borderColor,
                      borderWidth: stPreset.borderWidth,
                      bgOpacity: stPreset.bgOpacity,
                      widthPct: stPreset.widthPct,
                      height: stPreset.height,
                      fontSize: stPreset.fontSize,
                      radius: stPreset.radius,
                      rotation: stPreset.rotation || 0,
                    })
                  }
                  title={stPreset.label}
                  className={
                    elementBoxTab === 'stamps'
                      ? 'py-2 px-2 rounded-xl bg-panel hover:bg-elevated border border-hairline hover:border-[#00B8FF]/50 text-center transition cursor-pointer flex items-center justify-center'
                      : 'py-2 rounded-xl bg-panel hover:bg-elevated border border-hairline hover:border-[#00B8FF]/50 text-xl flex items-center justify-center transition cursor-pointer'
                  }
                >
                  {elementBoxTab === 'stamps' ? (
                    <span
                      className="text-[10.5px] font-bold px-2 py-0.5 rounded truncate max-w-full"
                      style={{
                        backgroundColor: stPreset.bgColor,
                        color: stPreset.textColor,
                      }}
                    >
                      {stPreset.text}
                    </span>
                  ) : (
                    <span>{stPreset.text}</span>
                  )}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Restore Deleted Elements Banner */}
        {inactiveCatalogItems.length > 0 && (
          <div className="rounded-xl bg-amber-500/10 border border-amber-400/35 p-3 space-y-2">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span className="text-xs font-bold text-amber-200 bn-text">
                বাদ দেওয়া অংশ ({inactiveCatalogItems.length}টি)
              </span>
              <button
                type="button"
                onClick={onRestoreAllDeletedElements}
                className="px-2.5 py-1 rounded-lg bg-amber-400/20 hover:bg-amber-400/35 border border-amber-400/50 text-[11px] font-bold text-amber-100 cursor-pointer bn-text"
              >
                ↺ সব ফিরিয়ে আনুন
              </button>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {inactiveCatalogItems.map((item) => (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => onRestoreTemplateElement(item.key)}
                  className="px-2.5 py-1 rounded-lg bg-desk hover:bg-elevated border border-amber-400/35 text-[11px] text-amber-200 cursor-pointer bn-text"
                >
                  ↺ {item.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Top-to-Bottom Element Catalog */}
        {showCatalogGrid && (
          <div className="space-y-2">
            <div className="flex items-center gap-1 flex-wrap">
              {(
                [
                  { id: 'all', label: 'সব অংশ' },
                  { id: 'decor', label: 'ডেকোর ও শেপ' },
                  { id: 'top', label: 'উপর' },
                  { id: 'middle', label: 'মাঝ ও ছবি' },
                  { id: 'bottom', label: 'নিচ ও ফুটার' },
                ] as const
              ).map((cf) => (
                <button
                  key={cf.id}
                  type="button"
                  onClick={() => setCatalogFilter(cf.id)}
                  className={
                    catalogFilter === cf.id
                      ? 'px-2 py-1 rounded-lg bg-[#F1F0EC] text-[#131417] text-[10.5px] font-bold cursor-pointer bn-text'
                      : 'px-2 py-1 rounded-lg bg-desk border border-hairline text-[10.5px] text-inkMuted hover:text-inkLight cursor-pointer bn-text'
                  }
                >
                  {cf.label}
                </button>
              ))}
            </div>
            <div className="space-y-1.5 max-h-[260px] overflow-y-auto pr-1">
              {TEMPLATE_ELEMENT_CATALOG.filter(
                (item) => catalogFilter === 'all' || item.section === catalogFilter
              ).map((item) => {
                const active = isElementActive(state, item.key);
                const isHeadlineOrSub = item.key === 'headline' || item.key === 'subhead';
                return (
                  <div
                    key={item.key}
                    className={`flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl border ${
                      active
                        ? 'bg-desk border-hairline'
                        : 'bg-desk/45 border-hairline/50 opacity-65'
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="px-1.5 py-0.5 rounded bg-panel border border-hairline text-[9.5px] font-semibold text-inkMuted shrink-0 bn-text">
                        {SECTION_LABELS[item.section]}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          if (item.textKey) onSelectActiveTextElement(item.textKey, false);
                        }}
                        className={`text-xs font-semibold truncate bn-text text-left ${
                          item.textKey ? 'hover:text-[#7DD3FC] cursor-pointer' : 'cursor-default'
                        } ${active ? 'text-inkLight' : 'line-through text-inkMuted'}`}
                      >
                        {item.label}
                      </button>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      {isHeadlineOrSub && (
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateState({ subheadAboveHeadline: !state.subheadAboveHeadline })
                          }
                          title="শিরোনাম ও উপ-শিরোনাম উপরে-নিচে বদলান"
                          className={`px-2 py-1 rounded-lg border text-[10.5px] cursor-pointer bn-text ${
                            state.subheadAboveHeadline
                              ? 'bg-[#0B2A3A] border-[#00B8FF]/50 text-[#7DD3FC] font-bold'
                              : 'bg-panel border-hairline text-inkMuted hover:text-inkLight'
                          }`}
                        >
                          ⇅ {state.subheadAboveHeadline ? 'নিচে/উপরে' : 'উপরে/নিচে'}
                        </button>
                      )}
                      {active ? (
                        <button
                          type="button"
                          onClick={() => onDeleteTemplateElement(item.key)}
                          className="px-2 py-1 rounded-lg bg-red-500/10 hover:bg-red-500/25 border border-red-500/35 text-[10.5px] font-semibold text-red-300 cursor-pointer bn-text"
                        >
                          🗑 বাদ দিন
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onRestoreTemplateElement(item.key)}
                          className="px-2 py-1 rounded-lg bg-[#10D96B]/15 hover:bg-[#10D96B]/30 border border-[#10D96B]/45 text-[10.5px] font-semibold text-[#8CE6B8] cursor-pointer bn-text"
                        >
                          ↺ যোগ করুন
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Added Custom Elements Layer List & Inspector */}
        {customElements.length > 0 && (
          <div className="rounded-xl bg-desk border border-[#00B8FF]/40 p-3 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#7DD3FC] bn-text">
                যোগ করা কাস্টম এলিমেন্ট ({customElements.length}টি)
              </span>
              <span className="text-[10.5px] text-inkMuted bn-text">
                কার্ডে টেনে বা নিচ থেকে এডিট করুন
              </span>
            </div>

            <div className="space-y-1.5 max-h-[160px] overflow-y-auto pr-1">
              {customElements.map((el, idx) => {
                const isSel = activeCustomEl?.id === el.id;
                return (
                  <div
                    key={el.id}
                    className={`flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl border ${
                      isSel
                        ? 'bg-[#0B2A3A]/70 border-[#00B8FF]'
                        : 'bg-panel border-hairline'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => onSelectCustomElement(el.id)}
                      className="flex-1 text-left min-w-0 cursor-pointer"
                    >
                      <div className="text-xs font-semibold text-inkLight truncate bn-text">
                        {el.label}: <span className="text-inkMuted font-normal">{el.text || '(বক্স/বার)'}</span>
                      </div>
                    </button>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        disabled={idx >= customElements.length - 1}
                        onClick={() => onMoveCustomElementOrder(el.id, 'up')}
                        title="উপরের লেয়ারে নিন"
                        className="px-1.5 py-0.5 rounded bg-desk border border-hairline text-[10px] text-inkMuted hover:text-inkLight disabled:opacity-30 cursor-pointer"
                      >
                        ▲
                      </button>
                      <button
                        type="button"
                        disabled={idx <= 0}
                        onClick={() => onMoveCustomElementOrder(el.id, 'down')}
                        title="নিচের লেয়ারে নিন"
                        className="px-1.5 py-0.5 rounded bg-desk border border-hairline text-[10px] text-inkMuted hover:text-inkLight disabled:opacity-30 cursor-pointer"
                      >
                        ▼
                      </button>
                      <button
                        type="button"
                        onClick={() => onDuplicateCustomElement(el.id)}
                        title="কপি করুন"
                        className="px-1.5 py-0.5 rounded bg-desk border border-hairline text-[10px] text-inkMuted hover:text-inkLight cursor-pointer"
                      >
                        ⧉
                      </button>
                      <button
                        type="button"
                        onClick={() => onUpdateCustomElement(el.id, { visible: !el.visible })}
                        title={el.visible ? 'লুকান' : 'দেখান'}
                        className="px-1.5 py-0.5 rounded bg-desk border border-hairline text-[10px] text-inkMuted hover:text-inkLight cursor-pointer"
                      >
                        {el.visible ? '👁' : '🚫'}
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteCustomElement(el.id)}
                        title="মুছে ফেলুন"
                        className="px-1.5 py-0.5 rounded bg-red-500/15 hover:bg-red-500/30 border border-red-500/40 text-[10px] text-red-300 cursor-pointer"
                      >
                        🗑
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {activeCustomEl && (
              <div className="pt-2.5 border-t border-hairline space-y-2.5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={activeCustomEl.label}
                    onChange={(e) =>
                      onUpdateCustomElement(activeCustomEl.id, { label: e.target.value })
                    }
                    placeholder="লেবেল"
                    className="rounded-xl bg-panel border border-hairline px-2.5 py-1.5 text-xs text-inkLight outline-none bn-text"
                  />
                  <select
                    value={activeCustomEl.fontId}
                    onChange={(e) =>
                      onUpdateCustomElement(activeCustomEl.id, { fontId: e.target.value })
                    }
                    className="rounded-xl bg-panel border border-hairline px-2.5 py-1.5 text-xs text-inkLight outline-none bn-text"
                  >
                    {allFonts.map((f) => (
                      <option key={f.id} value={f.id}>
                        {f.label} ({f.lang.toUpperCase()})
                      </option>
                    ))}
                  </select>
                </div>

                <textarea
                  rows={2}
                  value={activeCustomEl.text}
                  onChange={(e) =>
                    onUpdateCustomElement(activeCustomEl.id, { text: e.target.value })
                  }
                  placeholder="এলিমেন্টের লেখা লিখুন..."
                  className="w-full rounded-xl bg-panel border border-hairline px-3 py-2 text-xs text-inkLight outline-none focus:border-[#00B8FF] bn-text resize-none"
                />

                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateCustomElement(activeCustomEl.id, { bold: !activeCustomEl.bold })
                      }
                      className={
                        activeCustomEl.bold
                          ? 'w-7 h-7 rounded-lg border border-[#F1F0EC] bg-elevated text-xs font-black text-inkLight cursor-pointer'
                          : 'w-7 h-7 rounded-lg border border-hairline bg-panel text-xs font-bold text-inkMuted cursor-pointer'
                      }
                    >
                      B
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateCustomElement(activeCustomEl.id, { italic: !activeCustomEl.italic })
                      }
                      className={
                        activeCustomEl.italic
                          ? 'w-7 h-7 rounded-lg border border-[#F1F0EC] bg-elevated text-xs italic font-serif font-bold text-inkLight cursor-pointer'
                          : 'w-7 h-7 rounded-lg border border-hairline bg-panel text-xs italic font-serif font-bold text-inkMuted cursor-pointer'
                      }
                    >
                      I
                    </button>
                    {(['left', 'center', 'right'] as const).map((al) => (
                      <button
                        key={al}
                        type="button"
                        onClick={() => onUpdateCustomElement(activeCustomEl.id, { align: al })}
                        className={
                          activeCustomEl.align === al
                            ? 'px-2 h-7 rounded-lg border border-[#F1F0EC] bg-elevated text-[10.5px] font-bold text-inkLight cursor-pointer'
                            : 'px-2 h-7 rounded-lg border border-hairline bg-panel text-[10.5px] text-inkMuted cursor-pointer'
                        }
                      >
                        {al === 'left' ? 'বাম' : al === 'center' ? 'মাঝ' : 'ডান'}
                      </button>
                    ))}
                  </div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <label className="inline-flex items-center gap-1 text-[10.5px] text-inkMuted bn-text">
                      <span>লেখা</span>
                      <input
                        type="color"
                        value={activeCustomEl.textColor}
                        onChange={(e) =>
                          onUpdateCustomElement(activeCustomEl.id, { textColor: e.target.value })
                        }
                        className="w-5 h-5 bg-transparent border-0 cursor-pointer"
                      />
                    </label>
                    <label className="inline-flex items-center gap-1 text-[10.5px] text-inkMuted bn-text">
                      <span>মূল রঙ</span>
                      <input
                        type="color"
                        value={activeCustomEl.bgColor}
                        onChange={(e) =>
                          onUpdateCustomElement(activeCustomEl.id, { bgColor: e.target.value })
                        }
                        className="w-5 h-5 bg-transparent border-0 cursor-pointer"
                      />
                    </label>
                    <label className="inline-flex items-center gap-1 text-[10.5px] text-inkMuted bn-text">
                      <span>২য় রঙ</span>
                      <input
                        type="color"
                        value={activeCustomEl.secondaryColor || activeCustomEl.bgColor}
                        onChange={(e) =>
                          onUpdateCustomElement(activeCustomEl.id, {
                            secondaryColor: e.target.value,
                          })
                        }
                        className="w-5 h-5 bg-transparent border-0 cursor-pointer"
                      />
                    </label>
                    <label className="inline-flex items-center gap-1 text-[10.5px] text-inkMuted bn-text">
                      <span>বর্ডার</span>
                      <input
                        type="color"
                        value={activeCustomEl.borderColor}
                        onChange={(e) =>
                          onUpdateCustomElement(activeCustomEl.id, { borderColor: e.target.value })
                        }
                        className="w-5 h-5 bg-transparent border-0 cursor-pointer"
                      />
                    </label>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  <div className="bg-panel border border-hairline rounded-lg px-2 py-1">
                    <div className="flex justify-between text-[10px] text-inkMuted bn-text">
                      <span>সাইজ</span>
                      <span className="font-mono text-inkLight">{activeCustomEl.fontSize}px</span>
                    </div>
                    <input
                      type="range"
                      min={12}
                      max={120}
                      value={activeCustomEl.fontSize}
                      onChange={(e) =>
                        onUpdateCustomElement(activeCustomEl.id, {
                          fontSize: Number(e.target.value),
                        })
                      }
                      className="w-full cursor-pointer"
                    />
                  </div>
                  <div className="bg-panel border border-hairline rounded-lg px-2 py-1">
                    <div className="flex justify-between text-[10px] text-inkMuted bn-text">
                      <span>বক্স গাঢ়ত্ব</span>
                      <span className="font-mono text-inkLight">{activeCustomEl.bgOpacity}%</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={activeCustomEl.bgOpacity}
                      onChange={(e) =>
                        onUpdateCustomElement(activeCustomEl.id, {
                          bgOpacity: Number(e.target.value),
                        })
                      }
                      className="w-full cursor-pointer"
                    />
                  </div>
                  <div className="bg-panel border border-hairline rounded-lg px-2 py-1">
                    <div className="flex justify-between text-[10px] text-inkMuted bn-text">
                      <span>রাউন্ড</span>
                      <span className="font-mono text-inkLight">{activeCustomEl.radius}px</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={activeCustomEl.radius}
                      onChange={(e) =>
                        onUpdateCustomElement(activeCustomEl.id, {
                          radius: Number(e.target.value),
                        })
                      }
                      className="w-full cursor-pointer"
                    />
                  </div>
                  <div className="bg-panel border border-hairline rounded-lg px-2 py-1">
                    <div className="flex justify-between text-[10px] text-inkMuted bn-text">
                      <span>প্রস্থ</span>
                      <span className="font-mono text-inkLight">{activeCustomEl.widthPct}%</span>
                    </div>
                    <input
                      type="range"
                      min={6}
                      max={98}
                      value={activeCustomEl.widthPct}
                      onChange={(e) =>
                        onUpdateCustomElement(activeCustomEl.id, {
                          widthPct: Number(e.target.value),
                        })
                      }
                      className="w-full cursor-pointer"
                    />
                  </div>
                  <div className="bg-panel border border-hairline rounded-lg px-2 py-1">
                    <div className="flex justify-between text-[10px] text-inkMuted bn-text">
                      <span>উচ্চতা</span>
                      <span className="font-mono text-inkLight">{activeCustomEl.height}px</span>
                    </div>
                    <input
                      type="range"
                      min={4}
                      max={420}
                      value={activeCustomEl.height}
                      onChange={(e) =>
                        onUpdateCustomElement(activeCustomEl.id, {
                          height: Number(e.target.value),
                        })
                      }
                      className="w-full cursor-pointer"
                    />
                  </div>
                  <div className="bg-panel border border-hairline rounded-lg px-2 py-1">
                    <div className="flex justify-between text-[10px] text-inkMuted bn-text">
                      <span>ঘোরান (Rotate)</span>
                      <span className="font-mono text-inkLight">{activeCustomEl.rotation || 0}°</span>
                    </div>
                    <input
                      type="range"
                      min={-180}
                      max={180}
                      value={activeCustomEl.rotation || 0}
                      onChange={(e) =>
                        onUpdateCustomElement(activeCustomEl.id, {
                          rotation: Number(e.target.value),
                        })
                      }
                      className="w-full cursor-pointer"
                    />
                  </div>
                  <div className="bg-panel border border-hairline rounded-lg px-2 py-1">
                    <div className="flex justify-between text-[10px] text-inkMuted bn-text">
                      <span>বর্ডার পুরুত্ব</span>
                      <span className="font-mono text-inkLight">{activeCustomEl.borderWidth}px</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={14}
                      value={activeCustomEl.borderWidth}
                      onChange={(e) =>
                        onUpdateCustomElement(activeCustomEl.id, {
                          borderWidth: Number(e.target.value),
                        })
                      }
                      className="w-full cursor-pointer"
                    />
                  </div>
                  <div className="bg-panel border border-hairline rounded-lg px-2 py-1">
                    <div className="flex justify-between text-[10px] text-inkMuted bn-text">
                      <span>বাম-ডান (X)</span>
                      <span className="font-mono text-inkLight">{activeCustomEl.x}%</span>
                    </div>
                    <input
                      type="range"
                      min={4}
                      max={96}
                      value={activeCustomEl.x}
                      onChange={(e) =>
                        onUpdateCustomElement(activeCustomEl.id, { x: Number(e.target.value) })
                      }
                      className="w-full cursor-pointer"
                    />
                  </div>
                  <div className="bg-panel border border-hairline rounded-lg px-2 py-1">
                    <div className="flex justify-between text-[10px] text-inkMuted bn-text">
                      <span>উপর-নিচ (Y)</span>
                      <span className="font-mono text-inkLight">{activeCustomEl.y}%</span>
                    </div>
                    <input
                      type="range"
                      min={3}
                      max={97}
                      value={activeCustomEl.y}
                      onChange={(e) =>
                        onUpdateCustomElement(activeCustomEl.id, { y: Number(e.target.value) })
                      }
                      className="w-full cursor-pointer"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </section>

      {/* 1. ALL TEXT & BACKGROUND SHAPES CUSTOMIZER */}
      <section className="rounded-2xl bg-panel border border-[#00B8FF]/50 p-4 sm:p-5 space-y-3.5 shadow-lg">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div>
            <h2 className="flex items-center gap-2 text-sm font-bold text-[#7DD3FC] bn-text">
              <svg
                className="w-4 h-4 shrink-0"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
              >
                <path d="M12 20h9" />
                <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
              </svg>
              <span>সব লেখা ও রেক্ট্যাঙ্গেল শেপ কাস্টমাইজার</span>
            </h2>
            <p className="text-[11px] text-inkMuted mt-0.5 bn-text">
              কার্ডের যেকোনো লেখায় ক্লিক করুন বা নিচ থেকে বেছে এডিট, ফন্ট, শেপ ও পজিশন বদলান
            </p>
          </div>
          <button
            type="button"
            onClick={onResetCurrentElementCustomization}
            className="px-2.5 py-1 rounded-lg bg-desk hover:bg-elevated border border-hairline text-[11px] font-medium text-inkMuted hover:text-inkLight cursor-pointer bn-text"
          >
            ↺ রিসেট
          </button>
        </div>

        {/* Element Selector Pills */}
        <div className="flex flex-wrap gap-1.5">
          {TEXT_ELEMENT_META.map((m) => {
            const active = m.key === elKey;
            const vis = getElementVisibleState(state, m.key);
            return (
              <button
                key={m.key}
                type="button"
                onClick={() => onSelectActiveTextElement(m.key, false)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs transition cursor-pointer bn-text ${
                  active
                    ? 'bg-[#F1F0EC] text-[#131417] font-bold shadow-sm'
                    : 'bg-desk hover:bg-elevated border border-hairline text-inkMuted hover:text-inkLight'
                } ${!vis ? 'opacity-50 line-through' : ''}`}
              >
                <span className={`w-1.5 h-1.5 rounded-full ${vis ? 'bg-[#10D96B]' : 'bg-zinc-500'}`} />
                <span>{m.label}</span>
              </button>
            );
          })}
        </div>

        {/* Active Element Editor Box */}
        <div className="rounded-xl bg-desk border border-hairline p-3.5 space-y-3">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#00B8FF]" />
              <span className="text-xs sm:text-[13px] font-bold text-inkLight bn-text">
                {activeMeta.label}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <label className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-panel border border-hairline text-xs font-semibold text-[#8CE6B8] cursor-pointer bn-text">
                <input
                  type="checkbox"
                  checked={activeVisible}
                  onChange={(e) => onActiveElementVisibleChange(e.target.checked)}
                  className="w-3.5 h-3.5 accent-[#34B37A] cursor-pointer"
                />
                <span>কার্ডে রাখুন</span>
              </label>
              <button
                type="button"
                onClick={() => onDeleteTemplateElement(elKey === 'qrBadge' ? 'qr' : elKey)}
                className="px-2.5 py-1 rounded-lg bg-red-500/15 hover:bg-red-500/30 border border-red-500/40 text-[11px] font-semibold text-red-300 cursor-pointer bn-text"
              >
                🗑 বাদ দিন
              </button>
            </div>
          </div>

          <div className="space-y-1.5">
            <textarea
              rows={2}
              value={activeTextVal}
              onChange={(e) => onActiveElementTextInput(e.target.value)}
              placeholder="এখানে নতুন লেখা লিখুন..."
              className="w-full rounded-xl bg-panel border border-hairline px-3 py-2 text-xs sm:text-[13px] text-inkLight outline-none focus:border-[#00B8FF] bn-text resize-none"
            />
            {elKey === 'domain' && (
              <div className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-[#0B2A3A]/60 border border-[#00B8FF]/30">
                <span className="text-[11px] text-[#BAE6FD] bn-text">
                  স্পন্সর বাটন ও QR লিংকেও এই ওয়েবসাইট বসান:
                </span>
                <button
                  type="button"
                  onClick={onSyncWebsiteAcrossCard}
                  className="px-2.5 py-1 rounded-md bg-[#00B8FF] hover:bg-[#38BDF8] text-[#07151E] text-[11px] font-bold shrink-0 cursor-pointer bn-text"
                >
                  সব জায়গায় আপডেট
                </button>
              </div>
            )}
          </div>

          {/* Font, Size, Bold, Italic & Text Color */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <div>
              <span className="block text-[11px] text-inkMuted mb-1 bn-text">
                লেখার ফন্ট (বাংলা / English)
              </span>
              <select
                value={st.fontId}
                onChange={(e) => onActiveElementFontChange(e.target.value)}
                className="w-full rounded-xl bg-panel border border-hairline px-2.5 py-2 text-xs text-inkLight outline-none focus:border-[#00B8FF] bn-text"
              >
                {allFonts.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.label} ({f.lang.toUpperCase()})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <div className="flex items-center justify-between text-[11px] text-inkMuted mb-1 bn-text">
                <span>ফন্ট সাইজ ও স্টাইল</span>
                <span className="font-mono font-semibold text-[#7DD3FC]">
                  {Number(st.size) || activeMeta.defaultSize}px
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => onStepTextElementSize(-2)}
                  title="ছোট করুন"
                  className="px-2 h-8 rounded-lg border border-hairline bg-panel hover:bg-elevated text-xs font-bold text-inkLight cursor-pointer"
                >
                  A-
                </button>
                <button
                  type="button"
                  onClick={() => onStepTextElementSize(2)}
                  title="বড় করুন"
                  className="px-2 h-8 rounded-lg border border-hairline bg-panel hover:bg-elevated text-xs font-bold text-inkLight cursor-pointer"
                >
                  A+
                </button>
                <button
                  type="button"
                  onClick={onToggleTextElementBold}
                  title="বোল্ড (Bold)"
                  className={
                    st.bold
                      ? 'w-8 h-8 rounded-lg border border-[#F1F0EC] bg-elevated text-xs font-black text-inkLight cursor-pointer'
                      : 'w-8 h-8 rounded-lg border border-hairline bg-panel text-xs font-bold text-inkMuted cursor-pointer'
                  }
                >
                  B
                </button>
                <button
                  type="button"
                  onClick={onToggleTextElementItalic}
                  title="ইটালিক (Italic)"
                  className={
                    st.italic
                      ? 'w-8 h-8 rounded-lg border border-[#F1F0EC] bg-elevated text-xs italic font-serif font-bold text-inkLight cursor-pointer'
                      : 'w-8 h-8 rounded-lg border border-hairline bg-panel text-xs italic font-serif font-bold text-inkMuted cursor-pointer'
                  }
                >
                  I
                </button>
                <label
                  className="inline-flex items-center gap-1 px-2 h-8 rounded-lg border border-hairline bg-panel cursor-pointer"
                  title="লেখার রঙ"
                >
                  <input
                    type="color"
                    value={st.color && st.color !== 'auto' ? st.color : '#FFFFFF'}
                    onChange={(e) => onActiveElementColorChange(e.target.value)}
                    className="w-5 h-5 bg-transparent border-0 cursor-pointer"
                  />
                  <button
                    type="button"
                    onClick={onResetActiveElementColor}
                    className="text-[10px] text-inkMuted hover:text-inkLight bn-text cursor-pointer"
                  >
                    অটো
                  </button>
                </label>
              </div>
            </div>
          </div>

          {/* Background Rectangle / Window Shape Controls */}
          <div className="pt-2.5 border-t border-hairline space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold text-inkLight bn-text">
                পেছনের উইন্ডো / রেক্ট্যাঙ্গেল শেপ
              </span>
              <span className="text-[11px] font-mono text-inkMuted">
                রাউন্ড: {Number(st.shapeRadius ?? 6)}px
              </span>
            </div>
            <div className="grid grid-cols-5 gap-1">
              {(
                [
                  { id: 'none', label: 'শেপ ছাড়া' },
                  { id: 'subtle', label: 'সফট বক্স' },
                  { id: 'solid', label: 'সলিড বক্স' },
                  { id: 'outline', label: 'আউটলাইন' },
                  { id: 'pill', label: 'পিল শেপ' },
                ] as const
              ).map((item) => {
                const isMatch = curShape === item.id || (curShape === 'auto' && item.id === 'subtle');
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onSetActiveElementShapeStyle(item.id)}
                    className={
                      isMatch
                        ? 'py-1.5 rounded-lg border border-[#F1F0EC] bg-elevated text-[10.5px] font-semibold text-inkLight cursor-pointer bn-text'
                        : 'py-1.5 rounded-lg border border-hairline bg-panel text-[10.5px] text-inkMuted cursor-pointer bn-text'
                    }
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
            <div className="grid grid-cols-3 gap-2 items-center pt-1">
              <label className="flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-panel border border-hairline text-[11px] text-inkMuted cursor-pointer bn-text">
                <span>শেপ রঙ</span>
                <div className="flex items-center gap-1">
                  <input
                    type="color"
                    value={st.shapeBg && st.shapeBg !== 'auto' ? st.shapeBg : '#0C0E11'}
                    onChange={(e) => onActiveElementShapePropsChange({ shapeBg: e.target.value })}
                    className="w-5 h-5 bg-transparent border-0 cursor-pointer"
                  />
                  <button
                    type="button"
                    onClick={onResetActiveElementShapeBg}
                    className="text-[10px] hover:text-inkLight cursor-pointer"
                  >
                    ↺
                  </button>
                </div>
              </label>
              <div className="bg-panel border border-hairline rounded-lg px-2 py-1">
                <div className="flex justify-between text-[10px] text-inkMuted bn-text">
                  <span>গাঢ়ত্ব</span>
                  <span className="font-mono text-inkLight">{Number(st.shapeOpacity ?? 85)}%</span>
                </div>
                <input
                  type="range"
                  min={10}
                  max={100}
                  value={Number(st.shapeOpacity ?? 85)}
                  onChange={(e) =>
                    onActiveElementShapePropsChange({ shapeOpacity: Number(e.target.value) })
                  }
                  className="w-full cursor-pointer"
                />
              </div>
              <div className="bg-panel border border-hairline rounded-lg px-2 py-1">
                <div className="flex justify-between text-[10px] text-inkMuted bn-text">
                  <span>রাউন্ড</span>
                  <span className="font-mono text-inkLight">{Number(st.shapeRadius ?? 6)}px</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={24}
                  value={Number(st.shapeRadius ?? 6)}
                  onChange={(e) =>
                    onActiveElementShapePropsChange({ shapeRadius: Number(e.target.value) })
                  }
                  className="w-full cursor-pointer"
                />
              </div>
            </div>
          </div>

          {/* Free X / Y Position Sliders */}
          <div className="pt-2.5 border-t border-hairline space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold text-inkLight bn-text">
                কার্ডে অবস্থান (অথবা সরাসরি কার্ডে টেনে সরান)
              </span>
              <button
                type="button"
                onClick={onResetActiveElementPosition}
                className="text-[11px] text-[#8CE6B8] hover:underline cursor-pointer bn-text"
              >
                ↺ অটো পজিশন
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div className="bg-panel border border-hairline rounded-lg px-2.5 py-1.5">
                <div className="flex justify-between text-[10px] text-inkMuted bn-text">
                  <span>বাম-ডান (X)</span>
                  <span className="font-mono text-inkLight">{isCustomPos ? `${px}%` : 'অটো'}</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={94}
                  value={px}
                  onChange={(e) => onActiveElementXYSlider(Number(e.target.value), py)}
                  className="w-full cursor-pointer"
                />
              </div>
              <div className="bg-panel border border-hairline rounded-lg px-2.5 py-1.5">
                <div className="flex justify-between text-[10px] text-inkMuted bn-text">
                  <span>উপর-নিচ (Y)</span>
                  <span className="font-mono text-inkLight">{isCustomPos ? `${py}%` : 'অটো'}</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={96}
                  value={py}
                  onChange={(e) => onActiveElementXYSlider(px, Number(e.target.value))}
                  className="w-full cursor-pointer"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 1A. BRAND LOGO */}
      <section className="rounded-2xl bg-panel border border-hairline p-4 sm:p-5 space-y-3.5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 text-sm font-bold text-inkLight bn-text">
            <svg
              className="w-4 h-4 text-[#00B8FF]"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
            >
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <span>ব্র্যান্ড লোগো (ElakaLens)</span>
          </h2>
          <label className="inline-flex items-center gap-2 text-xs sm:text-[13px] font-medium text-inkLight cursor-pointer bn-text">
            <input
              type="checkbox"
              checked={state.showLogo}
              onChange={(e) => onUpdateState({ showLogo: e.target.checked })}
              className="w-4 h-4 accent-[#34B37A] cursor-pointer"
            />
            <span>দেখান</span>
          </label>
        </div>

        <div className="flex items-center gap-2.5">
          <label className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-3.5 rounded-xl bg-[#0B2A3A] hover:bg-[#0E364B] border border-[#00B8FF]/45 text-xs sm:text-[13px] font-semibold text-[#7DD3FC] cursor-pointer transition bn-text">
            <svg
              className="w-4 h-4 shrink-0"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="17 8 12 3 7 8" />
              <line x1="12" y1="3" x2="12" y2="15" />
            </svg>
            <span>নিজের লোগো আপলোড (PNG / SVG)</span>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) onUploadLogoFile(f);
                e.currentTarget.value = '';
              }}
              className="hidden"
            />
          </label>
          <button
            type="button"
            onClick={onResetCustomLogo}
            className="px-3.5 py-2.5 rounded-xl bg-elevated hover:bg-[#2C3038] border border-hairline text-xs sm:text-[13px] font-medium text-inkMuted hover:text-inkLight cursor-pointer bn-text"
            title="ডিফল্ট লোগো"
          >
            ↺
          </button>
        </div>

        <label className="flex items-center justify-between px-3 py-2.5 rounded-xl bg-desk border border-hairline text-xs sm:text-[13px] text-inkLight cursor-pointer bn-text">
          <span>কালো ব্যাকগ্রাউন্ড রিমুভ (Screen Blend)</span>
          <input
            type="checkbox"
            checked={state.logoScreenBlend}
            onChange={(e) => onUpdateState({ logoScreenBlend: e.target.checked })}
            className="w-4 h-4 accent-[#00B8FF] cursor-pointer"
          />
        </label>

        <div className="grid grid-cols-2 gap-3">
          <div className="bg-desk border border-hairline rounded-xl p-3">
            <div className="flex justify-between text-xs text-inkMuted mb-1.5 bn-text">
              <span>লোগো সাইজ</span>
              <span className="font-mono font-semibold text-inkLight">{state.logoScale}%</span>
            </div>
            <input
              type="range"
              min={60}
              max={170}
              value={state.logoScale}
              onChange={(e) => onUpdateState({ logoScale: Number(e.target.value) })}
              className="w-full cursor-pointer"
            />
          </div>
          <div className="bg-desk border border-hairline rounded-xl p-3">
            <div className="flex justify-between text-xs text-inkMuted mb-1.5 bn-text">
              <span>মার্জিন</span>
              <span className="font-mono font-semibold text-inkLight">{state.logoMargin}px</span>
            </div>
            <input
              type="range"
              min={16}
              max={80}
              value={state.logoMargin}
              onChange={(e) => onUpdateState({ logoMargin: Number(e.target.value) })}
              className="w-full cursor-pointer"
            />
          </div>
        </div>

        <div>
          <span className="block text-xs text-inkMuted mb-1.5 bn-text">লোগোর অবস্থান</span>
          <div className="grid grid-cols-4 gap-1.5 p-1.5 rounded-xl bg-desk border border-hairline">
            {(
              [
                { id: 'left', label: 'বামে' },
                { id: 'right', label: 'ডানে' },
                { id: 'masthead', label: 'হেডার' },
                { id: 'custom', label: 'কাস্টম' },
              ] as const
            ).map((pos) => (
              <button
                key={pos.id}
                type="button"
                onClick={() => onSetLogoPosition(pos.id)}
                className={
                  state.logoPos === pos.id
                    ? 'flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-semibold bg-[#F1F0EC] text-[#131417] cursor-pointer bn-text'
                    : 'flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-medium text-inkMuted hover:text-inkLight cursor-pointer bn-text'
                }
              >
                {pos.id === 'left' && (
                  <svg className="w-3.5 h-3.5" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
                    <rect x="2" y="2" width="12" height="12" rx="1.5" />
                    <rect x="4" y="4" width="4" height="2.5" fill="currentColor" />
                  </svg>
                )}
                {pos.id === 'right' && (
                  <svg className="w-3.5 h-3.5" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
                    <rect x="2" y="2" width="12" height="12" rx="1.5" />
                    <rect x="8" y="4" width="4" height="2.5" fill="currentColor" />
                  </svg>
                )}
                {pos.id === 'masthead' && (
                  <svg className="w-3.5 h-3.5" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
                    <rect x="2" y="2" width="12" height="12" rx="1.5" />
                    <line x1="2" y1="6" x2="14" y2="6" />
                  </svg>
                )}
                {pos.id === 'custom' && (
                  <svg className="w-3.5 h-3.5" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
                    <path d="M8 2v12M2 8h12" />
                    <polyline points="6 4 8 2 10 4" />
                    <polyline points="6 12 8 14 10 12" />
                  </svg>
                )}
                <span>{pos.label}</span>
              </button>
            ))}
          </div>
          {state.logoPos === 'custom' && (
            <div className="grid grid-cols-2 gap-3 mt-2.5">
              <div className="bg-desk border border-hairline rounded-xl p-3">
                <div className="flex justify-between text-xs text-inkMuted mb-1.5 bn-text">
                  <span>লোগো বাম-ডান (X)</span>
                  <span className="font-mono font-semibold text-inkLight">{state.logoX}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={92}
                  value={state.logoX}
                  onChange={(e) => onSetCustomElementXY('logo', Number(e.target.value), null)}
                  className="w-full cursor-pointer"
                />
              </div>
              <div className="bg-desk border border-hairline rounded-xl p-3">
                <div className="flex justify-between text-xs text-inkMuted mb-1.5 bn-text">
                  <span>লোগো উপর-নিচ (Y)</span>
                  <span className="font-mono font-semibold text-inkLight">{state.logoY}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={94}
                  value={state.logoY}
                  onChange={(e) => onSetCustomElementXY('logo', null, Number(e.target.value))}
                  className="w-full cursor-pointer"
                />
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 1B. NEWS PHOTO, GRADE & PAN X/Y */}
      <section className="rounded-2xl bg-panel border border-hairline p-4 sm:p-5 space-y-3.5">
        <div className="flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-sm font-bold text-inkLight bn-text">
            <svg
              className="w-4 h-4 text-[#10D96B]"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <rect x="3" y="3" width="18" height="18" rx="2" />
              <circle cx="8.5" cy="8.5" r="1.5" />
              <polyline points="21 15 16 10 5 21" />
            </svg>
            <span>খবরের ছবি (যে কোনো সংবাদ)</span>
          </h2>
          <div className="flex items-center gap-3">
            <label className="inline-flex items-center gap-1.5 text-xs font-medium text-inkLight cursor-pointer bn-text">
              <input
                type="checkbox"
                checked={state.showPhoto !== false}
                onChange={(e) => onUpdateState({ showPhoto: e.target.checked })}
                className="w-4 h-4 accent-[#34B37A] cursor-pointer"
              />
              <span>দেখান</span>
            </label>
            <button
              type="button"
              onClick={onClearNewsPhoto}
              className="text-xs font-medium text-inkMuted hover:text-inkLight cursor-pointer bn-text"
            >
              ছবি সরান
            </button>
          </div>
        </div>

        <label
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragOverPhoto(true);
          }}
          onDragLeave={() => setIsDragOverPhoto(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragOverPhoto(false);
            const file = e.dataTransfer?.files?.[0];
            if (file) onUploadPhotoFile(file);
          }}
          className={`flex flex-col items-center justify-center rounded-2xl border-2 border-dashed p-4 text-center cursor-pointer transition ${
            isDragOverPhoto
              ? 'border-[#00B8FF] bg-[#0B2A3A]/30'
              : 'border-[#3B4250] hover:border-[#00B8FF] bg-desk/70'
          }`}
        >
          <svg
            className="w-7 h-7 text-[#00B8FF] mb-1.5"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
          >
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
            <polyline points="17 8 12 3 7 8" />
            <line x1="12" y1="3" x2="12" y2="15" />
          </svg>
          <div className="text-xs sm:text-sm font-semibold text-inkLight bn-text">
            ছবি আপলোড বা এখানে ড্র্যাগ করুন
          </div>
          <div className="text-xs text-inkMuted mt-0.5 bn-text">
            জাতীয়, আন্তর্জাতিক, খেলাধুলা বা লোকাল যেকোনো ছবি
          </div>
          <input
            type="file"
            accept="image/*"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) onUploadPhotoFile(f);
              e.currentTarget.value = '';
            }}
            className="hidden"
          />
        </label>

        <div className="flex gap-2">
          <input
            type="url"
            value={photoUrlInput}
            onChange={(e) => onPhotoUrlInputChange(e.target.value)}
            placeholder="অথবা ছবির ডাইরেক্ট URL পেস্ট করুন (https://...)"
            className="flex-1 rounded-xl bg-desk border border-hairline px-3 py-2 text-xs sm:text-[13px] text-inkLight outline-none focus:border-[#00B8FF]"
          />
          <button
            type="button"
            onClick={onLoadPhotoFromUrl}
            className="px-4 py-2 rounded-xl bg-elevated hover:bg-[#2C313B] border border-hairline text-xs sm:text-[13px] font-semibold text-inkLight cursor-pointer bn-text"
          >
            লোড
          </button>
        </div>

        {/* 5 Editorial Photo Grades */}
        <div>
          <span className="block text-xs text-inkMuted mb-1.5 bn-text">এডিটোরিয়াল ফটো গ্রেডিং</span>
          <div className="grid grid-cols-5 gap-1.5">
            {(
              [
                { id: 'natural', label: 'স্বাভাবিক', grad: 'from-sky-500 to-emerald-400' },
                { id: 'editorial_film', label: 'ফিল্ম', grad: 'from-amber-700/80 to-stone-300' },
                { id: 'warm_press', label: 'ওয়ার্ম প্রেস', grad: 'from-orange-600 to-amber-200' },
                { id: 'crisp_mono', label: 'সাদাকালো', grad: 'from-zinc-900 to-zinc-200' },
                { id: 'muted_doc', label: 'ডকুমেন্টারি', grad: 'from-slate-700 to-slate-400' },
              ] as Array<{ id: PhotoGrade; label: string; grad: string }>
            ).map((g) => (
              <button
                key={g.id}
                type="button"
                onClick={() => onUpdateState({ photoGrade: g.id })}
                className={
                  state.photoGrade === g.id
                    ? 'flex flex-col items-center gap-1 py-2 px-1 rounded-xl border border-[#F1F0EC] bg-elevated text-[11px] font-semibold text-inkLight cursor-pointer bn-text'
                    : 'flex flex-col items-center gap-1 py-2 px-1 rounded-xl border border-hairline bg-desk text-[11px] text-inkMuted hover:text-inkLight cursor-pointer bn-text'
                }
              >
                <span className={`w-4 h-4 rounded-full bg-gradient-to-tr ${g.grad} border border-white/25`} />
                <span>{g.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Framing & Light Sliders */}
        <div className="space-y-2.5 pt-1">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-inkMuted bn-text">ফ্রেমিং ও লাইট অ্যাডজাস্ট</span>
            <button
              type="button"
              onClick={onResetPhotoAdjustments}
              className="text-xs font-medium text-[#8CE6B8] hover:underline cursor-pointer bn-text"
            >
              ↺ রিসেট
            </button>
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            <div className="bg-desk border border-hairline rounded-xl p-3 col-span-2">
              <div className="flex justify-between text-xs text-inkMuted mb-1.5 bn-text">
                <span>জুম (Zoom)</span>
                <span className="font-mono font-semibold text-inkLight">{state.photoZoom}%</span>
              </div>
              <input
                type="range"
                min={100}
                max={240}
                value={state.photoZoom}
                onChange={(e) => onUpdateState({ photoZoom: Number(e.target.value) })}
                className="w-full cursor-pointer"
              />
            </div>
            <div className="bg-desk border border-hairline rounded-xl p-3">
              <div className="flex justify-between text-xs text-inkMuted mb-1.5 bn-text">
                <span>ডানে-বামে (Pan X)</span>
                <span className="font-mono font-semibold text-inkLight">{state.photoPanX}%</span>
              </div>
              <input
                type="range"
                min={-60}
                max={60}
                value={state.photoPanX}
                onChange={(e) => onUpdateState({ photoPanX: Number(e.target.value) })}
                className="w-full cursor-pointer"
              />
            </div>
            <div className="bg-desk border border-hairline rounded-xl p-3">
              <div className="flex justify-between text-xs text-inkMuted mb-1.5 bn-text">
                <span>উপর-নিচ (Pan Y)</span>
                <span className="font-mono font-semibold text-inkLight">{state.photoPanY}%</span>
              </div>
              <input
                type="range"
                min={-60}
                max={60}
                value={state.photoPanY}
                onChange={(e) => onUpdateState({ photoPanY: Number(e.target.value) })}
                className="w-full cursor-pointer"
              />
            </div>
            <div className="bg-desk border border-hairline rounded-xl p-3">
              <div className="flex justify-between text-xs text-inkMuted mb-1.5 bn-text">
                <span>উজ্জ্বলতা</span>
                <span className="font-mono font-semibold text-inkLight">{state.photoBrightness}%</span>
              </div>
              <input
                type="range"
                min={70}
                max={135}
                value={state.photoBrightness}
                onChange={(e) => onUpdateState({ photoBrightness: Number(e.target.value) })}
                className="w-full cursor-pointer"
              />
            </div>
            <div className="bg-desk border border-hairline rounded-xl p-3">
              <div className="flex justify-between text-xs text-inkMuted mb-1.5 bn-text">
                <span>কন্ট্রাস্ট</span>
                <span className="font-mono font-semibold text-inkLight">{state.photoContrast}%</span>
              </div>
              <input
                type="range"
                min={75}
                max={140}
                value={state.photoContrast}
                onChange={(e) => onUpdateState({ photoContrast: Number(e.target.value) })}
                className="w-full cursor-pointer"
              />
            </div>
          </div>

          {/* Photo Frame Scale, Corner Radius & Move Offset (Works Across All Templates) */}
          <div className="pt-2.5 border-t border-hairline space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#7DD3FC] bn-text">
                ছবির ফ্রেম স্কেল, রাউন্ড ও অবস্থান (সব টেমপ্লেটে)
              </span>
              <button
                type="button"
                onClick={() => {
                  const nextOff = { ...(state.elementOffsets || {}) };
                  delete nextOff.photo;
                  onUpdateState({
                    photoFrameScale: 100,
                    photoFrameRadiusOverride: null,
                    elementOffsets: nextOff,
                  });
                }}
                className="text-xs font-medium text-[#8CE6B8] hover:underline cursor-pointer bn-text"
              >
                ↺ ফ্রেম রিসেট
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <div className="bg-desk border border-hairline rounded-xl p-3">
                <div className="flex justify-between text-xs text-inkMuted mb-1.5 bn-text">
                  <span>ফ্রেম সাইজ</span>
                  <span className="font-mono font-semibold text-inkLight">
                    {state.photoFrameScale ?? 100}%
                  </span>
                </div>
                <input
                  type="range"
                  min={40}
                  max={160}
                  value={state.photoFrameScale ?? 100}
                  onChange={(e) => onUpdateState({ photoFrameScale: Number(e.target.value) })}
                  className="w-full cursor-pointer"
                />
              </div>
              <div className="bg-desk border border-hairline rounded-xl p-3">
                <div className="flex justify-between text-xs text-inkMuted mb-1.5 bn-text">
                  <span>ফ্রেম রাউন্ড</span>
                  <span className="flex items-center gap-1.5">
                    <span className="font-mono font-semibold text-inkLight">
                      {state.photoFrameRadiusOverride === null ||
                      state.photoFrameRadiusOverride === undefined
                        ? 'অটো'
                        : `${state.photoFrameRadiusOverride}px`}
                    </span>
                    {state.photoFrameRadiusOverride !== null &&
                      state.photoFrameRadiusOverride !== undefined && (
                        <button
                          type="button"
                          onClick={() => onUpdateState({ photoFrameRadiusOverride: null })}
                          className="text-[10px] text-[#7DD3FC] hover:underline cursor-pointer bn-text"
                        >
                          অটো
                        </button>
                      )}
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={80}
                  value={state.photoFrameRadiusOverride ?? 0}
                  onChange={(e) =>
                    onUpdateState({ photoFrameRadiusOverride: Number(e.target.value) })
                  }
                  className="w-full cursor-pointer"
                />
              </div>
              <div className="bg-desk border border-hairline rounded-xl p-3">
                <div className="flex justify-between text-xs text-inkMuted mb-1.5 bn-text">
                  <span>ফ্রেম বাম-ডান (X)</span>
                  <span className="font-mono font-semibold text-inkLight">
                    {state.elementOffsets?.photo?.dx || 0}px
                  </span>
                </div>
                <input
                  type="range"
                  min={-350}
                  max={350}
                  value={state.elementOffsets?.photo?.dx || 0}
                  onChange={(e) =>
                    onUpdateState({
                      elementOffsets: {
                        ...(state.elementOffsets || {}),
                        photo: {
                          dx: Number(e.target.value),
                          dy: state.elementOffsets?.photo?.dy || 0,
                        },
                      },
                    })
                  }
                  className="w-full cursor-pointer"
                />
              </div>
              <div className="bg-desk border border-hairline rounded-xl p-3">
                <div className="flex justify-between text-xs text-inkMuted mb-1.5 bn-text">
                  <span>ফ্রেম উপর-নিচ (Y)</span>
                  <span className="font-mono font-semibold text-inkLight">
                    {state.elementOffsets?.photo?.dy || 0}px
                  </span>
                </div>
                <input
                  type="range"
                  min={-450}
                  max={450}
                  value={state.elementOffsets?.photo?.dy || 0}
                  onChange={(e) =>
                    onUpdateState({
                      elementOffsets: {
                        ...(state.elementOffsets || {}),
                        photo: {
                          dx: state.elementOffsets?.photo?.dx || 0,
                          dy: Number(e.target.value),
                        },
                      },
                    })
                  }
                  className="w-full cursor-pointer"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 1C. HEADLINE, CATEGORY, SIDEBAR ACCENT, DATE & META */}
      <section className="rounded-2xl bg-panel border border-hairline p-4 sm:p-5 space-y-3.5">
        <div className="flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-sm font-bold text-inkLight bn-text">
            <svg
              className="w-4 h-4 text-[#F2C94C]"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <polyline points="4 7 4 4 20 4 20 7" />
              <line x1="9" y1="20" x2="15" y2="20" />
              <line x1="12" y1="4" x2="12" y2="20" />
            </svg>
            <span>শিরোনাম ও সংবাদের তথ্য</span>
          </h2>
          <button
            type="button"
            onClick={onClearHeadline}
            className="text-xs font-medium text-inkMuted hover:text-inkLight cursor-pointer bn-text"
          >
            মুছুন
          </button>
        </div>

        {/* Category */}
        <div className="rounded-xl bg-desk border border-hairline p-3.5 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs sm:text-[13px] font-semibold text-inkLight bn-text">
              ক্যাটাগরি (ইচ্ছামতো রাখুন বা বন্ধ করুন)
            </span>
            <label className="inline-flex items-center gap-1.5 text-xs text-inkLight cursor-pointer bn-text">
              <input
                type="checkbox"
                checked={state.showCategory}
                onChange={(e) => onUpdateState({ showCategory: e.target.checked })}
                className="w-4 h-4 accent-[#34B37A] cursor-pointer"
              />
              <span>দেখান</span>
            </label>
          </div>
          <div
            className={`space-y-2 ${
              !state.showCategory ? 'opacity-40 pointer-events-none' : ''
            }`}
          >
            <input
              type="text"
              value={state.category}
              onChange={(e) => onUpdateState({ category: e.target.value })}
              placeholder="যেকোনো ক্যাটাগরি লিখুন..."
              className="w-full rounded-xl bg-panel border border-hairline px-3 py-2 text-xs sm:text-[13px] text-inkLight outline-none focus:border-[#00B8FF] bn-text"
            />
            <div className="flex flex-wrap gap-1.5">
              {CATEGORY_PRESETS.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => onSetCategoryPreset(cat)}
                  className="px-2.5 py-1 rounded-lg bg-panel hover:bg-elevated border border-hairline text-xs text-inkMuted hover:text-inkLight cursor-pointer bn-text"
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Top Breaking / Badge Text */}
        <div className="rounded-xl bg-desk border border-hairline p-3.5 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs sm:text-[13px] font-semibold text-inkLight bn-text">
              ব্রেকিং / টপ ব্যাজ লেখা
            </span>
            <label className="inline-flex items-center gap-1.5 text-xs text-inkLight cursor-pointer bn-text">
              <input
                type="checkbox"
                checked={state.showBreakingBadge !== false}
                onChange={(e) => onUpdateState({ showBreakingBadge: e.target.checked })}
                className="w-4 h-4 accent-[#34B37A] cursor-pointer"
              />
              <span>দেখান</span>
            </label>
          </div>
          <input
            type="text"
            value={state.breakingBadgeText || ''}
            onChange={(e) => onUpdateState({ breakingBadgeText: e.target.value })}
            placeholder="যেমন: সর্বশেষ, ব্রেকিং নিউজ, Good News..."
            className="w-full rounded-xl bg-panel border border-hairline px-3 py-2 text-xs sm:text-[13px] text-inkLight outline-none focus:border-[#00B8FF] bn-text"
          />
        </div>

        {/* Headline */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="text-xs font-medium text-inkMuted bn-text">
              মূল শিরোনাম (*শব্দ* দিলে হাইলাইট হবে)
            </label>
            <label className="inline-flex items-center gap-1.5 text-xs text-inkLight cursor-pointer bn-text">
              <input
                type="checkbox"
                checked={state.showHeadline !== false}
                onChange={(e) => onUpdateState({ showHeadline: e.target.checked })}
                className="w-3.5 h-3.5 accent-[#34B37A] cursor-pointer"
              />
              <span>দেখান</span>
            </label>
          </div>
          <textarea
            rows={3}
            value={state.headline}
            onChange={(e) => onUpdateState({ headline: e.target.value })}
            className="w-full rounded-xl bg-desk border border-hairline px-3.5 py-2.5 text-sm leading-relaxed text-inkLight outline-none focus:border-[#00B8FF] bn-text resize-none"
          />
        </div>

        {/* Subhead */}
        <div>
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <label className="text-xs font-medium text-inkMuted bn-text">
              সংক্ষিপ্ত উপ-শিরোনাম / বক্তা (ঐচ্ছিক)
            </label>
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() =>
                  onUpdateState({ subheadAboveHeadline: !state.subheadAboveHeadline })
                }
                className={`px-2 py-0.5 rounded-md border text-[10.5px] cursor-pointer bn-text ${
                  state.subheadAboveHeadline
                    ? 'bg-[#0B2A3A] border-[#00B8FF]/50 text-[#7DD3FC] font-bold'
                    : 'bg-desk border-hairline text-inkMuted hover:text-inkLight'
                }`}
              >
                ⇅ {state.subheadAboveHeadline ? 'শিরোনামের উপরে আছে' : 'উপরে নিন'}
              </button>
              <label className="inline-flex items-center gap-1.5 text-xs text-inkLight cursor-pointer bn-text">
                <input
                  type="checkbox"
                  checked={state.showSubhead !== false}
                  onChange={(e) => onUpdateState({ showSubhead: e.target.checked })}
                  className="w-3.5 h-3.5 accent-[#34B37A] cursor-pointer"
                />
                <span>দেখান</span>
              </label>
            </div>
          </div>
          <input
            type="text"
            value={state.subhead}
            onChange={(e) => onUpdateState({ subhead: e.target.value })}
            placeholder="এক লাইনে সারসংক্ষেপ..."
            className="w-full rounded-xl bg-desk border border-hairline px-3.5 py-2.5 text-xs sm:text-[13px] text-inkLight outline-none focus:border-[#00B8FF] bn-text"
          />
        </div>

        {/* Editable Info Table / Scoreboard Rows */}
        <div className="rounded-xl bg-desk border border-hairline p-3.5 space-y-2.5">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <span className="text-xs sm:text-[13px] font-bold text-inkLight bn-text">
              তথ্য টেবিল ও স্কোরবোর্ড সারি (টেবিল / স্পোর্টস কার্ড)
            </span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() =>
                  onUpdateState({
                    infoRows: [
                      { label: 'প্রতিষ্ঠান', value: 'বাংলাদেশ ব্যাংক' },
                      { label: 'পদসংখ্যা', value: '১২৫ জন' },
                      { label: 'যোগ্যতা', value: 'স্নাতক / স্নাতকোত্তর' },
                      { label: 'শেষ তারিখ', value: '৩০ মে, ২০২৬' },
                    ],
                  })
                }
                className="px-2 py-0.5 rounded bg-panel border border-hairline text-[10px] text-inkMuted hover:text-inkLight cursor-pointer bn-text"
              >
                চাকরি
              </button>
              <button
                type="button"
                onClick={() =>
                  onUpdateState({
                    infoRows: [
                      { label: 'সূচক (DSEX)', value: '৫,৬৪২.৮০ (+৪২)' },
                      { label: 'লেনদেন', value: '৭৮৫ কোটি টাকা' },
                      { label: 'ডলার রেট', value: '১২০.৫০ টাকা' },
                      { label: 'রিজার্ভ', value: '২৫.৪ বিলিয়ন $' },
                    ],
                  })
                }
                className="px-2 py-0.5 rounded bg-panel border border-hairline text-[10px] text-inkMuted hover:text-inkLight cursor-pointer bn-text"
              >
                অর্থনীতি
              </button>
              <button
                type="button"
                onClick={() =>
                  onUpdateState({
                    infoRows: [
                      { label: 'বাংলাদেশ', value: '২৪৮ / ৬ (৫০ ওভার)' },
                      { label: 'প্রতিপক্ষ', value: '২২১ / ১০ (৪৭.৩ ওভার)' },
                      { label: 'ফলাফল', value: 'বাংলাদেশ ২৭ রানে জয়ী' },
                      { label: 'ম্যাচ সেরা', value: 'নাজমুল হোসেন (৮৯*)' },
                    ],
                  })
                }
                className="px-2 py-0.5 rounded bg-panel border border-hairline text-[10px] text-inkMuted hover:text-inkLight cursor-pointer bn-text"
              >
                খেলাধুলা
              </button>
            </div>
          </div>

          <div className="space-y-1.5">
            {(state.infoRows || []).map((row, rIdx) => (
              <div key={rIdx} className="grid grid-cols-12 gap-1.5 items-center">
                <input
                  type="text"
                  value={row.label}
                  onChange={(e) => {
                    const next = [...(state.infoRows || [])];
                    next[rIdx] = { ...next[rIdx], label: e.target.value };
                    onUpdateState({ infoRows: next });
                  }}
                  placeholder="লেবেল"
                  className="col-span-5 rounded-lg bg-panel border border-hairline px-2.5 py-1.5 text-[11.5px] text-inkLight outline-none focus:border-[#00B8FF] bn-text"
                />
                <input
                  type="text"
                  value={row.value}
                  onChange={(e) => {
                    const next = [...(state.infoRows || [])];
                    next[rIdx] = { ...next[rIdx], value: e.target.value };
                    onUpdateState({ infoRows: next });
                  }}
                  placeholder="মান / তথ্য"
                  className="col-span-6 rounded-lg bg-panel border border-hairline px-2.5 py-1.5 text-[11.5px] text-inkLight outline-none focus:border-[#00B8FF] bn-text"
                />
                <button
                  type="button"
                  onClick={() => {
                    const next = (state.infoRows || []).filter((_, i) => i !== rIdx);
                    onUpdateState({ infoRows: next });
                  }}
                  disabled={(state.infoRows || []).length <= 1}
                  title="সারি মুছুন"
                  className="col-span-1 h-7 rounded-lg bg-panel border border-hairline text-xs text-inkMuted hover:text-red-400 disabled:opacity-40 cursor-pointer"
                >
                  ×
                </button>
              </div>
            ))}
          </div>

          {(state.infoRows || []).length < 6 && (
            <button
              type="button"
              onClick={() =>
                onUpdateState({
                  infoRows: [
                    ...(state.infoRows || []),
                    { label: 'নতুন তথ্য', value: 'মান লিখুন' },
                  ],
                })
              }
              className="w-full py-1.5 rounded-lg border border-dashed border-hairline text-[11px] font-semibold text-inkMuted hover:text-inkLight hover:border-[#00B8FF]/50 cursor-pointer bn-text"
            >
              + নতুন তথ্য সারি যোগ করুন
            </button>
          )}
        </div>

        {/* Headline Side Accent Bar Controls */}
        <div className="rounded-xl bg-desk border border-hairline p-3.5 space-y-3">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-2 text-xs sm:text-[13px] font-bold text-inkLight bn-text">
              <svg className="w-4 h-4 text-[#00B8FF]" viewBox="0 0 20 20" fill="none">
                <rect x="2" y="2" width="3.5" height="9" rx="1.75" fill="#00B8FF" />
                <rect x="2" y="13" width="3.5" height="5" rx="1.75" fill="#10D96B" />
                <line x1="8.5" y1="5" x2="18" y2="5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                <line x1="8.5" y1="10" x2="16" y2="10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                <line x1="8.5" y1="15" x2="14" y2="15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              </svg>
              <span>শিরোনামের পাশের আই-ক্যাচি দাগ</span>
            </span>
            <input
              type="checkbox"
              checked={state.sideBarShow}
              onChange={(e) => onUpdateState({ sideBarShow: e.target.checked })}
              className="w-4 h-4 accent-[#34B37A] cursor-pointer"
            />
          </div>

          <div
            className={`space-y-3 ${
              !state.sideBarShow ? 'opacity-40 pointer-events-none' : ''
            }`}
          >
            <div className="grid grid-cols-5 gap-1.5">
              {(
                [
                  { id: 'dual_tone', label: 'ডুয়াল-টোন' },
                  { id: 'signal_dot', label: 'ডট+বার' },
                  { id: 'double_stripe', label: 'ডাবল' },
                  { id: 'bracket', label: 'ব্র্যাকেট' },
                  { id: 'solid', label: 'সলিড' },
                ] as Array<{ id: SideBarStyle; label: string }>
              ).map((sb) => {
                const active = state.sideBarStyle === sb.id;
                return (
                  <button
                    key={sb.id}
                    type="button"
                    onClick={() => onUpdateState({ sideBarStyle: sb.id })}
                    className={
                      active
                        ? 'flex flex-col items-center gap-1.5 py-2 px-1 rounded-xl border border-[#F1F0EC] bg-elevated text-[11px] font-semibold text-inkLight cursor-pointer bn-text'
                        : 'flex flex-col items-center gap-1.5 py-2 px-1 rounded-xl border border-hairline bg-panel text-[11px] text-inkMuted cursor-pointer bn-text'
                    }
                  >
                    {sb.id === 'dual_tone' && (
                      <svg className="w-6 h-5" viewBox="0 0 24 20" fill="none">
                        <rect x="2" y="1" width="3.5" height="10.5" rx="1.75" fill="#00B8FF" />
                        <rect x="2" y="13.5" width="3.5" height="5.5" rx="1.75" fill="#10D96B" />
                        <line x1="8.5" y1="4.5" x2="21" y2="4.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" opacity="0.85" />
                        <line x1="8.5" y1="10" x2="19" y2="10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" opacity="0.6" />
                        <line x1="8.5" y1="15.5" x2="16" y2="15.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" opacity="0.45" />
                      </svg>
                    )}
                    {sb.id === 'signal_dot' && (
                      <svg className="w-6 h-5" viewBox="0 0 24 20" fill="none">
                        <circle cx="3.75" cy="3.2" r="2.2" fill="#FF3B30" />
                        <rect x="2" y="7.5" width="3.5" height="11.5" rx="1.75" fill="#00B8FF" />
                        <line x1="8.5" y1="4.5" x2="21" y2="4.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" opacity="0.85" />
                        <line x1="8.5" y1="10" x2="19" y2="10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" opacity="0.6" />
                        <line x1="8.5" y1="15.5" x2="16" y2="15.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" opacity="0.45" />
                      </svg>
                    )}
                    {sb.id === 'double_stripe' && (
                      <svg className="w-6 h-5" viewBox="0 0 24 20" fill="none">
                        <rect x="1.5" y="1" width="3" height="18" fill="#00B8FF" />
                        <rect x="6" y="3" width="1.5" height="14" fill="#10D96B" />
                        <line x1="10.5" y1="4.5" x2="22" y2="4.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" opacity="0.85" />
                        <line x1="10.5" y1="10" x2="20" y2="10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" opacity="0.6" />
                        <line x1="10.5" y1="15.5" x2="17" y2="15.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" opacity="0.45" />
                      </svg>
                    )}
                    {sb.id === 'bracket' && (
                      <svg className="w-6 h-5" viewBox="0 0 24 20" fill="none">
                        <path d="M7.5 1.5H2.5V18.5H7.5" stroke="#00B8FF" strokeWidth="2.2" strokeLinecap="square" />
                        <line x1="9.5" y1="5" x2="21" y2="5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" opacity="0.85" />
                        <line x1="9.5" y1="10" x2="19" y2="10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" opacity="0.6" />
                        <line x1="9.5" y1="15" x2="16" y2="15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" opacity="0.45" />
                      </svg>
                    )}
                    {sb.id === 'solid' && (
                      <svg className="w-6 h-5" viewBox="0 0 24 20" fill="none">
                        <rect x="2" y="1" width="4" height="18" fill="#00B8FF" />
                        <line x1="9" y1="4.5" x2="21" y2="4.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" opacity="0.85" />
                        <line x1="9" y1="10" x2="19" y2="10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" opacity="0.6" />
                        <line x1="9" y1="15.5" x2="16" y2="15.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" opacity="0.45" />
                      </svg>
                    )}
                    <span>{sb.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-1.5 flex-wrap">
                {(
                  [
                    { id: 'elakalens', label: 'এলাকালেন্স', dot: 'bg-gradient-to-r from-[#00B8FF] to-[#10D96B]' },
                    { id: 'auto', label: 'থিম', dot: 'bg-slate-400' },
                    { id: 'crimson', label: 'লাল', dot: 'bg-[#DC2626]' },
                    { id: 'gold', label: 'সোনালি', dot: 'bg-[#F59E0B]' },
                  ] as Array<{ id: SideBarColorPreset; label: string; dot: string }>
                ).map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => onUpdateState({ sideBarColorPreset: c.id })}
                    className={
                      state.sideBarColorPreset === c.id
                        ? 'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs border border-[#F1F0EC] bg-elevated text-inkLight cursor-pointer bn-text'
                        : 'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs border border-hairline bg-panel text-inkMuted cursor-pointer bn-text'
                    }
                  >
                    <span className={`w-2.5 h-2.5 rounded-full ${c.dot}`} />
                    <span>{c.label}</span>
                  </button>
                ))}
              </div>
              <input
                type="color"
                value={state.sideBarCustomColor}
                onChange={(e) =>
                  onUpdateState({ sideBarColorPreset: 'custom', sideBarCustomColor: e.target.value })
                }
                className="w-6 h-6 rounded-md border-0 bg-transparent cursor-pointer"
                title="কাস্টম রঙ"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <div className="flex justify-between text-xs text-inkMuted mb-1 bn-text">
                  <span>পুরুত্ব</span>
                  <span className="font-mono font-semibold text-inkLight">{state.sideBarWidth}px</span>
                </div>
                <input
                  type="range"
                  min={6}
                  max={18}
                  value={state.sideBarWidth}
                  onChange={(e) => onUpdateState({ sideBarWidth: Number(e.target.value) })}
                  className="w-full cursor-pointer"
                />
              </div>
              <div>
                <div className="flex justify-between text-xs text-inkMuted mb-1 bn-text">
                  <span>দূরত্ব (Gap)</span>
                  <span className="font-mono font-semibold text-inkLight">{state.sideBarGap}px</span>
                </div>
                <input
                  type="range"
                  min={10}
                  max={34}
                  value={state.sideBarGap}
                  onChange={(e) => onUpdateState({ sideBarGap: Number(e.target.value) })}
                  className="w-full cursor-pointer"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Date & Top Border Controls */}
        <div className="rounded-xl bg-desk border border-hairline p-3.5 space-y-2.5">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <span className="flex items-center gap-1.5 text-xs sm:text-[13px] font-semibold text-inkLight bn-text">
              <svg
                className="w-4 h-4 text-[#00B8FF]"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <rect x="3" y="4" width="18" height="18" rx="2" />
                <line x1="16" y1="2" x2="16" y2="6" />
                <line x1="8" y1="2" x2="8" y2="6" />
                <line x1="3" y1="10" x2="21" y2="10" />
              </svg>
              <span>তারিখ ও বর্ডার কন্ট্রোল</span>
            </span>
            <div className="flex items-center gap-3.5">
              <label className="inline-flex items-center gap-1.5 text-xs text-inkMuted cursor-pointer bn-text">
                <input
                  type="checkbox"
                  checked={state.showTopBorder}
                  onChange={(e) => onUpdateState({ showTopBorder: e.target.checked })}
                  className="w-3.5 h-3.5 accent-[#F1F0EC] cursor-pointer"
                />
                <span>ওপরে বর্ডার</span>
              </label>
              <label className="inline-flex items-center gap-1.5 text-xs text-inkLight cursor-pointer bn-text">
                <input
                  type="checkbox"
                  checked={state.showDate}
                  onChange={(e) => onUpdateState({ showDate: e.target.checked })}
                  className="w-3.5 h-3.5 accent-[#34B37A] cursor-pointer"
                />
                <span>তারিখ</span>
              </label>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            <input
              type="text"
              value={state.dateText}
              onChange={(e) => onUpdateState({ dateText: e.target.value })}
              placeholder="২৮ নভেম্বর ২০২৬"
              className="rounded-xl bg-panel border border-hairline px-3 py-2 text-xs sm:text-[13px] text-inkLight outline-none bn-text"
            />
            <select
              value={state.datePosition}
              onChange={(e) => onUpdateState({ datePosition: e.target.value as DatePosition })}
              className="rounded-xl bg-panel border border-hairline px-2.5 py-2 text-xs sm:text-[13px] text-inkLight outline-none bn-text"
            >
              <option value="above_headline">শিরোনামের ওপরে</option>
              <option value="photo_corner">ছবির কোণায় (বর্ডার ছাড়া)</option>
              <option value="divider_pill">ছবি-শিরোনামের মাঝে</option>
              <option value="footer_meta">নিচে ওয়েবসাইটের পাশে</option>
              <option value="custom">কাস্টম (X/Y)</option>
            </select>
          </div>
        </div>

        {/* Credit & Domain */}
        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs text-inkMuted bn-text">ছবির সূত্র</label>
              <label className="inline-flex items-center gap-1.5 text-xs text-inkLight cursor-pointer bn-text">
                <input
                  type="checkbox"
                  checked={state.showCredit}
                  onChange={(e) => onUpdateState({ showCredit: e.target.checked })}
                  className="w-3.5 h-3.5 accent-[#34B37A] cursor-pointer"
                />
                <span>দেখান</span>
              </label>
            </div>
            <input
              type="text"
              value={state.creditText}
              onChange={(e) => onUpdateState({ creditText: e.target.value })}
              placeholder="সংগৃহীত"
              className="w-full rounded-xl bg-desk border border-hairline px-3 py-2 text-xs sm:text-[13px] text-inkLight outline-none bn-text"
            />
          </div>
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs text-inkMuted bn-text">ওয়েবসাইট</label>
              <label className="inline-flex items-center gap-1.5 text-xs text-inkLight cursor-pointer bn-text">
                <input
                  type="checkbox"
                  checked={state.showDomain}
                  onChange={(e) => onUpdateState({ showDomain: e.target.checked })}
                  className="w-3.5 h-3.5 accent-[#34B37A] cursor-pointer"
                />
                <span>দেখান</span>
              </label>
            </div>
            <input
              type="text"
              value={state.domainText}
              onChange={(e) => onUpdateState({ domainText: e.target.value })}
              placeholder="elakalens.com"
              className="w-full rounded-xl bg-desk border border-hairline px-3 py-2 text-xs sm:text-[13px] text-inkLight font-mono outline-none"
            />
          </div>
        </div>

        {/* Social Handle & Time */}
        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs text-inkMuted bn-text">সোশ্যাল হ্যান্ডেল (@)</label>
              <label className="inline-flex items-center gap-1.5 text-xs text-inkLight cursor-pointer bn-text">
                <input
                  type="checkbox"
                  checked={state.showSocialHandle !== false}
                  onChange={(e) => onUpdateState({ showSocialHandle: e.target.checked })}
                  className="w-3.5 h-3.5 accent-[#34B37A] cursor-pointer"
                />
                <span>দেখান</span>
              </label>
            </div>
            <input
              type="text"
              value={state.socialHandleText}
              onChange={(e) => onUpdateState({ socialHandleText: e.target.value })}
              placeholder="@elakalens"
              className="w-full rounded-xl bg-desk border border-hairline px-3 py-2 text-xs sm:text-[13px] text-inkLight font-mono outline-none focus:border-[#00B8FF]"
            />
          </div>
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs text-inkMuted bn-text">সময় (Time)</label>
              <label className="inline-flex items-center gap-1.5 text-xs text-inkLight cursor-pointer bn-text">
                <input
                  type="checkbox"
                  checked={state.showTime !== false}
                  onChange={(e) => onUpdateState({ showTime: e.target.checked })}
                  className="w-3.5 h-3.5 accent-[#34B37A] cursor-pointer"
                />
                <span>দেখান</span>
              </label>
            </div>
            <input
              type="text"
              value={state.timeText}
              onChange={(e) => onUpdateState({ timeText: e.target.value })}
              placeholder="১০:০৭ PM"
              className="w-full rounded-xl bg-desk border border-hairline px-3 py-2 text-xs sm:text-[13px] text-inkLight outline-none focus:border-[#00B8FF] bn-text"
            />
          </div>
        </div>

        {/* 2nd Inset Photo */}
        <div className="rounded-xl bg-desk border border-hairline p-3 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <div className="text-xs font-semibold text-inkLight bn-text">
                ২য় ইনসেট ছবি (সার্কেল ব্রেকিং টেমপ্লেট)
              </div>
              <div className="text-[10.5px] text-inkMuted bn-text">
                খালি রাখলে মূল ছবির জুম অংশ গোল ফ্রেমে দেখাবে — চাইলে বাদ বা সরাতে পারবেন
              </div>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <label className="inline-flex items-center gap-1 text-[11px] text-inkLight mr-1 cursor-pointer bn-text">
                <input
                  type="checkbox"
                  checked={isElementActive(state, 'insetPhoto')}
                  onChange={(e) => {
                    if (e.target.checked) onRestoreTemplateElement('insetPhoto');
                    else onDeleteTemplateElement('insetPhoto');
                  }}
                  className="w-3.5 h-3.5 accent-[#34B37A] cursor-pointer"
                />
                <span>দেখান</span>
              </label>
              <label className="px-2.5 py-1.5 rounded-lg bg-panel hover:bg-elevated border border-[#00B8FF]/45 text-xs font-semibold text-[#7DD3FC] cursor-pointer bn-text">
                ছবি দিন
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) onUploadInsetPhotoFile(f);
                    e.currentTarget.value = '';
                  }}
                  className="hidden"
                />
              </label>
              <button
                type="button"
                onClick={onClearInsetPhoto}
                className="px-2 py-1.5 rounded-lg bg-panel hover:bg-elevated border border-hairline text-xs text-inkMuted hover:text-inkLight cursor-pointer"
                title="ছবি সরান"
              >
                ↺
              </button>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div className="bg-panel border border-hairline rounded-lg px-2 py-1.5">
              <div className="flex justify-between text-[10px] text-inkMuted bn-text">
                <span>সাইজ</span>
                <span className="font-mono text-inkLight">{state.insetPhotoScale ?? 100}%</span>
              </div>
              <input
                type="range"
                min={45}
                max={180}
                value={state.insetPhotoScale ?? 100}
                onChange={(e) => onUpdateState({ insetPhotoScale: Number(e.target.value) })}
                className="w-full cursor-pointer"
              />
            </div>
            <div className="bg-panel border border-hairline rounded-lg px-2 py-1.5">
              <div className="flex justify-between text-[10px] text-inkMuted bn-text">
                <span>বাম-ডান (X)</span>
                <span className="font-mono text-inkLight">
                  {state.elementOffsets?.insetPhoto?.dx || 0}px
                </span>
              </div>
              <input
                type="range"
                min={-380}
                max={380}
                value={state.elementOffsets?.insetPhoto?.dx || 0}
                onChange={(e) =>
                  onUpdateState({
                    elementOffsets: {
                      ...(state.elementOffsets || {}),
                      insetPhoto: {
                        dx: Number(e.target.value),
                        dy: state.elementOffsets?.insetPhoto?.dy || 0,
                      },
                    },
                  })
                }
                className="w-full cursor-pointer"
              />
            </div>
            <div className="bg-panel border border-hairline rounded-lg px-2 py-1.5">
              <div className="flex justify-between text-[10px] text-inkMuted bn-text">
                <span>উপর-নিচ (Y)</span>
                <span className="font-mono text-inkLight">
                  {state.elementOffsets?.insetPhoto?.dy || 0}px
                </span>
              </div>
              <input
                type="range"
                min={-420}
                max={420}
                value={state.elementOffsets?.insetPhoto?.dy || 0}
                onChange={(e) =>
                  onUpdateState({
                    elementOffsets: {
                      ...(state.elementOffsets || {}),
                      insetPhoto: {
                        dx: state.elementOffsets?.insetPhoto?.dx || 0,
                        dy: Number(e.target.value),
                      },
                    },
                  })
                }
                className="w-full cursor-pointer"
              />
            </div>
          </div>
        </div>

        {/* Footer CTA */}
        <div className="rounded-xl bg-desk border border-hairline p-3.5 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="flex items-center gap-1.5 text-xs sm:text-[13px] font-semibold text-inkLight bn-text">
              <svg
                className="w-4 h-4 text-[#10D96B]"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
              </svg>
              <span>বিস্তারিত কমেন্টে (Footer CTA)</span>
            </span>
            <div className="flex items-center gap-3">
              <label className="inline-flex items-center gap-1.5 text-xs text-inkMuted cursor-pointer bn-text">
                <input
                  type="checkbox"
                  checked={state.footerCtaShowBox}
                  onChange={(e) => onUpdateFooterCtaShowBox(e.target.checked)}
                  className="w-3.5 h-3.5 accent-[#F1F0EC] cursor-pointer"
                />
                <span>বক্স</span>
              </label>
              <label className="inline-flex items-center gap-1.5 text-xs text-inkLight cursor-pointer bn-text">
                <input
                  type="checkbox"
                  checked={state.showFooterCta}
                  onChange={(e) => onUpdateState({ showFooterCta: e.target.checked })}
                  className="w-3.5 h-3.5 accent-[#34B37A] cursor-pointer"
                />
                <span>দেখান</span>
              </label>
            </div>
          </div>
          <input
            type="text"
            value={state.footerCta}
            onChange={(e) => onUpdateState({ footerCta: e.target.value })}
            placeholder="বিস্তারিত কমেন্টে"
            className="w-full rounded-xl bg-panel border border-hairline px-3 py-2 text-xs sm:text-[13px] text-inkLight outline-none bn-text"
          />
          <div className="flex items-center justify-between">
            <span className="text-xs text-inkMuted bn-text">যেকোনো জায়গায় সরাতে:</span>
            <button
              type="button"
              onClick={() => onSwitchTab('layout')}
              className="text-xs font-semibold text-[#8CE6B8] hover:underline cursor-pointer bn-text"
            >
              লেআউট ট্যাবে যান →
            </button>
          </div>
        </div>

        {/* Stylish QR Code Designer */}
        <div className="rounded-xl bg-desk border border-hairline p-3.5 space-y-3">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-2 text-xs sm:text-[13px] font-bold text-inkLight bn-text">
              <svg
                className="w-4 h-4 text-[#00B8FF]"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <rect x="3" y="3" width="7" height="7" />
                <rect x="14" y="3" width="7" height="7" />
                <rect x="3" y="14" width="7" height="7" />
                <path d="M14 14h3v3h-3zM18 18h3v3h-3zM14 20h2" />
              </svg>
              <span>স্টাইলিশ QR কোড</span>
            </span>
            <label className="inline-flex items-center gap-1.5 text-xs text-inkLight cursor-pointer bn-text">
              <input
                type="checkbox"
                checked={state.showQr}
                onChange={(e) => onUpdateState({ showQr: e.target.checked })}
                className="w-4 h-4 accent-[#34B37A] cursor-pointer"
              />
              <span>দেখান</span>
            </label>
          </div>

          <div
            className={`space-y-2.5 ${
              !state.showQr ? 'opacity-40 pointer-events-none' : ''
            }`}
          >
            <input
              type="url"
              value={state.qrUrl}
              onChange={(e) => onUpdateState({ qrUrl: e.target.value })}
              placeholder="https://elakalens.com/news/..."
              className="w-full rounded-xl bg-panel border border-hairline px-3 py-2 text-xs text-inkLight font-mono outline-none"
            />
            <div className="grid grid-cols-4 gap-1.5">
              {(
                [
                  { id: 'rounded', label: 'রাউন্ডেড' },
                  { id: 'dots', label: 'ডটস' },
                  { id: 'diamond', label: 'ডায়মন্ড' },
                  { id: 'classic', label: 'ক্লাসিক' },
                ] as Array<{ id: QrStyle; label: string }>
              ).map((q) => (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => onUpdateState({ qrStyle: q.id })}
                  className={
                    state.qrStyle === q.id
                      ? 'flex flex-col items-center gap-1 py-2 rounded-xl border border-[#F1F0EC] bg-elevated text-[11px] font-semibold text-inkLight cursor-pointer bn-text'
                      : 'flex flex-col items-center gap-1 py-2 rounded-xl border border-hairline bg-panel text-[11px] text-inkMuted cursor-pointer bn-text'
                  }
                >
                  {q.id === 'rounded' && (
                    <svg className="w-4 h-4" viewBox="0 0 16 16" fill="currentColor">
                      <rect x="2" y="2" width="5" height="5" rx="1.5" />
                      <rect x="9" y="2" width="5" height="5" rx="1.5" />
                      <rect x="2" y="9" width="5" height="5" rx="1.5" />
                      <rect x="9" y="9" width="5" height="5" rx="1.5" />
                    </svg>
                  )}
                  {q.id === 'dots' && (
                    <svg className="w-4 h-4" viewBox="0 0 16 16" fill="currentColor">
                      <circle cx="4.5" cy="4.5" r="2.3" />
                      <circle cx="11.5" cy="4.5" r="2.3" />
                      <circle cx="4.5" cy="11.5" r="2.3" />
                      <circle cx="11.5" cy="11.5" r="2.3" />
                    </svg>
                  )}
                  {q.id === 'diamond' && (
                    <svg className="w-4 h-4" viewBox="0 0 16 16" fill="currentColor">
                      <polygon points="4.5,2 7,4.5 4.5,7 2,4.5" />
                      <polygon points="11.5,2 14,4.5 11.5,7 9,4.5" />
                      <polygon points="4.5,9 7,11.5 4.5,14 2,11.5" />
                      <polygon points="11.5,9 14,11.5 11.5,14 9,11.5" />
                    </svg>
                  )}
                  {q.id === 'classic' && (
                    <svg className="w-4 h-4" viewBox="0 0 16 16" fill="currentColor">
                      <rect x="2" y="2" width="5" height="5" />
                      <rect x="9" y="2" width="5" height="5" />
                      <rect x="2" y="9" width="5" height="5" />
                      <rect x="9" y="9" width="5" height="5" />
                    </svg>
                  )}
                  <span>{q.label}</span>
                </button>
              ))}
            </div>

            <div className="grid grid-cols-4 gap-1.5">
              {(
                [
                  { id: 'scan_pill', label: 'স্ক্যান ব্যাজ' },
                  { id: 'clean', label: 'ক্লিন' },
                  { id: 'corners', label: 'কর্নার' },
                  { id: 'branded', label: 'ব্র্যান্ডেড' },
                ] as Array<{ id: QrFrame; label: string }>
              ).map((fr) => (
                <button
                  key={fr.id}
                  type="button"
                  onClick={() => onUpdateState({ qrFrame: fr.id })}
                  className={
                    state.qrFrame === fr.id
                      ? 'py-1.5 rounded-xl border border-[#F1F0EC] bg-elevated text-[11px] font-semibold text-inkLight cursor-pointer bn-text'
                      : 'py-1.5 rounded-xl border border-hairline bg-panel text-[11px] text-inkMuted cursor-pointer bn-text'
                  }
                >
                  {fr.label}
                </button>
              ))}
            </div>

            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-1.5">
                {(
                  [
                    { id: 'elakalens', label: 'এলাকালেন্স' },
                    { id: 'ink', label: 'কালো' },
                    { id: 'theme', label: 'থিম' },
                    { id: 'dark', label: 'ডার্ক' },
                  ] as Array<{ id: QrColorMode; label: string }>
                ).map((cm) => (
                  <button
                    key={cm.id}
                    type="button"
                    onClick={() => onUpdateState({ qrColorMode: cm.id })}
                    className={
                      state.qrColorMode === cm.id
                        ? 'px-2.5 py-1 rounded-lg text-xs border border-[#F1F0EC] bg-elevated text-inkLight cursor-pointer bn-text'
                        : 'px-2.5 py-1 rounded-lg text-xs border border-hairline bg-panel text-inkMuted cursor-pointer bn-text'
                    }
                  >
                    {cm.label}
                  </button>
                ))}
              </div>
              <input
                type="color"
                value={state.qrCustomColor}
                onChange={(e) =>
                  onUpdateState({ qrColorMode: 'custom', qrCustomColor: e.target.value })
                }
                className="w-6 h-6 rounded border-0 bg-transparent cursor-pointer"
                title="কাস্টম QR রঙ"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs text-inkMuted mb-1 bn-text">
                <span>QR সাইজ</span>
                <span className="font-mono font-semibold text-inkLight">{state.qrSize}px</span>
              </div>
              <input
                type="range"
                min={68}
                max={112}
                value={state.qrSize}
                onChange={(e) => onUpdateState({ qrSize: Number(e.target.value) })}
                className="w-full cursor-pointer"
              />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
