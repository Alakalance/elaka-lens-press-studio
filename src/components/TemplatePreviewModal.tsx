import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { RotateCcw, X } from 'lucide-react';
import { TEMPLATES } from '../constants/library';
import {
  applyCatalogPresetToState,
  CURATED_NEWSROOM_PALETTES,
  NEWSROOM_CATEGORIES,
} from '../constants/templateCatalog';
import type { AspectRatio, CatalogTemplatePreset, StudioState } from '../types/studio';
import { renderPressCanvas } from '../utils/canvasRenderer';

export interface TemplatePreviewOverrides {
  aspectRatio: AspectRatio;
  width: number;
  height: number;
  bgColor: string;
  textColor: string;
  accentColor: string;
  highlightColor: string;
  badgeText: string;
  footerCta: string;
}

interface TemplatePreviewModalProps {
  preset: CatalogTemplatePreset | null;
  baseState: StudioState;
  onClose: () => void;
  onApplyAndEdit: (preset: CatalogTemplatePreset, overrides: TemplatePreviewOverrides) => void;
}

const SIZE_PRESETS: Array<{
  id: AspectRatio;
  label: string;
  dimLabel: string;
  width: number;
  height: number;
}> = [
  { id: '1:1', label: '১:১', dimLabel: '1200×1200', width: 1200, height: 1200 },
  { id: '4:5', label: '৪:৫', dimLabel: '1080×1350', width: 1080, height: 1350 },
  { id: '16:9', label: '১৬:৯', dimLabel: '1920×1080', width: 1920, height: 1080 },
  { id: '9:16', label: '৯:১৬', dimLabel: '1080×1920', width: 1080, height: 1920 },
];

const CURATED_HARMONY_NAMES = [
  'Newsprint Ivory',
  'Matte Charcoal',
  'Deep Forest Press',
  'Oxford Burgundy',
];

function clampDimension(val: number, fallback: number): number {
  if (!Number.isFinite(val)) return fallback;
  return Math.max(400, Math.min(3000, Math.round(val)));
}

function inferAspectFromDims(w: number, h: number): AspectRatio {
  const ratio = w / h;
  if (Math.abs(ratio - 1) <= 0.1) return '1:1';
  if (ratio > 1.25) return '16:9';
  if (ratio < 0.68) return '9:16';
  return '4:5';
}

function normalizeHexOrFallback(raw: string, fallback: string): string {
  const trimmed = raw.trim();
  if (/^#[0-9A-Fa-f]{6}$/.test(trimmed)) return trimmed.toUpperCase();
  if (/^#[0-9A-Fa-f]{3}$/.test(trimmed)) {
    const [, r, g, b] = trimmed;
    return `#${r}${r}${g}${g}${b}${b}`.toUpperCase();
  }
  return fallback;
}

export const TemplatePreviewModal: React.FC<TemplatePreviewModalProps> = ({
  preset,
  baseState,
  onClose,
  onApplyAndEdit,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [asyncTick, setAsyncTick] = useState(0);

  const [aspectRatio, setAspectRatio] = useState<AspectRatio>('4:5');
  const [widthInput, setWidthInput] = useState<string>('1080');
  const [heightInput, setHeightInput] = useState<string>('1350');

  const [bgColor, setBgColor] = useState<string>('#F4F0E6');
  const [textColor, setTextColor] = useState<string>('#16181C');
  const [accentColor, setAccentColor] = useState<string>('#B8292F');
  const [highlightColor, setHighlightColor] = useState<string>('#B8292F');

  const [badgeText, setBadgeText] = useState<string>('');
  const [footerCta, setFooterCta] = useState<string>('');

  const resetToPresetDefaults = useCallback((target: CatalogTemplatePreset) => {
    const matchedPreset = SIZE_PRESETS.find((sp) => sp.id === target.aspectRatio);
    const w = target.defaultSize?.width || matchedPreset?.width || 1080;
    const h = target.defaultSize?.height || matchedPreset?.height || 1350;
    setAspectRatio(target.aspectRatio);
    setWidthInput(String(w));
    setHeightInput(String(h));
    setBgColor(target.palette.bg);
    setTextColor(target.palette.text);
    setAccentColor(target.palette.accent);
    setHighlightColor(target.palette.highlight);
    setBadgeText(target.badgeText);
    setFooterCta(target.footerCta);
  }, []);

  useEffect(() => {
    if (!preset) return;
    resetToPresetDefaults(preset);
  }, [preset, resetToPresetDefaults]);

  useEffect(() => {
    if (!preset) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [preset, onClose]);

  const resolvedWidth = clampDimension(
    Number(widthInput),
    preset?.defaultSize.width || 1080
  );
  const resolvedHeight = clampDimension(
    Number(heightInput),
    preset?.defaultSize.height || 1350
  );

  const triggerAsyncRedraw = useCallback(() => {
    setAsyncTick((t) => t + 1);
  }, []);

  const simulatedState = useMemo<StudioState | null>(() => {
    if (!preset) return null;
    const applied = applyCatalogPresetToState(baseState, preset);
    const cleanCategory = badgeText.replace(/^●\s*/, '').trim();
    const isColorModified =
      bgColor.toUpperCase() !== preset.palette.bg.toUpperCase() ||
      textColor.toUpperCase() !== preset.palette.text.toUpperCase() ||
      accentColor.toUpperCase() !== preset.palette.accent.toUpperCase() ||
      highlightColor.toUpperCase() !== preset.palette.highlight.toUpperCase();

    return {
      ...applied,
      aspectRatio,
      customWidth: resolvedWidth,
      customHeight: resolvedHeight,
      proCleanBgMode: isColorModified ? true : applied.proCleanBgMode,
      bgColor: normalizeHexOrFallback(bgColor, preset.palette.bg),
      textColor: normalizeHexOrFallback(textColor, preset.palette.text),
      accentColor: normalizeHexOrFallback(accentColor, preset.palette.accent),
      highlightColor: normalizeHexOrFallback(highlightColor, preset.palette.highlight),
      breakingBadgeText: badgeText,
      category: cleanCategory || applied.category,
      footerCta,
      subhead: preset.sampleSubhead || applied.subhead,
      timeText: preset.sampleTimeText || applied.timeText,
      isExporting: true,
    };
  }, [
    preset,
    baseState,
    aspectRatio,
    resolvedWidth,
    resolvedHeight,
    bgColor,
    textColor,
    accentColor,
    highlightColor,
    badgeText,
    footerCta,
  ]);

  useEffect(() => {
    if (!preset || !simulatedState || !canvasRef.current) return;
    renderPressCanvas(
      canvasRef.current,
      simulatedState,
      { hoveredBoxKey: null, activeDragKey: null },
      triggerAsyncRedraw
    );
  }, [preset, simulatedState, asyncTick, triggerAsyncRedraw]);

  const harmonySwaps = useMemo(() => {
    const baseList = CURATED_NEWSROOM_PALETTES.filter((p) =>
      CURATED_HARMONY_NAMES.includes(p.name)
    );
    return baseList.slice(0, 4);
  }, []);

  if (!preset) return null;

  const catMeta = NEWSROOM_CATEGORIES.find((c) => c.id === preset.category);
  const engineMeta = TEMPLATES.find((t) => t.id === preset.baseRendererId);

  const handleSelectSizePreset = (sp: (typeof SIZE_PRESETS)[number]) => {
    setAspectRatio(sp.id);
    setWidthInput(String(sp.width));
    setHeightInput(String(sp.height));
  };

  const handleWidthChange = (raw: string) => {
    setWidthInput(raw);
    const num = Number(raw);
    if (Number.isFinite(num) && num >= 400 && num <= 3000) {
      setAspectRatio(inferAspectFromDims(num, resolvedHeight));
    }
  };

  const handleHeightChange = (raw: string) => {
    setHeightInput(raw);
    const num = Number(raw);
    if (Number.isFinite(num) && num >= 400 && num <= 3000) {
      setAspectRatio(inferAspectFromDims(resolvedWidth, num));
    }
  };

  const handleWidthBlur = () => {
    const clamped = clampDimension(Number(widthInput), preset.defaultSize.width);
    setWidthInput(String(clamped));
    setAspectRatio(inferAspectFromDims(clamped, resolvedHeight));
  };

  const handleHeightBlur = () => {
    const clamped = clampDimension(Number(heightInput), preset.defaultSize.height);
    setHeightInput(String(clamped));
    setAspectRatio(inferAspectFromDims(resolvedWidth, clamped));
  };

  const handleApply = () => {
    onApplyAndEdit(preset, {
      aspectRatio,
      width: resolvedWidth,
      height: resolvedHeight,
      bgColor: normalizeHexOrFallback(bgColor, preset.palette.bg),
      textColor: normalizeHexOrFallback(textColor, preset.palette.text),
      accentColor: normalizeHexOrFallback(accentColor, preset.palette.accent),
      highlightColor: normalizeHexOrFallback(highlightColor, preset.palette.highlight),
      badgeText,
      footerCta,
    });
  };

  const colorFields: Array<{
    key: string;
    labelBn: string;
    value: string;
    fallback: string;
    onChange: (hex: string) => void;
  }> = [
    {
      key: 'bg',
      labelBn: 'ব্যাকগ্রাউন্ড',
      value: bgColor,
      fallback: preset.palette.bg,
      onChange: setBgColor,
    },
    {
      key: 'text',
      labelBn: 'মূল টেক্সট',
      value: textColor,
      fallback: preset.palette.text,
      onChange: setTextColor,
    },
    {
      key: 'accent',
      labelBn: 'অ্যাকসেন্ট',
      value: accentColor,
      fallback: preset.palette.accent,
      onChange: setAccentColor,
    },
    {
      key: 'highlight',
      labelBn: 'হাইলাইট',
      value: highlightColor,
      fallback: preset.palette.highlight,
      onChange: setHighlightColor,
    },
  ];

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-3 sm:p-5 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="template-preview-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-5xl rounded-2xl bg-panel border border-hairline shadow-2xl overflow-hidden flex flex-col lg:flex-row max-h-[92vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* 1. LEFT COLUMN — Live Scaled HTML5 Canvas Preview */}
        <div className="lg:w-[54%] bg-desk p-4 sm:p-6 flex flex-col items-center justify-center gap-3 border-b lg:border-b-0 lg:border-r border-hairline min-h-[280px] sm:min-h-[360px]">
          <div className="w-full flex-1 flex items-center justify-center min-h-0">
            <canvas
              ref={canvasRef}
              width={resolvedWidth}
              height={resolvedHeight}
              className="max-h-[42vh] lg:max-h-[70vh] w-auto max-w-full rounded-lg border border-hairline shadow-lg bg-panel object-contain"
            />
          </div>

          <div className="w-full flex items-center justify-between gap-2 text-[11.5px] text-inkMuted border-t border-hairline pt-2.5 bn-text">
            <span>লাইভ ক্যানভাস প্রিভিউ (রিয়েল-টাইম)</span>
            <span className="font-mono tabular-nums text-inkLight font-semibold">
              {resolvedWidth} × {resolvedHeight} px · {aspectRatio}
            </span>
          </div>
        </div>

        {/* 2. RIGHT COLUMN — Metadata + Quick Customization Controls */}
        <div className="lg:w-[46%] flex flex-col min-h-0 bg-panel">
          {/* Header */}
          <div className="px-5 py-4 border-b border-hairline flex items-start justify-between gap-3 shrink-0">
            <div className="min-w-0">
              <div className="text-xs font-semibold text-editorialTeal bn-text">
                {catMeta?.labelBn || preset.category} · {preset.styleTag}
              </div>
              <h2
                id="template-preview-modal-title"
                className="text-lg font-extrabold text-inkLight leading-snug mt-0.5 truncate bn-text"
              >
                {preset.nameBn}
              </h2>
              <p className="text-xs text-inkMuted truncate">{preset.nameEn}</p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="প্রিভিউ বন্ধ করুন"
              className="p-1.5 rounded-lg bg-desk hover:bg-elevated border border-hairline text-inkMuted hover:text-inkLight transition-colors cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Scrollable Body */}
          <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
            {/* Info Blocks */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div className="rounded-xl bg-desk border border-hairline p-3 space-y-1">
                <div className="text-[11px] font-bold text-inkMuted bn-text">ডিজাইন স্টাইল</div>
                <div className="text-xs font-semibold text-inkLight leading-relaxed bn-text">
                  {preset.styleTag}
                  {engineMeta ? ` · ${engineMeta.nameBn}` : ''}
                </div>
                <div className="text-[11px] text-inkMuted font-mono truncate">
                  {preset.headlineFont}
                </div>
              </div>
              <div className="rounded-xl bg-desk border border-hairline p-3 space-y-1">
                <div className="text-[11px] font-bold text-inkMuted bn-text">
                  কোথায় ব্যবহার করবেন
                </div>
                <p className="text-xs text-inkLight leading-relaxed bn-text">
                  {preset.usageNoteBn}
                </p>
              </div>
            </div>

            {/* Quick Size Editor */}
            <section className="rounded-xl bg-desk border border-hairline p-3.5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-xs font-bold text-inkLight bn-text">
                  সাইজ ও অনুপাত (Quick Size)
                </h3>
                <span className="text-[11px] font-mono tabular-nums text-inkMuted">
                  {resolvedWidth} × {resolvedHeight} px
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                {SIZE_PRESETS.map((sp) => {
                  const active =
                    resolvedWidth === sp.width &&
                    resolvedHeight === sp.height &&
                    aspectRatio === sp.id;
                  return (
                    <button
                      key={sp.id}
                      type="button"
                      onClick={() => handleSelectSizePreset(sp)}
                      className={`px-2 py-1.5 rounded-lg border text-center transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#16181D] text-[#F7F5F0] border-[#16181D] dark:bg-[#F1EFEA] dark:text-[#141619] dark:border-[#F1EFEA]'
                          : 'bg-panel border-hairline text-inkMuted hover:text-inkLight hover:bg-elevated/60'
                      }`}
                    >
                      <div className="text-[11px] font-bold bn-text">{sp.label}</div>
                      <div className="text-[10px] font-mono tabular-nums opacity-85">
                        {sp.dimLabel}
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <label className="block space-y-1">
                  <span className="text-[11px] font-semibold text-inkMuted bn-text">
                    প্রস্থ (W px)
                  </span>
                  <input
                    type="number"
                    min={400}
                    max={3000}
                    step={10}
                    value={widthInput}
                    onChange={(e) => handleWidthChange(e.target.value)}
                    onBlur={handleWidthBlur}
                    className="w-full rounded-lg bg-panel border border-hairline px-2.5 py-1.5 text-xs font-mono tabular-nums text-inkLight outline-none focus:border-editorialTeal"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="text-[11px] font-semibold text-inkMuted bn-text">
                    উচ্চতা (H px)
                  </span>
                  <input
                    type="number"
                    min={400}
                    max={3000}
                    step={10}
                    value={heightInput}
                    onChange={(e) => handleHeightChange(e.target.value)}
                    onBlur={handleHeightBlur}
                    className="w-full rounded-lg bg-panel border border-hairline px-2.5 py-1.5 text-xs font-mono tabular-nums text-inkLight outline-none focus:border-editorialTeal"
                  />
                </label>
              </div>
            </section>

            {/* Quick Color Editor */}
            <section className="rounded-xl bg-desk border border-hairline p-3.5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-xs font-bold text-inkLight bn-text">
                  রঙ কাস্টমাইজেশন (Quick Colors)
                </h3>
                <button
                  type="button"
                  onClick={() => resetToPresetDefaults(preset)}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-panel hover:bg-elevated border border-hairline text-[11px] font-semibold text-inkMuted hover:text-inkLight transition-colors cursor-pointer bn-text"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>রিসেট</span>
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                {colorFields.map((cf) => {
                  const safeHex = normalizeHexOrFallback(cf.value, cf.fallback);
                  return (
                    <div
                      key={cf.key}
                      className="rounded-lg bg-panel border border-hairline px-2.5 py-2 flex items-center gap-2"
                    >
                      <input
                        type="color"
                        value={safeHex}
                        onChange={(e) => cf.onChange(e.target.value.toUpperCase())}
                        aria-label={cf.labelBn}
                        className="w-7 h-7 rounded cursor-pointer border border-hairline bg-transparent shrink-0 p-0"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="text-[11px] font-semibold text-inkMuted truncate bn-text">
                          {cf.labelBn}
                        </div>
                        <input
                          type="text"
                          value={cf.value}
                          onChange={(e) => cf.onChange(e.target.value)}
                          onBlur={() => cf.onChange(normalizeHexOrFallback(cf.value, cf.fallback))}
                          maxLength={7}
                          className="w-full bg-transparent text-[11px] font-mono uppercase text-inkLight outline-none"
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* 4 Curated Editorial Color-Harmony Swaps */}
              <div className="space-y-1.5">
                <div className="text-[11px] font-medium text-inkMuted bn-text">
                  দ্রুত নিউজরুম কালার-হারমনি:
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                  {harmonySwaps.map((pal) => {
                    const active =
                      bgColor.toUpperCase() === pal.bg.toUpperCase() &&
                      accentColor.toUpperCase() === pal.accent.toUpperCase();
                    return (
                      <button
                        key={pal.name}
                        type="button"
                        onClick={() => {
                          setBgColor(pal.bg);
                          setTextColor(pal.text);
                          setAccentColor(pal.accent);
                          setHighlightColor(pal.highlight);
                        }}
                        className={`flex items-center gap-1.5 px-2 py-1.5 rounded-lg border text-left transition-colors cursor-pointer ${
                          active
                            ? 'bg-elevated border-editorialTeal text-inkLight'
                            : 'bg-panel border-hairline text-inkMuted hover:text-inkLight'
                        }`}
                      >
                        <span className="flex items-center -space-x-1 shrink-0">
                          <span
                            className="w-3 h-3 rounded-full border border-black/20 dark:border-white/25"
                            style={{ backgroundColor: pal.bg }}
                          />
                          <span
                            className="w-3 h-3 rounded-full border border-black/20 dark:border-white/25"
                            style={{ backgroundColor: pal.accent }}
                          />
                        </span>
                        <span className="text-[10.5px] font-semibold truncate">{pal.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </section>

            {/* Quick Text / Badge Editor */}
            <section className="rounded-xl bg-desk border border-hairline p-3.5 space-y-2.5">
              <h3 className="text-xs font-bold text-inkLight bn-text">
                ব্যাজ ও ফুটার লেখা (ঐচ্ছিক)
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <label className="block space-y-1">
                  <span className="text-[11px] font-semibold text-inkMuted bn-text">
                    কার্ডে দেখানো ক্যাটাগরি ব্যাজ
                  </span>
                  <input
                    type="text"
                    value={badgeText}
                    onChange={(e) => setBadgeText(e.target.value)}
                    placeholder="যেমন: ● ব্রেকিং নিউজ"
                    className="w-full rounded-lg bg-panel border border-hairline px-2.5 py-1.5 text-xs text-inkLight outline-none focus:border-editorialTeal bn-text"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="text-[11px] font-semibold text-inkMuted bn-text">
                    নিচের ফুটার লেখা (CTA)
                  </span>
                  <input
                    type="text"
                    value={footerCta}
                    onChange={(e) => setFooterCta(e.target.value)}
                    placeholder="যেমন: বিস্তারিত কমেন্টে"
                    className="w-full rounded-lg bg-panel border border-hairline px-2.5 py-1.5 text-xs text-inkLight outline-none focus:border-editorialTeal bn-text"
                  />
                </label>
              </div>
            </section>
          </div>

          {/* Footer Actions */}
          <div className="px-5 py-3.5 border-t border-hairline bg-panel flex items-center justify-between gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl bg-desk hover:bg-elevated border border-hairline text-xs font-semibold text-inkMuted hover:text-inkLight transition-colors cursor-pointer bn-text"
            >
              বন্ধ করুন
            </button>
            <button
              type="button"
              onClick={handleApply}
              className="flex-1 px-5 py-2.5 rounded-xl bg-[#0E8A8D] hover:bg-[#109DA1] text-xs sm:text-[13px] font-bold text-white transition-colors cursor-pointer bn-text"
            >
              এডিট করুন →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
