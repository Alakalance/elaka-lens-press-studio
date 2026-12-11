import React, { useEffect, useMemo, useState } from 'react';
import { Check, Download, FileImage, Loader2, X } from 'lucide-react';
import type { StudioState } from '../types/studio';
import { renderPressCanvas, resolveCanvasDimensions } from '../utils/canvasRenderer';

export type ExportTier = '1k' | '2k' | '4k';
export type ExportFormat = 'png' | 'jpg';

interface ExportModalProps {
  isOpen: boolean;
  state: StudioState;
  onClose: () => void;
  onNotify: (msg: string, kind?: 'success' | 'info' | 'error') => void;
}

interface TierOption {
  id: ExportTier;
  titleBn: string;
  subtitleBn: string;
  badgeBn: string;
}

const TIER_OPTIONS: TierOption[] = [
  {
    id: '1k',
    titleBn: '1K (Standard HD)',
    subtitleBn: 'সোশ্যাল পোস্ট ও দ্রুত শেয়ারের জন্য আদর্শ',
    badgeBn: '1× স্ট্যান্ডার্ড',
  },
  {
    id: '2k',
    titleBn: '2K (Ultra Sharp)',
    subtitleBn: 'ফেসবুক, ইনস্টাগ্রাম ও হাই-রেস ফিডের জন্য',
    badgeBn: '2K আল্ট্রা শার্প',
  },
  {
    id: '4k',
    titleBn: '4K (Print & Studio Master)',
    subtitleBn: 'প্রিন্ট, বড় ডিসপ্লে ও মাস্টার আর্কাইভের জন্য',
    badgeBn: '4K মাস্টার',
  },
];

function computeTierDimensions(
  baseW: number,
  baseH: number,
  tier: ExportTier
): { width: number; height: number; multiplier: number } {
  const maxBase = Math.max(baseW, baseH);
  if (tier === '1k') {
    if (maxBase <= 1920) {
      return { width: baseW, height: baseH, multiplier: 1 };
    }
    const factor = 1200 / maxBase;
    return {
      width: Math.max(400, Math.round(baseW * factor)),
      height: Math.max(400, Math.round(baseH * factor)),
      multiplier: Number(factor.toFixed(2)),
    };
  }

  if (tier === '2k') {
    const targetLong = Math.min(4500, Math.max(2160, maxBase));
    const factor = targetLong / maxBase;
    return {
      width: Math.max(400, Math.round(baseW * factor)),
      height: Math.max(400, Math.round(baseH * factor)),
      multiplier: Number(factor.toFixed(2)),
    };
  }

  const targetLong = Math.min(4500, Math.max(3840, maxBase));
  const factor = targetLong / maxBase;
  return {
    width: Math.max(400, Math.round(baseW * factor)),
    height: Math.max(400, Math.round(baseH * factor)),
    multiplier: Number(factor.toFixed(2)),
  };
}

function formatEstimatedSize(
  width: number,
  height: number,
  format: ExportFormat,
  jpgQuality: number
): string {
  const pixels = width * height;
  const estimatedBytes =
    format === 'png'
      ? pixels * 0.46
      : pixels * (0.04 + Math.pow(jpgQuality / 100, 2.2) * 0.21);
  if (estimatedBytes >= 1024 * 1024) {
    return `~${(estimatedBytes / (1024 * 1024)).toFixed(1)} MB`;
  }
  return `~${Math.max(40, Math.round(estimatedBytes / 1024))} KB`;
}

function buildExportFilename(tier: ExportTier, format: ExportFormat): string {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  const ymd = `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}`;
  const hm = `${pad(now.getHours())}${pad(now.getMinutes())}`;
  const ext = format === 'png' ? 'png' : 'jpg';
  return `elakalens-card-${tier}-${ymd}-${hm}.${ext}`;
}

function canvasToBlobAsync(
  canvas: HTMLCanvasElement,
  mimeType: string,
  quality?: number
): Promise<Blob | null> {
  return new Promise((resolve) => {
    try {
      canvas.toBlob((blob) => resolve(blob), mimeType, quality);
    } catch {
      resolve(null);
    }
  });
}

export const ExportModal: React.FC<ExportModalProps> = ({
  isOpen,
  state,
  onClose,
  onNotify,
}) => {
  const [tier, setTier] = useState<ExportTier>('2k');
  const [format, setFormat] = useState<ExportFormat>('png');
  const [jpgQuality, setJpgQuality] = useState<number>(92);
  const [isExporting, setIsExporting] = useState<boolean>(false);

  const { W: baseW, H: baseH } = useMemo(() => resolveCanvasDimensions(state), [state]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isExporting) onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, isExporting, onClose]);

  const activeDims = useMemo(
    () => computeTierDimensions(baseW, baseH, tier),
    [baseW, baseH, tier]
  );

  const estFileSize = useMemo(
    () => formatEstimatedSize(activeDims.width, activeDims.height, format, jpgQuality),
    [activeDims.width, activeDims.height, format, jpgQuality]
  );

  const filenamePreview = useMemo(
    () => buildExportFilename(tier, format),
    [tier, format]
  );

  if (!isOpen) return null;

  const handleDownload = async () => {
    if (isExporting) return;
    setIsExporting(true);

    try {
      if (document.fonts && document.fonts.ready) {
        await document.fonts.ready;
      }

      const offscreen = document.createElement('canvas');
      offscreen.width = activeDims.width;
      offscreen.height = activeDims.height;

      const ctx = offscreen.getContext('2d');
      if (ctx) {
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
      }

      const exportState: StudioState = {
        ...state,
        customWidth: activeDims.width,
        customHeight: activeDims.height,
        isExporting: true,
      };

      let pendingAsyncLoad = false;
      renderPressCanvas(
        offscreen,
        exportState,
        { hoveredBoxKey: null, activeDragKey: null },
        () => {
          pendingAsyncLoad = true;
        }
      );

      // Give one animation frame in case cached images settle asynchronously
      await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
      if (pendingAsyncLoad) {
        renderPressCanvas(
          offscreen,
          exportState,
          { hoveredBoxKey: null, activeDragKey: null },
          () => {}
        );
      }

      const mimeType = format === 'png' ? 'image/png' : 'image/jpeg';
      const qualityArg = format === 'jpg' ? jpgQuality / 100 : undefined;
      const filename = buildExportFilename(tier, format);

      const blob = await canvasToBlobAsync(offscreen, mimeType, qualityArg);
      if (blob) {
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.setTimeout(() => URL.revokeObjectURL(url), 4000);
      } else {
        const dataUrl = offscreen.toDataURL(mimeType, qualityArg);
        const link = document.createElement('a');
        link.href = dataUrl;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      }

      onNotify(
        `${tier.toUpperCase()} ${format.toUpperCase()} ডাউনলোড সম্পন্ন হয়েছে (${activeDims.width}×${activeDims.height} px)`
      );
      onClose();
    } catch {
      onNotify(
        'এক্সপোর্ট করতে সমস্যা হয়েছে। বাইরের লিংকের ছবির বদলে লোকাল আপলোড করা ছবি ব্যবহার করুন।',
        'error'
      );
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-sm"
      onClick={() => {
        if (!isExporting) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="export-modal-title"
    >
      <div
        className="w-full max-w-xl rounded-2xl bg-panel border border-hairline shadow-2xl overflow-hidden text-inkLight"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="px-5 py-4 border-b border-hairline flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-elevated border border-hairline flex items-center justify-center shrink-0">
              <FileImage className="w-4.5 h-4.5 text-editorialTeal" />
            </div>
            <div className="min-w-0">
              <h2
                id="export-modal-title"
                className="text-base font-bold tracking-tight text-inkLight bn-text truncate"
              >
                হাই-রেজুলেশন এক্সপোর্ট ইঞ্জিন
              </h2>
              <p className="text-xs text-inkMuted bn-text truncate">
                ভেক্টর-স্কেল রেন্ডারিং · 1K / 2K / 4K
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={isExporting}
            onClick={onClose}
            aria-label="বন্ধ করুন"
            className="w-8 h-8 rounded-lg bg-desk hover:bg-elevated border border-hairline flex items-center justify-center text-inkMuted hover:text-inkLight transition-colors cursor-pointer disabled:opacity-40 shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-5 max-h-[82vh] overflow-y-auto">
          {/* Resolution Tier Selector */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-inkLight bn-text">
                রেজুলেশন কোয়ালিটি বেছে নিন
              </span>
              <span className="text-xs font-mono tabular-nums text-inkMuted">
                বেস সাইজ: {baseW} × {baseH} px
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {TIER_OPTIONS.map((opt) => {
                const dims = computeTierDimensions(baseW, baseH, opt.id);
                const selected = tier === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={isExporting}
                    onClick={() => setTier(opt.id)}
                    className={`text-left p-3.5 rounded-xl border transition-colors cursor-pointer flex flex-col justify-between gap-2 ${
                      selected
                        ? 'bg-elevated border-editorialTeal ring-1 ring-editorialTeal/40'
                        : 'bg-desk hover:bg-elevated/70 border-hairline'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-xs font-bold text-inkLight leading-snug">
                        {opt.titleBn}
                      </span>
                      {selected && (
                        <Check className="w-3.5 h-3.5 text-editorialTeal shrink-0 mt-0.5" />
                      )}
                    </div>

                    <div className="space-y-1">
                      <div className="text-xs font-mono tabular-nums font-bold text-inkLight">
                        {dims.width} × {dims.height} px
                      </div>
                      <div className="text-[11px] text-inkMuted leading-snug bn-text">
                        {opt.subtitleBn}
                      </div>
                    </div>

                    <div className="text-[11px] font-mono tabular-nums text-editorialTeal font-semibold">
                      {dims.multiplier}× · {formatEstimatedSize(dims.width, dims.height, format, jpgQuality)}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* File Format & JPG Quality */}
          <div className="space-y-3 pt-1 border-t border-hairline">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs font-bold text-inkLight bn-text">
                ফাইল ফরম্যাট
              </span>

              <div className="inline-flex items-center p-1 rounded-xl bg-desk border border-hairline">
                <button
                  type="button"
                  disabled={isExporting}
                  onClick={() => setFormat('png')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    format === 'png'
                      ? 'bg-[#16181D] text-[#F7F5F0] dark:bg-[#F1EFEA] dark:text-[#141619]'
                      : 'text-inkMuted hover:text-inkLight'
                  }`}
                >
                  PNG (Lossless)
                </button>
                <button
                  type="button"
                  disabled={isExporting}
                  onClick={() => setFormat('jpg')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    format === 'jpg'
                      ? 'bg-[#16181D] text-[#F7F5F0] dark:bg-[#F1EFEA] dark:text-[#141619]'
                      : 'text-inkMuted hover:text-inkLight'
                  }`}
                >
                  JPG (Smaller File)
                </button>
              </div>
            </div>

            {format === 'jpg' && (
              <div className="p-3 rounded-xl bg-desk border border-hairline space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-inkLight bn-text">
                    JPG কম্প্রেশন কোয়ালিটি
                  </span>
                  <span className="font-mono tabular-nums font-bold text-editorialTeal">
                    {jpgQuality}%
                  </span>
                </div>
                <input
                  type="range"
                  min={60}
                  max={100}
                  step={2}
                  disabled={isExporting}
                  value={jpgQuality}
                  onChange={(e) => setJpgQuality(Number(e.target.value))}
                  className="w-full cursor-pointer"
                />
                <div className="flex justify-between text-[11px] font-mono tabular-nums text-inkMuted">
                  <span>60% (হালকা ফাইল)</span>
                  <span>100% (সর্বোচ্চ)</span>
                </div>
              </div>
            )}
          </div>

          {/* Live Output Summary Row */}
          <div className="p-3.5 rounded-xl bg-desk border border-hairline flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-0.5 min-w-0">
              <div className="text-xs font-bold text-inkLight font-mono tabular-nums">
                আউটপুট: {activeDims.width} × {activeDims.height} px · {estFileSize}
              </div>
              <div className="text-[11px] font-mono text-inkMuted truncate">
                {filenamePreview}
              </div>
            </div>
            <div className="text-[11px] text-inkMuted bn-text">
              ক্রিস্প টেক্সট, বর্ডার ও QR রেন্ডারিং
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="px-5 py-3.5 bg-desk/70 border-t border-hairline flex items-center justify-end gap-2.5">
          <button
            type="button"
            disabled={isExporting}
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-panel hover:bg-elevated border border-hairline text-xs sm:text-[13px] font-semibold text-inkMuted hover:text-inkLight transition-colors cursor-pointer disabled:opacity-40 bn-text whitespace-nowrap"
          >
            বাতিল
          </button>

          <button
            type="button"
            disabled={isExporting}
            onClick={handleDownload}
            className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-[#16181D] hover:bg-[#272B30] text-[#F7F5F0] dark:bg-[#F1EFEA] dark:hover:bg-white dark:text-[#141619] text-xs sm:text-[13px] font-bold transition-colors cursor-pointer disabled:opacity-60 bn-text whitespace-nowrap"
          >
            {isExporting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                <span>তৈরি হচ্ছে...</span>
              </>
            ) : (
              <>
                <Download className="w-4 h-4 shrink-0" />
                <span>ডাউনলোড করুন</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
