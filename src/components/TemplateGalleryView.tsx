import React, { useMemo, useState } from 'react';
import { Eye, PenSquare, Search, X } from 'lucide-react';
import {
  getCategoryCounts,
  NEWSROOM_CATEGORIES,
  TEMPLATE_CATALOG,
} from '../constants/templateCatalog';
import type { AspectRatio, CatalogTemplatePreset, NewsroomCategoryId } from '../types/studio';
import { TemplateMiniPreview } from './TemplateMiniPreview';

interface TemplateGalleryViewProps {
  activeCatalogPresetId: string | null;
  activeTemplateId: string;
  onPreviewTemplate: (preset: CatalogTemplatePreset) => void;
  onSelectCatalogTemplate: (preset: CatalogTemplatePreset) => void;
}

const CATEGORY_MAP = Object.fromEntries(NEWSROOM_CATEGORIES.map((c) => [c.id, c]));

const ASPECT_FILTERS: Array<{ id: 'all' | AspectRatio; labelBn: string }> = [
  { id: 'all', labelBn: 'সব' },
  { id: '1:1', labelBn: '১:১' },
  { id: '4:5', labelBn: '৪:৫' },
  { id: '16:9', labelBn: '১৬:৯' },
  { id: '9:16', labelBn: '৯:১৬' },
];

export const TemplateGalleryView: React.FC<TemplateGalleryViewProps> = ({
  activeCatalogPresetId,
  activeTemplateId,
  onPreviewTemplate,
  onSelectCatalogTemplate,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<NewsroomCategoryId>('all');
  const [aspectFilter, setAspectFilter] = useState<'all' | AspectRatio>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const categoryCounts = useMemo(() => getCategoryCounts(), []);

  const filteredTemplates = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return TEMPLATE_CATALOG.filter((preset) => {
      if (selectedCategory !== 'all' && preset.category !== selectedCategory) return false;
      if (aspectFilter !== 'all' && preset.aspectRatio !== aspectFilter) return false;
      if (!q) return true;
      const catMeta = CATEGORY_MAP[preset.category];
      return (
        preset.nameBn.toLowerCase().includes(q) ||
        preset.nameEn.toLowerCase().includes(q) ||
        preset.styleTag.toLowerCase().includes(q) ||
        preset.usageNoteBn.toLowerCase().includes(q) ||
        preset.palette.name.toLowerCase().includes(q) ||
        (catMeta?.labelBn || '').toLowerCase().includes(q) ||
        (catMeta?.labelEn || '').toLowerCase().includes(q)
      );
    });
  }, [selectedCategory, aspectFilter, searchQuery]);

  const activeCategoryMeta = CATEGORY_MAP[selectedCategory] || NEWSROOM_CATEGORIES[0];

  return (
    <main className="bg-desk text-inkLight min-h-[calc(100vh-4rem)]">
      {/* Page Header */}
      <div className="border-b border-hairline bg-panel">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-1.5">
              <p className="text-xs font-medium text-inkMuted bn-text">
                এলাকালেন্স মূল প্রেস ক্যাটালগ · ২৩টি বিভাগ · ২০টি নিউজরুম কালার সিস্টেম
              </p>
              <h1 className="editorial-display text-2xl sm:text-3xl font-extrabold text-inkLight bn-text">
                ফটোকার্ড টেমপ্লেট গ্যালারি ({TEMPLATE_CATALOG.length}টি অরিজিনাল স্টাইল)
              </h1>
              <p className="text-xs sm:text-sm text-inkMuted max-w-2xl bn-text">
                বাংলাদেশি নিউজরুমের প্রতিটি বিভাগের জন্য নিজস্ব ডিজাইন ও রঙ। প্রিভিউ দেখে বা সরাসরি এডিট বাটনে ক্লিক করে কার্ড কাস্টমাইজ করুন।
              </p>
            </div>
            <div className="text-xs font-mono tabular-nums text-inkMuted shrink-0 bn-text">
              দেখানো হচ্ছে: <strong className="text-inkLight">{filteredTemplates.length}</strong> /{' '}
              {TEMPLATE_CATALOG.length} ({activeCategoryMeta.labelBn})
            </div>
          </div>
        </div>
      </div>

      {/* Sticky Filter Bar */}
      <div className="sticky top-16 z-30 border-b border-hairline bg-desk/95 backdrop-blur">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 space-y-3">
          {/* Top Row: Search + Aspect Ratio Filter */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-lg">
              <Search className="w-4 h-4 text-inkMuted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="টেমপ্লেটের নাম, বিভাগ বা স্টাইল লিখে খুঁজুন (যেমন: ব্রেকিং, মতামত, ক্রিকেট, ১৬:৯)..."
                className="w-full rounded-lg bg-panel border border-hairline pl-9 pr-9 py-2 text-xs sm:text-[13px] text-inkLight placeholder:text-inkMuted/80 outline-none focus:border-editorialTeal bn-text"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="খোঁজা মুছুন"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-inkMuted hover:text-inkLight cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <span className="text-xs font-semibold text-inkMuted bn-text">অনুপাত:</span>
              <div className="inline-flex items-center rounded-lg border border-hairline bg-panel p-0.5">
                {ASPECT_FILTERS.map((af) => {
                  const active = aspectFilter === af.id;
                  return (
                    <button
                      key={af.id}
                      type="button"
                      onClick={() => setAspectFilter(af.id)}
                      className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer bn-text ${
                        active
                          ? 'bg-[#16181D] text-[#F7F5F0] dark:bg-[#F1EFEA] dark:text-[#141619]'
                          : 'text-inkMuted hover:text-inkLight'
                      }`}
                    >
                      {af.labelBn}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Horizontal Scrollable Category Pills with Live Counts */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
            {NEWSROOM_CATEGORIES.map((cat) => {
              const active = selectedCategory === cat.id;
              const count = categoryCounts[cat.id] || 0;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer bn-text ${
                    active
                      ? 'bg-[#16181D] text-[#F7F5F0] border-[#16181D] dark:bg-[#F1EFEA] dark:text-[#141619] dark:border-[#F1EFEA]'
                      : 'bg-panel border-hairline text-inkMuted hover:text-inkLight hover:bg-elevated/60'
                  }`}
                >
                  <span>{cat.labelBn}</span>
                  <span
                    className={`font-mono text-[10.5px] tabular-nums ${
                      active ? 'opacity-80' : 'text-inkMuted'
                    }`}
                  >
                    ({count})
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Responsive 4-Column Catalog Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {filteredTemplates.length === 0 ? (
          <div className="rounded-xl bg-panel border border-hairline p-10 text-center space-y-3">
            <p className="text-sm font-bold text-inkLight bn-text">
              এই ফিল্টারে কোনো টেমপ্লেট পাওয়া যায়নি
            </p>
            <p className="text-xs text-inkMuted bn-text">
              অন্য ক্যাটাগরি, অনুপাত বা অনুসন্ধান শব্দ পরিবর্তন করে দেখুন।
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('all');
                setAspectFilter('all');
                setSearchQuery('');
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#16181D] text-[#F7F5F0] dark:bg-[#F1EFEA] dark:text-[#141619] text-xs font-bold cursor-pointer bn-text"
            >
              সব ফিল্টার রিসেট করুন
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {filteredTemplates.map((preset) => {
              const catMeta = CATEGORY_MAP[preset.category];
              const isPresetActive = activeCatalogPresetId === preset.id;
              const isEngineMatch = !activeCatalogPresetId && activeTemplateId === preset.baseRendererId;
              return (
                <article
                  key={preset.id}
                  className={`group rounded-xl border p-3.5 flex flex-col justify-between gap-3 transition-colors ${
                    isPresetActive
                      ? 'bg-elevated border-editorialTeal'
                      : isEngineMatch
                        ? 'bg-panel border-editorialTeal/50'
                        : 'bg-panel border-hairline hover:border-inkMuted/60'
                  }`}
                >
                  {/* Thumbnail + Hover Action Overlay */}
                  <div className="relative rounded-lg overflow-hidden">
                    <TemplateMiniPreview preset={preset} />

                    {/* Hover Overlay (desktop hover + focus-within) */}
                    <div className="absolute inset-0 z-20 bg-[#111315]/78 opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity flex flex-col items-center justify-center gap-2 p-3">
                      <button
                        type="button"
                        onClick={() => onPreviewTemplate(preset)}
                        className="w-full max-w-[160px] inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-[#272B30] hover:bg-[#32373E] border border-white/20 text-xs font-bold text-[#F3F1EC] transition-colors cursor-pointer bn-text"
                      >
                        <Eye className="w-3.5 h-3.5 shrink-0" />
                        <span>প্রিভিউ</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onSelectCatalogTemplate(preset)}
                        className="w-full max-w-[160px] inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-[#0E8A8D] hover:bg-[#109DA1] text-xs font-bold text-white transition-colors cursor-pointer bn-text"
                      >
                        <PenSquare className="w-3.5 h-3.5 shrink-0" />
                        <span>এডিট করুন</span>
                      </button>
                    </div>
                  </div>

                  {/* Card Metadata (Crisp Unboxed Editorial Typography) */}
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <h2 className="text-sm font-bold text-inkLight leading-snug line-clamp-1 bn-text">
                        {preset.nameBn}
                      </h2>
                      <span className="text-[11px] font-mono tabular-nums text-inkMuted shrink-0">
                        {preset.aspectRatio}
                      </span>
                    </div>

                    <div className="text-[11.5px] font-medium text-inkMuted truncate bn-text">
                      {catMeta?.labelBn || preset.category} · {preset.styleTag}
                    </div>

                    <p className="text-[11px] text-inkMuted/90 line-clamp-2 leading-relaxed bn-text">
                      {preset.usageNoteBn}
                    </p>
                  </div>

                  {/* Footer Strip + Mobile Quick Buttons */}
                  <div className="pt-2.5 border-t border-hairline flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <span
                        className="w-2.5 h-2.5 rounded-full border border-black/15 dark:border-white/20 shrink-0"
                        style={{ backgroundColor: preset.palette.bg }}
                      />
                      <span
                        className="w-2.5 h-2.5 rounded-full border border-black/15 dark:border-white/20 shrink-0"
                        style={{ backgroundColor: preset.palette.accent }}
                      />
                      <span className="text-[10.5px] text-inkMuted truncate">{preset.palette.name}</span>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0 sm:opacity-85 group-hover:opacity-100">
                      <button
                        type="button"
                        onClick={() => onPreviewTemplate(preset)}
                        className="px-2 py-1 rounded-md border border-hairline bg-desk hover:bg-elevated text-[11px] font-semibold text-inkMuted hover:text-inkLight cursor-pointer bn-text"
                      >
                        প্রিভিউ
                      </button>
                      <button
                        type="button"
                        onClick={() => onSelectCatalogTemplate(preset)}
                        className="px-2.5 py-1 rounded-md bg-[#16181D] text-[#F7F5F0] dark:bg-[#F1EFEA] dark:text-[#141619] text-[11px] font-bold cursor-pointer bn-text"
                      >
                        এডিট করুন
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
};
