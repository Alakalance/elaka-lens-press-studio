import React, { useState } from 'react';
import { ArrowRight, BookOpen, Clock, Eye, FolderKanban, Layers, Sparkles } from 'lucide-react';
import { TEMPLATES } from '../constants/library';
import { CURATED_NEWSROOM_PALETTES, TEMPLATE_CATALOG } from '../constants/templateCatalog';
import { formatSavedTimestampBn, stripHeadlineMarkers } from '../utils/savedWorks';
import { TemplateThumbIcon } from './StudioIcons';
import type {
  AppView,
  CatalogTemplatePreset,
  SavedWorkItem,
  StudioState,
  TemplateDef,
} from '../types/studio';

interface HomeViewProps {
  state: StudioState;
  savedWorks: SavedWorkItem[];
  snapshotUrl: string;
  onQuickStartEditor: (starterInput: string) => void;
  onOpenTemplateInEditor: (templateId: string) => void;
  onPreviewTemplate: (preset: CatalogTemplatePreset) => void;
  onOpenSavedWork: (workId: string) => void;
  onNavigateView: (view: AppView) => void;
}

const FEATURED_TEMPLATE_IDS = [
  'shadhinjanapad_portal',
  'nr_seam_overlap_card',
  'nr_quote_floating_portrait',
  'nr_sports_scoreboard_card',
  'nr_data_table_brief',
  'torn_paper_collage',
  'broadsheet_front',
  'custom_builder',
];

function resolvePreviewPresetForTemplate(
  tpl: TemplateDef,
  state: StudioState
): CatalogTemplatePreset {
  const matched = TEMPLATE_CATALOG.find((item) => item.baseRendererId === tpl.id);
  if (matched) return matched;
  const fallbackPal = CURATED_NEWSROOM_PALETTES[0];
  return {
    id: `home_preview_${tpl.id}`,
    nameBn: tpl.nameBn,
    nameEn: tpl.id,
    category: 'signature_default',
    styleTag: tpl.descBn,
    usageNoteBn: 'এডিটরে ছবি, শিরোনাম ও রঙ কাস্টমাইজ করে সরাসরি নিউজ কার্ড তৈরি করুন।',
    baseRendererId: tpl.id,
    aspectRatio: state.aspectRatio,
    defaultSize:
      state.aspectRatio === '4:5'
        ? { width: 1080, height: 1350 }
        : state.aspectRatio === '16:9'
          ? { width: 1920, height: 1080 }
          : state.aspectRatio === '9:16'
            ? { width: 1080, height: 1920 }
            : { width: 1200, height: 1200 },
    palette: {
      name: fallbackPal.name,
      bg: state.bgColor || fallbackPal.bg,
      surface: fallbackPal.surface,
      text: state.textColor || fallbackPal.text,
      accent: state.accentColor || fallbackPal.accent,
      highlight: state.highlightColor || fallbackPal.highlight,
    },
    headlineFont: state.fontId || 'Noto Serif Bengali',
    accentBarStyle: state.sideBarShow ? state.sideBarStyle : 'none',
    cornerFrameStyle: state.cornerFrameEnabled ? state.cornerFrameStyle : 'none',
    badgeText: state.breakingBadgeText || '● প্রধান সংবাদ',
    footerCta: state.footerCta || 'বিস্তারিত কমেন্টে',
    showHeadlineSideBar: state.sideBarShow,
    showCornerFrame: state.cornerFrameEnabled,
    showQr: state.showQr,
    showSponsor: state.sponsorEnabled,
    headlineAlign: state.textAlign || 'left',
    photoShape:
      state.photoFrameRadiusOverride === 0
        ? 'sharp'
        : tpl.id === 'nr_quote_floating_portrait' || tpl.id === 'quote_portrait_card' || tpl.id === 'news24_circle_quote'
          ? 'circle'
          : 'rounded',
  };
}

export const HomeView: React.FC<HomeViewProps> = ({
  state,
  savedWorks,
  snapshotUrl,
  onQuickStartEditor,
  onOpenTemplateInEditor,
  onPreviewTemplate,
  onOpenSavedWork,
  onNavigateView,
}) => {
  const [starterText, setStarterText] = useState('');

  const featuredTemplates = FEATURED_TEMPLATE_IDS.map((id) =>
    TEMPLATES.find((t) => t.id === id)
  ).filter((t): t is NonNullable<typeof t> => Boolean(t));

  const recentWorks = savedWorks.slice(0, 8);
  const activeTemplateMeta = TEMPLATES.find((t) => t.id === state.template);

  const handleHeroSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onQuickStartEditor(starterText);
  };

  return (
    <main className="bg-desk text-inkLight">
      {/* 1. Editorial Hero Section */}
      <section className="border-b border-hairline">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
            {/* Left Editorial Lead */}
            <div className="lg:col-span-7 flex flex-col justify-between gap-6">
              <div className="space-y-4">
                <p className="text-xs sm:text-[13px] font-medium text-inkMuted bn-text">
                  নিউজরুম ফটোকার্ড ওয়ার্কস্টেশন
                  <span className="mx-2" aria-hidden="true">·</span>
                  {TEMPLATES.length}টি টেমপ্লেট
                  <span className="mx-2" aria-hidden="true">·</span>
                  বাংলা ও ইংরেজি ফন্ট
                </p>

                <h1 className="editorial-display text-3xl sm:text-4xl lg:text-[44px] font-extrabold leading-[1.18] tracking-tight text-inkLight max-w-2xl [text-wrap:balance] bn-text">
                  সংবাদ, মতামত ও ব্রেকিং আপডেটের প্রিন্ট-মানের ফটোকার্ড তৈরি করুন
                </h1>

                <p className="text-[15px] sm:text-base text-inkMuted leading-relaxed max-w-[62ch] bn-text">
                  একই ওয়ার্কস্টেশন থেকে শিরোনাম লিখুন, ছবি ও লোগো বসান, স্পন্সর স্ট্রিপ এবং QR কোড যুক্ত করে সরাসরি সোশ্যাল মিডিয়ার জন্য হাই-রেজল্যুশন কার্ড ডাউনলোড করুন।
                </p>
              </div>

              {/* Quick URL / Headline Starter */}
              <form
                onSubmit={handleHeroSubmit}
                className="rounded-xl bg-panel border border-hairline p-2.5 sm:p-3 space-y-2.5"
              >
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    value={starterText}
                    onChange={(e) => setStarterText(e.target.value)}
                    placeholder="শিরোনাম লিখুন বা খবরের লিংক (URL) পেস্ট করুন..."
                    className="flex-1 min-w-0 rounded-lg bg-desk border border-hairline px-3.5 py-2.5 text-sm text-inkLight placeholder:text-inkMuted/80 outline-none focus:border-editorialTeal bn-text"
                  />
                  <button
                    type="submit"
                    className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-[#16181D] hover:bg-[#242830] text-[#F7F5F0] dark:bg-[#F1EFEA] dark:hover:bg-white dark:text-[#141619] text-sm font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer bn-text"
                  >
                    <span>এডিটরে শুরু করুন</span>
                    <ArrowRight className="w-4 h-4 shrink-0" />
                  </button>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-xs text-inkMuted bn-text">
                  <span>
                    খালি রেখেও সরাসরি এডিটরে যাওয়া যাবে · লিংক দিলে স্বয়ংক্রিয়ভাবে QR সেট হবে
                  </span>
                  <button
                    type="button"
                    onClick={() => onNavigateView('templates')}
                    className="font-semibold text-editorialTeal hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    সব টেমপ্লেট দেখুন →
                  </button>
                </div>
              </form>
            </div>

            {/* Right Specimen Preview Card */}
            <div className="lg:col-span-5 flex">
              <div className="w-full rounded-xl bg-panel border border-hairline p-4 sm:p-5 flex flex-col justify-between gap-4">
                <div className="flex items-center justify-between gap-2 text-xs text-inkMuted border-b border-hairline pb-3 bn-text">
                  <span className="font-semibold text-inkLight">বর্তমান ওয়ার্কস্পেস প্রিভিউ</span>
                  <span className="tabular-nums">
                    {activeTemplateMeta?.nameBn || 'প্রিন্ট এডিটোরিয়াল'} · {state.aspectRatio}
                  </span>
                </div>

                <div className="flex-1 flex items-center justify-center rounded-lg bg-desk border border-hairline overflow-hidden min-h-[210px] p-3">
                  {snapshotUrl ? (
                    <img
                      src={snapshotUrl}
                      alt={stripHeadlineMarkers(state.headline)}
                      referrerPolicy="no-referrer"
                      className="max-h-[240px] w-auto rounded-md border border-hairline object-contain"
                    />
                  ) : (
                    <div className="w-full max-w-sm rounded-lg border border-hairline bg-panel p-4 space-y-2.5 text-left">
                      <div className="flex items-center justify-between text-[11px] font-semibold text-inkMuted bn-text">
                        <span className="text-editorialCrimson">{state.category || 'সংবাদ'}</span>
                        <span className="tabular-nums">{state.dateText}</span>
                      </div>
                      <p className="text-base font-bold leading-snug text-inkLight line-clamp-3 bn-text">
                        {stripHeadlineMarkers(state.headline)}
                      </p>
                      <p className="text-xs text-inkMuted line-clamp-2 bn-text">
                        {state.subhead}
                      </p>
                      <div className="pt-2 border-t border-hairline flex items-center justify-between text-[11px] text-inkMuted">
                        <span className="font-mono">{state.domainText || 'elakalens.com'}</span>
                        <span className="bn-text">{state.footerCta || 'বিস্তারিত কমেন্টে'}</span>
                      </div>
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => onNavigateView('myworks')}
                    className="text-xs font-semibold text-inkMuted hover:text-inkLight transition-colors whitespace-nowrap cursor-pointer bn-text"
                  >
                    সংরক্ষিত কাজ ({savedWorks.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => onQuickStartEditor('')}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-elevated hover:bg-hairline/70 border border-hairline text-xs font-bold text-inkLight transition-colors whitespace-nowrap shrink-0 cursor-pointer bn-text"
                  >
                    <span>এডিটরে ফিরে যান</span>
                    <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Recent Saved Works Horizontal Strip */}
      <section className="border-b border-hairline">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-4">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="editorial-display text-lg sm:text-xl font-bold text-inkLight bn-text">
                সাম্প্রতিক কাজ
              </h2>
              <p className="text-xs sm:text-[13px] text-inkMuted bn-text">
                ব্রাউজারে সেভ করা সর্বশেষ ফটোকার্ডগুলো এক ক্লিকে আবার এডিট করুন
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigateView('myworks')}
              className="text-xs sm:text-[13px] font-semibold text-editorialTeal hover:underline whitespace-nowrap shrink-0 cursor-pointer bn-text"
            >
              সব কাজ দেখুন ({savedWorks.length}) →
            </button>
          </div>

          {recentWorks.length === 0 ? (
            <div className="rounded-xl bg-panel border border-hairline p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <p className="text-sm font-semibold text-inkLight bn-text">
                  এখনো কোনো কার্ড "আমার কাজ"-এ সেভ করা হয়নি
                </p>
                <p className="text-xs text-inkMuted bn-text">
                  এডিটরে কার্ড তৈরি করে উপরের "সেভ" বাটনে ক্লিক করলে থাম্বনেইলসহ এখানে জমা থাকবে।
                </p>
              </div>
              <button
                type="button"
                onClick={() => onQuickStartEditor('')}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-elevated hover:bg-hairline/70 border border-hairline text-xs font-bold text-inkLight whitespace-nowrap shrink-0 cursor-pointer bn-text"
              >
                <span>প্রথম কার্ড তৈরি করুন</span>
                <ArrowRight className="w-3.5 h-3.5 shrink-0" />
              </button>
            </div>
          ) : (
            <div className="flex gap-4 overflow-x-auto pb-2 snap-x">
              {recentWorks.map((work) => (
                <button
                  key={work.id}
                  type="button"
                  onClick={() => onOpenSavedWork(work.id)}
                  className="snap-start w-[240px] sm:w-[260px] shrink-0 text-left rounded-xl bg-panel hover:bg-elevated/50 border border-hairline p-3 transition-colors cursor-pointer flex flex-col gap-2.5"
                >
                  <div className="w-full h-36 rounded-lg bg-desk border border-hairline overflow-hidden flex items-center justify-center">
                    {work.thumbnailDataUrl ? (
                      <img
                        src={work.thumbnailDataUrl}
                        alt={work.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="p-3 text-center space-y-1">
                        <FolderKanban className="w-5 h-5 mx-auto text-inkMuted" />
                        <p className="text-[11px] text-inkMuted line-clamp-2 bn-text">
                          {work.title}
                        </p>
                      </div>
                    )}
                  </div>
                  <div className="space-y-1 min-w-0">
                    <div className="text-[13px] font-bold text-inkLight truncate bn-text">
                      {work.title}
                    </div>
                    <div className="flex items-center gap-1.5 text-[11px] text-inkMuted truncate tabular-nums bn-text">
                      <span className="truncate">{work.templateNameBn}</span>
                      <span aria-hidden="true">·</span>
                      <span className="shrink-0">{work.aspectRatio}</span>
                      <span aria-hidden="true">·</span>
                      <span className="shrink-0">{formatSavedTimestampBn(work.updatedAt)}</span>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 3. Compact 3-Step Workflow Strip */}
      <section className="border-b border-hairline bg-panel/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-hairline rounded-xl border border-hairline bg-panel">
            <div className="p-5 space-y-1.5">
              <div className="text-xs font-mono tabular-nums text-editorialTeal font-semibold">
                ০১ · কনটেন্ট ও ছবি
              </div>
              <h3 className="text-sm font-bold text-inkLight bn-text">
                শিরোনাম, ছবি ও কাস্টম এলিমেন্ট
              </h3>
              <p className="text-xs text-inkMuted leading-relaxed bn-text">
                যেকোনো অংশ *তারকা* দিয়ে হাইলাইট করুন, ক্লিপবোর্ড থেকে ছবি পেস্ট করুন এবং ফ্রেম ড্র্যাগ করে সাজান।
              </p>
            </div>
            <div className="p-5 space-y-1.5">
              <div className="text-xs font-mono tabular-nums text-editorialTeal font-semibold">
                ০২ · টেমপ্লেট ও রঙ
              </div>
              <h3 className="text-sm font-bold text-inkLight bn-text">
                {TEMPLATES.length}টি ইঞ্জিন ও {TEMPLATE_CATALOG.length}টি প্রিসেট
              </h3>
              <p className="text-xs text-inkMuted leading-relaxed bn-text">
                ব্রেকিং ওয়্যার, কোট কার্ড বা কাস্টম লেআউটে ১২টি নিউজপ্রিন্ট প্যালেট এবং ৩-দিকের অ্যালাইনমেন্ট ব্যবহার করুন।
              </p>
            </div>
            <div className="p-5 space-y-1.5">
              <div className="text-xs font-mono tabular-nums text-editorialTeal font-semibold">
                ০৩ · এক্সপোর্ট ও অটোমেশন
              </div>
              <h3 className="text-sm font-bold text-inkLight bn-text">
                স্পন্সর স্ট্রিপ ও HD PNG এক্সপোর্ট
              </h3>
              <p className="text-xs text-inkMuted leading-relaxed bn-text">
                সোশ্যাল প্রিভিউ (Facebook, Instagram, YouTube) দেখে এক ক্লিকে প্রিন্ট-ক্লিয়ার HD PNG ডাউনলোড করুন।
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Featured Templates Preview Grid */}
      <section>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <h2 className="editorial-display text-lg sm:text-xl font-bold text-inkLight bn-text">
                জনপ্রিয় এডিটোরিয়াল টেমপ্লেট
              </h2>
              <p className="text-xs sm:text-[13px] text-inkMuted bn-text">
                যেকোনো টেমপ্লেটে ক্লিক করে সরাসরি এডিটরে কাজ শুরু করুন
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigateView('templates')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-panel hover:bg-elevated border border-hairline text-xs font-bold text-inkLight transition-colors whitespace-nowrap shrink-0 cursor-pointer bn-text"
            >
              <Layers className="w-3.5 h-3.5 text-editorialTeal shrink-0" />
              <span>সব টেমপ্লেট দেখুন →</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {featuredTemplates.map((tpl) => {
              const isSelected = tpl.id === state.template;
              return (
                <article
                  key={tpl.id}
                  onClick={() => onOpenTemplateInEditor(tpl.id)}
                  className={`group text-left rounded-xl p-4 border transition-colors cursor-pointer flex flex-col justify-between gap-3 ${
                    isSelected
                      ? 'bg-elevated border-editorialTeal'
                      : 'bg-panel hover:bg-elevated/60 border-hairline'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="w-11 h-9 rounded-lg bg-desk border border-hairline flex items-center justify-center text-inkLight shrink-0">
                      <TemplateThumbIcon id={tpl.id} />
                    </div>
                    <span className="text-[11px] font-medium text-inkMuted bn-text">
                      {tpl.isNewsroom ? 'নিউজরুম' : tpl.isNew ? 'প্রো' : 'ক্লাসিক'}
                    </span>
                  </div>
                  <div className="space-y-1">
                    <h3 className="text-sm font-bold text-inkLight group-hover:text-editorialTeal transition-colors bn-text">
                      {tpl.nameBn}
                    </h3>
                    <p className="text-xs text-inkMuted line-clamp-2 bn-text">
                      {tpl.descBn}
                    </p>
                  </div>
                  <div className="pt-2 border-t border-hairline flex items-center justify-between gap-2 text-xs font-semibold bn-text">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onPreviewTemplate(resolvePreviewPresetForTemplate(tpl, state));
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-desk hover:bg-elevated border border-hairline text-inkMuted hover:text-inkLight transition-colors cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5 shrink-0" />
                      <span>প্রিভিউ</span>
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onOpenTemplateInEditor(tpl.id);
                      }}
                      className="inline-flex items-center gap-1 text-editorialTeal hover:underline cursor-pointer"
                    >
                      <span>ব্যবহার করুন</span>
                      <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>

          <div className="pt-2 flex flex-wrap items-center justify-between gap-3 text-xs text-inkMuted border-t border-hairline bn-text">
            <div className="flex items-center gap-4">
              <span className="inline-flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-editorialTeal" />
                {TEMPLATES.length}টি টেমপ্লেট ইঞ্জিন · {TEMPLATE_CATALOG.length}টি ক্যাটালগ প্রিসেট
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-editorialTeal" />
                অফলাইন-রেডি ব্রাউজার স্টোরেজ
              </span>
            </div>
            <button
              type="button"
              onClick={() => onNavigateView('learn')}
              className="inline-flex items-center gap-1.5 font-semibold text-inkLight hover:text-editorialTeal cursor-pointer"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>ব্যবহার নির্দেশিকা ও শর্টকাট দেখুন</span>
            </button>
          </div>
        </div>
      </section>
    </main>
  );
};
