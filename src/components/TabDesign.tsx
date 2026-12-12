import React, { useMemo, useState } from 'react';
import { CUSTOM_LAYOUT_BOXES, FONT_LIBRARY, PALETTES, TEMPLATES } from '../constants/library';
import {
  getCategoryCounts,
  NEWSROOM_CATEGORIES,
  TEMPLATE_CATALOG,
} from '../constants/templateCatalog';
import { getAllFonts, getTextElementStyle } from '../utils/canvasHelpers';
import { CustomBoxThumbIcon, TemplateThumbIcon } from './StudioIcons';
import { StyleColorControl, StyleFontPicker, StyleScaleSlider } from './StyleControls';
import { TemplateMiniPreview } from './TemplateMiniPreview';
import type {
  CardAlignOverride,
  CatalogTemplatePreset,
  CornerFrameColor,
  CornerFrameScope,
  CornerFrameStyle,
  FontFilter,
  HighlightStyle,
  NewsroomCategoryId,
  StudioState,
  TabId,
  TemplateFilter,
  TextAlign,
  TextElementKey,
} from '../types/studio';

interface TabDesignProps {
  state: StudioState;
  activeCatalogPresetId?: string | null;
  onUpdateState: (patch: Partial<StudioState>) => void;
  onApplyCatalogPreset?: (preset: CatalogTemplatePreset) => void;
  onSelectPalette: (paletteId: string) => void;
  onApplyCustomLayoutBox: (boxId: string) => void;
  onSwitchTab: (tab: TabId) => void;
  onDesignFontTargetChange: (target: TextElementKey | 'all') => void;
  onSelectFont: (fontId: string) => void;
  onAddCustomGoogleFont: (rawInput: string, lang: 'bn' | 'en') => void;
  onUploadLocalFont: (file: File, lang: 'bn' | 'en') => void;
  onTypographySizeChange: (size: number) => void;
  onStepSelectedDesignFontSize: (delta: number) => void;
  onToggleDesignTargetBold: () => void;
  onToggleDesignTargetItalic: () => void;
}

export const TabDesign: React.FC<TabDesignProps> = ({
  state,
  activeCatalogPresetId,
  onUpdateState,
  onApplyCatalogPreset,
  onSelectPalette,
  onApplyCustomLayoutBox,
  onSwitchTab,
  onDesignFontTargetChange,
  onSelectFont,
  onAddCustomGoogleFont,
  onUploadLocalFont,
  onTypographySizeChange,
  onStepSelectedDesignFontSize,
  onToggleDesignTargetBold,
  onToggleDesignTargetItalic,
}) => {
  const [newFontName, setNewFontName] = useState('');
  const [newFontLang, setNewFontLang] = useState<'bn' | 'en'>('bn');
  const [showCatalogMode, setShowCatalogMode] = useState(false);
  const [catalogCategory, setCatalogCategory] = useState<NewsroomCategoryId>('all');
  const [catalogSearch, setCatalogSearch] = useState('');

  const categoryCounts = useMemo(() => getCategoryCounts(), []);

  const filteredCatalog = useMemo(() => {
    const q = catalogSearch.trim().toLowerCase();
    return TEMPLATE_CATALOG.filter((item) => {
      if (catalogCategory !== 'all' && item.category !== catalogCategory) return false;
      if (!q) return true;
      return (
        item.nameBn.toLowerCase().includes(q) ||
        item.nameEn.toLowerCase().includes(q) ||
        item.styleTag.toLowerCase().includes(q) ||
        item.palette.name.toLowerCase().includes(q)
      );
    });
  }, [catalogCategory, catalogSearch]);

  const filteredTemplates = TEMPLATES.filter((t) => {
    if (state.templateFilter === 'newsroom') return Boolean(t.isNewsroom);
    if (state.templateFilter === 'new') return Boolean(t.isNew);
    if (state.templateFilter === 'classic') return !t.isNew && !t.isNewsroom;
    return true;
  });

  const activeTemplateMeta = TEMPLATES.find((t) => t.id === state.template);
  const activeCatalogMeta = activeCatalogPresetId
    ? TEMPLATE_CATALOG.find((p) => p.id === activeCatalogPresetId)
    : undefined;

  const allFonts = getAllFonts(state);
  const filteredFonts = allFonts.filter((f) => {
    if (state.fontFilter === 'bn') return f.lang === 'bn';
    if (state.fontFilter === 'en') return f.lang === 'en';
    if (state.fontFilter === 'custom') {
      return state.customFonts.some((cf) => cf.id === f.id);
    }
    return true;
  });

  const targetKey: TextElementKey =
    state.designFontTarget === 'all' ? 'headline' : state.designFontTarget || 'headline';
  const targetStyle = getTextElementStyle(state, targetKey);
  const activeFontId = targetStyle.fontId || state.fontId;
  const targetFontSize = Number(targetStyle.size) || 58;

  const bnFonts = FONT_LIBRARY.filter((f) => f.lang === 'bn').concat(state.customFonts || []);
  const hasStyleOverride =
    Boolean(state.headlineFontOverride) ||
    (Number(state.headlineSizeScale) || 1) !== 1 ||
    Boolean(state.headlineColorOverride) ||
    Boolean(state.highlightColorOverride) ||
    Boolean(state.subheadFontOverride) ||
    (Number(state.subheadSizeScale) || 1) !== 1 ||
    Boolean(state.subheadColorOverride);

  return (
    <div className="space-y-4">
      {/* 2A. 41 EDITORIAL TEMPLATES */}
      <section className="rounded-2xl bg-panel border border-hairline p-4 sm:p-5 space-y-3">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <h2 className="flex items-center gap-2 text-sm font-bold text-inkLight bn-text">
            <svg
              className="w-4 h-4 text-[#00B8FF]"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <rect x="3" y="3" width="7" height="7" />
              <rect x="14" y="3" width="7" height="7" />
              <rect x="14" y="14" width="7" height="7" />
              <rect x="3" y="14" width="7" height="7" />
            </svg>
            <span>এডিটোরিয়াল টেমপ্লেট ({TEMPLATES.length} ইঞ্জিন · {TEMPLATE_CATALOG.length} প্রিসেট)</span>
          </h2>
          <span className="text-xs px-2.5 py-1 rounded-lg bg-elevated text-[#7DD3FC] border border-hairline font-semibold bn-text">
            {activeCatalogMeta?.nameBn || activeTemplateMeta?.nameBn || 'প্রিন্ট এডিটোরিয়াল'}
          </span>
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          <button
            type="button"
            onClick={() => setShowCatalogMode(true)}
            className={
              showCatalogMode
                ? 'px-2.5 py-1 rounded-lg text-xs font-semibold bg-[#0E8A8D] text-white cursor-pointer bn-text'
                : 'px-2.5 py-1 rounded-lg text-xs font-medium bg-desk text-editorialTeal border border-editorialTeal/40 cursor-pointer bn-text'
            }
          >
            ক্যাটালগ ({TEMPLATE_CATALOG.length})
          </button>
          {(
            [
              { id: 'all', label: `সব (${TEMPLATES.length})` },
              { id: 'newsroom', label: '★ নিউজরুম ১২' },
              { id: 'new', label: '✦ নতুন ২৮টি প্রো' },
              { id: 'classic', label: 'ক্লাসিক' },
            ] as Array<{ id: TemplateFilter; label: string }>
          ).map((f) => {
            const active = !showCatalogMode && state.templateFilter === f.id;
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => {
                  setShowCatalogMode(false);
                  onUpdateState({ templateFilter: f.id });
                }}
                className={
                  active
                    ? 'px-2.5 py-1 rounded-lg text-xs font-semibold bg-[#16181D] text-[#F7F5F0] dark:bg-[#F1EFEA] dark:text-[#141619] cursor-pointer bn-text'
                    : f.id === 'newsroom'
                      ? 'px-2.5 py-1 rounded-lg text-xs font-medium bg-desk text-[#7DD3FC] border border-[#00B8FF]/40 cursor-pointer bn-text'
                      : f.id === 'new'
                        ? 'px-2.5 py-1 rounded-lg text-xs font-medium bg-desk text-[#8CE6B8] border border-[#34B37A]/40 cursor-pointer bn-text'
                        : 'px-2.5 py-1 rounded-lg text-xs font-medium bg-desk text-inkMuted cursor-pointer bn-text'
                }
              >
                {f.label}
              </button>
            );
          })}
        </div>

        {showCatalogMode ? (
          <div className="space-y-2.5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <select
                value={catalogCategory}
                onChange={(e) => setCatalogCategory(e.target.value as NewsroomCategoryId)}
                className="rounded-xl bg-desk border border-hairline px-2.5 py-1.5 text-xs font-semibold text-inkLight outline-none focus:border-editorialTeal bn-text"
              >
                {NEWSROOM_CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.labelBn} ({categoryCounts[c.id] || 0})
                  </option>
                ))}
              </select>
              <input
                type="text"
                value={catalogSearch}
                onChange={(e) => setCatalogSearch(e.target.value)}
                placeholder="প্রিসেট খুঁজুন..."
                className="rounded-xl bg-desk border border-hairline px-2.5 py-1.5 text-xs text-inkLight outline-none focus:border-editorialTeal bn-text"
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5 max-h-[420px] overflow-y-auto pr-1">
              {filteredCatalog.map((preset) => {
                const active = activeCatalogPresetId === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() =>
                      onApplyCatalogPreset
                        ? onApplyCatalogPreset(preset)
                        : onUpdateState({ template: preset.baseRendererId, designVariant: null })
                    }
                    className={`flex flex-col text-left p-2 rounded-xl border transition cursor-pointer ${
                      active
                        ? 'border-editorialTeal bg-elevated shadow-sm'
                        : 'border-hairline bg-desk hover:bg-elevated/70'
                    }`}
                  >
                    <TemplateMiniPreview preset={preset} compact />
                    <div className="min-w-0 w-full mt-2 px-0.5">
                      <div className="flex items-center justify-between gap-1">
                        <span
                          className={`text-[11.5px] font-bold truncate bn-text ${
                            active ? 'text-editorialTeal' : 'text-inkLight'
                          }`}
                        >
                          {preset.nameBn}
                        </span>
                        <span className="text-[9.5px] font-mono tabular-nums text-inkMuted shrink-0">
                          {preset.aspectRatio}
                        </span>
                      </div>
                      <div className="text-[10px] text-inkMuted mt-0.5 truncate bn-text">
                        {preset.styleTag} · {preset.palette.name}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-2 max-h-[340px] overflow-y-auto pr-1">
            {filteredTemplates.map((t) => {
              const active = t.id === state.template;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => onUpdateState({ template: t.id, designVariant: null })}
                  className={`flex items-start gap-2 text-left p-2.5 rounded-xl border transition cursor-pointer ${
                    active
                      ? 'border-[#00B8FF] bg-elevated shadow-sm'
                      : 'border-hairline bg-desk hover:bg-elevated/70'
                  }`}
                >
                  {(t.isNew || t.isNewsroom) && (
                    <div className={`mt-0.5 ${active ? 'text-[#7DD3FC]' : 'text-inkMuted'}`}>
                      <TemplateThumbIcon id={t.id} />
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1">
                      <span
                        className={`text-xs font-bold ${
                          active ? 'text-[#7DD3FC]' : 'text-inkLight'
                        } truncate bn-text`}
                      >
                        {t.nameBn}
                      </span>
                      {t.isNewsroom && (
                        <span className="text-[9px] px-1 rounded bg-[#00B8FF]/20 text-[#7DD3FC] font-bold shrink-0">
                          PRO
                        </span>
                      )}
                      {t.isNew && (
                        <span className="text-[9px] px-1 rounded bg-[#10D96B]/20 text-[#8CE6B8] font-bold shrink-0">
                          NEW
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] text-inkMuted mt-0.5 line-clamp-1 bn-text">
                      {t.descBn}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}

        {state.template === 'custom_builder' && (
          <div className="pt-3 border-t border-hairline space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-[#7DD3FC] bn-text">
                ✦ কাস্টম লেআউট বক্স অপশন
              </span>
              <button
                type="button"
                onClick={() => onSwitchTab('layout')}
                className="text-xs font-semibold text-[#8CE6B8] hover:underline cursor-pointer bn-text"
              >
                সব কন্ট্রোল ও পজিশন →
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {CUSTOM_LAYOUT_BOXES.map((box) => {
                const active =
                  state.template === 'custom_builder' &&
                  state.activeCustomBoxId === box.id &&
                  !state.activePresetId;
                return (
                  <button
                    key={box.id}
                    type="button"
                    onClick={() => onApplyCustomLayoutBox(box.id)}
                    className={`flex items-start gap-2.5 text-left p-2.5 rounded-xl border transition cursor-pointer ${
                      active
                        ? 'border-[#00B8FF] bg-elevated shadow-sm text-inkLight'
                        : 'border-hairline bg-desk hover:bg-elevated/70 text-inkMuted hover:text-inkLight'
                    }`}
                  >
                    <div className={`mt-0.5 ${active ? 'text-[#7DD3FC]' : 'text-inkMuted'}`}>
                      <CustomBoxThumbIcon id={box.id} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div
                        className={`text-xs font-bold ${
                          active ? 'text-[#7DD3FC]' : 'text-inkLight'
                        } truncate bn-text`}
                      >
                        {box.nameBn}
                      </div>
                      <div className="text-[10.5px] text-inkMuted mt-0.5 line-clamp-1 bn-text">
                        {box.descBn}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Pro Template Master Overrides: Clean BG + Global Card Alignment */}
        <div className="pt-3 border-t border-hairline space-y-2.5">
          <label className="flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl bg-desk border border-[#00B8FF]/35 cursor-pointer">
            <div className="min-w-0">
              <div className="text-xs font-bold text-[#7DD3FC] bn-text">
                ক্লিন ব্যাকগ্রাউন্ড মোড (প্রো টেমপ্লেট রঙ কন্ট্রোল)
              </div>
              <div className="text-[10.5px] text-inkMuted bn-text">
                চালু করলে প্রো কার্ডের হার্ডকোডেড গ্রেডিয়েন্ট বাদ দিয়ে আপনার নিজের ব্যাকগ্রাউন্ড ও টেক্সট রঙ ব্যবহার করবে
              </div>
            </div>
            <input
              type="checkbox"
              checked={Boolean(state.proCleanBgMode)}
              onChange={(e) => onUpdateState({ proCleanBgMode: e.target.checked })}
              className="w-4 h-4 accent-[#00B8FF] shrink-0 cursor-pointer"
            />
          </label>

          <div className="rounded-xl bg-desk border border-hairline p-2.5 space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold text-inkLight bn-text">
                সব টেমপ্লেটের অ্যালাইনমেন্ট ওভাররাইড
              </span>
              <span className="text-[10px] text-inkMuted bn-text">প্রো কার্ডের লকড অ্যালাইন বদলান</span>
            </div>
            <div className="grid grid-cols-4 gap-1.5">
              {(
                [
                  { id: 'auto', label: 'অটো' },
                  { id: 'left', label: 'বামে' },
                  { id: 'center', label: 'মাঝে' },
                  { id: 'right', label: 'ডানে' },
                ] as Array<{ id: CardAlignOverride; label: string }>
              ).map((ov) => (
                <button
                  key={ov.id}
                  type="button"
                  onClick={() => onUpdateState({ cardAlignOverride: ov.id })}
                  className={
                    (state.cardAlignOverride || 'auto') === ov.id
                      ? 'py-1.5 rounded-lg border border-[#F1F0EC] bg-elevated text-[11px] font-bold text-inkLight cursor-pointer bn-text'
                      : 'py-1.5 rounded-lg border border-hairline bg-panel text-[11px] text-inkMuted hover:text-inkLight cursor-pointer bn-text'
                  }
                >
                  {ov.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 2B. 12 HUMANIZED NEWSROOM PALETTES + MANUAL COLORS */}
      <section className="rounded-2xl bg-panel border border-hairline p-4 sm:p-5 space-y-3">
        <h2 className="flex items-center gap-2 text-sm font-bold text-inkLight bn-text">
          <svg
            className="w-4 h-4 text-[#F2C94C]"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <circle cx="12" cy="12" r="10" />
            <path d="M12 2a7 7 0 0 0 0 14 2 2 0 0 1 2 2v2a2 2 0 0 0 2 2" />
          </svg>
          <span>১২টি হিউম্যানাইজড কালার প্যালেট</span>
        </h2>

        <div className="grid grid-cols-2 gap-2 max-h-[250px] overflow-y-auto pr-1">
          {PALETTES.map((p) => {
            const active = p.id === state.paletteId;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => onSelectPalette(p.id)}
                className={`flex items-center justify-between gap-2 p-2.5 rounded-xl border transition cursor-pointer ${
                  active
                    ? 'border-[#F1F0EC] bg-elevated'
                    : 'border-hairline bg-desk hover:bg-elevated/70'
                }`}
              >
                <span className="text-xs font-semibold text-inkLight truncate bn-text">
                  {p.name}
                </span>
                <span className="flex items-center gap-1 shrink-0">
                  <span
                    className="w-3.5 h-3.5 rounded-full border border-white/25"
                    style={{ backgroundColor: p.bg }}
                  />
                  <span
                    className="w-3.5 h-3.5 rounded-full border border-white/25"
                    style={{ backgroundColor: p.accent }}
                  />
                  <span
                    className="w-3.5 h-3.5 rounded-full border border-white/25"
                    style={{ backgroundColor: p.highlight }}
                  />
                </span>
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-4 gap-2 pt-2.5 border-t border-hairline">
          <label className="flex flex-col items-center gap-1.5 p-2 rounded-xl bg-desk border border-hairline cursor-pointer">
            <input
              type="color"
              value={state.bgColor}
              onChange={(e) => onUpdateState({ bgColor: e.target.value })}
              className="w-8 h-6 rounded bg-transparent border-0 cursor-pointer"
            />
            <span className="text-[11px] text-inkMuted bn-text">ব্যাকগ্রাউন্ড</span>
          </label>
          <label className="flex flex-col items-center gap-1.5 p-2 rounded-xl bg-desk border border-hairline cursor-pointer">
            <input
              type="color"
              value={state.textColor}
              onChange={(e) => onUpdateState({ textColor: e.target.value })}
              className="w-8 h-6 rounded bg-transparent border-0 cursor-pointer"
            />
            <span className="text-[11px] text-inkMuted bn-text">শিরোনাম</span>
          </label>
          <label className="flex flex-col items-center gap-1.5 p-2 rounded-xl bg-desk border border-hairline cursor-pointer">
            <input
              type="color"
              value={state.accentColor}
              onChange={(e) => onUpdateState({ accentColor: e.target.value })}
              className="w-8 h-6 rounded bg-transparent border-0 cursor-pointer"
            />
            <span className="text-[11px] text-inkMuted bn-text">অ্যাকসেন্ট</span>
          </label>
          <label className="flex flex-col items-center gap-1.5 p-2 rounded-xl bg-desk border border-hairline cursor-pointer">
            <input
              type="color"
              value={state.highlightColor}
              onChange={(e) => onUpdateState({ highlightColor: e.target.value })}
              className="w-8 h-6 rounded bg-transparent border-0 cursor-pointer"
            />
            <span className="text-[11px] text-inkMuted bn-text">হাইলাইট</span>
          </label>
        </div>

        <div className="bg-desk border border-hairline rounded-xl p-3">
          <div className="flex justify-between text-xs text-inkMuted mb-1.5 bn-text">
            <span>পেপার গ্রেইন টেক্সচার (Print Feel)</span>
            <span className="font-mono font-semibold text-inkLight">{state.paperGrain}%</span>
          </div>
          <input
            type="range"
            min={0}
            max={100}
            value={state.paperGrain}
            onChange={(e) => onUpdateState({ paperGrain: Number(e.target.value) })}
            className="w-full cursor-pointer"
          />
        </div>
      </section>

      {/* 2C. FOUR-CORNER FRAME MARKS */}
      <section className="rounded-2xl bg-panel border border-hairline p-4 sm:p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-sm font-bold text-inkLight bn-text">
            <svg
              className="w-4 h-4 text-[#10D96B]"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3" />
            </svg>
            <span>চার কোণার বক্স / ফ্রেম মার্ক</span>
          </h2>
          <input
            type="checkbox"
            checked={state.cornerFrameEnabled}
            onChange={(e) => onUpdateState({ cornerFrameEnabled: e.target.checked })}
            className="w-4 h-4 accent-[#34B37A] cursor-pointer"
          />
        </div>

        <div
          className={`space-y-2.5 ${
            !state.cornerFrameEnabled ? 'opacity-40 pointer-events-none' : ''
          }`}
        >
          <div className="grid grid-cols-4 gap-1.5">
            {(
              [
                { id: 'viewfinder', label: 'ভিউফাইন্ডার' },
                { id: 'corner_boxes', label: '৪ কোণা বক্স' },
                { id: 'double_frame', label: 'ডাবল ফ্রেম' },
                { id: 'press_mark', label: 'প্রেস মার্ক' },
              ] as Array<{ id: CornerFrameStyle; label: string }>
            ).map((cf) => (
              <button
                key={cf.id}
                type="button"
                onClick={() => onUpdateState({ cornerFrameStyle: cf.id })}
                className={
                  state.cornerFrameStyle === cf.id
                    ? 'flex flex-col items-center gap-1 py-2 rounded-xl border border-[#F1F0EC] bg-elevated text-[11px] font-semibold text-inkLight cursor-pointer bn-text'
                    : 'flex flex-col items-center gap-1 py-2 rounded-xl border border-hairline bg-desk text-[11px] text-inkMuted cursor-pointer bn-text'
                }
              >
                {cf.id === 'viewfinder' && (
                  <svg className="w-4 h-4" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6">
                    <path d="M5 2H2v3M11 2h3v3M5 14H2v-3M11 14h3v-3" />
                  </svg>
                )}
                {cf.id === 'corner_boxes' && (
                  <svg className="w-4 h-4" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
                    <rect x="2" y="2" width="3.5" height="3.5" />
                    <rect x="10.5" y="2" width="3.5" height="3.5" />
                    <rect x="2" y="10.5" width="3.5" height="3.5" />
                    <rect x="10.5" y="10.5" width="3.5" height="3.5" />
                  </svg>
                )}
                {cf.id === 'double_frame' && (
                  <svg className="w-4 h-4" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.3">
                    <rect x="2" y="2" width="12" height="12" />
                    <rect x="4.5" y="4.5" width="7" height="7" />
                  </svg>
                )}
                {cf.id === 'press_mark' && (
                  <svg className="w-4 h-4" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
                    <path d="M5 2H2v3M11 2h3v3M5 14H2v-3M11 14h3v-3" />
                    <circle cx="4.5" cy="4.5" r="1" fill="currentColor" />
                    <circle cx="11.5" cy="4.5" r="1" fill="currentColor" />
                  </svg>
                )}
                <span>{cf.label}</span>
              </button>
            ))}
          </div>

          <div className="grid grid-cols-3 gap-1.5">
            {(
              [
                { id: 'full_card', label: 'পুরো কার্ড' },
                { id: 'deck', label: 'নিউজ অংশ' },
                { id: 'photo', label: 'শুধু ছবি' },
              ] as Array<{ id: CornerFrameScope; label: string }>
            ).map((sc) => (
              <button
                key={sc.id}
                type="button"
                onClick={() => onUpdateState({ cornerFrameScope: sc.id })}
                className={
                  state.cornerFrameScope === sc.id
                    ? 'py-1.5 rounded-xl border border-[#F1F0EC] bg-elevated text-xs font-semibold text-inkLight cursor-pointer bn-text'
                    : 'py-1.5 rounded-xl border border-hairline bg-desk text-xs text-inkMuted cursor-pointer bn-text'
                }
              >
                {sc.label}
              </button>
            ))}
          </div>

          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-1.5">
              {(
                [
                  { id: 'auto', label: 'অটো' },
                  { id: 'accent', label: 'অ্যাকসেন্ট' },
                  { id: 'elakalens', label: 'সায়ান' },
                ] as Array<{ id: CornerFrameColor; label: string }>
              ).map((col) => (
                <button
                  key={col.id}
                  type="button"
                  onClick={() => onUpdateState({ cornerFrameColor: col.id })}
                  className={
                    state.cornerFrameColor === col.id
                      ? 'px-2.5 py-1 rounded-lg text-xs border border-[#F1F0EC] bg-elevated text-inkLight cursor-pointer bn-text'
                      : 'px-2.5 py-1 rounded-lg text-xs border border-hairline bg-desk text-inkMuted cursor-pointer bn-text'
                  }
                >
                  {col.label}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-inkMuted bn-text">দূরত্ব:</span>
              <input
                type="range"
                min={10}
                max={42}
                value={state.cornerFrameInset}
                onChange={(e) => onUpdateState({ cornerFrameInset: Number(e.target.value) })}
                className="w-20 cursor-pointer"
              />
              <span className="text-xs font-mono font-semibold text-inkLight">
                {state.cornerFrameInset}px
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 2C2. HEADLINE / SUBHEAD FONT & STYLE OVERRIDES */}
      <section className="rounded-2xl bg-panel border border-[#34B37A]/40 p-4 sm:p-5 space-y-3.5">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <h2 className="flex items-center gap-2 text-sm font-bold text-inkLight bn-text">
            <svg
              className="w-4 h-4 text-[#34B37A]"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M12 20h9" />
              <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
            </svg>
            <span>শিরোনামের ফন্ট ও স্টাইল</span>
          </h2>
          {hasStyleOverride && (
            <button
              type="button"
              onClick={() =>
                onUpdateState({
                  headlineFontOverride: null,
                  headlineSizeScale: 1,
                  headlineColorOverride: null,
                  highlightColorOverride: null,
                  subheadFontOverride: null,
                  subheadSizeScale: 1,
                  subheadColorOverride: null,
                })
              }
              className="px-2.5 py-1 rounded-lg text-[11px] font-semibold border border-hairline bg-desk text-inkMuted hover:text-inkLight cursor-pointer bn-text"
            >
              সব ডিফল্টে ফিরুন
            </button>
          )}
        </div>
        <p className="text-[11.5px] text-inkMuted bn-text">
          নিজের মতো করে শিরোনাম সাজান — টেমপ্লেট বদলালেও আপনার পছন্দ থাকবে, ডিফল্ট দিলে ডিজাইনের
          নিজের স্টাইল ফিরবে।
        </p>

        <StyleFontPicker
          label="শিরোনামের ফন্ট"
          value={state.headlineFontOverride}
          defaultLabel="টেমপ্লেটের নিজের ফন্ট"
          fonts={bnFonts}
          onChange={(fontId) => onUpdateState({ headlineFontOverride: fontId })}
        />
        <StyleScaleSlider
          label="শিরোনামের আকার"
          value={state.headlineSizeScale}
          minPct={80}
          maxPct={130}
          onChange={(scale) => onUpdateState({ headlineSizeScale: scale })}
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <StyleColorControl
            label="শিরোনামের রঙ"
            value={state.headlineColorOverride}
            onChange={(color) => onUpdateState({ headlineColorOverride: color })}
          />
          <StyleColorControl
            label="হাইলাইট শব্দের রঙ"
            value={state.highlightColorOverride}
            onChange={(color) => onUpdateState({ highlightColorOverride: color })}
          />
        </div>

        <div className="pt-3 border-t border-hairline space-y-3.5">
          <span className="block text-xs font-bold text-inkLight bn-text">উপ-শিরোনাম</span>
          <StyleFontPicker
            label="উপ-শিরোনামের ফন্ট"
            value={state.subheadFontOverride}
            defaultLabel="টেমপ্লেটের নিজের ফন্ট"
            fonts={bnFonts}
            onChange={(fontId) => onUpdateState({ subheadFontOverride: fontId })}
          />
          <StyleScaleSlider
            label="উপ-শিরোনামের আকার"
            value={state.subheadSizeScale}
            minPct={70}
            maxPct={150}
            onChange={(scale) => onUpdateState({ subheadSizeScale: scale })}
          />
          <StyleColorControl
            label="উপ-শিরোনামের রঙ"
            value={state.subheadColorOverride}
            onChange={(color) => onUpdateState({ subheadColorOverride: color })}
          />
        </div>
      </section>

      {/* 2D. TYPOGRAPHY STUDIO */}
      <section className="rounded-2xl bg-panel border border-hairline p-4 sm:p-5 space-y-3">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <h2 className="flex items-center gap-2 text-sm font-bold text-inkLight bn-text">
            <svg
              className="w-4 h-4 text-[#00B8FF]"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M4 20h16" />
              <path d="M6 16l6-12 6 12" />
              <path d="M8 12h8" />
            </svg>
            <span>ফন্ট ও টাইপোগ্রাফি স্টুডিও</span>
          </h2>
          <div className="flex gap-1.5">
            {(
              [
                { id: 'bn', label: 'বাংলা' },
                { id: 'en', label: 'English' },
                { id: 'custom', label: 'কাস্টম' },
                { id: 'all', label: 'সব' },
              ] as Array<{ id: FontFilter; label: string }>
            ).map((ff) => (
              <button
                key={ff.id}
                type="button"
                onClick={() => onUpdateState({ fontFilter: ff.id })}
                className={
                  state.fontFilter === ff.id
                    ? 'px-2.5 py-1 rounded-lg text-xs font-semibold bg-[#16181D] text-[#F7F5F0] dark:bg-[#F1EFEA] dark:text-[#141619] cursor-pointer bn-text'
                    : 'px-2.5 py-1 rounded-lg text-xs font-medium bg-desk text-inkMuted cursor-pointer bn-text'
                }
              >
                {ff.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-desk border border-hairline">
          <span className="text-xs font-semibold text-inkMuted shrink-0 bn-text">
            কোন লেখায় ফন্ট বসবে:
          </span>
          <select
            value={state.designFontTarget}
            onChange={(e) => onDesignFontTargetChange(e.target.value as TextElementKey | 'all')}
            className="flex-1 rounded-lg bg-panel border border-hairline px-2.5 py-1.5 text-xs font-semibold text-inkLight outline-none bn-text"
          >
            <option value="headline">মূল শিরোনাম (Headline)</option>
            <option value="subhead">উপ-শিরোনাম (Subhead)</option>
            <option value="breakingBadge">ব্রেকিং / টপ ব্যাজ</option>
            <option value="category">ক্যাটাগরি ব্যাজ (Category)</option>
            <option value="date">তারিখ (Date)</option>
            <option value="time">সময় (Time)</option>
            <option value="credit">ছবির সূত্র (Photo Credit)</option>
            <option value="domain">ওয়েবসাইট (elakalens.com)</option>
            <option value="socialHandle">সোশ্যাল হ্যান্ডেল (@)</option>
            <option value="footerCta">বিস্তারিত কমেন্টে (CTA)</option>
            <option value="qrBadge">QR স্ক্যান লেখা</option>
            <option value="sponsor">স্পন্সর ও অ্যাড লেখা</option>
            <option value="all">✦ কার্ডের সব লেখায় একসাথে</option>
          </select>
        </div>

        <div className="grid grid-cols-2 gap-2 max-h-[260px] overflow-y-auto pr-1">
          {filteredFonts.length === 0 ? (
            <div className="col-span-2 text-center py-4 text-xs text-inkMuted bn-text">
              এখনো কোনো কাস্টম ফন্ট যুক্ত করা হয়নি। নিচে ফন্টের নাম লিখুন বা ফাইল আপলোড করুন।
            </div>
          ) : (
            filteredFonts.map((f) => {
              const active = f.id === activeFontId;
              return (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => onSelectFont(f.id)}
                  className={`text-left p-2.5 rounded-xl border transition cursor-pointer ${
                    active
                      ? 'border-[#00B8FF] bg-elevated'
                      : 'border-hairline bg-desk hover:bg-elevated/70'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span
                      className={`text-[11px] font-semibold ${
                        active ? 'text-[#7DD3FC]' : 'text-inkMuted'
                      } truncate`}
                    >
                      {f.label}
                    </span>
                    <span className="text-[9.5px] px-1.5 py-0.5 rounded bg-panel text-inkMuted uppercase">
                      {f.lang}
                    </span>
                  </div>
                  <div
                    className="text-sm font-bold text-inkLight mt-1 truncate"
                    style={{ fontFamily: `'${f.id}', sans-serif` }}
                  >
                    {f.sample}
                  </div>
                </button>
              );
            })
          )}
        </div>

        {/* Add Custom Google Font / Local Font Upload */}
        <div className="rounded-xl bg-desk border border-[#00B8FF]/35 p-3 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#7DD3FC] bn-text">
              + নতুন ফন্ট যুক্ত করুন (বাংলা / English)
            </span>
            <span className="text-[10.5px] text-inkMuted bn-text">Google Font বা ফাইল আপলোড</span>
          </div>
          <div className="flex gap-1.5">
            <input
              type="text"
              value={newFontName}
              onChange={(e) => setNewFontName(e.target.value)}
              placeholder="ফন্টের নাম বা Google Font URL (যেমন: Poppins, Lora, Hind)"
              className="flex-1 rounded-xl bg-panel border border-hairline px-3 py-2 text-xs text-inkLight outline-none focus:border-[#00B8FF]"
            />
            <select
              value={newFontLang}
              onChange={(e) => setNewFontLang(e.target.value as 'bn' | 'en')}
              className="rounded-xl bg-panel border border-hairline px-2 py-2 text-xs text-inkLight outline-none bn-text"
            >
              <option value="bn">বাংলা</option>
              <option value="en">English</option>
            </select>
            <button
              type="button"
              onClick={() => {
                onAddCustomGoogleFont(newFontName, newFontLang);
                if (newFontName.trim()) setNewFontName('');
              }}
              className="px-3 py-2 rounded-xl bg-[#00B8FF] hover:bg-[#38BDF8] text-[#07151E] text-xs font-bold shrink-0 cursor-pointer bn-text"
            >
              যুক্ত করুন
            </button>
          </div>
          <div className="flex items-center justify-between gap-2 pt-1">
            <label className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-panel hover:bg-elevated border border-dashed border-[#3B4250] hover:border-[#34B37A] text-xs text-inkLight cursor-pointer transition bn-text">
              <svg
                className="w-3.5 h-3.5 text-[#34B37A]"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="17 8 12 3 7 8" />
                <line x1="12" y1="3" x2="12" y2="15" />
              </svg>
              <span>ফন্ট ফাইল আপলোড (.ttf / .otf / .woff / .woff2)</span>
              <input
                type="file"
                accept=".ttf,.otf,.woff,.woff2"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) onUploadLocalFont(f, newFontLang);
                  e.currentTarget.value = '';
                }}
                className="hidden"
              />
            </label>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 pt-2.5 border-t border-hairline">
          <div className="bg-desk border border-hairline rounded-xl p-3">
            <div className="flex justify-between text-xs text-inkMuted mb-1.5 bn-text">
              <span>ফন্ট সাইজ</span>
              <span className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => onStepSelectedDesignFontSize(-2)}
                  className="px-1.5 rounded bg-panel border border-hairline text-inkLight font-bold cursor-pointer"
                >
                  -
                </button>
                <span className="font-mono font-semibold text-inkLight">{targetFontSize}px</span>
                <button
                  type="button"
                  onClick={() => onStepSelectedDesignFontSize(2)}
                  className="px-1.5 rounded bg-panel border border-hairline text-inkLight font-bold cursor-pointer"
                >
                  +
                </button>
              </span>
            </div>
            <input
              type="range"
              min={10}
              max={92}
              value={targetFontSize}
              onChange={(e) => onTypographySizeChange(Number(e.target.value))}
              className="w-full cursor-pointer"
            />
          </div>
          <div className="bg-desk border border-hairline rounded-xl p-3">
            <div className="flex justify-between text-xs text-inkMuted mb-1.5 bn-text">
              <span>লাইন স্পেস</span>
              <span className="font-mono font-semibold text-inkLight">
                {Number(state.lineHeight).toFixed(2)}
              </span>
            </div>
            <input
              type="range"
              min={108}
              max={165}
              value={Math.round((Number(state.lineHeight) || 1.28) * 100)}
              onChange={(e) => onUpdateState({ lineHeight: Number(e.target.value) / 100 })}
              className="w-full cursor-pointer"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={onToggleDesignTargetBold}
            className={
              targetStyle.bold
                ? 'flex items-center justify-center gap-2 py-2.5 rounded-xl border border-[#16181D] dark:border-[#F1F0EC] bg-elevated text-xs font-bold text-inkLight cursor-pointer bn-text'
                : 'flex items-center justify-center gap-2 py-2.5 rounded-xl border border-hairline bg-desk text-xs font-medium text-inkMuted cursor-pointer bn-text'
            }
          >
            <span className="text-sm font-black">B</span>
            <span>বোল্ড (Bold)</span>
          </button>
          <button
            type="button"
            onClick={onToggleDesignTargetItalic}
            className={
              targetStyle.italic
                ? 'flex items-center justify-center gap-2 py-2.5 rounded-xl border border-[#16181D] dark:border-[#F1F0EC] bg-elevated text-xs font-bold text-inkLight cursor-pointer bn-text'
                : 'flex items-center justify-center gap-2 py-2.5 rounded-xl border border-hairline bg-desk text-xs font-medium text-inkMuted cursor-pointer bn-text'
            }
          >
            <span className="text-sm italic font-serif font-bold">I</span>
            <span>ইটালিক (Italic)</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <span className="block text-xs text-inkMuted mb-1.5 bn-text">অ্যালাইনমেন্ট</span>
            <div className="grid grid-cols-3 gap-1.5 p-1.5 rounded-xl bg-desk border border-hairline">
              {(
                [
                  { id: 'left', label: 'বামে' },
                  { id: 'center', label: 'মাঝে' },
                  { id: 'right', label: 'ডানে' },
                ] as Array<{ id: TextAlign; label: string }>
              ).map((al) => (
                <button
                  key={al.id}
                  type="button"
                  onClick={() => onUpdateState({ textAlign: al.id })}
                  className={
                    state.textAlign === al.id
                      ? 'flex items-center justify-center gap-1 py-2 rounded-lg text-xs font-semibold bg-[#16181D] text-[#F7F5F0] dark:bg-[#F1EFEA] dark:text-[#141619] cursor-pointer bn-text'
                      : 'flex items-center justify-center gap-1 py-2 rounded-lg text-xs font-medium text-inkMuted cursor-pointer bn-text'
                  }
                >
                  {al.id === 'left' ? (
                    <svg className="w-3.5 h-3.5" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8">
                      <line x1="2" y1="4" x2="14" y2="4" />
                      <line x1="2" y1="8" x2="10" y2="8" />
                      <line x1="2" y1="12" x2="12" y2="12" />
                    </svg>
                  ) : al.id === 'center' ? (
                    <svg className="w-3.5 h-3.5" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8">
                      <line x1="2" y1="4" x2="14" y2="4" />
                      <line x1="4" y1="8" x2="12" y2="8" />
                      <line x1="3" y1="12" x2="13" y2="12" />
                    </svg>
                  ) : (
                    <svg className="w-3.5 h-3.5" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8">
                      <line x1="2" y1="4" x2="14" y2="4" />
                      <line x1="6" y1="8" x2="14" y2="8" />
                      <line x1="4" y1="12" x2="14" y2="12" />
                    </svg>
                  )}
                  <span>{al.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <span className="block text-xs text-inkMuted mb-1.5 bn-text">হাইলাইট স্টাইল</span>
            <div className="grid grid-cols-3 gap-1.5 p-1.5 rounded-xl bg-desk border border-hairline">
              {(
                [
                  { id: 'color', label: 'রঙ' },
                  { id: 'underline', label: 'দাগ' },
                  { id: 'marker', label: 'মার্কার' },
                ] as Array<{ id: HighlightStyle; label: string }>
              ).map((hl) => (
                <button
                  key={hl.id}
                  type="button"
                  onClick={() => onUpdateState({ highlightStyle: hl.id })}
                  className={
                    state.highlightStyle === hl.id
                      ? 'flex flex-col items-center gap-0.5 py-1.5 rounded-lg text-[11px] font-semibold bg-[#16181D] text-[#F7F5F0] dark:bg-[#F1EFEA] dark:text-[#141619] cursor-pointer bn-text'
                      : 'flex flex-col items-center gap-0.5 py-1.5 rounded-lg text-[11px] font-medium text-inkMuted cursor-pointer bn-text'
                  }
                >
                  {hl.id === 'color' && (
                    <span className="font-extrabold text-xs text-[#B8292F]">A</span>
                  )}
                  {hl.id === 'underline' && (
                    <span className="font-extrabold text-xs underline decoration-2 decoration-[#00B8FF]">
                      A
                    </span>
                  )}
                  {hl.id === 'marker' && (
                    <span className="font-extrabold text-xs px-1 rounded bg-[#F2C94C] text-[#141619]">
                      A
                    </span>
                  )}
                  <span>{hl.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
