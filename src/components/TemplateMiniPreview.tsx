import React from 'react';
import type { CatalogTemplatePreset, InfoRowItem } from '../types/studio';

interface TemplateMiniPreviewProps {
  preset: CatalogTemplatePreset;
  compact?: boolean;
}

const DEFAULT_SAMPLE_ROWS: InfoRowItem[] = [
  { label: 'পদসংখ্যা', value: '৪২০ জন' },
  { label: 'যোগ্যতা', value: 'স্নাতক পাস' },
  { label: 'শেষ সময়', value: '২৫ ডিসেম্বর' },
];

const MiniCornerMarks: React.FC<{
  styleType: CatalogTemplatePreset['cornerFrameStyle'];
  color: string;
  compact?: boolean;
}> = ({ styleType, color, compact }) => {
  if (styleType === 'none') return null;
  const inset = compact ? 'inset-1' : 'inset-1.5';
  if (styleType === 'double_frame') {
    return (
      <div
        className={`pointer-events-none absolute ${inset} border opacity-45`}
        style={{ borderColor: color }}
      />
    );
  }
  const sizeCls =
    styleType === 'corner_boxes'
      ? compact
        ? 'w-1.5 h-1.5 border'
        : 'w-2 h-2 border-[1.5px]'
      : compact
        ? 'w-2 h-2'
        : 'w-2.5 h-2.5';

  if (styleType === 'corner_boxes') {
    return (
      <div className={`pointer-events-none absolute ${inset} opacity-65`}>
        <span className={`absolute top-0 left-0 ${sizeCls}`} style={{ borderColor: color }} />
        <span className={`absolute top-0 right-0 ${sizeCls}`} style={{ borderColor: color }} />
        <span className={`absolute bottom-0 left-0 ${sizeCls}`} style={{ borderColor: color }} />
        <span className={`absolute bottom-0 right-0 ${sizeCls}`} style={{ borderColor: color }} />
      </div>
    );
  }

  return (
    <div className={`pointer-events-none absolute ${inset} opacity-70`}>
      <span
        className={`absolute top-0 left-0 border-t-2 border-l-2 ${sizeCls}`}
        style={{ borderColor: color }}
      />
      <span
        className={`absolute top-0 right-0 border-t-2 border-r-2 ${sizeCls}`}
        style={{ borderColor: color }}
      />
      <span
        className={`absolute bottom-0 left-0 border-b-2 border-l-2 ${sizeCls}`}
        style={{ borderColor: color }}
      />
      <span
        className={`absolute bottom-0 right-0 border-b-2 border-r-2 ${sizeCls}`}
        style={{ borderColor: color }}
      />
    </div>
  );
};

function isLightHexColor(hex: string): boolean {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return false;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return (r * 299 + g * 587 + b * 114) / 1000 > 145;
}

export const TemplateMiniPreview: React.FC<TemplateMiniPreviewProps> = ({
  preset,
  compact = false,
}) => {
  const {
    palette,
    baseRendererId,
    cornerFrameStyle,
    badgeText,
    headlineFont,
    showHeadlineSideBar,
    showCornerFrame,
    showQr,
    showSponsor,
    showTopBorder,
    sampleHeadline,
    sampleSubhead,
    sampleInfoRows,
  } = preset;

  const isLightBg = isLightHexColor(palette.bg);
  // Batch-1 designs on a dark card keep a warm dark variant of the bottom
  // advertisement bar; every other redo design uses the cream ad bar.
  const darkAdMini = Boolean(
    preset.designVariant && !preset.designVariant.startsWith('redo2_') && !isLightBg
  );
  const titlePreview = (sampleHeadline || preset.nameBn).replace(/\*/g, '');
  const rows = (sampleInfoRows && sampleInfoRows.length ? sampleInfoRows : DEFAULT_SAMPLE_ROWS).slice(
    0,
    3
  );
  const heightCls = compact ? 'h-28 p-2' : 'h-44 p-3';
  const cleanBadge = badgeText.replace(/^[●❝▶⚡🔴✦\s]+/, '').trim() || badgeText;


  /* Redo batch (6 sample templates): mini previews that match the new canvas
     layouts — framed broadsheet, seam split, breaking banner, collage,
     magazine cover, kicker editorial — each with its own placeholder scene. */
  const sceneBg: Record<string, string> = {
    redo_broadsheet: 'linear-gradient(180deg,#8FA3B0 0%,#D9BE96 52%,#4A4238 53%,#3B3630 100%)',
    redo_seam: 'linear-gradient(180deg,#5E7E96 0%,#E8CFA3 58%,#33484A 59%,#24383A 100%)',
    redo_dark_bbc: 'linear-gradient(180deg,#05070D 0%,#1A1220 55%,#3A1420 78%,#070709 100%)',
    redo_torn: 'linear-gradient(180deg,#C9A877 0%,#E6CDA2 45%,#5E4630 46%,#2A1D12 100%)',
    redo_magazine: 'linear-gradient(180deg,#8FA8B8 0%,#EFDCB8 42%,#55694F 62%,#22301F 100%)',
    redo_kicker: 'linear-gradient(180deg,#93AEC2 0%,#E9D9B4 55%,#EFE6D2 56%,#5E7350 100%)',
    redo2_portal: 'linear-gradient(180deg,#7E93A6 0%,#D9BE96 55%,#4A4238 56%,#3B3630 100%)',
    redo2_clean: 'linear-gradient(180deg,#93AEC2 0%,#E9D9B4 55%,#EFE6D2 56%,#5E7350 100%)',
    redo2_psd: 'linear-gradient(180deg,#5E7E96 0%,#E8CFA3 58%,#33484A 59%,#24383A 100%)',
    redo2_split: 'linear-gradient(180deg,#C9A877 0%,#E6CDA2 45%,#5E4630 46%,#2A1D12 100%)',
    redo2_ticker: 'linear-gradient(180deg,#05070D 0%,#1A1220 55%,#3A1420 78%,#070709 100%)',
    redo2_quote: 'linear-gradient(160deg,#5A3420 0%,#33200F 55%,#17100B 100%)',
    redo3_weather: 'linear-gradient(180deg,#16283E 0%,#2E4A66 55%,#101E2E 100%)',
    redo3_collage: 'linear-gradient(160deg,#2A2F3D 0%,#1B1E26 100%)',
    redo3_medallion: 'linear-gradient(180deg,#5A3420,#17100B)',
    redo4_cinematic: 'linear-gradient(180deg,#0E3A4A 0%,#2E7D8C 45%,#E8B87A 62%,#06222E 100%)',
    redo4_brush: 'linear-gradient(180deg,#C9A877 0%,#E6CDA2 45%,#5E4630 46%,#2A1D12 100%)',
    redo4_thumb: 'linear-gradient(180deg,#05070D 0%,#1A1220 55%,#3A1420 78%,#070709 100%)',
    redo4_duotone: 'linear-gradient(160deg,#4F46A8 0%,#23205E 60%,#1E1B4B 100%)',
    redo5_polaroid: 'linear-gradient(180deg,#7E93A6 0%,#D9BE96 55%,#4A4238 56%,#3B3630 100%)',
    redo5_film: 'linear-gradient(180deg,#5E7E96 0%,#E8CFA3 55%,#33484A 100%)',
    redo5_beforeafter: 'linear-gradient(135deg,#6B6257 0%,#6B6257 49%,#7E93A6 51%,#3B3630 100%)',
    redo5_retro: 'linear-gradient(180deg,#8FA8B8 0%,#EFDCB8 42%,#55694F 62%,#22301F 100%)',
    redo5_glass: 'linear-gradient(135deg,#312E81 0%,#0E7490 55%,#86198F 100%)',
    redo5_scorecard: 'linear-gradient(180deg,#14532D 0%,#0B3D2E 100%)',
    redo5_recipe: 'radial-gradient(circle at 50% 45%,#D97706 0%,#C2410C 45%,#FFFDF6 72%)',
    redo5_admission: 'linear-gradient(180deg,#93AEC2 0%,#E9D9B4 55%,#5E7350 100%)',
    redo6_ticket: 'linear-gradient(180deg,#C9A877 0%,#E6CDA2 45%,#5E4630 46%,#2A1D12 100%)',
    redo6_stamp: 'linear-gradient(180deg,#8FA8B8 0%,#EFDCB8 42%,#55694F 62%,#22301F 100%)',
    redo6_bubble: 'radial-gradient(circle at 50% 40%,#D9B48F 0%,#8A6A4A 55%,#4A3826 100%)',
    redo6_countdown: 'linear-gradient(180deg,#5E7E96 0%,#E8CFA3 55%,#33484A 100%)',
    redo6_postcard: 'linear-gradient(180deg,#7FB3C8 0%,#E8D9A8 55%,#2E7D8C 56%,#155E75 100%)',
  };
  const renderRedoBody = () => {
    const variant = preset.designVariant || '';
    const scene = sceneBg[variant];
    const hl = (
      <div
        className={`${compact ? 'text-[9px]' : 'text-[11px]'} font-extrabold leading-snug line-clamp-2 bn-text`}
        style={{ fontFamily: `'${headlineFont}', sans-serif` }}
      >
        {titlePreview}
      </div>
    );
    switch (variant) {
      case 'redo_broadsheet':
        return (
          <div className="relative z-10 min-h-0 flex-1 overflow-hidden flex flex-col border px-2 py-1.5" style={{ borderColor: `${palette.text}66` }}>
            <div className="flex items-center justify-between text-[6.5px] font-bold">
              <span className="opacity-70">ঢাকা</span>
              <span className="tracking-widest">ELAKALENS</span>
              <span style={{ color: palette.accent }}>প্রথম পাতা</span>
            </div>
            <div className="mt-1 h-[3px]" style={{ backgroundColor: palette.text }} />
            <div className="mt-[2px] h-px" style={{ backgroundColor: palette.text }} />
            <div className="mt-1">{hl}</div>
            <div className="mt-1 h-6 shrink-0 border" style={{ background: scene, borderColor: `${palette.text}55` }} />
            <div className="mt-1 grid grid-cols-3 gap-1 border-t pt-1" style={{ borderColor: `${palette.text}44` }}>
              {rows.map((r, i) => (
                <div key={i} className="min-w-0">
                  <div className="text-[6px] font-extrabold truncate" style={{ color: palette.accent }}>{r.label}</div>
                  <div className="text-[6.5px] font-bold truncate">{r.value}</div>
                </div>
              ))}
            </div>
          </div>
        );
      case 'redo_seam':
        return (
          <div className="relative z-10 min-h-0 flex-1 overflow-hidden flex flex-col -mx-3 -mt-3">
            <div className="relative h-[52%]" style={{ background: scene }}>
              <span className="absolute top-1.5 left-2 text-[7px] font-extrabold tracking-widest text-white">ELAKALENS</span>
              <span
                className="absolute -bottom-2 left-3 z-10 px-1.5 py-0.5 text-[6.5px] font-extrabold text-white bn-text"
                style={{ backgroundColor: palette.accent }}
              >
                {cleanBadge}
              </span>
            </div>
            <div className="relative flex-1 px-3 pt-3.5" style={{ borderLeft: `5px solid ${palette.accent}` }}>
              {hl}
              <div className="mt-1 text-[7px] opacity-70 line-clamp-1 bn-text">{sampleSubhead}</div>
            </div>
          </div>
        );
      case 'redo_dark_bbc':
        return (
          <div className="relative z-10 min-h-0 flex-1 overflow-hidden flex flex-col -mx-3 -mt-3 bg-[#070709] text-white">
            <div
              className="flex items-center justify-between px-2.5 py-1.5"
              style={{ backgroundColor: palette.accent }}
            >
              <span className="text-[10px] font-black tracking-wide">● BREAKING</span>
              <span className="text-[6.5px] font-extrabold tracking-widest">ELAKALENS</span>
            </div>
            <div className="h-[38%]" style={{ background: scene }} />
            <div className="px-2.5 pt-1.5">
              <span className="inline-block -skew-x-12 px-1.5 py-0.5 text-[6.5px] font-black text-white" style={{ backgroundColor: palette.accent }}>LIVE</span>
              <span className="ml-1 inline-block -skew-x-12 bg-white px-1.5 py-0.5 text-[6.5px] font-black text-[#111827] bn-text">{cleanBadge}</span>
            </div>
            <div className="px-2.5 pt-1">{hl}</div>
          </div>
        );
      case 'redo_torn':
        return (
          <div className="relative z-10 min-h-0 flex-1 overflow-hidden">
            <div className="absolute top-0 left-0 text-[7px] font-extrabold tracking-widest">ELAKALENS</div>
            <div className="absolute top-3 left-0 w-[88%] -rotate-1 bg-[#FFFDF6] px-2 py-2 shadow-md text-[#1C1712]">
              <span className="absolute -top-1.5 left-3 h-2.5 w-8 -rotate-6 bg-[#E8C584]/80" />
              <span
                className="absolute bottom-1 right-1.5 rotate-3 border px-1 py-px text-[6px] font-extrabold bn-text"
                style={{ borderColor: palette.accent, color: palette.accent }}
              >
                {cleanBadge}
              </span>
              {hl}
              <div className="mt-1 text-[7px] opacity-70 line-clamp-1 bn-text">{sampleSubhead}</div>
            </div>
            <div className="absolute bottom-0 right-0 w-[74%] rotate-1 bg-white p-1 pb-2.5 shadow-md">
              <div className="h-9" style={{ background: scene }} />
            </div>
          </div>
        );
      case 'redo_magazine':
        return (
          <div className="relative z-10 min-h-0 flex-1 overflow-hidden -mx-3 -mt-3 text-white" style={{ background: scene }}>
            <div className="absolute inset-1.5 border border-white/50" />
            <div className="absolute top-2.5 inset-x-0 text-center text-[9px] font-black tracking-[0.3em]">ELAKALENS</div>
            <span
              className="absolute top-8 left-3 px-1.5 py-0.5 text-[6.5px] font-extrabold text-white bn-text"
              style={{ backgroundColor: palette.accent }}
            >
              {cleanBadge}
            </span>
            <div className="absolute top-[34%] left-3 w-[55%]">
              <div className="h-[3px] w-5 bg-[#FACC15]" />
              <div className="mt-1 text-[7.5px] font-bold leading-snug line-clamp-2 bn-text">{sampleSubhead}</div>
            </div>
            <div className="absolute bottom-2 left-3 right-3">
              <div className="mb-1 h-1 w-6" style={{ backgroundColor: palette.accent }} />
              {hl}
            </div>
          </div>
        );
      case 'redo_kicker':
        return (
          <div className="relative z-10 min-h-0 flex-1 overflow-hidden flex flex-col">
            <div className="flex items-center justify-between text-[7px] font-extrabold tracking-widest">
              <span>ELAKALENS</span>
              <span className="opacity-60 tracking-normal">ঢাকা</span>
            </div>
            <div className="mt-1.5 flex items-center gap-1">
              <span className="h-2 w-2 shrink-0" style={{ backgroundColor: palette.accent }} />
              <span className="text-[7.5px] font-extrabold bn-text" style={{ color: palette.accent }}>{cleanBadge}</span>
              <span className="h-px flex-1" style={{ backgroundColor: `${palette.text}44` }} />
            </div>
            <div className="relative mt-1">
              <span className="absolute -top-2 right-0 text-[34px] font-black leading-none" style={{ color: `${palette.accent}1F` }}>০১</span>
              {hl}
              <div className="mt-1 text-[7px] opacity-70 line-clamp-1 bn-text">{sampleSubhead}</div>
            </div>
            <div className="relative mt-1.5 flex-1 ml-8">
              <div className="absolute inset-0 translate-x-1 translate-y-1" style={{ backgroundColor: palette.accent }} />
              <div className="absolute inset-0" style={{ background: scene }} />
            </div>
          </div>
        );
      /* ---- Redo batch 2 (advertisement bar at the bottom of every card) ---- */
      case 'redo2_portal':
        return (
          <div className="relative z-10 min-h-0 flex-1 overflow-hidden flex flex-col -mx-3 -mt-3">
            <div className="relative h-[54%]" style={{ background: scene }}>
              <span className="absolute top-1.5 left-2 rounded-full bg-white px-2 py-0.5 text-[6.5px] font-black tracking-widest text-[#14181E]">
                ELAKALENS
              </span>
              <span className="absolute top-1.5 right-2 rotate-2 bg-[#C81E1E] px-1.5 py-0.5 text-[6px] font-extrabold text-white bn-text">
                আজকের খবর
              </span>
              <span
                className="absolute -bottom-2 left-3 z-10 px-1.5 py-0.5 text-[6.5px] font-extrabold text-white bn-text"
                style={{ backgroundColor: palette.accent }}
              >
                {cleanBadge}
              </span>
            </div>
            <div className="relative flex-1 px-3 pt-3.5 text-center text-white" style={{ background: 'linear-gradient(180deg,#1D4ED8,#152E7A)' }}>
              {hl}
              <div className="mt-1.5 flex items-center justify-between border-t border-white/35 pt-1 text-[6px] font-bold">
                <span className="opacity-80 bn-text">ঢাকা</span>
                <span className="rounded-full bg-white px-1.5 py-px text-[#1D4ED8] bn-text">{preset.footerCta}</span>
                <span className="tracking-widest">f ▶ 𝕏</span>
              </div>
            </div>
          </div>
        );
      case 'redo2_clean':
        return (
          <div className="relative z-10 min-h-0 flex-1 overflow-hidden flex flex-col -mx-3 -mt-3 bg-white text-[#14181E]">
            <div className="relative px-3 pt-2">
              <span className="text-[6.5px] font-semibold text-[#6B7280] bn-text">ঢাকা, আজ</span>
              <span className="absolute top-0 right-0 bg-[#C81E1E] px-2.5 py-1 text-[8px] font-black tracking-wide text-white">
                ELAKA<span className="text-[#FDE047]">LENS</span>
              </span>
              <div className="mt-2 flex gap-1.5">
                <span className="w-[3px] shrink-0 bg-[#C81E1E]" />
                <div className="min-w-0">
                  {hl}
                  <div className="mt-0.5 text-[7px] text-[#5B6470] line-clamp-1 bn-text">{sampleSubhead}</div>
                </div>
              </div>
            </div>
            <div className="mt-2 flex-1 border-t-[3px] border-[#C81E1E]" style={{ background: scene }} />
          </div>
        );
      case 'redo2_psd':
        return (
          <div className="relative z-10 min-h-0 flex-1 overflow-hidden flex flex-col -mx-3 -mt-3 bg-white text-[#241712]">
            <div className="px-2.5 py-2 text-center text-white" style={{ background: 'linear-gradient(135deg,#A63A17,#7C2A10)' }}>
              <div className="mb-0.5 flex items-center justify-between text-[6px] font-bold">
                <span className="opacity-85 bn-text">ঢাকা</span>
                <span className="rounded-full border border-white/70 px-1.5 py-px bn-text">{cleanBadge}</span>
              </div>
              {hl}
            </div>
            <div className="mx-2.5 mt-2 min-h-0 flex-1 border" style={{ background: scene, borderColor: 'rgba(36,23,18,0.28)' }} />
            <div className="px-2.5 pb-2 pt-1 text-center">
              <div className="text-[7px] font-semibold text-[#6B5A4E] line-clamp-1 bn-text">{sampleSubhead}</div>
              <div className="mt-1 text-[8px] leading-none tracking-[0.4em] text-[#A63A17]">●●●</div>
              <span className="mt-1 inline-block rounded-full bg-[#A63A17] px-2 py-0.5 text-[6.5px] font-extrabold text-white bn-text">
                — {preset.footerCta} —
              </span>
              <div className="mt-1 flex items-center justify-between text-[6.5px] font-extrabold">
                <span>elakalens.com</span>
                <span className="tracking-widest">ELAKALENS</span>
              </div>
            </div>
          </div>
        );
      case 'redo2_split':
        return (
          <div className="relative z-10 min-h-0 flex-1 overflow-hidden -mx-3 -mt-3 text-white" style={{ background: 'linear-gradient(135deg,#0E3527,#061A12)' }}>
            <div
              className="absolute inset-y-0 left-0 w-[52%]"
              style={{ background: scene, clipPath: 'polygon(0 0, 100% 0, 82% 100%, 0 100%)' }}
            />
            <div className="relative ml-[54%] flex h-full min-w-0 flex-col px-2 py-2">
              <span className="inline-block self-start px-1.5 py-0.5 text-[6.5px] font-extrabold text-white bn-text" style={{ backgroundColor: palette.accent }}>
                {cleanBadge}
              </span>
              <div className="mt-1.5">{hl}</div>
              <div className="mt-1.5 space-y-0.5 border-t border-white/25 pt-1">
                {rows.map((r, i) => (
                  <div key={i} className="flex items-center justify-between gap-1 text-[6.5px]">
                    <span className="truncate opacity-75 bn-text">{r.label}</span>
                    <span className="shrink-0 font-black text-[#FACC15] bn-text">{r.value}</span>
                  </div>
                ))}
              </div>
              <div className="mt-auto text-[6.5px] font-extrabold tracking-widest">ELAKALENS</div>
            </div>
          </div>
        );
      case 'redo2_ticker':
        return (
          <div className="relative z-10 min-h-0 flex-1 overflow-hidden flex flex-col -mx-3 -mt-3 text-white">
            <div className="relative h-[50%]" style={{ background: scene }}>
              <span className="absolute top-1.5 left-2 rounded bg-black/70 px-1.5 py-0.5 text-[6.5px] font-extrabold tracking-widest">
                ELAKALENS
              </span>
              <span className="absolute -bottom-2.5 left-3 z-10 -rotate-2 rounded bg-[#D92638] px-2 py-0.5 text-[8px] font-black bn-text">
                ● ব্রেকিং নিউজ
              </span>
            </div>
            <div className="relative flex-1 px-3 pt-4 text-center" style={{ background: 'linear-gradient(180deg,#2A070D,#12040A)' }}>
              {hl}
            </div>
            <div className="flex items-center bg-[#D92638] text-[6.5px] font-bold">
              <span className="bg-[#7F1020] px-2 py-1 font-black bn-text">সর্বশেষ</span>
              <span className="min-w-0 flex-1 truncate px-1.5 bn-text">{sampleSubhead}</span>
              <span className="px-2 font-extrabold tracking-widest">ELAKALENS</span>
            </div>
          </div>
        );
      case 'redo2_quote':
        return (
          <div className="relative z-10 min-h-0 flex-1 overflow-hidden -mx-3 -mt-3 text-white" style={{ background: scene }}>
            <span className="absolute top-1.5 left-2.5 text-[6.5px] font-extrabold tracking-widest">ELAKALENS</span>
            <span className="absolute top-4 left-2 font-serif text-[26px] font-black leading-none text-[#FCD34D]">“</span>
            <div className="absolute left-2.5 top-[34%] w-[47%]">{hl}</div>
            <div
              className="absolute right-2.5 top-[13%] aspect-[3/4] w-[42%] rounded-md border"
              style={{ background: 'linear-gradient(180deg,#5A3420,#17100B)', borderColor: 'rgba(252,211,77,0.55)' }}
            >
              <span className="absolute left-1/2 top-[16%] h-5 w-5 -translate-x-1/2 rounded-full bg-[#0F0A06]" />
              <span className="absolute bottom-0 left-1/2 h-[46%] w-[86%] -translate-x-1/2 rounded-t-full bg-[#0F0A06]" />
            </div>
            <div className="absolute bottom-2 right-2.5 text-right">
              <div className="text-[7.5px] font-extrabold bn-text">{sampleSubhead}</div>
              <div className="text-[6.5px] font-bold text-[#FCD34D] bn-text">{cleanBadge}</div>
            </div>
            <div className="absolute bottom-2 left-2.5 text-[6.5px] font-extrabold">elakalens.com</div>
          </div>
        );

      /* ---- Redo batch 3 (advertisement bar at the bottom of every card) ---- */
      case 'redo3_weather':
        return (
          <div className="relative z-10 min-h-0 flex-1 overflow-hidden -mx-3 -mt-3 text-white" style={{ background: scene }}>
            <span className="absolute top-1.5 left-2 text-[6.5px] font-extrabold tracking-widest">ELAKALENS</span>
            <div className="absolute inset-x-3 top-[13%] rounded-xl border border-white/50 bg-white/20 px-2.5 py-2 backdrop-blur-[1px]">
              <div className="flex items-center justify-between text-[6.5px] font-extrabold bn-text">
                <span className="rounded-full bg-[#0A2846]/60 px-1.5 py-px">{cleanBadge}</span>
                <span>ঢাকা</span>
              </div>
              <div className="text-[21px] font-black leading-none">৩২°</div>
              <div className="text-[7px] font-bold bn-text">{sampleSubhead}</div>
            </div>
            <div className="absolute inset-x-3 bottom-2">{hl}</div>
          </div>
        );
      case 'redo3_prayer':
        return (
          <div className="relative z-10 min-h-0 flex-1 overflow-hidden -mx-3 -mt-3 text-[#F5E7BC]" style={{ background: 'linear-gradient(180deg,#0B3D2A,#072A1D)' }}>
            <div className="absolute inset-1.5 border border-[#D4AF37]" />
            <div className="relative px-3 pt-2.5 text-center">
              <div className="text-[9px] font-extrabold bn-text">{cleanBadge}</div>
              <div className="mt-1.5 grid grid-cols-3 gap-1.5">
                {['ফজর ৫:১২', 'যোহর ১২:০৫', 'আসর ৩:৪৮', 'মাগরিব ৫:৪৬', 'এশা ৭:০৮', 'সূর্যোদয় ৬:৩৪'].map((t) => (
                  <div key={t} className="flex flex-col items-center">
                    <span className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-[#D4AF37] bg-[#F8F1DC] text-[8px] font-black text-[#0B3D2A]">◷</span>
                    <span className="mt-0.5 text-[5.5px] font-bold bn-text">{t}</span>
                  </div>
                ))}
              </div>
              <div className="mt-1.5">{hl}</div>
            </div>
          </div>
        );
      case 'redo3_market':
        return (
          <div className="relative z-10 min-h-0 flex-1 overflow-hidden -mx-3 -mt-3 bg-[#FBF7EC] text-[#23201A]">
            <div className="flex items-center justify-between bg-[#14532D] px-2.5 py-1.5 text-white">
              <span className="text-[8px] font-extrabold bn-text">{cleanBadge}</span>
              <span className="text-[6px] font-bold tracking-widest">ELAKALENS</span>
            </div>
            <div className="px-2.5 pt-1.5">{hl}</div>
            <div className="mx-2.5 mt-1.5 border border-[#23201A]/40 text-[6.5px]">
              <div className="flex justify-between bg-[#EFE6CF] px-1.5 py-0.5 font-extrabold text-[#14532D] bn-text">
                <span>পণ্য</span><span>গতকাল</span><span>আজ</span><span>পরিবর্তন</span>
              </div>
              {rows.slice(0, 3).map((r, i) => (
                <div key={i} className="flex justify-between border-t border-[#23201A]/20 px-1.5 py-0.5 bn-text">
                  <span className="truncate font-semibold">{r.label}</span>
                  <span className="font-extrabold">{r.value}</span>
                </div>
              ))}
            </div>
          </div>
        );
      case 'redo3_jobs':
        return (
          <div className="relative z-10 min-h-0 flex-1 overflow-hidden -mx-3 -mt-3 bg-[#EEF4FB] text-[#10233F]">
            <div className="h-1 bg-[#123B7A]" />
            <div className="relative px-2.5 pt-2">
              <span className="text-[6.5px] font-extrabold tracking-widest">ELAKALENS</span>
              <span className="absolute left-2.5 top-6 rounded-full bg-[#EA580C] px-1.5 py-px text-[6px] font-extrabold text-white bn-text">চাকরির খোঁজে</span>
              <div className="relative mt-3 h-12 w-12 rounded-full border-[3px] border-[#123B7A] bg-gradient-to-b from-[#93AEC2] to-[#5E7350]">
                <span className="absolute -bottom-2 -right-3 flex h-8 w-8 flex-col items-center justify-center rounded-full bg-[#EA580C] text-white">
                  <span className="text-[8px] font-black leading-none bn-text">৪২০</span>
                  <span className="text-[5px] font-bold bn-text">পদ</span>
                </span>
              </div>
              <div className="absolute right-2.5 top-8 w-[52%]">{hl}</div>
              <div className="mt-2 space-y-0.5 text-[6.5px] font-bold bn-text">
                {rows.slice(0, 3).map((r, i) => (
                  <div key={i}><span className="mr-1 inline-flex h-2.5 w-2.5 items-center justify-center rounded-full bg-[#15803D] text-[6px] text-white">✓</span>{r.label}</div>
                ))}
              </div>
            </div>
          </div>
        );
      case 'redo3_eid':
        return (
          <div className="relative z-10 min-h-0 flex-1 overflow-hidden -mx-3 -mt-3 text-center text-white" style={{ background: 'radial-gradient(circle at 50% 42%,#0A6B50,#032E22 78%)' }}>
            <span className="absolute left-3 top-0 h-8 w-px bg-[#E3B93E]" />
            <span className="absolute left-[9px] top-8 h-5 w-3.5 rounded-md bg-[#F6D87C]" />
            <span className="absolute right-3 top-0 h-11 w-px bg-[#E3B93E]" />
            <span className="absolute right-[9px] top-11 h-5 w-3.5 rounded-md bg-[#F6D87C]" />
            <div className="relative mx-auto mt-5 flex h-[92px] w-[92px] flex-col items-center justify-center rounded-full border-2 border-[#E3B93E] bg-[#032E22]/60 px-2">
              <span className="text-[13px] leading-none text-[#E3B93E]">☾</span>
              <span className="mt-1 text-[15px] font-bold leading-tight text-[#F6D87C] bn-text" style={{ fontFamily: "'Galada', sans-serif" }}>ঈদ মোবারক</span>
            </div>
            <div className="mt-2 px-3">{hl}</div>
          </div>
        );
      case 'redo3_ballot':
        return (
          <div className="relative z-10 min-h-0 flex-1 overflow-hidden -mx-3 -mt-3 bg-[#006A4E] text-white">
            <span className="absolute right-[8%] top-[16%] h-24 w-24 rounded-full bg-[#F42A41]" />
            <span className="absolute left-2.5 top-2 text-[6.5px] font-extrabold tracking-widest">ELAKALENS</span>
            <span className="absolute left-2.5 top-6 rounded-full bg-white px-1.5 py-px text-[6px] font-extrabold text-[#006A4E] bn-text">{cleanBadge}</span>
            <div className="relative mx-auto mt-12 w-[52%]">
              <div className="mx-auto w-[58%] -rotate-3 rounded-sm bg-[#FFFDF4] px-1.5 py-1.5">
                <div className="h-1 bg-[#006A4E]" />
                <div className="mt-1 h-1 w-2/3 bg-[#006A4E]/40" />
                <div className="mt-1 flex justify-end"><span className="flex h-3.5 w-3.5 items-center justify-center border border-[#F42A41] text-[8px] font-black text-[#F42A41]">✓</span></div>
              </div>
              <div className="rounded-md bg-[#E8F3EE] px-2 py-2 text-center">
                <div className="rounded border border-[#006A4E] py-1 text-[9px] font-extrabold text-[#006A4E] bn-text">ব্যালট বাক্স</div>
              </div>
            </div>
            <div className="mt-2 px-3 text-center">{hl}</div>
          </div>
        );
      case 'redo3_scorebug':
        return (
          <div className="relative z-10 min-h-0 flex-1 overflow-hidden -mx-3 -mt-3 flex flex-col text-white">
            <div className="relative h-[42%] bg-gradient-to-b from-[#C9A877] to-[#2A1D12]">
              <span className="absolute left-2 top-1.5 text-[6.5px] font-extrabold tracking-widest">ELAKALENS</span>
              <span className="absolute right-2 top-1.5 rounded-full bg-[#D92638] px-1.5 py-px text-[6px] font-black">● LIVE</span>
              <div className="absolute bottom-1.5 left-0 space-y-1 text-[7px] font-extrabold bn-text">
                <div className="bg-[#0B5D3B] py-0.5 pl-2 pr-3">বাংলাদেশ <span className="text-[#FDE047]">২৪৮/৬</span></div>
                <div className="bg-black/85 py-0.5 pl-2 pr-3">প্রতিপক্ষ <span className="text-[#FDE047]">২২১/১০</span></div>
              </div>
            </div>
            <div className="border-t-4 border-[#D92638] bg-[#0A0C10] px-2.5 py-1.5">
              <span className="rounded-full bg-[#D92638] px-1.5 py-px text-[6px] font-extrabold bn-text">{cleanBadge}</span>
              <div className="mt-1">{hl}</div>
            </div>
            <div className="flex-1 bg-white px-2.5 py-1.5 text-[#1F2937]">
              <div className="text-[7px] font-extrabold text-[#0B5D3B] bn-text">ম্যাচের মূল তথ্য</div>
              <div className="mt-0.5 space-y-0.5 text-[6.5px] font-semibold bn-text">
                <div>◆ শেষ ওভারে দরকার ছিল ১৪ রান</div>
                <div>◆ অধিনায়কের অপরাজিত ৮৩</div>
              </div>
            </div>
          </div>
        );
      case 'redo3_collage':
        return (
          <div className="relative z-10 min-h-0 flex-1 overflow-hidden -mx-3 -mt-3 text-white" style={{ background: scene }}>
            {[0, 1, 2, 3].map((i) => (
              <div
                key={i}
                className="absolute rounded-md bg-white/10 p-1.5"
                style={{
                  left: `${(i % 2) * 46 - 4}%`,
                  top: `${Math.floor(i / 2) * 34 + 2}%`,
                  width: '52%',
                  transform: `rotate(${i % 2 ? 3 : -3}deg)`,
                }}
              >
                <div className="h-1.5 w-1/2 rounded bg-white/25" />
                <div className="mt-1 h-1.5 w-full rounded bg-white/15" />
                <div className="mt-1 h-1.5 w-2/3 rounded bg-white/15" />
              </div>
            ))}
            <div className="absolute right-2 top-[12%] h-[46%] w-[42%] overflow-hidden rounded-lg border border-white/50 bg-gradient-to-b from-[#5A3420] to-[#17100B]">
              <span className="absolute left-1/2 top-[16%] h-5 w-5 -translate-x-1/2 rounded-full bg-[#0F0A06]" />
              <span className="absolute bottom-0 left-1/2 h-[46%] w-[86%] -translate-x-1/2 rounded-t-full bg-[#0F0A06]" />
            </div>
            <div
              className="absolute bottom-0 left-0 w-[88%] px-2.5 pb-2 pt-3"
              style={{ background: 'linear-gradient(135deg,#C81E1E,#7F1020)', clipPath: 'polygon(0 14%, 100% 0, 92% 100%, 0 100%)' }}
            >
              <span className="rounded-full bg-white px-1.5 py-px text-[6px] font-extrabold text-[#B91C1C] bn-text">{cleanBadge}</span>
              <div className="mt-1 w-[86%]">{hl}</div>
            </div>
          </div>
        );
      case 'redo3_medallion':
        return (
          <div className="relative z-10 min-h-0 flex-1 overflow-hidden -mx-3 -mt-3 bg-[#F3EDE2] text-center text-[#2A1A22]">
            <div className="absolute left-1/2 top-[-46%] h-44 w-44 -translate-x-1/2 rounded-full bg-[#E7D8C4]" />
            <span className="absolute left-2.5 top-2 text-[6.5px] font-extrabold tracking-widest">ELAKALENS</span>
            <div className="relative mx-auto mt-4 h-[74px] w-[74px] overflow-hidden rounded-full border-[3px] border-[#5B2144] bg-gradient-to-b from-[#5A3420] to-[#17100B]">
              <span className="absolute left-1/2 top-[18%] h-6 w-6 -translate-x-1/2 rounded-full bg-[#0F0A06]" />
              <span className="absolute bottom-0 left-1/2 h-[46%] w-[86%] -translate-x-1/2 rounded-t-full bg-[#0F0A06]" />
            </div>
            <div className="relative mt-2 px-3">{hl}</div>
            <div className="relative mx-auto mt-2 inline-flex items-center gap-1.5 rounded-full border border-[#5B2144]/40 bg-white py-0.5 pl-2.5 pr-1 text-[7px] font-extrabold bn-text">
              {sampleSubhead}
              <span className="rounded-full bg-[#5B2144] px-1.5 py-px text-[6px] text-white">{cleanBadge}</span>
            </div>
          </div>
        );
      case 'redo3_reverse':
        return (
          <div className="relative z-10 min-h-0 flex-1 overflow-hidden -mx-3 -mt-3 flex flex-col">
            <div className="relative px-2.5 py-2 text-[#FDE047]" style={{ background: 'linear-gradient(135deg,#5C1220,#4A0E18)' }}>
              <span className="rounded-full bg-[#FDE047] px-1.5 py-px text-[6px] font-extrabold text-[#4A0E18] bn-text">{cleanBadge}</span>
              <div className="mt-1.5">{hl}</div>
              <div className="mt-1 border-t-2 border-[#FDE047]/60 pt-1 text-[7px] font-semibold text-white/90 line-clamp-2 bn-text">{sampleSubhead}</div>
            </div>
            <div className="flex-1 border-t-4 border-[#FDE047] bg-gradient-to-b from-[#7E93A6] via-[#D9BE96] to-[#3B3630]" />
          </div>
        );
      case 'redo3_statement':
        return (
          <div className="relative z-10 min-h-0 flex-1 overflow-hidden -mx-3 -mt-3 border-l-[6px] border-[#1D4ED8] bg-white px-2.5 py-2 text-[#16181D]">
            <span className="text-[6.5px] font-extrabold tracking-widest">ELAKALENS</span>
            <div className="font-serif text-[26px] font-black leading-[0.6] text-[#1D4ED8]/25">“</div>
            <div className="mt-1">{hl}</div>
            <div className="mt-2 flex items-center justify-between border-t border-[#16181D]/30 pt-1">
              <span className="text-[7px] font-extrabold bn-text">{sampleSubhead}</span>
              <span className="rounded-full bg-[#EEF2FF] px-1.5 py-px text-[6px] font-extrabold text-[#1D4ED8] bn-text">{cleanBadge}</span>
            </div>
            <div className="mt-1.5 h-9 rounded bg-gradient-to-b from-[#C9A877] to-[#2A1D12]" />
          </div>
        );
      case 'redo3_ribbon':
        return (
          <div className="relative z-10 min-h-0 flex-1 overflow-hidden -mx-3 -mt-3 bg-[#FBF6EA] text-center text-[#1E2A22]">
            <div className="h-3" style={{ background: 'repeating-linear-gradient(115deg,#006A4E 0 14px,#D92638 14px 28px)' }} />
            <span className="mt-1.5 inline-block rounded-full bg-[#006A4E] px-2 py-px text-[6.5px] font-extrabold text-white bn-text">বিজয় দিবস</span>
            <div className="relative mx-3 mt-1.5">
              <div className="h-11 rounded border-4 border-white bg-gradient-to-b from-[#C9A877] to-[#2A1D12] shadow" />
              <span className="absolute -right-2 -top-3 flex h-11 w-11 flex-col items-center justify-center rounded-full border-2 border-dashed border-white bg-[#D92638] text-white">
                <span className="text-[9px] font-black leading-none bn-text">১৬</span>
                <span className="text-[5.5px] font-extrabold bn-text">ডিসেম্বর</span>
              </span>
            </div>
            <div className="mt-1 px-3">{hl}</div>
            <div className="absolute inset-x-0 bottom-0 h-3" style={{ background: 'repeating-linear-gradient(115deg,#006A4E 0 14px,#D92638 14px 28px)' }} />
          </div>
        );

      /* ---- Redo batch 4 (advertisement bar at the bottom of every card) ---- */
      case 'redo4_arch':
        return (
          <div className="relative z-10 min-h-0 flex-1 overflow-hidden -mx-3 -mt-3 bg-[#021B18] px-4 pt-2 text-center text-white">
            <div
              className="relative mx-auto h-full border-2 border-[#D9A93B] px-2.5 pt-3"
              style={{ borderRadius: '999px 999px 4px 4px', background: 'linear-gradient(180deg,#0B5A4C,#04302A)' }}
            >
              <span className="absolute left-2.5 top-5 h-4 w-2.5 rounded-md bg-[#F6D87C]" />
              <span className="absolute right-2.5 top-8 h-4 w-2.5 rounded-md bg-[#F6D87C]" />
              <div className="text-[11px] leading-none text-[#D9A93B]">☾</div>
              <div className="mt-0.5 text-[7px] font-extrabold text-[#F6D87C] bn-text">{cleanBadge}</div>
              <div className="mx-auto my-1 h-px w-12 bg-[#D9A93B]/70" />
              {hl}
              <div className="absolute inset-x-3 bottom-0 flex items-end justify-center gap-1 text-[#021F1B]">
                <span className="h-7 w-1.5 bg-[#021F1B]" />
                <span className="h-5 w-10 rounded-t-full bg-[#021F1B]" />
                <span className="h-7 w-1.5 bg-[#021F1B]" />
              </div>
            </div>
          </div>
        );
      case 'redo4_forecast':
        return (
          <div className="relative z-10 min-h-0 flex-1 overflow-hidden -mx-3 -mt-3 px-2.5 py-2 text-white" style={{ background: 'linear-gradient(180deg,#0B2A4A,#082038)' }}>
            <div className="flex items-center justify-between">
              <span className="rounded-full bg-[#F59E0B] px-1.5 py-px text-[6px] font-extrabold text-[#1C1005] bn-text">{cleanBadge}</span>
              <span className="text-[7px] font-extrabold bn-text">ঢাকা ও আশপাশ</span>
            </div>
            <div className="mt-1.5">{hl}</div>
            <div className="mt-1.5 grid grid-cols-3 gap-1">
              {(sampleInfoRows && sampleInfoRows.length ? sampleInfoRows : rows).slice(0, 6).map((r, i) => (
                <div key={i} className="rounded-md border border-[#93C5FD]/40 bg-white/10 px-1 py-1 text-center">
                  <div className="text-[5.5px] font-bold text-[#BFDBFE] bn-text">{r.label}</div>
                  <div className="text-[9px] leading-tight">{i % 3 === 2 ? '☀' : i % 3 === 1 ? '☁' : '⛅'}</div>
                  <div className="text-[6.5px] font-extrabold bn-text">{(r.value || '').split('·')[0]}</div>
                </div>
              ))}
            </div>
          </div>
        );
      case 'redo4_corner':
        return (
          <div className="relative z-10 min-h-0 flex-1 overflow-hidden -mx-3 -mt-3 px-2.5 py-2 text-white" style={{ background: 'radial-gradient(circle at 24% 20%,#6E1226,#2E0510 78%)' }}>
            <div className="absolute inset-1.5 border border-[#D9A93B]/50" />
            <div className="relative w-[68%]">
              <div className="h-[3px] w-7 bg-[#D9A93B]" />
              <div className="mt-1 text-[7px] font-extrabold text-[#D9A93B] bn-text">{cleanBadge}</div>
              <div className="mt-1">{hl}</div>
              <div className="mt-1.5 text-[6.5px] font-bold text-[#FFF1D6]/90 bn-text">{sampleSubhead}</div>
            </div>
            <span className="absolute -bottom-3 -right-2 h-20 w-20 rounded-full bg-[#180309]" style={{ boxShadow: '-3px -3px 0 rgba(246,216,124,0.7)' }} />
            <span className="absolute bottom-9 right-4 h-9 w-8 rounded-full bg-[#180309]" style={{ boxShadow: '-2px -2px 0 rgba(246,216,124,0.9)' }} />
          </div>
        );
      case 'redo4_void':
        return (
          <div className="relative z-10 min-h-0 flex-1 overflow-hidden -mx-3 -mt-3 flex flex-col bg-white text-center text-[#111827]">
            <div className="relative mx-auto mt-2 h-12 w-10 overflow-hidden rounded border border-black/15 bg-gradient-to-b from-[#5A3420] to-[#17100B]">
              <span className="absolute left-1/2 top-[16%] h-3.5 w-3.5 -translate-x-1/2 rounded-full bg-[#0F0A06]" />
              <span className="absolute bottom-0 left-1/2 h-[46%] w-[86%] -translate-x-1/2 rounded-t-full bg-[#0F0A06]" />
            </div>
            <div className="mt-1 text-[6.5px] font-bold text-[#4B5563] bn-text">{sampleSubhead}</div>
            <div className="flex flex-1 items-center justify-center font-serif text-[34px] font-black leading-none text-black/5">“</div>
            <div className="border-t-4 border-[#111827] bg-[#FACC15] px-2.5 py-1.5">{hl}</div>
            <div className="py-1">
              <span className="rounded-full bg-[#111827] px-2 py-0.5 text-[6px] font-extrabold text-white bn-text">elakalens.com</span>
            </div>
          </div>
        );
      case 'redo4_promo':
        return (
          <div className="relative z-10 min-h-0 flex-1 overflow-hidden -mx-3 -mt-3 bg-[#E9E0CF] px-2 py-2">
            <div className="relative ml-5 h-full rounded-xl border border-[#FCD34D]/60 px-2 py-2 text-white" style={{ background: 'linear-gradient(135deg,#1E2A4A,#0C1428)' }}>
              <span className="absolute -left-5 top-[22%] h-[58%] w-11 overflow-hidden rounded-md border-2 border-white bg-gradient-to-b from-[#5A3420] to-[#17100B]">
                <span className="absolute left-1/2 top-[16%] h-4 w-4 -translate-x-1/2 rounded-full bg-[#0F0A06]" />
                <span className="absolute bottom-0 left-1/2 h-[46%] w-[86%] -translate-x-1/2 rounded-t-full bg-[#0F0A06]" />
              </span>
              <div className="ml-8">
                <span className="rounded-full bg-[#D92638] px-1.5 py-px text-[6px] font-extrabold bn-text">● সরাসরি</span>
                <div className="mt-1 text-[13px] font-black leading-none text-[#FCD34D] bn-text">রাত ৯টা</div>
                <div className="mt-1">{hl}</div>
                <div className="mt-1.5 border-t border-white/25 pt-1 text-[6.5px] font-bold bn-text">{sampleSubhead}</div>
              </div>
            </div>
          </div>
        );
      case 'redo4_minaret':
        return (
          <div className="relative z-10 min-h-0 flex-1 overflow-hidden -mx-3 -mt-3 flex bg-[#FAF3E3] text-[#1E2A22]">
            <div className="relative w-[30%] shrink-0 border-r-4 border-[#D9A93B] bg-gradient-to-r from-[#083B2A] to-[#0B4A34]">
              <span className="absolute right-2 top-2 text-[10px] text-[#F6D87C]">☾</span>
              <span className="absolute bottom-0 left-[26%] h-[72%] w-2 bg-[#E8CF8F]" />
              <span className="absolute bottom-[72%] left-[16%] h-4 w-4 rounded-t-full bg-[#E8CF8F]" />
              <span className="absolute bottom-0 right-0 h-8 w-9 rounded-t-full bg-[#E8CF8F]" />
            </div>
            <div className="min-w-0 flex-1 px-2.5 py-2">
              <span className="rounded-full bg-[#FACC15] px-1.5 py-px text-[6px] font-extrabold text-[#3A2A05] bn-text">{cleanBadge}</span>
              <div className="font-serif text-[20px] font-black leading-[0.7] text-[#0B4A34]/30">“</div>
              <div className="mt-1">{hl}</div>
              <div className="mt-1.5 border-t-2 border-[#D9A93B] pt-1 text-[6.5px] font-bold text-[#5C4F38] bn-text">{sampleSubhead}</div>
            </div>
          </div>
        );
      case 'redo4_cinematic':
        return (
          <div className="relative z-10 min-h-0 flex-1 overflow-hidden -mx-3 -mt-3 text-white" style={{ background: scene }}>
            <div className="absolute inset-0 bg-[#033A40]/35" />
            <div className="absolute inset-x-0 bottom-0 h-[58%]" style={{ background: 'linear-gradient(180deg,transparent,rgba(2,26,30,0.94))' }} />
            <span className="absolute left-2 top-2 rounded-full bg-white/95 px-2 py-0.5 text-[6.5px] font-extrabold tracking-widest text-[#033A40]">ELAKALENS</span>
            <div className="absolute inset-x-2.5 bottom-2">
              <span className="rounded-full bg-[#0EA5A4] px-1.5 py-px text-[6px] font-extrabold bn-text">{cleanBadge}</span>
              <div className="mt-1">{hl}</div>
            </div>
          </div>
        );
      case 'redo4_cream':
        return (
          <div className="relative z-10 min-h-0 flex-1 overflow-hidden -mx-3 -mt-3 bg-[#FAF4E6] px-2 py-2 text-center text-[#241C14]">
            <div className="h-full border-2 border-[#6E1423] px-2 py-1.5">
              <div className="flex items-center justify-between text-[6px] font-bold text-[#8A6D4F]">
                <span className="bn-text">ঢাকা</span>
                <span className="font-extrabold text-[#6E1423] bn-text">{cleanBadge}</span>
                <span className="tracking-widest">ELAKALENS</span>
              </div>
              <div className="mx-2 mt-1.5 h-10 border border-black/30 bg-gradient-to-b from-[#7E93A6] via-[#D9BE96] to-[#3B3630]" />
              <div className="mt-1.5">{hl}</div>
            </div>
          </div>
        );
      case 'redo4_brush':
        return (
          <div className="relative z-10 min-h-0 flex-1 overflow-hidden -mx-3 -mt-3 flex flex-col text-white">
            <div className="relative h-[46%]" style={{ background: scene }}>
              <span className="absolute left-2 top-1.5 text-[6.5px] font-extrabold tracking-widest">ELAKALENS</span>
              <span className="absolute bottom-1 left-2 -skew-x-12 bg-[#D92638] px-2 py-0.5 text-[7px] font-black bn-text">ব্রেকিং নিউজ</span>
            </div>
            <div className="relative flex-1 bg-[#0D1210] px-2.5 pb-4 pt-3">
              <div
                className="absolute inset-x-0 -top-2 h-5 -rotate-1"
                style={{ background: 'linear-gradient(90deg,#047857,#065F46)', clipPath: 'polygon(0 30%,8% 8%,20% 34%,34% 4%,48% 30%,62% 10%,76% 36%,88% 6%,100% 28%,100% 78%,86% 96%,70% 72%,54% 98%,38% 74%,22% 96%,10% 72%,0 92%)' }}
              />
              <div className="relative mt-1">{hl}</div>
              <div className="absolute inset-x-0 bottom-0 flex text-[6px] font-extrabold bn-text">
                <span className="bg-[#D92638] px-2 py-1">সর্বশেষ</span>
                <span className="flex-1 bg-[#161D1A] px-2 py-1">{preset.footerCta}</span>
              </div>
            </div>
          </div>
        );
      case 'redo4_thumb':
        return (
          <div className="relative z-10 min-h-0 flex-1 overflow-hidden -mx-3 -mt-3 text-center text-white" style={{ background: scene }}>
            <div className="absolute inset-0 bg-black/50" />
            <span className="absolute left-2 top-2 rounded-full bg-[#D92638] px-1.5 py-px text-[6px] font-extrabold bn-text">{cleanBadge}</span>
            <div className="relative mt-3 flex flex-col items-center">
              <span className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-white bg-[#D92638] text-[11px] font-black">⌕</span>
              <span className="mt-0.5 text-[5.5px] font-extrabold tracking-[0.2em]">ELAKALENS</span>
            </div>
            <div className="relative mt-1.5 px-3">{hl}</div>
            <div className="relative mt-1 text-[6.5px] font-bold text-white/90 bn-text">{sampleSubhead}</div>
          </div>
        );
      case 'redo4_halftone':
        return (
          <div className="relative z-10 min-h-0 flex-1 overflow-hidden -mx-3 -mt-3 text-white" style={{ background: 'linear-gradient(135deg,#3B1D6E,#2A1450)' }}>
            <div
              className="absolute inset-0 opacity-60"
              style={{ backgroundImage: 'radial-gradient(rgba(196,181,253,0.5) 1.6px, transparent 1.7px)', backgroundSize: '9px 9px' }}
            />
            <div
              className="absolute bottom-[16%] right-2.5 top-[14%] w-[38%] overflow-hidden border-[3px] border-[#F59E0B] bg-gradient-to-b from-[#5A3420] to-[#17100B]"
              style={{ borderRadius: '999px 999px 4px 4px' }}
            >
              <span className="absolute left-1/2 top-[20%] h-5 w-5 -translate-x-1/2 rounded-full bg-[#0F0A06]" />
              <span className="absolute bottom-0 left-1/2 h-[46%] w-[86%] -translate-x-1/2 rounded-t-full bg-[#0F0A06]" />
            </div>
            <div className="relative w-[56%] px-2.5 py-2">
              <div className="font-serif text-[24px] font-black leading-[0.6] text-[#F59E0B]">“</div>
              <div className="mt-1">{hl}</div>
              <div className="mt-1.5 text-[6.5px] font-extrabold bn-text">{sampleSubhead}</div>
            </div>
          </div>
        );
      case 'redo4_duotone':
        return (
          <div className="relative z-10 min-h-0 flex-1 overflow-hidden -mx-3 -mt-3 flex flex-col bg-[#F5EFE3]">
            <div className="relative h-[52%]" style={{ background: scene }}>
              <span className="absolute left-2 top-1.5 text-[6.5px] font-extrabold tracking-widest text-white">ELAKALENS</span>
              <span className="absolute bottom-2 left-2.5 border-t-[3px] border-[#F59E0B] pt-0.5 text-[7px] font-extrabold text-white bn-text">{cleanBadge}</span>
            </div>
            <div className="relative ml-2.5 -mt-3 w-[80%] border-t-4 border-[#F59E0B] bg-[#FFFDF6] px-2 py-1.5 text-[#1E1B4B] shadow-md">
              {hl}
            </div>
            <div className="px-2.5 pt-1.5 text-[6.5px] font-semibold text-[#4A4234] line-clamp-2 bn-text">{sampleSubhead}</div>
          </div>
        );

      case 'redo5_polaroid':
        return (
          <div className="relative z-10 min-h-0 flex-1 overflow-hidden flex flex-col bg-[#E7D9BE] px-2.5 pt-1.5 text-[#33241A]">
            <div className="flex justify-between text-[6.5px] font-extrabold tracking-widest"><span>ELAKALENS</span><span className="bn-text">{cleanBadge}</span></div>
            <div className="relative mx-auto mt-1.5 w-[72%] -rotate-2 bg-white p-1 pb-3 shadow-md">
              <span className="absolute -top-1 left-1/2 h-2 w-8 -translate-x-1/2 -rotate-3 bg-[#EEC98C]/90" />
              <div className="h-12" style={{ background: scene }} />
              <div className="mt-1 text-center text-[6.5px] bn-text">{sampleSubhead}</div>
            </div>
            <div className="mt-1 text-center [&>div]:line-clamp-1">{hl}</div>
          </div>
        );
      case 'redo5_film':
        return (
          <div className="relative z-10 min-h-0 flex-1 overflow-hidden flex -mx-3 -mt-3 bg-[#101014] text-white">
            <div className="relative w-[38%] shrink-0 bg-black px-2.5 py-1.5">
              <div className="absolute inset-y-1 left-0.5 w-1" style={{ backgroundImage: 'repeating-linear-gradient(180deg,#E8E4DA 0 4px,transparent 4px 9px)' }} />
              <div className="absolute inset-y-1 right-0.5 w-1" style={{ backgroundImage: 'repeating-linear-gradient(180deg,#E8E4DA 0 4px,transparent 4px 9px)' }} />
              {[0,1,2].map((i) => (<div key={i} className="mb-1.5 h-9" style={{ background: scene }} />))}
            </div>
            <div className="min-w-0 flex-1 px-2 pt-2">
              <span className="inline-block bg-[#D92638] px-1.5 py-0.5 text-[6.5px] font-black bn-text">{cleanBadge}</span>
              <div className="mt-1.5">{hl}</div>
              <div className="mt-1 text-[7px] opacity-75 line-clamp-2 bn-text">{sampleSubhead}</div>
              <div className="mt-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-[#D92638] text-[7px]">▶</div>
            </div>
          </div>
        );
      case 'redo5_bignum':
        return (
          <div className="relative z-10 min-h-0 flex-1 overflow-hidden flex flex-col bg-[#F4F1EA] px-2.5 pt-1.5 text-[#123332]">
            <div className="flex justify-between text-[6.5px] font-extrabold tracking-widest"><span>ELAKALENS</span><span className="text-[#0F766E] bn-text">বাজেট বিশ্লেষণ</span></div>
            <div className="relative mt-0.5 text-[34px] font-black leading-none bn-text">{cleanBadge}<span className="absolute right-1 top-0 h-12 w-12 rounded-full border-[7px] border-[#0F766E]/25 border-t-[#0F766E]" /></div>
            <div className="mt-1">{hl}</div>
            <div className="mt-auto space-y-0.5 pb-1">
              {rows.map((r, i) => (
                <div key={i} className="flex justify-between gap-1 border-t border-[#123332]/15 pt-0.5 text-[6.5px] font-bold">
                  <span className="truncate bn-text">● {r.label}</span><span className="truncate text-right bn-text">{r.value}</span>
                </div>
              ))}
            </div>
          </div>
        );
      case 'redo5_timeline':
        return (
          <div className="relative z-10 min-h-0 flex-1 overflow-hidden flex flex-col bg-[#F7F3EA] px-2.5 pt-1.5 text-[#2A1D12]">
            <div className="flex justify-between text-[6.5px] font-extrabold tracking-widest"><span>ELAKALENS</span><span className="bn-text">{cleanBadge}</span></div>
            <div className="mt-1">{hl}</div>
            <div className="relative ml-9 mt-2 flex-1 border-l-2 border-[#B44120]/50 pl-3">
              {rows.concat(rows.slice(0,1)).map((r, i) => (
                <div key={i} className="relative mb-2">
                  <span className="absolute -left-[17px] top-0.5 h-2 w-2 rounded-full border-2 border-[#B44120] bg-[#F7F3EA]" />
                  <span className="absolute -left-12 top-0 w-7 text-right text-[7px] font-black text-[#B44120] bn-text">{r.label}</span>
                  <div className="text-[7px] font-bold leading-tight line-clamp-1 bn-text">{r.value}</div>
                </div>
              ))}
            </div>
          </div>
        );
      case 'redo5_beforeafter':
        return (
          <div className="relative z-10 min-h-0 flex-1 overflow-hidden -mx-3 -mt-3 text-white" style={{ background: scene }}>
            <span className="absolute left-2 top-2 bg-[#4B4238] px-1.5 py-0.5 text-[7px] font-black bn-text">আগে</span>
            <span className="absolute bottom-2 right-2 bg-[#15803D] px-1.5 py-0.5 text-[7px] font-black bn-text">পরে</span>
            <span className="absolute left-2 top-7 text-[6.5px] font-extrabold tracking-widest">ELAKALENS</span>
            <div className="absolute inset-x-0 top-[38%] border-y-2 border-[#F5C518] bg-[#12261C]/95 px-2.5 py-1.5">
              <span className="mb-0.5 inline-block bg-[#F5C518] px-1 text-[6px] font-black text-black bn-text">{cleanBadge}</span>
              {hl}
            </div>
          </div>
        );
      case 'redo5_mappin':
        return (
          <div className="relative z-10 min-h-0 flex-1 overflow-hidden flex flex-col bg-[#EDE6D2] px-2.5 pt-1.5 text-[#33241A]">
            <div className="absolute -right-4 top-8 h-16 w-24 rotate-12 rounded-full bg-[#9CC5C9]/70" />
            <div className="absolute left-0 top-[46%] h-2.5 w-full bg-white/90" />
            <div className="absolute left-[30%] top-0 h-full w-2.5 bg-white/80" />
            <div className="relative flex justify-between text-[6.5px] font-extrabold tracking-widest"><span>ELAKALENS</span><span className="bn-text">আমার এলাকা</span></div>
            <div className="relative mt-1 w-[78%]">{hl}</div>
            <div className="absolute right-5 top-9 flex h-10 w-10 items-center justify-center rounded-full rounded-bl-none rotate-45 bg-[#C2410C] shadow-md"><span className="h-3.5 w-3.5 rounded-full bg-[#FFF7E6]" /></div>
            <div className="relative mt-auto pb-1">
              <div className="text-[17px] font-black leading-none bn-text">{cleanBadge}</div>
              <div className="mt-1 flex gap-1">{rows.map((r, i) => (<span key={i} className="truncate rounded-full bg-white/90 px-1.5 py-0.5 text-[6px] font-bold bn-text">{r.label}: {r.value}</span>))}</div>
            </div>
          </div>
        );
      case 'redo5_column':
        return (
          <div className="relative z-10 min-h-0 flex-1 overflow-hidden flex flex-col bg-[#FBF7EE] px-2.5 pt-1.5 text-[#2A1D12]">
            <div className="flex justify-between text-[6.5px] font-extrabold tracking-widest"><span>ELAKALENS</span><span className="bn-text">{cleanBadge}</span></div>
            <div className="mt-0.5 border-y-2 border-[#2A1D12] py-1 text-center">{hl}</div>
            <div className="mt-1.5 grid flex-1 grid-cols-2 gap-2">
              <p className="text-[6.5px] leading-relaxed bn-text"><span className="float-left mr-0.5 text-[17px] font-black leading-none text-[#7C2D12]">{(rows[0]?.value || 'স').charAt(0)}</span>{(rows[0]?.value || '').slice(1, 90)}</p>
              <div>
                <div className="h-9" style={{ background: 'linear-gradient(180deg,#93AEC2,#E9D9B4 60%,#5E7350)' }} />
                <p className="mt-1 text-[6.5px] leading-relaxed bn-text">{(rows[2]?.value || '').slice(0, 80)}</p>
              </div>
            </div>
          </div>
        );
      case 'redo5_retro':
        return (
          <div className="relative z-10 min-h-0 flex-1 overflow-hidden flex flex-col border-2 border-[#9A3412] bg-[#F3E5C8] px-2.5 pt-1.5 text-center text-[#7C2D12]">
            <div className="flex items-start justify-between text-[6.5px] font-extrabold tracking-widest"><span>ELAKALENS</span><span className="flex h-9 w-9 rotate-6 items-center justify-center rounded-full border-2 border-dashed border-[#9A3412] text-[5.5px] bn-text">তারিখ</span></div>
            <span className="mx-auto mt-0.5 rounded-full bg-[#0F766E] px-2 py-0.5 text-[6.5px] font-black text-[#F3E5C8] bn-text">একুশে বইমেলা</span>
            <div className="mt-1 [&>div]:line-clamp-1">{hl}</div>
            <div className="mx-auto mt-1 h-6 w-[72%] border-4 border-white shadow" style={{ background: scene }} />
            <div className="mt-1 text-[6.5px] font-bold bn-text">{sampleSubhead}</div>
          </div>
        );
      case 'redo5_glass':
        return (
          <div className="relative z-10 min-h-0 flex-1 overflow-hidden -mx-3 -mt-3 px-2.5 pt-2 text-white" style={{ background: scene }}>
            <div className="flex justify-between text-[6.5px] font-extrabold tracking-widest"><span>ELAKALENS</span><span className="bn-text">{cleanBadge}</span></div>
            <div className="absolute right-3 top-7 h-11 w-11 rounded-full border-2 border-white/80 bg-[#0E7490]" />
            <div className="mt-8 rounded-xl border border-white/50 bg-white/20 px-2 py-2 backdrop-blur-sm">
              {hl}
              <div className="mt-1 text-[7px] opacity-90 line-clamp-1 bn-text">{sampleSubhead}</div>
              <div className="mt-1.5 flex gap-1">{rows.map((r, i) => (<span key={i} className="truncate rounded-full bg-white/25 px-1.5 py-0.5 text-[6px] font-bold bn-text">{r.value}</span>))}</div>
            </div>
          </div>
        );
      case 'redo5_scorecard':
        return (
          <div className="relative z-10 min-h-0 flex-1 overflow-hidden flex flex-col -mx-3 -mt-3 bg-[#0B3D2E] px-2.5 pt-2 text-white">
            <div className="flex justify-between text-[6.5px] font-extrabold tracking-widest"><span>ELAKALENS</span><span className="bg-[#F5C518] px-1.5 py-0.5 font-black text-black bn-text">ক্রিকেট</span></div>
            <div className="mt-1 [&>div]:line-clamp-1">{hl}</div>
            <div className="mt-1.5 overflow-hidden rounded-lg bg-[#FFFDF6] text-[#1E2A22]">
              <div className="flex justify-between bg-[#14532D] px-2 py-1 text-[6.5px] font-black text-white"><span className="bn-text">ব্যাটার</span><span className="text-[#F5C518] bn-text">রান (বল)</span></div>
              {rows.map((r, i) => (
                <div key={i} className={`flex justify-between px-2 py-px text-[6.5px] font-bold ${i % 2 ? '' : 'bg-[#F0EAD8]'}`}><span className="truncate bn-text">{r.label}</span><span className="bn-text">{r.value}</span></div>
              ))}
            </div>
            <span className="mx-auto mt-1.5 rounded-full bg-[#F5C518] px-2 py-0.5 text-[6.5px] font-black text-black bn-text">{sampleSubhead}</span>
          </div>
        );
      case 'redo5_recipe':
        return (
          <div className="relative z-10 min-h-0 flex-1 overflow-hidden flex flex-col bg-[#FFF6E8] px-2.5 pt-1.5 text-[#3A2410]">
            <div className="flex justify-between text-[6.5px] font-extrabold tracking-widest"><span>ELAKALENS</span><span className="bn-text">{cleanBadge}</span></div>
            <div className="mt-1">{hl}</div>
            <div className="mt-1.5 flex items-center gap-2">
              <div className="h-16 w-16 shrink-0 rounded-full border-4 border-white shadow" style={{ background: scene }} />
              <ul className="min-w-0 space-y-1">
                {rows.map((r, i) => (<li key={i} className="truncate text-[7px] font-bold bn-text">☑ {r.label} · {r.value}</li>))}
              </ul>
            </div>
            <div className="mt-auto flex gap-1 pb-1"><span className="rounded-full bg-[#C2410C] px-2 py-0.5 text-[6.5px] font-black text-white bn-text">সময় ১৫ মিনিট</span><span className="rounded-full bg-[#3F6212] px-2 py-0.5 text-[6.5px] font-black text-white bn-text">পরিবেশন ৪ জন</span></div>
          </div>
        );
      case 'redo5_admission':
        return (
          <div className="relative z-10 min-h-0 flex-1 overflow-hidden flex flex-col -mx-3 -mt-3 bg-[#EEF3F0] text-[#14202A]">
            <div className="relative h-[28%] shrink-0 px-2.5 pt-2" style={{ background: scene }}>
              <span className="text-[6.5px] font-extrabold tracking-widest text-white">ELAKALENS</span>
              <span className="absolute bottom-1.5 left-2.5 bg-[#155E75] px-1.5 py-0.5 text-[6.5px] font-black text-white bn-text">ভর্তি বিজ্ঞপ্তি</span>
            </div>
            <div className="relative px-2.5 pt-1.5">
              <span className="absolute -top-5 right-2.5 flex h-11 w-11 rotate-6 flex-col items-center justify-center rounded-full bg-[#F59E0B] text-center text-[5.5px] font-black leading-tight text-[#451A03] bn-text">শেষ তারিখ<span className="text-[7px]">১৮ জুন</span></span>
              <div className="w-[76%]">{hl}</div>
              <div className="mt-1 space-y-0.5">
                {rows.map((r, i) => (
                  <div key={i} className="flex justify-between gap-1 rounded bg-white px-1.5 py-0.5 text-[6.5px] font-bold shadow-sm"><span className="truncate bn-text">{r.label}</span><span className="truncate text-right bn-text">{r.value}</span></div>
                ))}
              </div>
              <span className="mx-auto mt-1.5 block w-fit rounded-full bg-[#155E75] px-2.5 py-0.5 text-[6.5px] font-black text-white bn-text">{preset.footerCta}</span>
            </div>
          </div>
        );
      case 'redo6_chalkboard':
        return (
          <div className="relative z-10 min-h-0 flex-1 overflow-hidden -mx-3 -mt-3 bg-[#E5D9BE] px-2 pt-2">
            <div className="relative h-full border-4 border-[#654326] bg-[#1C382E] px-2 py-1.5 text-[#F5F2E4]">
              <div className="flex justify-between text-[6.5px] font-extrabold tracking-widest"><span>ELAKALENS</span><span className="text-[#FDE68A]">☀</span></div>
              <span className="mt-0.5 inline-block rounded-full border border-dashed border-[#FACC15] px-1.5 py-px text-[6px] font-bold text-[#FDE68A] bn-text">শিক্ষা</span>
              <div className="mt-1">{hl}</div>
              <div className="mt-1 h-[3px] w-2/3 rounded bg-[#FACC15]/80" />
              <div className="mt-1.5 space-y-0.5">
                {rows.map((r, i) => (
                  <div key={i} className="flex justify-between text-[6.5px] font-bold"><span className="truncate bn-text"><span className="text-[#FDE68A]">✓</span> {r.label}</span><span className="text-[#FDE68A] bn-text">{r.value}</span></div>
                ))}
              </div>
              <div className="absolute inset-x-0 bottom-0 h-2 bg-[#7A5533]" />
            </div>
          </div>
        );
      case 'redo6_ticket':
        return (
          <div className="relative z-10 min-h-0 flex-1 overflow-hidden -mx-3 -mt-3 bg-[#2A0E1C] px-2.5 pt-2">
            <div className="flex justify-between text-[6.5px] font-extrabold tracking-widest text-[#FFF0D6]"><span>ELAKALENS</span><span className="bn-text">{cleanBadge}</span></div>
            <div className="mt-1.5 -rotate-1 rounded-md bg-[#FFF8EC] text-[#3A1020] shadow">
              <div className="h-1 rounded-t-md bg-[#BE123C]" />
              <div className="flex gap-1.5 px-2 pt-1.5">
                <div className="min-w-0 flex-1">{hl}<div className="mt-0.5 truncate text-[6.5px] font-bold text-[#7A4A3A] bn-text">{sampleSubhead}</div></div>
                <div className="h-12 w-10 shrink-0 rounded" style={{ background: scene }} />
              </div>
              <div className="mx-2 mt-1.5 border-t border-dashed border-[#3A1020]/40" />
              <div className="flex items-end justify-between px-2 py-1.5">
                <div className="flex gap-2">
                  {rows.map((r, i) => (
                    <div key={i}><div className="text-[5.5px] font-black text-[#BE123C] bn-text">{r.label}</div><div className="text-[6.5px] font-extrabold bn-text">{r.value}</div></div>
                  ))}
                </div>
                <div className="flex h-5 items-stretch gap-px">{[2,1,3,1,2,1,1,3,2,1].map((w, i) => (<span key={i} className="bg-[#2A0E1C]" style={{ width: w }} />))}</div>
              </div>
            </div>
          </div>
        );
      case 'redo6_stamp':
        return (
          <div className="relative z-10 min-h-0 flex-1 overflow-hidden flex flex-col -mx-3 -mt-3 bg-[#F1EAD8] px-2.5 pt-2 text-[#17201B]">
            <div className="flex justify-between text-[6.5px] font-extrabold tracking-widest"><span>ELAKALENS</span><span className="rounded-full bg-[#0F766E] px-1.5 py-px text-white bn-text">ঐতিহ্য</span></div>
            <div className="relative mx-auto mt-1.5 w-[72%] bg-[#FFFDF4] p-1.5 shadow" style={{ backgroundImage: 'radial-gradient(circle at 4px 4px, #F1EAD8 2.5px, transparent 3px)', backgroundSize: '10px 10px' }}>
              <div className="relative h-14 border border-[#0F766E]" style={{ background: scene }}>
                <span className="absolute left-1 top-1 rounded bg-[#FFFDF4]/90 px-1 text-[6.5px] font-black text-[#9A3412] bn-text">{cleanBadge}</span>
                <span className="absolute -right-2 -top-2 flex h-7 w-7 rotate-[-12deg] items-center justify-center rounded-full border-2 border-slate-500/60 text-[5px] font-black text-slate-600 bn-text">ঢাকা</span>
              </div>
              <div className="mt-0.5 text-center text-[7px] font-black text-[#0F4C46] bn-text">বাংলাদেশ</div>
            </div>
            <div className="mt-1.5 text-center">{hl}</div>
          </div>
        );
      case 'redo6_bubble':
        return (
          <div className="relative z-10 min-h-0 flex-1 overflow-hidden -mx-3 -mt-3 bg-[#F6C90E] px-2.5 pt-2" style={{ backgroundImage: 'radial-gradient(rgba(190,18,60,0.3) 2px, transparent 2.5px)', backgroundSize: '13px 13px' }}>
            <div className="flex justify-between"><span className="-rotate-3 rounded-full bg-[#BE123C] px-1.5 py-px text-[6.5px] font-black text-white bn-text">{cleanBadge}</span><span className="text-[6.5px] font-extrabold tracking-widest text-[#1A1A1A]">ELAKALENS</span></div>
            <div className="relative mx-1 mt-1.5 rounded-2xl border-2 border-[#1A1A1A] bg-white px-2.5 py-2 text-center text-[#1A1A1A] shadow-[4px_4px_0_#1A1A1A]">
              {hl}
              <span className="absolute -bottom-2 left-8 h-4 w-4 rotate-45 border-b-2 border-r-2 border-[#1A1A1A] bg-white" />
            </div>
            <div className="mt-3 flex items-center gap-1.5">
              <div className="h-9 w-9 shrink-0 rounded-full border-2 border-white shadow-[3px_3px_0_#1A1A1A]" style={{ background: scene }} />
              <span className="truncate rounded-md bg-[#1A1A1A] px-1.5 py-1 text-[6.5px] font-extrabold text-[#F6C90E] bn-text">{sampleSubhead}</span>
            </div>
          </div>
        );
      case 'redo6_barchart':
        return (
          <div className="relative z-10 min-h-0 flex-1 overflow-hidden flex flex-col -mx-3 -mt-3 border-t-4 border-[#155E75] bg-[#F7F8F7] px-2.5 pt-1.5 text-[#12151B]">
            <div className="flex justify-between text-[6.5px] font-extrabold tracking-widest"><span>ELAKALENS</span><span className="text-[#155E75] bn-text">{cleanBadge}</span></div>
            <div className="mt-1 [&>div]:line-clamp-1">{hl}</div>
            <div className="mt-1.5 space-y-1">
              {rows.concat(rows.slice(0, 2)).slice(0, 5).map((r, i) => (
                <div key={i} className="flex items-center gap-1">
                  <span className="w-[38%] truncate text-right text-[6px] font-bold text-slate-600 bn-text">{r.label}</span>
                  <span className="h-2.5 rounded-sm" style={{ width: `${[52, 46, 36, 29, 24][i]}%`, backgroundColor: i === 0 ? '#C81E1E' : ['#155E75', '#0E7490', '#0891B2', '#38A3C7'][i - 1] || '#7FB8CC' }} />
                  <span className={`text-[6.5px] font-black bn-text ${i === 0 ? 'text-[#C81E1E]' : 'text-[#155E75]'}`}>{r.value}</span>
                </div>
              ))}
            </div>
            <div className="mt-1 border-t-2 border-slate-700 pt-0.5 text-[5.5px] font-semibold text-slate-400 bn-text">তথ্যসূত্র: এলাকালেন্স অর্থনীতি ডেস্ক</div>
          </div>
        );
      case 'redo6_donut':
        return (
          <div className="relative z-10 min-h-0 flex-1 overflow-hidden flex flex-col -mx-3 -mt-3 bg-[#EDF1F2] px-2.5 pt-1.5 text-[#14202A]">
            <div className="flex justify-between text-[6.5px] font-extrabold tracking-widest"><span>ELAKALENS</span><span className="rounded-full bg-[#155E75] px-1.5 py-px text-white bn-text">{cleanBadge}</span></div>
            <div className="mt-1 [&>div]:line-clamp-1">{hl}</div>
            <div className="mt-1.5 flex items-center gap-2">
              <div className="relative h-16 w-16 shrink-0 rounded-full shadow" style={{ background: 'conic-gradient(#155E75 0 32%, #D97706 32% 56%, #B44120 56% 77%, #3F6212 77% 90%, #64748B 90% 100%)' }}>
                <span className="absolute inset-[18px] flex items-center justify-center rounded-full bg-white text-[7px] font-black bn-text">১০০%</span>
              </div>
              <div className="min-w-0 flex-1 space-y-0.5">
                {rows.concat(rows.slice(0, 2)).slice(0, 5).map((r, i) => (
                  <div key={i} className="flex items-center gap-1 text-[6.5px] font-bold">
                    <span className="h-2 w-2 shrink-0 rounded-sm" style={{ backgroundColor: ['#155E75', '#D97706', '#B44120', '#3F6212', '#64748B'][i] }} />
                    <span className="min-w-0 flex-1 truncate bn-text">{r.label}</span>
                    <span className="font-black bn-text" style={{ color: ['#155E75', '#D97706', '#B44120', '#3F6212', '#64748B'][i] }}>{r.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );
      case 'redo6_countdown':
        return (
          <div className="relative z-10 min-h-0 flex-1 overflow-hidden flex flex-col -mx-3 -mt-3 bg-[#0B2530] text-white">
            <div className="relative h-[30%] shrink-0 px-2.5 pt-2" style={{ background: scene }}>
              <span className="text-[6.5px] font-extrabold tracking-widest">ELAKALENS</span>
              <span className="absolute bottom-1 left-2.5 rounded-full bg-[#F59E0B] px-1.5 py-px text-[6px] font-black text-black bn-text">ম্যাচ কাউন্টডাউন</span>
            </div>
            <div className="px-2.5 pt-1.5 text-center">{hl}</div>
            <div className="mt-1.5 flex justify-center gap-1.5 px-2.5">
              {rows.map((r, i) => (
                <div key={i} className="flex-1 rounded-lg border border-[#F59E0B]/80 bg-[#0E3442] py-1 text-center">
                  <div className="text-[13px] font-black leading-none text-[#FDE047] bn-text">{r.value}</div>
                  <div className="mt-0.5 text-[6px] font-bold bn-text">{r.label}</div>
                </div>
              ))}
            </div>
          </div>
        );
      case 'redo6_warning':
        return (
          <div className="relative z-10 min-h-0 flex-1 overflow-hidden flex flex-col -mx-3 -mt-3 bg-[#1C0D0F] text-[#FFF7ED]">
            <div className="h-2.5 shrink-0" style={{ background: 'repeating-linear-gradient(45deg,#F59E0B 0 10px,#1C0D0F 10px 20px)' }} />
            <div className="px-2.5 pt-1.5">
              <div className="flex items-center gap-2">
                <span className="flex h-9 w-10 items-end justify-center bg-[#F59E0B] pb-0.5 text-[13px] font-black text-[#1C0D0F]" style={{ clipPath: 'polygon(50% 0, 100% 100%, 0 100%)' }}>!</span>
                <div className="min-w-0 flex-1">
                  <div className="text-[12px] font-black leading-none text-[#FBBF24] bn-text">সতর্কতা</div>
                  <div className="truncate text-[6.5px] font-bold text-[#FFEDD5]/90 bn-text">{cleanBadge}</div>
                </div>
                <span className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-[#F59E0B] text-[15px] font-black text-[#FBBF24] bn-text">৩</span>
              </div>
              <div className="mt-1.5">{hl}</div>
              <div className="mt-1.5 rounded-md border border-[#FBBF24]/40 bg-[#2A1216] px-2 py-1">
                {rows.map((r, i) => (
                  <div key={i} className="flex justify-between gap-1 text-[6.5px] font-bold"><span className="truncate bn-text"><span className="text-[#F59E0B]">▸</span> {r.label}</span><span className="shrink-0 text-[#FFEDD5]/70 bn-text">{r.value}</span></div>
                ))}
              </div>
            </div>
          </div>
        );
      case 'redo6_health':
        return (
          <div className="relative z-10 min-h-0 flex-1 overflow-hidden flex flex-col -mx-3 -mt-3 bg-[#F2F8F4] px-2.5 pt-1.5 text-[#16240F]">
            <div className="flex justify-between text-[6.5px] font-extrabold tracking-widest"><span>ELAKALENS</span><span className="rounded-full bg-[#0F766E] px-1.5 py-px text-white bn-text">{cleanBadge}</span></div>
            <div className="mt-1 [&>div]:line-clamp-1">{hl}</div>
            <div className="mt-1.5 space-y-1">
              {rows.concat(rows.slice(0, 1)).slice(0, 4).map((r, i) => (
                <div key={i} className="flex items-center gap-1.5">
                  <span className="flex h-4.5 w-4.5 h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#0F766E] to-[#3F6212] text-[8px] font-black text-white bn-text">{['১', '২', '৩', '৪'][i]}</span>
                  <span className="min-w-0"><span className="block truncate text-[7px] font-extrabold bn-text">{r.label}</span><span className="block truncate text-[6px] font-semibold text-[#5B6B57] bn-text">{r.value}</span></span>
                </div>
              ))}
            </div>
            <div className="mt-auto mb-1 flex items-center gap-1 rounded-md border border-[#0F766E]/40 bg-white px-1.5 py-1 text-[6px] font-bold bn-text"><span className="flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded bg-[#0F766E] font-black text-white">+</span><span className="truncate">{sampleSubhead}</span></div>
          </div>
        );
      case 'redo6_book':
        return (
          <div className="relative z-10 min-h-0 flex-1 overflow-hidden -mx-3 -mt-3 bg-[#211308] px-2.5 pt-2 text-[#F6EFEA]">
            <div className="flex justify-between text-[6.5px] font-extrabold tracking-widest"><span>ELAKALENS</span><span className="rounded-full bg-[#F5C518]/20 px-1.5 py-px text-[#FDE68A] bn-text">{cleanBadge}</span></div>
            <div className="mt-1.5 flex gap-2">
              <div className="relative h-[92px] w-[42%] shrink-0 rounded-sm bg-gradient-to-br from-[#1B6B43] to-[#0C3A20] shadow-lg">
                <span className="absolute inset-y-0 left-0 w-2 bg-black/40" />
                <span className="absolute inset-1.5 left-3 border border-[#F5C518]/80" />
                <div className="absolute inset-x-3 top-4 text-center [&>div]:text-[10px]">{hl}</div>
                <div className="absolute inset-x-2 bottom-2 text-center text-[6.5px] font-bold text-[#FDE68A] bn-text">{sampleSubhead}</div>
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-[10px] leading-none text-[#F5C518]">★★★★★</div>
                <div className="mt-1 line-clamp-3 text-[7px] font-semibold leading-snug bn-text">{rows[0]?.value}</div>
                <div className="mt-1.5 space-y-0.5">
                  {rows.slice(1).map((r, i) => (
                    <div key={i} className="flex justify-between text-[6.5px] font-bold"><span className="text-[#F6EFEA]/70 bn-text">{r.label}</span><span className="text-[#FDE68A] bn-text">{r.value}</span></div>
                  ))}
                </div>
              </div>
            </div>
            <div className="mt-1 h-1.5 bg-[#7A5533]" />
          </div>
        );
      case 'redo6_vinyl':
        return (
          <div className="relative z-10 min-h-0 flex-1 overflow-hidden -mx-3 -mt-3 bg-[#E7D9BC] px-2.5 pt-2 text-[#231C12]">
            <div className="flex justify-between text-[6.5px] font-extrabold tracking-widest"><span>ELAKALENS</span><span className="rounded-full bg-[#9A3412] px-1.5 py-px text-white bn-text">{cleanBadge}</span></div>
            <div className="relative mt-1.5">
              <div className="w-[62%] border-t-4 border-[#9A3412] bg-[#FFF9EE] px-2 py-1.5 shadow">
                {hl}
                <div className="mt-0.5 truncate text-[6.5px] font-extrabold text-[#9A3412] bn-text">{sampleSubhead}</div>
                <div className="mt-1 space-y-0.5 border-t border-[#231C12]/30 pt-1">
                  {rows.map((r, i) => (
                    <div key={i} className="flex justify-between text-[6.5px] font-bold"><span className="truncate bn-text"><span className="text-[#9A3412]">{['১', '২', '৩'][i]}.</span> {r.label}</span><span className="text-[#7A5C33] bn-text">{r.value}</span></div>
                  ))}
                </div>
              </div>
              <div className="absolute right-0 top-1/2 flex h-[92px] w-[92px] -translate-y-1/2 items-center justify-center rounded-full bg-[#141414] shadow-lg" style={{ backgroundImage: 'repeating-radial-gradient(circle, transparent 0 5px, rgba(255,255,255,0.09) 5px 6px)' }}>
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#EA580C] text-[5px] font-black text-white bn-text">সংগীত</span>
                <span className="absolute h-2 w-2 rounded-full bg-[#E7D9BC]" />
              </div>
            </div>
          </div>
        );
      case 'redo6_postcard':
        return (
          <div className="relative z-10 min-h-0 flex-1 overflow-hidden -mx-3 -mt-3 bg-[#155E75] px-2.5 pt-2">
            <div className="flex justify-between text-[6.5px] font-extrabold tracking-widest text-[#FFF6E3]"><span>ELAKALENS</span><span className="rounded-full bg-[#155E75] px-1.5 py-px ring-1 ring-[#FFF6E3]/60 bn-text">ভ্রমণ পোস্টকার্ড</span></div>
            <div className="mt-1.5 -rotate-1 rounded bg-[#FDF6E3] p-1.5 text-[#261B0D] shadow">
              <div className="h-1 rounded-sm" style={{ background: 'repeating-linear-gradient(45deg,#C0392B 0 8px,#FDF6E3 8px 12px,#155E75 12px 20px,#FDF6E3 20px 24px)' }} />
              <div className="mt-1 h-9 rounded-sm" style={{ background: scene }} />
              <div className="mt-1 [&>div]:line-clamp-1">{hl}</div>
              <div className="mt-1 flex gap-1.5 border-t border-[#261B0D]/15 pt-1">
                <div className="min-w-0 flex-1">
                  <div className="text-[6.5px] font-bold text-[#4A3826] bn-text">প্রিয় বন্ধু,</div>
                  <div className="line-clamp-2 text-[6px] font-semibold leading-snug text-[#4A3826] bn-text">{sampleSubhead}</div>
                </div>
                <div className="w-[38%] shrink-0 border-l border-[#261B0D]/25 pl-1.5">
                  <div className="relative ml-auto h-8 w-11 border border-dashed border-[#261B0D]/50 bg-white p-0.5">
                    <div className="h-full w-full" style={{ background: 'linear-gradient(180deg,#8FA8B8,#55694F)' }} />
                    <span className="absolute -left-2 -top-1.5 flex h-5 w-5 rotate-[-14deg] items-center justify-center rounded-full border border-slate-500/60 text-[4px] font-black text-slate-600 bn-text">কক্স</span>
                  </div>
                  <div className="mt-1 truncate text-[6px] font-semibold text-[#4A3826] bn-text">{rows[0]?.value}</div>
                  <div className="truncate text-[6px] font-semibold text-[#4A3826] bn-text">{rows[1]?.value}</div>
                </div>
              </div>
            </div>
          </div>
        );

      case 'redo7_neon':
        return (
          <div className="relative z-10 min-h-0 flex-1 overflow-hidden -mx-3 -mt-3 bg-[#0B0714] px-2.5 pt-2 text-center">
            <div className="flex justify-between text-[6.5px] font-extrabold tracking-widest text-cyan-200"><span>ELAKALENS</span><span className="text-pink-300 bn-text">{cleanBadge}</span></div>
            <div className="mx-1 mt-2 rounded-xl border-2 border-cyan-300 px-2 py-2 shadow-[0_0_14px_rgba(34,211,238,0.8)]">
              <div className="text-[#F0FDFF] [&>div]:text-[11px]" style={{ textShadow: '0 0 8px rgba(34,211,238,0.95)' }}>{hl}</div>
              <div className="mt-1 truncate text-[6.5px] font-bold text-cyan-100/90 bn-text">{sampleSubhead}</div>
            </div>
            <div className="mt-2 flex justify-center gap-2 text-[11px]"><span className="text-yellow-300">★</span><span className="text-cyan-300">♪</span><span className="text-pink-400">♥</span><span className="text-indigo-300">☾</span></div>
            <div className="mx-3 mt-1.5 h-6 rounded border border-pink-500 shadow-[0_0_12px_rgba(232,72,196,0.7)]" style={{ background: 'linear-gradient(180deg,#1A1220,#3A1420)' }} />
          </div>
        );
      case 'redo7_blueprint':
        return (
          <div className="relative z-10 min-h-0 flex-1 overflow-hidden -mx-3 -mt-3 bg-[#123E6E] px-2.5 pt-2 text-sky-50" style={{ backgroundImage: 'linear-gradient(rgba(191,219,254,0.16) 1px, transparent 1px), linear-gradient(90deg, rgba(191,219,254,0.16) 1px, transparent 1px)', backgroundSize: '12px 12px' }}>
            <div className="flex justify-between text-[6.5px] font-extrabold tracking-widest"><span>ELAKALENS</span><span className="text-sky-200/80">DWG EL-07</span></div>
            <div className="mt-1">{hl}</div>
            <svg viewBox="0 0 200 64" className="mt-1.5 w-full">
              <g stroke="#E0F2FE" strokeWidth="1.6" fill="none">
                <path d="M6 48 H194 M6 56 H194" />
                <path d="M62 58 V10 M74 58 V10 M126 58 V10 M138 58 V10" />
                <path d="M6 46 Q34 16 68 10 Q100 40 132 10 Q166 16 194 46" />
                <path d="M84 30 V48 M100 36 V48 M116 30 V48" strokeWidth="0.8" />
              </g>
              <path d="M6 62 H194" stroke="#FDE047" strokeWidth="1" />
            </svg>
            <div className="mt-0.5 space-y-0.5 border border-sky-100/50 px-1.5 py-1">
              {rows.map((r, i) => (
                <div key={i} className="flex justify-between text-[6.5px] font-bold"><span className="truncate text-sky-200 bn-text">{r.label}</span><span className="bn-text">{r.value}</span></div>
              ))}
            </div>
          </div>
        );
      case 'redo7_cutout':
        return (
          <div className="relative z-10 min-h-0 flex-1 overflow-hidden -mx-3 -mt-3 bg-[#D9C6A3] px-2.5 pt-2">
            <div className="flex justify-between text-[6.5px] font-extrabold tracking-widest text-[#6B4E2A]"><span>ELAKALENS</span><span className="-rotate-2 bg-[#C2410C] px-1.5 py-px text-white bn-text">{cleanBadge}</span></div>
            <div className="mt-2 flex flex-wrap gap-1">
              {titlePreview.split(' ').slice(0, 6).map((w, i) => (
                <span key={i} className="px-1.5 py-0.5 text-[9px] font-extrabold shadow bn-text" style={{ backgroundColor: ['#FFFDF4', '#1F2937', '#FDE68A', '#FECACA', '#BFDBFE', '#BBF7D0'][i], color: ['#1F2937', '#FDE68A', '#7C2D12', '#7F1D1D', '#1E3A8A', '#14532D'][i], transform: `rotate(${[-2, 1.5, -1, 2, -1.5, 1][i]}deg)` }}>{w}</span>
              ))}
            </div>
            <div className="mx-auto mt-2.5 w-[72%] -rotate-1 bg-white p-1 pb-2.5 shadow">
              <div className="h-10" style={{ background: 'linear-gradient(180deg,#C9A877,#5E4630)' }} />
            </div>
            <div className="mt-1 truncate text-center text-[6.5px] font-bold text-[#6B4E2A] bn-text">{sampleSubhead}</div>
          </div>
        );
      case 'redo7_watercolor':
        return (
          <div className="relative z-10 min-h-0 flex-1 overflow-hidden -mx-3 -mt-3 bg-[#FBF6EC] px-2.5 pt-2 text-center text-[#3E3A34]">
            <div className="pointer-events-none absolute -left-4 -top-4 h-20 w-20 rounded-full bg-teal-300/40 blur-md" />
            <div className="pointer-events-none absolute -right-3 top-8 h-16 w-16 rounded-full bg-rose-300/40 blur-md" />
            <div className="pointer-events-none absolute bottom-2 left-6 h-16 w-16 rounded-full bg-amber-300/40 blur-md" />
            <div className="relative flex justify-between text-[6.5px] font-extrabold tracking-widest text-[#7A6A55]"><span>ELAKALENS</span><span className="bn-text">— {cleanBadge} —</span></div>
            <div className="relative mx-2 mt-2">{hl}</div>
            <svg viewBox="0 0 200 74" className="relative mx-auto mt-1 w-[78%]">
              <path d="M100 4 Q132 34 124 52 L100 52 Z" fill="#FFFDF4" stroke="#7A6A55" />
              <path d="M96 12 Q66 36 74 52 L96 52 Z" fill="rgba(226,150,140,0.6)" />
              <path d="M44 56 Q100 76 156 56 L138 68 Q100 80 62 68 Z" fill="#8A5A3B" />
              <path d="M20 72 q12-8 24 0 q12 8 24 0 M132 72 q12-8 24 0 q12 8 24 0" stroke="#4A8296" strokeWidth="2.5" fill="none" strokeLinecap="round" />
            </svg>
          </div>
        );
      case 'redo7_swiss':
        return (
          <div className="relative z-10 min-h-0 flex-1 overflow-hidden -mx-3 -mt-3 bg-white px-2.5 pt-2 text-[#111111]">
            <div className="flex items-start gap-2">
              <div className="bg-[#E2001A] px-1.5 py-1 text-[8px] font-black leading-none text-white">ELAKA<br />LENS</div>
              <div className="text-[6.5px] font-bold leading-tight"><span className="bn-text">{cleanBadge}</span><br /><span className="text-[#E2001A]">TECH SPECS</span></div>
            </div>
            <div className="mt-1.5 border-t-[3px] border-black pt-1 [&>div]:text-[12px]">{hl}</div>
            <div className="mt-1.5 flex gap-2">
              <div className="min-w-0 flex-1 space-y-1">
                {rows.map((r, i) => (
                  <div key={i} className="flex items-baseline gap-1 border-t border-black pt-0.5 text-[6.5px] font-bold"><span className="font-black text-[#E2001A]">0{i + 1}</span><span className="truncate bn-text">{r.label}</span><span className="ml-auto shrink-0 bn-text">{r.value}</span></div>
                ))}
              </div>
              <div className="h-14 w-12 shrink-0 border-b-4 border-[#E2001A]" style={{ background: 'linear-gradient(180deg,#93AEC2,#5E7350)' }} />
            </div>
          </div>
        );
      case 'redo7_gold':
        return (
          <div className="relative z-10 min-h-0 flex-1 overflow-hidden -mx-3 -mt-3 bg-[#12100C] px-3 pt-2.5 text-center">
            <div className="pointer-events-none absolute inset-1.5 border border-[#C9A227]/80" />
            <div className="pointer-events-none absolute inset-2.5 border border-[#C9A227]/40" />
            <div className="relative flex justify-between text-[6.5px] font-extrabold tracking-widest text-[#E8C974]"><span>ELAKALENS</span><span className="bn-text">{cleanBadge}</span></div>
            <div className="relative mx-auto mt-2 flex h-7 w-7 rotate-45 items-center justify-center border border-[#E8C974]"><span className="-rotate-45 text-[10px] font-extrabold text-[#E8C974] bn-text">এ</span></div>
            <div className="relative mx-2 mt-2 text-[#E8C974]">{hl}</div>
            <div className="relative mx-auto mt-2 flex w-3/5 items-center gap-1.5"><span className="h-px flex-1 bg-[#C9A227]/70" /><span className="h-1.5 w-1.5 rotate-45 bg-[#E8C974]" /><span className="h-px flex-1 bg-[#C9A227]/70" /></div>
            <div className="relative mt-1.5 truncate text-[6.5px] font-bold text-[#F5ECD6]/90 bn-text">{sampleSubhead}</div>
          </div>
        );
      case 'redo7_sticker':
        return (
          <div className="relative z-10 min-h-0 flex-1 overflow-hidden -mx-3 -mt-3 bg-[#5B21B6] px-2.5 pt-2" style={{ backgroundImage: 'radial-gradient(rgba(255,255,255,0.16) 2px, transparent 2.5px)', backgroundSize: '13px 13px' }}>
            <div className="flex justify-between text-[6.5px] font-extrabold tracking-widest text-white"><span>ELAKALENS</span><span className="flex h-9 w-9 rotate-12 items-center justify-center rounded-full bg-[#FACC15] text-center text-[5.5px] font-black leading-tight text-[#713F12] ring-4 ring-white bn-text">{cleanBadge}</span></div>
            <div className="mt-1 flex flex-wrap gap-1.5">
              {titlePreview.split(' ').slice(0, 6).map((w, i) => (
                <span key={i} className="rounded-lg px-1.5 py-0.5 text-[9px] font-extrabold shadow ring-[3px] ring-white bn-text" style={{ backgroundColor: ['#FFFFFF', '#FACC15', '#22D3EE', '#F472B6', '#A3E635', '#FB923C'][i], color: ['#3B0764', '#713F12', '#164E63', '#500724', '#1A2E05', '#431407'][i], transform: `rotate(${[-3, 2, -2, 3, -1, 2][i]}deg)` }}>{w}</span>
              ))}
            </div>
            <div className="mx-auto mt-2.5 w-fit max-w-full truncate rounded-full bg-[#111827] px-2.5 py-1 text-[6.5px] font-extrabold text-[#FDE68A] ring-[3px] ring-white bn-text">{sampleSubhead}</div>
            <div className="mt-2 flex items-end justify-between px-1"><span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#FACC15] text-[13px] ring-4 ring-white">☺</span><span className="text-[20px] leading-none text-pink-400" style={{ WebkitTextStroke: '2px white' }}>♥</span></div>
          </div>
        );
      case 'redo7_pressid':
        return (
          <div className="relative z-10 min-h-0 flex-1 overflow-hidden -mx-3 -mt-3 bg-[#334155] px-3 pt-0.5">
            <div className="mx-auto h-2 w-16 border-x-[10px] border-[#0F766E]" />
            <div className="overflow-hidden rounded-lg bg-white shadow">
              <div className="flex items-center justify-between bg-[#0F766E] px-2 py-1"><span className="text-[6px] font-extrabold tracking-widest text-white">ELAKALENS</span><span className="text-[10px] font-black text-white">PRESS</span></div>
              <div className="flex gap-1.5 p-1.5">
                <div className="h-9 w-9 shrink-0 rounded border-2 border-[#0F766E]" style={{ background: 'linear-gradient(180deg,#8FA8B8,#4A3826)' }} />
                <div className="min-w-0 flex-1 space-y-0.5">
                  {rows.map((r, i) => (
                    <div key={i} className="border-b border-teal-700/25 pb-0.5"><div className="text-[5.5px] font-bold text-teal-700 bn-text">{r.label}</div><div className="truncate text-[7px] font-extrabold text-slate-900 bn-text">{r.value}</div></div>
                  ))}
                </div>
              </div>
              <div className="flex items-end justify-between px-2 pb-1.5">
                <div className="flex h-4 items-stretch gap-px">{[2,1,3,1,2,1,1,3,2,1,2,3].map((w, i) => (<span key={i} className="bg-slate-900" style={{ width: w }} />))}</div>
                <span className="flex h-6 w-6 items-center justify-center rounded-full text-[8px] font-black text-slate-800 bn-text" style={{ background: 'conic-gradient(#F9A8D4,#93C5FD,#6EE7B7,#FDE68A,#F9A8D4)' }}>এ</span>
              </div>
            </div>
          </div>
        );
      case 'redo7_pricetags':
        return (
          <div className="relative z-10 min-h-0 flex-1 overflow-hidden -mx-3 -mt-3 bg-[#FFF7E8]">
            <div className="h-4" style={{ background: 'repeating-linear-gradient(90deg,#C0392B 0 18px,#FFF7E8 18px 36px)' }} />
            <div className="px-2.5 pt-1.5">
              <div className="rounded-md bg-[#7C3F21] px-2 py-1.5 text-center text-[#FFF7E8] shadow">
                <span className="rounded-full bg-[#F59E0B] px-1.5 py-px text-[6px] font-black text-[#451A03] bn-text">{cleanBadge}</span>
                <div className="mt-0.5 [&>div]:line-clamp-1 [&>div]:text-[10px]">{hl}</div>
              </div>
              <div className="mt-1 flex justify-center gap-1.5">
                {rows.map((r, i) => (
                  <div key={i} className="w-[31%] text-center" style={{ transform: `rotate(${[-3, 1.5, 3.5][i]}deg)` }}>
                    <div className="mx-auto h-3 w-px bg-[#7C3F21]" />
                    <div className="px-1 pb-1.5 pt-2 shadow" style={{ backgroundColor: ['#FDE68A', '#FECACA', '#BBF7D0'][i], clipPath: 'polygon(50% 0, 100% 14%, 100% 100%, 0 100%, 0 14%)' }}>
                      <div className="truncate text-[6px] font-extrabold text-[#713F12] bn-text">{r.label}</div>
                      <div className="truncate text-[9px] font-black text-[#B91C1C] bn-text">{r.value}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );
      case 'redo7_calendar':
        return (
          <div className="relative z-10 min-h-0 flex-1 overflow-hidden -mx-3 -mt-3 bg-[#3E5750] px-4 pt-2">
            <div className="relative rounded-sm bg-[#FFFDF6] shadow">
              <div className="absolute -top-1.5 left-0 right-0 flex justify-around">{[0,1,2,3,4,5,6].map((i) => (<span key={i} className="h-3 w-3 rounded-full border-[3px] border-slate-400 border-b-transparent" />))}</div>
              <div className="bg-[#B91C1C] py-1 text-center text-[9px] font-black text-white bn-text">{cleanBadge}</div>
              <div className="text-center text-[44px] font-black leading-none text-slate-800 bn-text">১১</div>
              <div className="px-2 text-center [&>div]:line-clamp-1 [&>div]:text-[9px] text-slate-800">{hl}</div>
              <div className="space-y-0.5 px-2.5 py-1.5">
                {rows.slice(0, 2).map((r, i) => (
                  <div key={i} className="flex justify-between text-[6.5px] font-bold text-slate-700"><span className="truncate bn-text">▸ {r.label}</span><span className="font-black text-[#B91C1C] bn-text">{r.value}</span></div>
                ))}
              </div>
            </div>
          </div>
        );
      case 'redo7_letter':
        return (
          <div className="relative z-10 min-h-0 flex-1 overflow-hidden -mx-3 -mt-3 bg-[#4A3626] px-3 pt-2">
            <div className="relative -rotate-1 bg-[#FDF8EA] px-2.5 py-1.5 shadow" style={{ backgroundImage: 'repeating-linear-gradient(180deg, transparent 0 13px, rgba(96,140,180,0.35) 13px 14px)' }}>
              <div className="flex justify-between text-[6px] font-extrabold tracking-widest text-[#8A6D4A]"><span className="bn-text">{cleanBadge}</span><span>ELAKALENS</span></div>
              <div className="mt-0.5 text-[9px] font-bold text-[#5B4232] bn-text">প্রিয় পাঠক,</div>
              <div className="ml-2 [&>div]:text-[10px] text-[#33302A]">{hl}</div>
              <div className="mt-1 flex items-end justify-between">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#A93226] text-[9px] font-black text-[#FFE6D6] bn-text">এ</span>
                <span className="text-[8px] font-bold italic text-slate-600 bn-text">ইতি, ———</span>
              </div>
            </div>
            <div className="mx-2 -mt-1 h-4 rotate-2 bg-[#EAD9B8] shadow" />
          </div>
        );
      case 'redo7_stage':
        return (
          <div className="relative z-10 min-h-0 flex-1 overflow-hidden -mx-3 -mt-3 bg-[#14060C] px-2.5 pt-2 text-center">
            <div className="pointer-events-none absolute inset-y-0 left-0 w-7" style={{ background: 'repeating-linear-gradient(90deg,#4A0E1E 0 6px,#8E1B34 6px 12px)' }} />
            <div className="pointer-events-none absolute inset-y-0 right-0 w-7" style={{ background: 'repeating-linear-gradient(90deg,#8E1B34 0 6px,#4A0E1E 6px 12px)' }} />
            <div className="relative flex justify-center gap-1.5 text-[8px] text-yellow-300">{'●●●●●●●'.split('').map((c, i) => (<span key={i} style={{ opacity: i % 2 ? 0.55 : 1 }}>{c}</span>))}</div>
            <span className="relative mt-1 inline-block rounded-full bg-[#8E1B34] px-2 py-px text-[6.5px] font-black text-rose-100 bn-text">{cleanBadge}</span>
            <div className="relative mx-5 mt-1 text-[#FFF7E0]">{hl}</div>
            <svg viewBox="0 0 120 62" className="relative mx-auto mt-1 w-[62%]">
              <polygon points="48,0 72,0 104,62 16,62" fill="rgba(255,240,200,0.20)" />
              <circle cx="60" cy="34" r="9" fill="#0A0408" />
              <path d="M42 62 Q44 42 60 42 Q76 42 78 62 Z" fill="#0A0408" />
              <path d="M88 62 L86 30" stroke="#0A0408" strokeWidth="3" />
              <ellipse cx="60" cy="60" rx="42" ry="5" fill="rgba(255,236,190,0.4)" />
            </svg>
          </div>
        );
      case 'redo8_mosaic':
        return (
          <div className="relative z-10 min-h-0 flex-1 overflow-hidden -mx-3 -mt-3 bg-[#EFE6D2] p-1.5" style={{ backgroundImage: 'repeating-conic-gradient(#0E7490 0% 25%, #B45309 0% 50%, #3F6212 0% 75%, #9F2225 0% 100%)', backgroundSize: '18px 18px' }}>
            <div className="flex h-full flex-col bg-[#FFFDF6] px-2 py-1.5">
              <div className="flex justify-between text-[6.5px] font-extrabold tracking-widest text-[#5B4A2F]"><span>ELAKALENS</span><span className="bn-text">{cleanBadge}</span></div>
              <div className="mt-1 h-10 shrink-0 border-2 border-white shadow" style={{ background: 'linear-gradient(180deg,#8FA8B8,#EFDCB8 55%,#55694F)' }} />
              <div className="mt-1 text-center text-[#263238] [&>div]:line-clamp-2 [&>div]:text-[10px]">{hl}</div>
            </div>
          </div>
        );
      case 'redo8_woodcut':
        return (
          <div className="relative z-10 min-h-0 flex-1 overflow-hidden -mx-3 -mt-3 bg-[#EFE3C8] px-2.5 pt-2 text-center text-[#21312A]">
            <div className="pointer-events-none absolute inset-1.5 border-2 border-[#21312A]" />
            <div className="relative flex justify-between text-[6.5px] font-extrabold tracking-widest"><span>ELAKALENS</span><span className="bn-text">{cleanBadge}</span></div>
            <svg viewBox="0 0 200 62" className="relative mx-auto mt-1 w-[72%]">
              <circle cx="100" cy="26" r="17" fill="#B44120" /><circle cx="100" cy="26" r="11" fill="#EFE3C8" /><circle cx="100" cy="26" r="6" fill="#B44120" />
              {[-52,-34,-16,0,16,34,52].map((dx, i) => (<line key={i} x1={100+dx*0.55} y1={26-Math.abs(dx)*0.28} x2={100+dx} y2={8+Math.abs(dx)*0.22} stroke="#21312A" strokeWidth="3" />))}
              <path d="M78 52 L122 52 L112 60 L88 60 Z" fill="#21312A" /><path d="M102 50 L102 34 L116 50 Z" fill="#B44120" />
              <path d="M14 58 q12-7 24 0 q12 7 24 0 M138 58 q12-7 24 0 q12 7 24 0" stroke="#21312A" strokeWidth="3" fill="none" />
            </svg>
            <div className="relative mx-1 border-t-2 border-[#21312A] pt-1 [&>div]:line-clamp-2 [&>div]:text-[10px]">{hl}</div>
          </div>
        );
      case 'redo8_radar':
        return (
          <div className="relative z-10 min-h-0 flex-1 overflow-hidden -mx-3 -mt-3 bg-[#04140C] px-2.5 pt-2 text-[#ECFDF5]">
            <div className="flex justify-between text-[6.5px] font-extrabold tracking-widest text-green-300"><span>ELAKALENS</span><span className="bn-text">{cleanBadge}</span></div>
            <div className="mt-1 flex items-center gap-2">
              <svg viewBox="0 0 100 100" className="h-[62px] w-[62px] shrink-0">
                <circle cx="50" cy="50" r="46" fill="none" stroke="#4ADE80" strokeWidth="2" />
                <circle cx="50" cy="50" r="34" fill="none" stroke="rgba(74,222,128,0.55)" />
                <circle cx="50" cy="50" r="22" fill="none" stroke="rgba(74,222,128,0.55)" />
                <circle cx="50" cy="50" r="10" fill="none" stroke="rgba(74,222,128,0.55)" />
                <path d="M50 50 L50 4 A46 46 0 0 1 86 24 Z" fill="rgba(74,222,128,0.35)" />
                <line x1="4" y1="50" x2="96" y2="50" stroke="rgba(74,222,128,0.4)" /><line x1="50" y1="4" x2="50" y2="96" stroke="rgba(74,222,128,0.4)" />
                <circle cx="70" cy="34" r="4" fill="#FACC15" /><circle cx="32" cy="66" r="4" fill="#F87171" /><circle cx="62" cy="74" r="3.5" fill="#4ADE80" />
              </svg>
              <div className="min-w-0 flex-1 space-y-1">
                {rows.slice(0, 2).map((r, i) => (
                  <div key={i} className="rounded border border-green-400/40 bg-green-400/10 px-1.5 py-0.5">
                    <div className="truncate text-[6px] font-bold text-green-300/80 bn-text">{r.label}</div>
                    <div className="truncate text-[8px] font-extrabold bn-text">{r.value}</div>
                  </div>
                ))}
              </div>
            </div>
            <div className="mt-0.5 [&>div]:line-clamp-1 [&>div]:text-[9px]">{hl}</div>
          </div>
        );
      case 'redo8_metro':
        return (
          <div className="relative z-10 min-h-0 flex-1 overflow-hidden -mx-3 -mt-3 bg-[#F7F5EF] px-2.5 pt-2 text-[#111827]">
            <div className="flex justify-between text-[6.5px] font-extrabold tracking-widest"><span>ELAKALENS</span><span className="text-[#B91C1C]">ELAKA METRO</span></div>
            <svg viewBox="0 0 200 74" className="mt-1 w-full rounded bg-white ring-1 ring-[#D8D2C4]">
              <path d="M12 58 H62 L96 38 H138 L172 18 H192" stroke="#C81E1E" strokeWidth="5" fill="none" strokeLinejoin="round" />
              <path d="M24 12 V40 H76 L112 58 H168" stroke="#15803D" strokeWidth="5" fill="none" strokeLinejoin="round" />
              <path d="M64 8 L104 26 L138 38 L164 50 H192" stroke="#1D4ED8" strokeWidth="5" fill="none" strokeLinejoin="round" />
              {[[12,58],[62,58],[96,38],[138,38],[192,18],[24,12],[76,40],[168,58],[64,8],[192,50]].map(([x,y], i) => (<circle key={i} cx={x} cy={y} r="4" fill="#fff" stroke="#374151" strokeWidth="2" />))}
              <circle cx="96" cy="38" r="7" fill="#fff" stroke="#111827" strokeWidth="2.5" /><circle cx="138" cy="38" r="7" fill="#fff" stroke="#111827" strokeWidth="2.5" />
            </svg>
            <div className="mt-1.5 border-t-[3px] border-[#111827] pt-1 [&>div]:line-clamp-2 [&>div]:text-[10px]">{hl}</div>
          </div>
        );
      case 'redo8_periodic':
        return (
          <div className="relative z-10 min-h-0 flex-1 overflow-hidden -mx-3 -mt-3 bg-[#101E2C] px-2.5 pt-2 text-[#EFF6FF]" style={{ backgroundImage: 'linear-gradient(rgba(148,197,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(148,197,255,0.1) 1px, transparent 1px)', backgroundSize: '16px 16px' }}>
            <div className="flex justify-between text-[6.5px] font-extrabold tracking-widest text-sky-200"><span>ELAKALENS</span><span className="bn-text">{cleanBadge}</span></div>
            <div className="mt-1.5 flex gap-2">
              <div className="relative flex h-[92px] w-[92px] shrink-0 flex-col items-center justify-center rounded-md bg-[#F59E0B] text-[#2A1503] shadow-[0_0_18px_rgba(245,158,11,0.5)]">
                <span className="absolute left-1.5 top-1 text-[10px] font-black bn-text">২৬</span>
                <span className="text-[34px] font-black leading-none">Fe</span>
                <span className="mt-1 text-[7px] font-extrabold bn-text">বিজ্ঞান ও শিক্ষা</span>
              </div>
              <div className="min-w-0 flex-1 space-y-1">
                {rows.map((r, i) => (
                  <div key={i} className="border-l-4 bg-sky-200/10 px-1.5 py-0.5" style={{ borderColor: ['#38BDF8', '#4ADE80', '#F472B6'][i] }}>
                    <div className="truncate text-[6px] font-bold text-sky-200/80 bn-text">{r.label}</div>
                    <div className="truncate text-[8.5px] font-extrabold bn-text">{r.value}</div>
                  </div>
                ))}
              </div>
            </div>
            <div className="mt-1.5 [&>div]:line-clamp-1 [&>div]:text-[10px]">{hl}</div>
          </div>
        );
      case 'redo8_notebook':
        return (
          <div className="relative z-10 min-h-0 flex-1 overflow-hidden -mx-3 -mt-3 bg-[#D9E2EC] px-3 pt-2">
            <div className="relative h-full rounded-sm bg-[#FFFDF4] py-1.5 pl-9 pr-2 shadow" style={{ backgroundImage: 'repeating-linear-gradient(180deg, transparent 0 13px, rgba(96,140,190,0.4) 13px 14px)' }}>
              <span className="absolute inset-y-0 left-7 w-[2px] bg-red-400/70" />
              {[14, 44, 74, 104].map((y, i) => (<span key={i} className="absolute left-1.5 h-3 w-3 rounded-full bg-[#D9E2EC] ring-1 ring-slate-400/60" style={{ top: y }} />))}
              <div className="flex justify-between text-[6.5px] font-extrabold tracking-widest text-[#7C6A4F]"><span>ELAKALENS</span><span className="rounded-full bg-[#DC2626] px-1.5 text-white bn-text">{cleanBadge}</span></div>
              <div className="mt-1 text-[#27324A] [&>div]:line-clamp-2 [&>div]:text-[10px]">{hl}</div>
              <div className="mt-1.5 space-y-1">
                {rows.map((r, i) => (
                  <div key={i} className="flex items-center gap-1.5 text-[7px] font-bold text-[#27324A]">
                    <span className="flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-[3px] border-2 border-[#27324A] text-[9px] font-black text-green-700">{i < 2 ? '✓' : ''}</span>
                    <span className="truncate bn-text">{r.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );
      case 'redo8_podium':
        return (
          <div className="relative z-10 min-h-0 flex-1 overflow-hidden -mx-3 -mt-3 bg-gradient-to-b from-[#0B1E3A] to-[#12315E] px-2.5 pt-2 text-center text-white">
            <div className="flex justify-between text-[6.5px] font-extrabold tracking-widest text-sky-200"><span>ELAKALENS</span><span className="rounded-full bg-[#B91C1C] px-1.5 text-white bn-text">{cleanBadge}</span></div>
            <div className="mx-2 mt-1 [&>div]:line-clamp-2 [&>div]:text-[10px]">{hl}</div>
            <div className="mt-1 text-[20px] leading-none text-yellow-300">♛</div>
            <div className="mx-4 mt-0.5 flex items-end justify-center gap-1">
              <div className="flex h-9 flex-1 items-center justify-center rounded-t bg-[#94A3B8] text-[13px] font-black text-slate-800 bn-text">২</div>
              <div className="flex h-14 flex-1 items-center justify-center rounded-t bg-[#EAB308] text-[16px] font-black text-slate-800 bn-text">১</div>
              <div className="flex h-7 flex-1 items-center justify-center rounded-t bg-[#C2703D] text-[12px] font-black text-slate-800 bn-text">৩</div>
            </div>
          </div>
        );
      case 'redo8_lab':
        return (
          <div className="relative z-10 min-h-0 flex-1 overflow-hidden -mx-3 -mt-3 bg-[#EAF4EF] px-2.5 pt-2 text-[#123B36]">
            <div className="flex justify-between text-[6.5px] font-extrabold tracking-widest text-[#52796F]"><span>ELAKALENS</span><span className="rounded-full bg-[#0F766E] px-1.5 text-white bn-text">{cleanBadge}</span></div>
            <div className="mt-1 flex items-start gap-2">
              <svg viewBox="0 0 90 110" className="h-[96px] w-[78px] shrink-0">
                <path d="M36 6 H54 V34 L78 96 Q80 104 70 104 H20 Q10 104 12 96 L36 34 Z" fill="rgba(255,255,255,0.6)" stroke="#134E4A" strokeWidth="3.5" strokeLinejoin="round" />
                <path d="M24 62 Q45 54 66 62 L78 96 Q80 104 70 104 H20 Q10 104 12 96 Z" fill="#14B8A6" />
                {[[34,78,4],[48,88,5],[58,74,3.5],[42,68,3],[54,96,4]].map(([x,y,r], i) => (<circle key={i} cx={x} cy={y} r={r} fill="rgba(255,255,255,0.65)" />))}
                <circle cx="40" cy="-2" r="4" fill="rgba(45,212,191,0.5)" />
              </svg>
              <div className="min-w-0 flex-1">
                <div className="[&>div]:line-clamp-3 [&>div]:text-[10px]">{hl}</div>
                <div className="mt-1.5 space-y-0.5">
                  {rows.map((r, i) => (
                    <div key={i} className="flex items-center gap-1 text-[6.5px] font-bold"><span className="flex h-3 w-3 shrink-0 items-center justify-center rounded-full text-[6px] font-black text-white bn-text" style={{ backgroundColor: ['#0F766E', '#B45309', '#BE123C'][i] }}>{['১', '২', '৩'][i]}</span><span className="truncate bn-text">{r.value}</span></div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        );
      case 'redo8_rickshaw':
        return (
          <div className="relative z-10 min-h-0 flex-1 overflow-hidden -mx-3 -mt-3 bg-gradient-to-b from-[#C2185B] to-[#8E0E42] px-2.5 pt-2 text-center">
            <div className="pointer-events-none absolute inset-x-0 top-0 h-2.5" style={{ background: 'radial-gradient(circle at 9px -4px, #FFD54F 8px, transparent 9px)', backgroundSize: '18px 10px' }} />
            <div className="relative flex justify-between text-[6.5px] font-extrabold tracking-widest text-yellow-200"><span>ELAKALENS</span><span className="bn-text">{cleanBadge}</span></div>
            <div className="relative mt-0.5 text-[17px] leading-none"><span className="text-sky-300">✿</span> <span className="text-yellow-300">🦚</span> <span className="text-orange-300">✿</span></div>
            <div className="relative mx-1 mt-1 rounded-t-[26px] bg-[#FFF8E1] px-2 pb-1.5 pt-2 ring-2 ring-[#FFD54F]">
              <div className="text-[#6A1039] [&>div]:line-clamp-2 [&>div]:text-[10px]">{hl}</div>
            </div>
            <div className="relative mx-1 mt-1.5 h-8 rounded border-[3px] border-[#FFD54F]" style={{ background: 'linear-gradient(180deg,#7E93A6,#D9BE96 55%,#4A4238)' }} />
          </div>
        );
      case 'redo8_kantha':
        return (
          <div className="relative z-10 min-h-0 flex-1 overflow-hidden -mx-3 -mt-3 bg-[#F6EEDD] px-2.5 pt-2 text-center text-[#3E2A1E]">
            <div className="pointer-events-none absolute inset-1.5 border-2 border-dashed border-[#A63D2F]" />
            <div className="pointer-events-none absolute inset-3 border border-dashed border-[#2F5D50]" />
            <div className="relative flex justify-between px-1 text-[6.5px] font-extrabold tracking-widest text-[#7A5C3E]"><span>ELAKALENS</span><span className="bn-text">{cleanBadge}</span></div>
            <svg viewBox="0 0 100 64" className="relative mx-auto mt-0.5 w-[58%]">
              <circle cx="50" cy="32" r="29" fill="none" stroke="#A63D2F" strokeWidth="2.5" strokeDasharray="6 4" />
              <circle cx="50" cy="32" r="21" fill="none" stroke="#C08A2D" strokeWidth="2.5" strokeDasharray="6 4" />
              {[0,45,90,135,180,225,270,315].map((deg, i) => (<ellipse key={i} cx={50+Math.cos(deg*Math.PI/180)*12} cy={32+Math.sin(deg*Math.PI/180)*12} rx="4.5" ry="8" fill={i % 2 ? '#D98E73' : '#B5533C'} transform={`rotate(${deg+90} ${50+Math.cos(deg*Math.PI/180)*12} ${32+Math.sin(deg*Math.PI/180)*12})`} />))}
              <circle cx="50" cy="32" r="5.5" fill="#C08A2D" />
            </svg>
            <div className="relative mx-2 [&>div]:line-clamp-2 [&>div]:text-[10px]">{hl}</div>
            <div className="relative mx-3 mt-1 flex gap-1">
              {rows.map((r, i) => (<span key={i} className="flex-1 truncate border border-dashed px-1 py-0.5 text-[6px] font-extrabold bn-text" style={{ borderColor: ['#A63D2F', '#2F5D50', '#C08A2D'][i] }}>{r.value}</span>))}
            </div>
          </div>
        );
      case 'redo8_jamdani':
        return (
          <div className="relative z-10 min-h-0 flex-1 overflow-hidden -mx-3 -mt-3 bg-[#FBF7EE] text-center text-[#2B1A12]">
            <div className="flex h-4 items-center justify-center gap-2 bg-[#6E1423]">{[0,1,2,3,4,5,6,7].map((i) => (<span key={i} className="h-2 w-2 rotate-45 bg-[#B8860B]" />))}</div>
            <div className="flex justify-between px-2.5 pt-1.5 text-[6.5px] font-extrabold tracking-widest text-[#8A6D4A]"><span>ELAKALENS</span><span className="rounded-full bg-[#6E1423] px-1.5 text-[#F5E6C8] bn-text">{cleanBadge}</span></div>
            <div className="mx-3 mt-1 [&>div]:line-clamp-2 [&>div]:text-[10px]">{hl}</div>
            <div className="mx-6 mt-1.5 h-10 border border-[#B8860B] bg-white p-0.5"><div className="h-full w-full" style={{ background: 'linear-gradient(180deg,#8FA8B8,#EFDCB8 55%,#55694F)' }} /></div>
            <div className="mx-4 mt-1.5 flex items-center gap-1.5"><span className="h-px flex-1 bg-[#B8860B]" /><span className="h-1.5 w-1.5 rotate-45 bg-[#14532D]" /><span className="h-px flex-1 bg-[#B8860B]" /></div>
          </div>
        );
      case 'redo8_adda':
        return (
          <div className="relative z-10 min-h-0 flex-1 overflow-hidden -mx-3 -mt-3 bg-gradient-to-b from-[#2B1608] via-[#4A2410] to-[#1D0E05] px-2.5 pt-2 text-[#FFF7ED]">
            <div className="flex justify-between text-[9px] leading-none"><span className="text-yellow-300">●</span><span className="text-red-300">●</span><span className="text-emerald-300">●</span><span className="text-sky-300">●</span><span className="text-yellow-300">●</span><span className="text-red-300">●</span><span className="text-emerald-300">●</span></div>
            <div className="mt-1 flex justify-between text-[6.5px] font-extrabold tracking-widest text-amber-200"><span>ELAKALENS</span><span className="rounded-full bg-[#B45309] px-1.5 text-white bn-text">{cleanBadge}</span></div>
            <div className="mt-1 flex items-start gap-1.5">
              <div className="min-w-0 flex-1 [&>div]:line-clamp-3 [&>div]:text-[10px]">{hl}</div>
              <svg viewBox="0 0 80 86" className="w-[54px] shrink-0">
                <path d="M28 22 q-7-10 0-18 M44 22 q7-10 0-18" stroke="rgba(255,247,237,0.8)" strokeWidth="3.5" fill="none" strokeLinecap="round" />
                <path d="M12 30 H62 Q60 62 46 66 H28 Q14 62 12 30 Z" fill="#FFF7ED" />
                <ellipse cx="37" cy="31" rx="24" ry="4" fill="#B45309" />
                <path d="M62 38 a11 11 0 1 1 0 18" fill="none" stroke="#FFF7ED" strokeWidth="5" />
                <rect x="15" y="44" width="44" height="5" fill="#C2185B" />
                <ellipse cx="37" cy="74" rx="32" ry="5" fill="#FDE68A" />
              </svg>
            </div>
            <div className="absolute inset-x-0 bottom-0 flex items-end justify-between bg-[#120702] px-4 pb-1 pt-2 text-[15px] leading-none"><span>🧑</span><span className="rounded border border-amber-500 bg-[#78350F] px-1.5 py-0.5 text-[6.5px] font-extrabold text-amber-200 bn-text">চা · আড্ডা · গল্প</span><span>🧑</span></div>
          </div>
        );
      case 'redo9_sundarbans':
        return (
          <div className="relative z-10 min-h-0 flex-1 overflow-hidden -mx-3 -mt-3 bg-gradient-to-b from-[#0B2018] to-[#143527] px-2.5 pt-2 text-[#F2F7EE]">
            <div className="flex justify-between text-[6.5px] font-extrabold tracking-widest text-emerald-200"><span>ELAKALENS</span><span className="rounded-full bg-[#E8862E] px-1.5 text-[#241203] bn-text">{cleanBadge}</span></div>
            <svg viewBox="0 0 200 64" className="mt-0.5 w-full">
              {[18,52,88,124,160,192].map((x, i) => (<ellipse key={i} cx={x} cy={12+(i%2)*8} rx="30" ry="17" fill={i%2?'#2A6540':'#1E4D33'} />))}
              <rect x="14" y="26" width="172" height="30" rx="5" fill="#8FA8B8" />
              <rect x="14" y="44" width="172" height="12" fill="#14535A" />
              {[42,82,132,168].map((x, i) => (<path key={i} d={`M${x} 56 L${x} 34 M${x} 46 L${x-13} 56 M${x} 46 L${x+13} 56`} stroke="#3A2A1C" strokeWidth="4" fill="none" strokeLinecap="round" />))}
              <ellipse cx="104" cy="46" rx="13" ry="7" fill="#241A10" /><path d="M114 42 L124 30 M124 30 L120 20 M124 30 L132 24" stroke="#241A10" strokeWidth="3.5" fill="none" strokeLinecap="round" />
            </svg>
            <div className="[&>div]:line-clamp-2 [&>div]:text-[10px]">{hl}</div>
          </div>
        );
      case 'redo9_hilsha':
        return (
          <div className="relative z-10 min-h-0 flex-1 overflow-hidden -mx-3 -mt-3 px-2.5 pt-2 text-[#26343A]" style={{ background: 'linear-gradient(180deg,#F9D9A0 0%,#F2B880 42%,#7FB3B0 64%,#14535A 100%)' }}>
            <div className="flex justify-between text-[6.5px] font-extrabold tracking-widest"><span>ELAKALENS</span><span className="rounded-full bg-[#14535A] px-1.5 text-[#FFF7E6] bn-text">{cleanBadge}</span></div>
            <div className="mt-1 text-center [&>div]:line-clamp-2 [&>div]:text-[10px]">{hl}</div>
            <svg viewBox="0 0 200 72" className="mt-0.5 w-full">
              <circle cx="168" cy="14" r="13" fill="#FFF3D6" />
              <path d="M104 22 A48 48 0 0 1 188 58 L104 58 Z" fill="rgba(255,255,255,0.25)" stroke="rgba(255,255,255,0.8)" />
              {[0,1,2,3].map((i) => (<path key={i} d={`M104 58 L${128+i*20} ${30+i*4}`} stroke="rgba(255,255,255,0.75)" />))}
              <ellipse cx="142" cy="52" rx="17" ry="6" fill="#DDE8EA" transform="rotate(-18 142 52)" />
              <path d="M18 58 Q66 76 114 58 L100 48 L32 48 Z" fill="#26343A" />
              <circle cx="82" cy="30" r="6" fill="#26343A" /><path d="M80 36 L78 50 M82 40 L104 24" stroke="#26343A" strokeWidth="5" strokeLinecap="round" />
            </svg>
          </div>
        );
      case 'redo9_monsoon':
        return (
          <div className="relative z-10 min-h-0 flex-1 overflow-hidden -mx-3 -mt-3 bg-gradient-to-b from-[#DCE8EC] to-[#7E9DB0] px-2.5 pt-2 text-center text-[#17303E]">
            <div className="flex justify-between text-[6.5px] font-extrabold tracking-widest"><span>ELAKALENS</span><span className="rounded-full bg-[#155E75] px-1.5 text-white bn-text">{cleanBadge}</span></div>
            <svg viewBox="0 0 200 76" className="mx-auto w-[86%]">
              {['#0F766E','#E4572E','#F2B544','#155E75','#0F766E','#E4572E','#F2B544','#155E75'].map((c, i) => {
                const a0 = Math.PI + i*Math.PI/8, a1 = Math.PI + (i+1)*Math.PI/8;
                return <path key={i} d={`M100 62 L${100+Math.cos(a0)*92} ${62+Math.sin(a0)*92} A92 92 0 0 1 ${100+Math.cos(a1)*92} ${62+Math.sin(a1)*92} Z`} fill={c} />;
              })}
              <line x1="100" y1="62" x2="100" y2="76" stroke="#26343A" strokeWidth="4" />
            </svg>
            <div className="mx-1 [&>div]:line-clamp-2 [&>div]:text-[10px]">{hl}</div>
            <div className="mx-6 mt-1 flex justify-between">{[0,1,2].map((i) => (<span key={i} className="h-2.5 w-12 rounded-full border border-sky-800/40 bg-sky-100/80" />))}</div>
          </div>
        );
      case 'redo9_baul':
        return (
          <div className="relative z-10 min-h-0 flex-1 overflow-hidden -mx-3 -mt-3 bg-gradient-to-br from-[#F8E7C4] to-[#E3B878] px-2.5 pt-2 text-[#3A2410]">
            <div className="flex justify-between text-[6.5px] font-extrabold tracking-widest text-[#7A5A34]"><span>ELAKALENS</span><span className="rounded-full bg-[#9A3412] px-1.5 text-[#FFF3DC] bn-text">{cleanBadge}</span></div>
            <div className="mt-1 flex items-start gap-2">
              <svg viewBox="0 0 70 118" className="w-[52px] shrink-0">
                <circle cx="35" cy="62" r="31" fill="rgba(232,134,46,0.35)" />
                <rect x="31" y="4" width="8" height="66" rx="4" fill="#8A5A33" transform="rotate(8 35 40)" />
                <ellipse cx="35" cy="88" rx="27" ry="29" fill="#A65A28" />
                <circle cx="35" cy="82" r="11" fill="#3A2110" stroke="#F2C063" strokeWidth="3" />
                <line x1="39" y1="4" x2="35" y2="98" stroke="#FFF4D6" strokeWidth="2" />
              </svg>
              <div className="min-w-0 flex-1">
                <div className="[&>div]:line-clamp-3 [&>div]:text-[10px]">{hl}</div>
                <div className="mt-1 text-[13px] text-[#9A3412]">♪ ♪</div>
              </div>
            </div>
            <div className="mt-2 rounded bg-[#FFF8E8]/80 px-2 py-1 text-center text-[7px] font-extrabold text-[#9A3412] bn-text">♪ মাটির সুর, মানুষের গান ♪</div>
          </div>
        );
      case 'redo9_pitha':
        return (
          <div className="relative z-10 min-h-0 flex-1 overflow-hidden -mx-3 -mt-3 bg-gradient-to-b from-[#F7E3C8] to-[#E2B183] px-2.5 pt-2 text-center text-[#3E2412]">
            <div className="flex justify-between text-[6.5px] font-extrabold tracking-widest text-[#7A5A34]"><span>ELAKALENS</span><span className="rounded-full bg-[#B44120] px-1.5 text-[#FFF3DC] bn-text">{cleanBadge}</span></div>
            <div className="mx-1 mt-1 [&>div]:line-clamp-2 [&>div]:text-[10px]">{hl}</div>
            <svg viewBox="0 0 200 76" className="mx-auto mt-0.5 w-[92%]">
              <path d="M58 30 q-8-12 0-22 M100 28 q8-12 0-22 M142 30 q-8-12 0-22" stroke="rgba(255,252,246,0.95)" strokeWidth="4" fill="none" strokeLinecap="round" />
              <ellipse cx="100" cy="54" rx="88" ry="24" fill="#A65A33" />
              <ellipse cx="100" cy="50" rx="76" ry="20" fill="#8A4A28" />
              {[58,100,142].map((x, i) => (<g key={i}><path d={`M${x-24} 52 A24 17 0 0 1 ${x+24} 52 Z`} fill="#FFF8EC" /><circle cx={x} cy="42" r="7" fill="#B45309" /></g>))}
              <ellipse cx="72" cy="64" rx="20" ry="8" fill="#EFD9AE" /><ellipse cx="130" cy="65" rx="24" ry="8" fill="#F3D9A8" />
            </svg>
          </div>
        );
      case 'redo9_mango':
        return (
          <div className="relative z-10 min-h-0 flex-1 overflow-hidden -mx-3 -mt-3 px-2.5 pt-2 text-center text-[#33401C]" style={{ background: 'linear-gradient(180deg,#FFF3C4,#E9E7A8 55%,#B7D77A)' }}>
            <div className="flex justify-between text-[6.5px] font-extrabold tracking-widest text-[#5C6B34]"><span>ELAKALENS</span><span className="rounded-full bg-[#47702F] px-1.5 text-[#FFF7DC] bn-text">{cleanBadge}</span></div>
            <div className="relative mx-1 mt-1">
              <span className="absolute -left-1 top-0 text-[18px]">🥭</span><span className="absolute -right-1 top-0 text-[18px]">🥭</span>
              <div className="mx-5 [&>div]:line-clamp-2 [&>div]:text-[10px]">{hl}</div>
            </div>
            <div className="mx-2 mt-1.5 h-9 rounded border-2 border-white shadow" style={{ background: 'linear-gradient(180deg,#8FA8B8,#EFDCB8 55%,#7A9A52)' }} />
            <div className="relative mx-8 mt-2.5 rounded-sm bg-[#A9743F] py-0.5 text-[7px] font-black text-[#FFF3DC] bn-text"><span className="absolute -top-2.5 left-3 text-[13px]">🥭</span><span className="absolute -top-3 left-1/2 -translate-x-1/2 text-[14px]">🥭</span><span className="absolute -top-2.5 right-3 text-[13px]">🥭</span>রাজশাহী</div>
          </div>
        );
      case 'redo9_jute':
        return (
          <div className="relative z-10 min-h-0 flex-1 overflow-hidden -mx-3 -mt-3 bg-gradient-to-b from-[#F0DFB2] to-[#DEC68D] px-2.5 pt-2 text-[#3A2A12]">
            <div className="absolute inset-x-0 top-0 h-2 bg-[#B98A45]" style={{ backgroundImage: 'repeating-linear-gradient(55deg, rgba(90,60,25,0.7) 0 3px, transparent 3px 9px)' }} />
            <div className="relative mt-1 flex justify-between text-[6.5px] font-extrabold tracking-widest text-[#7A5A2E]"><span>ELAKALENS</span><span className="rounded-full bg-[#7C4E24] px-1.5 text-[#FFF3DC] bn-text">{cleanBadge}</span></div>
            <div className="mt-1 flex items-start gap-2">
              <svg viewBox="0 0 76 104" className="w-[58px] shrink-0">
                {[18,40,60].map((x, i) => (<g key={i}><path d={`M${x-13} 102 Q${x-16} 46 ${x-7} 8 Q${x} 2 ${x+7} 8 Q${x+16} 46 ${x+13} 102 Z`} fill={i===1?'#EAC97E':'#C79A4B'} /><rect x={x-15} y="34" width="30" height="7" rx="3" fill="#7C4E24" /><rect x={x-15} y="72" width="30" height="7" rx="3" fill="#7C4E24" /></g>))}
              </svg>
              <div className="min-w-0 flex-1">
                <div className="[&>div]:line-clamp-3 [&>div]:text-[10px]">{hl}</div>
                <div className="mt-1 space-y-0.5">{rows.slice(0,2).map((r, i) => (<div key={i} className="flex justify-between gap-1 text-[6.5px] font-bold"><span className="truncate bn-text">{r.label}</span><span className="truncate text-[#7C4E24] bn-text">{r.value}</span></div>))}</div>
              </div>
            </div>
          </div>
        );
      case 'redo9_hardhat':
        return (
          <div className="relative z-10 min-h-0 flex-1 overflow-hidden -mx-3 -mt-3 bg-gradient-to-b from-[#EAF1F6] to-[#B9CBD9] px-2.5 pt-2 text-[#1E2E3E]">
            <div className="flex justify-between text-[6.5px] font-extrabold tracking-widest text-[#4A6076]"><span>ELAKALENS</span><span className="rounded-full bg-[#E4572E] px-1.5 text-white bn-text">{cleanBadge}</span></div>
            <div className="mt-1 flex items-start gap-2">
              <div className="min-w-0 flex-1 [&>div]:line-clamp-3 [&>div]:text-[10px]">{hl}</div>
              <svg viewBox="0 0 90 104" className="w-[62px] shrink-0">
                <path d="M72 100 V14 M22 18 H86 M72 4 L22 18 M72 4 L86 18 M46 18 V52" stroke="#33475B" strokeWidth="4" fill="none" />
                <rect x="32" y="54" width="28" height="13" fill="#8A5A33" />
                <path d="M8 100 A30 26 0 0 1 68 100 Z" fill="#F2B544" transform="translate(-4 -8)" />
                <ellipse cx="34" cy="94" rx="38" ry="8" fill="#E89B2A" />
                <circle cx="34" cy="80" r="9" fill="#fff" /><text x="34" y="84" textAnchor="middle" fontSize="11" fontWeight="900" fill="#15803D">✓</text>
              </svg>
            </div>
            <div className="mt-1 flex gap-1">{rows.map((r, i) => (<span key={i} className="flex-1 truncate rounded bg-white/90 px-1 py-0.5 text-center text-[6px] font-extrabold bn-text">✓ {r.label}</span>))}</div>
          </div>
        );
      case 'redo9_blood':
        return (
          <div className="relative z-10 min-h-0 flex-1 overflow-hidden -mx-3 -mt-3 bg-[#FFF8F6] px-2.5 pt-2 text-[#33181A]">
            <div className="flex justify-between text-[6.5px] font-extrabold tracking-widest text-[#8A5A5A]"><span>ELAKALENS</span><span className="rounded-full bg-[#DC2626] px-1.5 text-white bn-text">{cleanBadge}</span></div>
            <div className="mt-1 flex items-start gap-2">
              <svg viewBox="0 0 70 104" className="w-[54px] shrink-0">
                <path d="M35 4 C44 26 62 44 62 68 A27 27 0 1 1 8 68 C8 44 26 26 35 4 Z" fill="#DC2626" />
                <rect x="31" y="52" width="8" height="30" rx="3" fill="#fff" /><rect x="20" y="63" width="30" height="8" rx="3" fill="#fff" />
              </svg>
              <div className="min-w-0 flex-1">
                <div className="[&>div]:line-clamp-3 [&>div]:text-[10px]">{hl}</div>
                <svg viewBox="0 0 120 22" className="mt-1 w-full"><path d="M2 12 H34 L42 3 L52 20 L60 7 L66 12 H118" stroke="#DC2626" strokeWidth="3" fill="none" strokeLinejoin="round" /></svg>
              </div>
            </div>
          </div>
        );
      case 'redo9_sapling':
        return (
          <div className="relative z-10 min-h-0 flex-1 overflow-hidden -mx-3 -mt-3 bg-gradient-to-b from-[#F2F7E4] to-[#C4DFA6] px-2.5 pt-2 text-center text-[#26381A]">
            <div className="flex justify-between text-[6.5px] font-extrabold tracking-widest text-[#5C7048]"><span>ELAKALENS</span><span className="rounded-full bg-[#3F6212] px-1.5 text-[#F4F9E8] bn-text">{cleanBadge}</span></div>
            <div className="mx-1 mt-1 [&>div]:line-clamp-2 [&>div]:text-[10px]">{hl}</div>
            <svg viewBox="0 0 200 82" className="mx-auto w-[88%]">
              <circle cx="100" cy="42" r="38" fill="none" stroke="rgba(63,98,18,0.45)" strokeWidth="3" strokeDasharray="7 5" />
              <circle cx="100" cy="42" r="28" fill="none" stroke="rgba(101,163,13,0.5)" strokeWidth="3" strokeDasharray="7 5" />
              <path d="M100 68 Q98 44 101 24" stroke="#4A6B2A" strokeWidth="5" fill="none" strokeLinecap="round" />
              <ellipse cx="82" cy="28" rx="17" ry="8" fill="#65A30D" transform="rotate(-32 82 28)" />
              <ellipse cx="120" cy="24" rx="17" ry="8" fill="#4D7C0F" transform="rotate(28 120 24)" />
              <ellipse cx="100" cy="70" rx="42" ry="15" fill="#6B4A2E" />
              <path d="M42 82 Q58 58 96 66 Q104 76 88 82 Z" fill="#D99A68" />
              <path d="M158 82 Q142 58 104 66 Q96 76 112 82 Z" fill="#C98A58" />
            </svg>
          </div>
        );
      case 'redo9_bookshelf':
        return (
          <div className="relative z-10 min-h-0 flex-1 overflow-hidden -mx-3 -mt-3 bg-gradient-to-br from-[#2A1A10] to-[#3B2417] px-2.5 pt-2 text-[#F7EBD4]">
            <div className="flex justify-between text-[6.5px] font-extrabold tracking-widest text-amber-200"><span>ELAKALENS</span><span className="rounded-full bg-[#B45309] px-1.5 text-[#FFF3DC] bn-text">{cleanBadge}</span></div>
            <div className="mt-1 flex items-start gap-2">
              <div className="min-w-0 flex-1 [&>div]:line-clamp-3 [&>div]:text-[10px]">{hl}</div>
              <div className="w-[76px] shrink-0 rounded bg-[#2E1B0E] p-1 ring-2 ring-[#4A2E1B]">
                {[0,1,2].map((sh) => (
                  <div key={sh} className="mb-1 flex items-end gap-[2px] border-b-2 border-[#5C3A21] pb-[2px]">
                    {['#9F2225','#155E75','#3F6212','#B45309','#6D28D9','#0F766E'].map((c, i) => (
                      <span key={i} className="w-[9px] rounded-t-[2px]" style={{ height: 18+((i+sh)%3)*4, backgroundColor: c }} />
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </div>
        );
      case 'redo9_kite':
        return (
          <div className="relative z-10 min-h-0 flex-1 overflow-hidden -mx-3 -mt-3 px-2.5 pt-2 text-center text-[#FFF7E6]" style={{ background: 'linear-gradient(180deg,#1E2A5A,#5B4A8A 48%,#D96C4A 82%,#F2A65A)' }}>
            <div className="flex justify-between text-[6.5px] font-extrabold tracking-widest"><span>ELAKALENS</span><span className="rounded-full bg-[#BE123C] px-1.5 text-[#FFF3DC] bn-text">{cleanBadge}</span></div>
            <svg viewBox="0 0 200 66" className="mx-auto w-[94%]">
              {[[38,26,'#E4572E','#F2B544'],[104,18,'#BE123C','#F59E0B'],[166,30,'#0EA5A4','#F7EBD4']].map(([x,y,c1,c2], i) => (
                <g key={i}>
                  <path d={`M${x} ${Number(y)+18} Q${Number(x)+18} 52 ${70+i*34} 66`} stroke="rgba(255,255,255,0.65)" fill="none" />
                  <path d={`M${x} ${Number(y)-18} L${Number(x)+14} ${y} L${x} ${Number(y)+20} Z`} fill={String(c1)} />
                  <path d={`M${x} ${Number(y)-18} L${Number(x)-14} ${y} L${x} ${Number(y)+20} Z`} fill={String(c2)} />
                </g>
              ))}
            </svg>
            <div className="mx-1 [&>div]:line-clamp-2 [&>div]:text-[10px]">{hl}</div>
            <div className="absolute inset-x-0 bottom-0 h-4 bg-[#1B1430]" style={{ clipPath: 'polygon(0 55%,22% 55%,22% 25%,48% 25%,48% 60%,72% 60%,72% 35%,100% 35%,100% 100%,0 100%)' }} />
          </div>
        );
      case 'redo10_ferry':
        return (
          <div className="relative z-10 min-h-0 flex-1 overflow-hidden -mx-3 -mt-3 px-2.5 pt-2 text-[#173B38]" style={{ background: 'linear-gradient(180deg,#0E4D4A 0 14%,#F3EAD2 14% 100%)' }} >
            <div className="flex justify-between text-[6.5px] font-extrabold tracking-widest"><span>ELAKALENS</span><span className="rounded-full bg-[#F2B544] px-1.5 text-[#12262B] bn-text">{cleanBadge}</span></div>
            <div className="mt-1 [&>div]:line-clamp-2 [&>div]:text-[10px]">{hl}</div>
            <svg viewBox="0 0 200 52" className="mt-0.5 w-full"><rect width="200" height="52" fill="#7FA3A8"/><rect y="34" width="200" height="18" fill="#14535A"/><path d="M28 38 L172 38 L152 50 L48 50 Z" fill="#12262B"/><rect x="58" y="18" width="84" height="20" rx="3" fill="#F6EFE0"/><rect x="58" y="18" width="84" height="6" fill="#D96C2C"/><rect x="126" y="4" width="10" height="16" fill="#12262B"/><path d="M0 52 L44 40 L54 44 L16 52 Z" fill="#6B4A2A"/></svg>
            <div className="rounded bg-[#12262B] px-2 py-1 text-[6.5px] font-bold text-[#F2B544] bn-text">ছাড়ার সময়সূচি · ঘাট · লঞ্চ</div>
          </div>
        );
      case 'redo10_haor':
        return (
          <div className="relative z-10 min-h-0 flex-1 overflow-hidden -mx-3 -mt-3 px-2.5 pt-2 text-center text-[#10262E]" style={{ background: 'linear-gradient(180deg,#5E7E96,#9DB8C4 45%,#1E4A52 100%)' }} >
            <div className="flex justify-between text-[6.5px] font-extrabold tracking-widest"><span>ELAKALENS</span><span className="rounded-full bg-[#173B38] px-1.5 text-[#EAF4F2] bn-text">{cleanBadge}</span></div>
            <div className="mx-1 mt-1 [&>div]:line-clamp-2 [&>div]:text-[10px]">{hl}</div>
            <svg viewBox="0 0 200 58" className="mt-0.5 w-full"><rect y="26" width="200" height="32" fill="#1E4A52"/><path d="M0 28 Q50 16 100 26 T200 24 L200 32 L0 32 Z" fill="#2E5240"/><path d="M70 46 L132 46 L118 55 L84 55 Z" fill="#241A10"/><circle cx="102" cy="34" r="5" fill="#241A10"/><path d="M102 39 L100 46 M102 41 L126 30" stroke="#241A10" strokeWidth="4" strokeLinecap="round"/></svg>
          </div>
        );
      case 'redo10_tea':
        return (
          <div className="relative z-10 min-h-0 flex-1 overflow-hidden -mx-3 -mt-3 px-2.5 pt-2 text-[#1E3A1A]" style={{ background: 'linear-gradient(180deg,#DCE8D8,#A8C49A 45%,#3E6B34 100%)' }} >
            <div className="flex justify-between text-[6.5px] font-extrabold tracking-widest"><span>ELAKALENS</span><span className="rounded-full bg-[#2E5A26] px-1.5 text-[#F2F7E8] bn-text">{cleanBadge}</span></div>
            <div className="mt-1 [&>div]:line-clamp-2 [&>div]:text-[10px]">{hl}</div>
            <svg viewBox="0 0 200 56" className="mt-0.5 w-full">{[0,1,2,3].map((r)=>(<path key={r} d={`M0 ${18+r*11} Q100 ${2+r*11} 200 ${14+r*11} L200 56 L0 56 Z`} fill={['#679C4E','#55853F','#47763A','#3E6B34'][r]} />))}<circle cx="158" cy="30" r="5" fill="#2A1C12"/><path d="M150 48 L156 34 L168 36 L172 48 Z" fill="#C2540A"/><path d="M138 26 L150 26 L148 40 L140 40 Z" fill="#8A5A33"/></svg>
          </div>
        );
      case 'redo10_beach':
        return (
          <div className="relative z-10 min-h-0 flex-1 overflow-hidden -mx-3 -mt-3 px-2.5 pt-2 text-[#14384A]" style={{ background: 'linear-gradient(180deg,#BFE3EE,#E8F2E4 45%,#2E8CA8 62%,#F2DFB4 82%)' }} >
            <div className="flex justify-between text-[6.5px] font-extrabold tracking-widest"><span>ELAKALENS</span><span className="rounded-full bg-[#C2540A] px-1.5 text-[#FFF6E6] bn-text">{cleanBadge}</span></div>
            <div className="mt-1 w-[68%] [&>div]:line-clamp-2 [&>div]:text-[10px]">{hl}</div>
            <svg viewBox="0 0 200 58" className="mt-0.5 w-full"><path d="M0 22 Q25 14 50 22 T100 22 T150 22 T200 22" stroke="#fff" strokeWidth="3" fill="none"/><path d="M150 56 L160 26 M186 56 L176 26 M150 56 L176 26 M186 56 L160 26" stroke="#7A4A26" strokeWidth="4"/><rect x="148" y="8" width="40" height="20" rx="3" fill="#FFFDF4"/><path d="M144 10 L168 -4 L192 10 Z" fill="#C2540A" transform="translate(0 4)"/><circle cx="168" cy="36" r="8" fill="#FFFDF4" stroke="#C2540A" strokeWidth="4"/>{[18,58,98].map((x,i)=>(<g key={i}><line x1={x} y1="56" x2={x} y2="34" stroke="#5C4326" strokeWidth="3"/><path d={`M${x} 34 L${x+20} 39 L${x} 45 Z`} fill={['#C2540A','#1E7492','#E8A33D'][i]} /></g>))}</svg>
          </div>
        );
      case 'redo10_coral':
        return (
          <div className="relative z-10 min-h-0 flex-1 overflow-hidden -mx-3 -mt-3 px-2.5 pt-2 text-center text-[#0B3D4A]" style={{ background: 'linear-gradient(180deg,#CDEFF2,#7FD4DC 50%,#177E94 100%)' }} >
            <div className="flex justify-between text-[6.5px] font-extrabold tracking-widest"><span>ELAKALENS</span><span className="rounded-full bg-[#0E6B7E] px-1.5 text-[#EAFBFC] bn-text">{cleanBadge}</span></div>
            <div className="mx-1 mt-1 [&>div]:line-clamp-2 [&>div]:text-[10px]">{hl}</div>
            <svg viewBox="0 0 200 58" className="mx-auto mt-0.5 w-[92%]"><ellipse cx="100" cy="50" rx="86" ry="14" fill="#F2DFB4"/><path d="M62 50 L62 26 A38 38 0 0 1 138 26 L138 50 Z" fill="#FFFDF4"/><path d="M68 50 L68 28 A32 32 0 0 1 132 28 L132 50 Z" fill="#7FD4DC"/><path d="M22 56 L26 34 M26 42 L14 32 M26 40 L38 30" stroke="#E4572E" strokeWidth="5" strokeLinecap="round"/><path d="M178 56 L174 34 M174 42 L186 32 M174 40 L162 30" stroke="#D96C2C" strokeWidth="5" strokeLinecap="round"/></svg>
          </div>
        );
      case 'redo10_hill':
        return (
          <div className="relative z-10 min-h-0 flex-1 overflow-hidden -mx-3 -mt-3 px-2.5 pt-2 text-center text-[#33200F]" style={{ background: 'linear-gradient(180deg,#F6E3C2,#EFD3AC 55%,#33573E 100%)' }} >
            <div className="flex justify-between text-[6.5px] font-extrabold tracking-widest"><span>ELAKALENS</span><span className="rounded-full bg-[#7C3A12] px-1.5 text-[#FFF3DC] bn-text">{cleanBadge}</span></div>
            <div className="-mx-2.5 -mt-2 mb-1 flex h-3 items-center justify-around bg-[#3A2418]">{['#C2540A','#E8A33D','#2E7D6B','#F2E3C2','#C2540A','#E8A33D','#2E7D6B','#F2E3C2'].map((c,i)=>(<span key={i} className="block h-1.5 w-1.5 rotate-45" style={{backgroundColor:c}} />))}</div>
            <div className="mx-1 [&>div]:line-clamp-2 [&>div]:text-[10px]">{hl}</div>
            <svg viewBox="0 0 200 52" className="mt-0.5 w-full"><path d="M0 52 L0 30 L50 14 L110 30 L160 12 L200 28 L200 52 Z" fill="#6E9470"/><path d="M0 52 L0 40 L70 26 L140 40 L200 30 L200 52 Z" fill="#33573E"/><rect x="52" y="18" width="96" height="24" rx="4" fill="#FFF8E8"/><rect x="56" y="21" width="88" height="18" rx="3" fill="#8FAE8B"/></svg>
          </div>
        );
      case 'redo10_olddhaka':
        return (
          <div className="relative z-10 min-h-0 flex-1 overflow-hidden -mx-3 -mt-3 px-2.5 pt-2 text-center text-[#33200F]" style={{ background: 'linear-gradient(180deg,#EFD9B4,#C9A26B 100%)' }} >
            <div className="flex justify-between text-[6.5px] font-extrabold tracking-widest"><span>ELAKALENS</span><span className="rounded-full bg-[#7C3A12] px-1.5 text-[#FFF3DC] bn-text">{cleanBadge}</span></div>
            <svg viewBox="0 0 200 30" className="w-full"><path d="M0 4 Q60 26 120 10 T200 16 M0 14 Q70 30 140 16 T200 24" stroke="rgba(40,30,20,0.7)" strokeWidth="2" fill="none"/><path d="M150 2 L162 12 L150 24 L138 12 Z" fill="#BE123C"/></svg>
            <div className="mx-4 [&>div]:line-clamp-2 [&>div]:text-[10px]">{hl}</div>
            <svg viewBox="0 0 200 46" className="mt-0.5 w-full"><rect width="34" height="46" fill="#B98A5E"/><rect x="166" width="34" height="46" fill="#A87A52"/><rect x="58" y="2" width="84" height="28" rx="3" fill="#4A3018"/><rect x="62" y="5" width="76" height="22" rx="2" fill="#E8C584"/><circle cx="72" cy="40" r="8" fill="none" stroke="#2A1C12" strokeWidth="3"/><circle cx="128" cy="40" r="8" fill="none" stroke="#2A1C12" strokeWidth="3"/><path d="M84 38 A20 16 0 0 1 124 38 Z" fill="#BE123C"/></svg>
          </div>
        );
      case 'redo10_alpana':
        return (
          <div className="relative z-10 min-h-0 flex-1 overflow-hidden -mx-3 -mt-3 px-2.5 pt-2 text-center text-[#FFF8E8]" style={{ background: 'radial-gradient(circle at 50% 42%,#C2540A,#7C2A08 100%)' }} >
            <div className="flex justify-between text-[6.5px] font-extrabold tracking-widest"><span>ELAKALENS</span><span className="rounded-full bg-[#FFF3DC] px-1.5 text-[#8A3208] bn-text">{cleanBadge}</span></div>
            <div className="mx-1 mt-1 [&>div]:line-clamp-2 [&>div]:text-[10px]">{hl}</div>
            <svg viewBox="0 0 200 58" className="mx-auto mt-0.5 w-[92%]"><circle cx="100" cy="29" r="27" fill="none" stroke="rgba(255,248,232,0.7)" strokeWidth="2"/><circle cx="100" cy="29" r="21" fill="#FFF8E8"/><circle cx="100" cy="29" r="18" fill="#D98E6B"/>{[16,184].map((x,i)=>(<g key={i}><circle cx={x} cy="29" r="13" fill="none" stroke="#FFF8E8" strokeWidth="2"/><circle cx={x} cy="29" r="7" fill="none" stroke="#FFF8E8" strokeWidth="2"/><circle cx={x} cy="29" r="2.5" fill="#FFF8E8"/></g>))}</svg>
          </div>
        );
      case 'redo10_shiuli':
        return (
          <div className="relative z-10 min-h-0 flex-1 overflow-hidden -mx-3 -mt-3 px-2.5 pt-2 text-[#3E1E0E]" style={{ background: 'linear-gradient(180deg,#F6D9C8,#D98E6B 80%,#A85A3A 100%)' }} >
            <div className="flex justify-between text-[6.5px] font-extrabold tracking-widest"><span>ELAKALENS</span><span className="rounded-full bg-[#8A3A16] px-1.5 text-[#FFF3DC] bn-text">{cleanBadge}</span></div>
            <div className="mt-1 w-[66%] [&>div]:line-clamp-2 [&>div]:text-[10px]">{hl}</div>
            <svg viewBox="0 0 200 56" className="mt-0.5 w-full">{[[30,12],[70,26],[120,10],[160,30],[46,42],[104,44]].map(([x,y],i)=>(<g key={i}><circle cx={x} cy={y} r="6" fill="#FFFDF4"/><circle cx={x} cy={y} r="2.6" fill="#E86A1E"/></g>))}<path d="M150 52 L196 52 L186 24 L160 24 Z" fill="#8A4A26"/><ellipse cx="173" cy="24" rx="23" ry="7" fill="#F2E3C2"/><path d="M158 28 L188 50 M188 28 L158 50" stroke="rgba(246,227,194,0.85)" strokeWidth="2.5"/></svg>
          </div>
        );
      case 'redo10_iftar':
        return (
          <div className="relative z-10 min-h-0 flex-1 overflow-hidden -mx-3 -mt-3 px-2.5 pt-2 text-center text-[#FDF6E0]" style={{ background: 'radial-gradient(circle at 50% 40%,#14532D,#082A1A 100%)' }} >
            <div className="flex justify-between text-[6.5px] font-extrabold tracking-widest"><span>ELAKALENS</span><span className="rounded-full bg-[#F2C063] px-1.5 text-[#2A1C08] bn-text">{cleanBadge}</span></div>
            <div className="mx-1 mt-1 [&>div]:line-clamp-2 [&>div]:text-[10px]">{hl}</div>
            <svg viewBox="0 0 200 58" className="mx-auto mt-0.5 w-[92%]"><circle cx="100" cy="29" r="27" fill="#B98A45"/><circle cx="100" cy="29" r="22" fill="#A87A3A"/><circle cx="100" cy="29" r="14" fill="#FFF8E8"/><circle cx="100" cy="29" r="11" fill="#D98E3D"/>{[[62,14],[138,14],[58,44],[142,44]].map(([x,y],i)=>(<g key={i}><circle cx={x} cy={y} r="10" fill="#FFF8E8"/><circle cx={x} cy={y} r="5" fill={['#5C3420','#E86A1E','#D96C2C','#B96A26'][i]} /></g>))}<path d="M24 4 A10 10 0 1 0 24 24 A8 8 0 1 1 24 4 Z" fill="#F2C063"/></svg>
          </div>
        );
      case 'redo10_mustard':
        return (
          <div className="relative z-10 min-h-0 flex-1 overflow-hidden -mx-3 -mt-3 px-2.5 pt-2 text-[#3A3416]" style={{ background: 'linear-gradient(180deg,#E8ECE8,#E9D98A 55%,#D9A82E 100%)' }} >
            <div className="flex justify-between text-[6.5px] font-extrabold tracking-widest"><span>ELAKALENS</span><span className="rounded-full bg-[#8A6A14] px-1.5 text-[#FFF8DC] bn-text">{cleanBadge}</span></div>
            <div className="mt-1 w-[72%] [&>div]:line-clamp-2 [&>div]:text-[10px]">{hl}</div>
            <svg viewBox="0 0 200 56" className="mt-0.5 w-full"><rect y="18" width="200" height="38" fill="#E3B93B"/>{[-40,10,60,110,160,210].map((x,i)=>(<line key={i} x1="124" y1="18" x2={x} y2="56" stroke={i%2?'rgba(122,96,20,0.55)':'rgba(255,240,170,0.8)'} strokeWidth="4" />))}<rect x="14" y="22" width="86" height="28" rx="4" fill="#FFFDF0"/><rect x="17" y="25" width="80" height="22" rx="3" fill="#DDE3D2"/><path d="M172 44 L172 24" stroke="#4A3A22" strokeWidth="5"/><ellipse cx="172" cy="16" rx="20" ry="13" fill="#5C7038"/></svg>
          </div>
        );
      case 'redo10_railway':
        return (
          <div className="relative z-10 min-h-0 flex-1 overflow-hidden -mx-3 -mt-3 px-2.5 pt-2 text-center text-[#F4F7F9]" style={{ background: 'linear-gradient(180deg,#2E3A46,#1E2831 100%)' }} >
            <div className="flex justify-between text-[6.5px] font-extrabold tracking-widest"><span>ELAKALENS</span><span className="rounded-full bg-[#F2B90D] px-1.5 text-[#1E2831] bn-text">{cleanBadge}</span></div>
            <div className="mx-1 mt-1 [&>div]:line-clamp-2 [&>div]:text-[10px]">{hl}</div>
            <svg viewBox="0 0 200 58" className="mx-auto mt-0.5 w-[92%]"><rect x="58" y="2" width="84" height="46" rx="10" fill="#0F5132"/><rect x="66" y="8" width="68" height="18" rx="5" fill="#BFE3EE"/><rect x="58" y="40" width="84" height="8" fill="#C2540A"/><circle cx="74" cy="34" r="6" fill="#FFE9A8"/><circle cx="126" cy="34" r="6" fill="#FFE9A8"/><path d="M58 58 L88 48 M142 58 L112 48" stroke="#9FB4C2" strokeWidth="4"/></svg>
          </div>
        );
      case 'redo11_fog':
        return (
          <div className="relative z-10 min-h-0 flex-1 overflow-hidden -mx-3 -mt-3 px-2.5 pt-2 text-[#26382C]" style={{ background: 'linear-gradient(180deg,#DCE6E8,#C9D2C2 65%,#8FA38C)' }} >
            <div className="flex justify-between text-[6.5px] font-extrabold tracking-widest"><span>ELAKALENS</span><span className="rounded-full bg-[#47614E] px-1.5 text-[#F2F7EE] bn-text">{cleanBadge}</span></div>
            <div className="mx-1 mt-1 [&>div]:line-clamp-2 [&>div]:text-[10px]">{hl}</div>
            <svg viewBox="0 0 200 56" className="mt-0.5 w-full"><circle cx="162" cy="14" r="11" fill="#FFEC C4"/><circle cx="162" cy="14" r="11" fill="#FFECC4"/><path d="M168 56 L164 22 M164 22 L146 12 M164 22 L184 12 M164 22 L152 6 M164 22 L178 5" stroke="#3E5A3A" strokeWidth="4" strokeLinecap="round"/><path d="M158 30 L172 30 L168 44 L162 44 Z" fill="#8A4A26"/><rect x="14" y="26" width="84" height="26" rx="4" fill="#FBFCF6"/><rect x="17" y="29" width="78" height="20" rx="3" fill="#A8BCA4"/><ellipse cx="60" cy="24" rx="52" ry="7" fill="rgba(252,253,250,0.85)"/><ellipse cx="140" cy="48" rx="66" ry="7" fill="rgba(252,253,250,0.7)"/></svg>
          </div>
        );
      case 'redo11_mela':
        return (
          <div className="relative z-10 min-h-0 flex-1 overflow-hidden -mx-3 -mt-3 px-2.5 pt-2 text-center text-[#5C1E10]" style={{ background: 'linear-gradient(180deg,#FDEBD2,#F2B878)' }} >
            <div className="flex justify-between text-[6.5px] font-extrabold tracking-widest"><span>ELAKALENS</span><span className="rounded-full bg-[#BE123C] px-1.5 text-[#FFF3DC] bn-text">{cleanBadge}</span></div>
            <div className="mx-1 mt-1 [&>div]:line-clamp-2 [&>div]:text-[10px]">{hl}</div>
            <svg viewBox="0 0 200 58" className="mx-auto mt-0.5 w-[92%]"><path d="M0 2 Q100 18 200 0" stroke="rgba(90,50,20,0.7)" fill="none"/><path d="M30 6 L42 7 L36 18 Z" fill="#BE123C"/><path d="M80 10 L92 11 L86 22 Z" fill="#2E7D6B"/><path d="M130 10 L142 9 L136 20 Z" fill="#E8A33D"/><circle cx="100" cy="38" r="17" fill="none" stroke="#8A3A16" strokeWidth="3"/>{[0,60,120,180,240,300].map((a,i)=>(<g key={i}><line x1="100" y1="38" x2={100+17*Math.cos(a*Math.PI/180)} y2={38+17*Math.sin(a*Math.PI/180)} stroke="#8A3A16" strokeWidth="2"/><rect x={100+17*Math.cos(a*Math.PI/180)-6} y={38+17*Math.sin(a*Math.PI/180)} width="12" height="9" rx="2" fill={['#BE123C','#E8A33D','#2E7D6B'][i%3]} /></g>))}<circle cx="100" cy="38" r="4" fill="#E8A33D"/><path d="M86 58 L100 38 L114 58" stroke="#7C3A12" strokeWidth="3" fill="none"/></svg>
          </div>
        );
      case 'redo11_nabanna':
        return (
          <div className="relative z-10 min-h-0 flex-1 overflow-hidden -mx-3 -mt-3 px-2.5 pt-2 text-[#4A3408]" style={{ background: 'linear-gradient(180deg,#FDF3D8,#EFC96E 70%,#D9A82E)' }} >
            <div className="flex justify-between text-[6.5px] font-extrabold tracking-widest"><span>ELAKALENS</span><span className="rounded-full bg-[#9A6A10] px-1.5 text-[#FFF8DC] bn-text">{cleanBadge}</span></div>
            <div className="mx-1 mt-1 [&>div]:line-clamp-2 [&>div]:text-[10px]">{hl}</div>
            <svg viewBox="0 0 200 56" className="mt-0.5 w-full"><circle cx="168" cy="13" r="12" fill="#F2A81E"/><rect y="34" width="200" height="22" fill="#E8BE45"/>{[-30,20,70,120,170,220].map((x,i)=>(<line key={i} x1="116" y1="34" x2={x} y2="56" stroke="rgba(150,110,20,0.55)" strokeWidth="4" />))}<path d="M150 56 L150 34 M150 40 L134 20 M150 40 L166 20 M150 38 L142 16 M150 38 L158 16" stroke="#C98F1E" strokeWidth="4" strokeLinecap="round"/><rect x="138" y="40" width="24" height="7" rx="3" fill="#8A4A26"/><rect x="12" y="28" width="78" height="24" rx="4" fill="#FFFCF0"/><rect x="15" y="31" width="72" height="18" rx="3" fill="#E9D98A"/></svg>
          </div>
        );
      case 'redo11_minar':
        return (
          <div className="relative z-10 min-h-0 flex-1 overflow-hidden -mx-3 -mt-3 px-2.5 pt-2 text-center text-[#1A1A1A]" style={{ background: '#F7F4EE' }} >
            <div className="flex justify-between text-[6.5px] font-extrabold tracking-widest"><span>ELAKALENS</span><span className="rounded-full bg-[#1A1A1A] px-1.5 text-[#F7F4EE] bn-text">{cleanBadge}</span></div>
            <div className="mx-1 mt-1 [&>div]:line-clamp-2 [&>div]:text-[10px]">{hl}</div>
            <svg viewBox="0 0 200 58" className="mx-auto mt-0.5 w-[92%]"><circle cx="100" cy="30" r="24" fill="#C8102E"/><path d="M92 54 L92 14 Q100 6 108 14 L108 54 Z" fill="#fff" stroke="#1A1A1A" strokeWidth="2"/><path d="M72 54 L72 24 Q78 18 84 24 L84 54 Z M116 54 L116 24 Q122 18 128 24 L128 54 Z" fill="#fff" stroke="#1A1A1A" strokeWidth="2"/><path d="M34 54 Q66 38 84 40 L116 40 Q134 38 166 54 Z" fill="#fff" stroke="#1A1A1A" strokeWidth="2"/><rect x="28" y="54" width="144" height="3" fill="#1A1A1A"/>{[64,100,136].map((x,i)=>(<g key={i}><circle cx={x} cy="50" r="6" fill="none" stroke="#2E5A34" strokeWidth="3"/><circle cx={x-6} cy="50" r="2.6" fill="#E86A1E"/><circle cx={x+6} cy="50" r="2.6" fill="#C8102E"/><circle cx={x} cy="44" r="2.6" fill="#E86A1E"/></g>))}</svg>
          </div>
        );
      case 'redo11_flag':
        return (
          <div className="relative z-10 min-h-0 flex-1 overflow-hidden -mx-3 -mt-3 px-2.5 pt-2 text-[#1E3A24]" style={{ background: 'linear-gradient(180deg,#FDE8C8,#B9D6A8 70%,#6E9A5E)' }} >
            <div className="flex justify-between text-[6.5px] font-extrabold tracking-widest"><span>ELAKALENS</span><span className="rounded-full bg-[#006A4E] px-1.5 text-[#F2F9F0] bn-text">{cleanBadge}</span></div>
            <div className="mx-1 mt-1 [&>div]:line-clamp-2 [&>div]:text-[10px]">{hl}</div>
            <svg viewBox="0 0 200 58" className="mt-0.5 w-full"><circle cx="52" cy="44" r="13" fill="#F7A83B"/><line x1="52" y1="56" x2="52" y2="4" stroke="#EDEAE2" strokeWidth="4"/><path d="M54 5 Q84 0 112 7 L112 30 Q84 23 54 28 Z" fill="#006A4E"/><circle cx="79" cy="16" r="8" fill="#F42A41"/><rect y="46" width="200" height="12" fill="#5E8A4E"/><path d="M0 52 L200 52" stroke="rgba(255,255,255,0.8)" strokeWidth="2"/></svg>
          </div>
        );
      case 'redo11_stadium':
        return (
          <div className="relative z-10 min-h-0 flex-1 overflow-hidden -mx-3 -mt-3 px-2.5 pt-2 text-center text-[#F4F7FF]" style={{ background: 'linear-gradient(180deg,#0B1226,#16224A 60%,#0A2E1E)' }} >
            <div className="flex justify-between text-[6.5px] font-extrabold tracking-widest"><span>ELAKALENS</span><span className="rounded-full bg-[#F2B90D] px-1.5 text-[#1A1405] bn-text">{cleanBadge}</span></div>
            <div className="mx-1 mt-1 [&>div]:line-clamp-2 [&>div]:text-[10px]">{hl}</div>
            <svg viewBox="0 0 200 58" className="mx-auto mt-0.5 w-[94%]">{[16,184].map((x,i)=>(<g key={i}><line x1={x} y1="52" x2={x} y2="16" stroke="#2A3A5E" strokeWidth="4"/><rect x={x-11} y="4" width="22" height="14" rx="2" fill="#1C2A4A"/>{[0,1,2].map((r)=>(<g key={r}>{[0,1,2].map((c)=>(<circle key={c} cx={x-6+c*6} cy={8+r*4.5} r="1.8" fill="#FFF3C4" />))}</g>))}</g>))}<path d="M22 30 Q100 46 178 30 L178 40 Q100 56 22 40 Z" fill="#2A4070"/><path d="M22 40 Q100 56 178 40 L178 48 Q100 62 22 48 Z" fill="#33497E"/><ellipse cx="100" cy="52" rx="56" ry="7" fill="#1E7A46" stroke="rgba(255,255,255,0.85)" strokeWidth="2"/></svg>
          </div>
        );
      case 'redo11_tactics':
        return (
          <div className="relative z-10 min-h-0 flex-1 overflow-hidden -mx-3 -mt-3 px-2.5 pt-2 text-[#F4FBF2]" style={{ background: 'linear-gradient(120deg,#0E3D26,#082A1A)' }} >
            <div className="flex justify-between text-[6.5px] font-extrabold tracking-widest"><span>ELAKALENS</span><span className="rounded-full bg-[#F2B90D] px-1.5 text-[#1A1405] bn-text">{cleanBadge}</span></div>
            <div className="mx-1 mt-1 [&>div]:line-clamp-2 [&>div]:text-[10px]">{hl}</div>
            <svg viewBox="0 0 200 52" className="mt-0.5 w-full"><rect x="58" y="2" width="138" height="48" rx="4" fill="#2E8A52"/><rect x="64" y="7" width="126" height="38" fill="none" stroke="#fff" strokeWidth="2"/><line x1="127" y1="7" x2="127" y2="45" stroke="#fff" strokeWidth="2"/><circle cx="127" cy="26" r="9" fill="none" stroke="#fff" strokeWidth="2"/>{[[76,26],[92,14],[92,38],[108,20],[108,32],[122,26]].map(([x,y],i)=>(<circle key={i} cx={x} cy={y} r="4.5" fill="#F2B90D" stroke="#fff" strokeWidth="1.5" />))}{[[182,26],[166,16],[166,36],[150,26]].map(([x,y],i)=>(<circle key={i} cx={x} cy={y} r="4.5" fill="#C8102E" stroke="#fff" strokeWidth="1.5" />))}<path d="M112 18 Q140 6 162 16" stroke="#FFF3C4" strokeWidth="2.5" strokeDasharray="4 3" fill="none"/></svg>
          </div>
        );
      case 'redo11_chess':
        return (
          <div className="relative z-10 min-h-0 flex-1 overflow-hidden -mx-3 -mt-3 px-2.5 pt-2 text-center text-[#F7EBD4]" style={{ background: 'linear-gradient(180deg,#241A12,#1A120C)' }} >
            <div className="flex justify-between text-[6.5px] font-extrabold tracking-widest"><span>ELAKALENS</span><span className="rounded-full bg-[#C9A227] px-1.5 text-[#241A08] bn-text">{cleanBadge}</span></div>
            <div className="mx-1 mt-1 [&>div]:line-clamp-2 [&>div]:text-[10px]">{hl}</div>
            <svg viewBox="0 0 200 58" className="mx-auto mt-0.5 w-[92%]">{[0,1,2,3].map((r)=>(<g key={r}>{[0,1,2,3,4,5,6,7].map((c)=>(<rect key={c} x={34+c*16.5-(3-r)*3} y={16+r*10.5} width={16.5+(3-r)*0.75} height="10.5" fill={(r+c)%2?'#8A5A33':'#EFD9B4'} />))}</g>))}<path d="M88 34 L84 12 L94 22 L100 8 L106 22 L116 12 L112 34 Z" fill="#F7EBD4"/><path d="M100 2 L100 10 M95 6 L105 6" stroke="#C9A227" strokeWidth="3"/><path d="M128 30 L125 14 L132 21 L137 12 L142 21 L149 14 L146 30 Z" fill="#2A1C12"/></svg>
          </div>
        );
      case 'redo11_carrom':
        return (
          <div className="relative z-10 min-h-0 flex-1 overflow-hidden -mx-3 -mt-3 px-2.5 pt-2 text-center text-[#FFF6E2]" style={{ background: 'radial-gradient(circle at 50% 46%,#7C4A26,#4A2A14)' }} >
            <div className="flex justify-between text-[6.5px] font-extrabold tracking-widest"><span>ELAKALENS</span><span className="rounded-full bg-[#C8102E] px-1.5 text-[#FFF3DC] bn-text">{cleanBadge}</span></div>
            <div className="mx-1 mt-1 [&>div]:line-clamp-2 [&>div]:text-[10px]">{hl}</div>
            <svg viewBox="0 0 200 58" className="mx-auto mt-0.5 w-[80%]"><rect x="58" y="2" width="84" height="54" rx="6" fill="#5C3418"/><rect x="63" y="7" width="74" height="44" rx="4" fill="#F2DFB4"/>{[[70,14],[130,14],[70,44],[130,44]].map(([x,y],i)=>(<circle key={i} cx={x} cy={y} r="6" fill="#1A0E06" />))}<circle cx="100" cy="29" r="13" fill="none" stroke="#8A3A16" strokeWidth="2"/><circle cx="100" cy="29" r="5" fill="#C8102E"/>{[0,60,120,180,240,300].map((a,i)=>(<circle key={i} cx={100+9*Math.cos(a*Math.PI/180)} cy={29+9*Math.sin(a*Math.PI/180)} r="3.6" fill={i%2?'#2A1C12':'#FFF8E8'} stroke="#C9B48A" />))}<line x1="80" y1="46" x2="120" y2="46" stroke="#8A3A16" strokeWidth="2"/><circle cx="92" cy="46" r="6" fill="#F7EBD4" stroke="#C8102E" strokeWidth="2"/></svg>
          </div>
        );
      case 'redo11_ludo':
        return (
          <div className="relative z-10 min-h-0 flex-1 overflow-hidden -mx-3 -mt-3 px-2.5 pt-2 text-center text-[#33241A]" style={{ background: 'linear-gradient(180deg,#FFF6E2,#FBE3BC)' }} >
            <div className="flex justify-between text-[6.5px] font-extrabold tracking-widest"><span>ELAKALENS</span><span className="rounded-full bg-[#155E75] px-1.5 text-[#EAF6FA] bn-text">{cleanBadge}</span></div>
            <div className="mx-1 mt-1 [&>div]:line-clamp-2 [&>div]:text-[10px]">{hl}</div>
            <svg viewBox="0 0 200 58" className="mx-auto mt-0.5 w-[80%]"><rect x="60" y="2" width="80" height="54" rx="5" fill="#fff" stroke="#33241A" strokeWidth="3"/><rect x="63" y="5" width="30" height="22" fill="#C8102E"/><rect x="107" y="5" width="30" height="22" fill="#2E7D4F"/><rect x="107" y="31" width="30" height="22" fill="#155E75"/><rect x="63" y="31" width="30" height="22" fill="#E8A33D"/><path d="M93 23 L107 23 L100 29 Z" fill="#2E7D4F"/><path d="M107 23 L107 35 L100 29 Z" fill="#155E75"/><path d="M107 35 L93 35 L100 29 Z" fill="#E8A33D"/><path d="M93 35 L93 23 L100 29 Z" fill="#C8102E"/><rect x="40" y="36" width="19" height="19" rx="4" fill="#fff" stroke="rgba(51,36,26,0.4)" transform="rotate(-14 50 46)"/><circle cx="45" cy="41" r="2.2" fill="#33241A"/><circle cx="50" cy="46" r="2.2" fill="#33241A"/><circle cx="55" cy="51" r="2.2" fill="#33241A"/></svg>
          </div>
        );
      case 'redo11_nouka':
        return (
          <div className="relative z-10 min-h-0 flex-1 overflow-hidden -mx-3 -mt-3 px-2.5 pt-2 text-center text-[#0B3442]" style={{ background: 'linear-gradient(180deg,#BFE3EE,#7FB8C9 62%,#1E6B7E)' }} >
            <div className="flex justify-between text-[6.5px] font-extrabold tracking-widest"><span>ELAKALENS</span><span className="rounded-full bg-[#0E5A6B] px-1.5 text-[#EAF6FA] bn-text">{cleanBadge}</span></div>
            <div className="mx-1 mt-1 [&>div]:line-clamp-2 [&>div]:text-[10px]">{hl}</div>
            <svg viewBox="0 0 200 56" className="mt-0.5 w-full"><path d="M0 18 Q100 10 200 18 L200 26 L0 26 Z" fill="#3E6B4A"/>{[20,60,110,160].map((x,i)=>(<g key={i}><circle cx={x} cy="16" r="4" fill={['#C2540A','#E8A33D','#BE123C','#155E75'][i]} /><circle cx={x} cy="10" r="3" fill="#6B4632"/></g>))}<path d="M8 40 Q90 54 168 38 Q186 34 192 16 Q178 30 160 32 Q84 44 20 32 Q10 34 8 40 Z" fill="#7C3A12"/><path d="M10 36 Q90 48 166 34" stroke="#C8102E" strokeWidth="5" fill="none"/>{[46,76,106,136].map((x,i)=>(<g key={i}><circle cx={x} cy="26" r="5" fill="#6B4632"/><line x1={x} y1="31" x2={x-2} y2="40" stroke={['#C8102E','#E8A33D','#006A4E','#155E75'][i]} strokeWidth="7"/><line x1={x+8} y1="36" x2={x+20} y2="50" stroke="#5C3A1C" strokeWidth="3"/></g>))}<circle cx="184" cy="24" r="4" fill="#FFF8E8"/><circle cx="184" cy="24" r="2" fill="#1A1A1A"/></svg>
          </div>
        );
      case 'redo11_jatra':
        return (
          <div className="relative z-10 min-h-0 flex-1 overflow-hidden -mx-3 -mt-3 px-2.5 pt-2 text-center text-[#FFF3DC]" style={{ background: 'radial-gradient(circle at 50% 38%,#5C1030,#2A0616)' }} >
            <div className="flex justify-between text-[6.5px] font-extrabold tracking-widest"><span>ELAKALENS</span><span className="rounded-full bg-[#C8102E] px-1.5 text-[#FFF3DC] bn-text">{cleanBadge}</span></div>
            <div className="mx-1 mt-1 [&>div]:line-clamp-2 [&>div]:text-[10px]">{hl}</div>
            <svg viewBox="0 0 200 58" className="mx-auto mt-0.5 w-[92%]"><rect x="6" y="2" width="188" height="54" fill="none" stroke="#E8A33D" strokeWidth="3"/><path d="M70 30 L64 10 L84 20 L100 4 L116 20 L136 10 L130 30 Z" fill="#E8A33D"/><rect x="66" y="30" width="68" height="8" rx="3" fill="#B97A1E"/>{[80,100,120].map((x,i)=>(<path key={i} d={`M${x} 30 L${x+6} 34 L${x} 38 L${x-6} 34 Z`} fill="#C8102E" />))}<ellipse cx="78" cy="48" rx="13" ry="9" fill="#F2CE62"/><ellipse cx="122" cy="48" rx="13" ry="9" fill="#F7EBD4"/><path d="M70 48 Q78 54 86 48 M114 52 Q122 46 130 52" stroke="#2A0616" strokeWidth="2.5" fill="none"/></svg>
          </div>
        );
      case 'redo12_flood':
        return (
          <div className="relative z-10 min-h-0 flex-1 overflow-hidden -mx-3 -mt-3 px-2.5 pt-2 text-[#12333C]" style={{ background: 'linear-gradient(180deg,#CFE4E8,#7FB2B5 58%,#2E6B74)' }} >
            <div className="flex justify-between text-[6.5px] font-extrabold tracking-widest"><span>ELAKALENS</span><span className="rounded-full bg-[#0E5A6B] px-1.5 text-[#EAF6FA] bn-text">{cleanBadge}</span></div>
            <div className="mx-1 mt-1 [&>div]:line-clamp-2 [&>div]:text-[10px]">{hl}</div>
            <svg viewBox="0 0 200 58" className="mt-0.5 w-full"><rect y="34" width="200" height="24" fill="rgba(23,90,104,0.55)"/><path d="M0 40 Q25 34 50 40 T100 40 T150 40 T200 40" stroke="rgba(220,245,248,0.8)" strokeWidth="2.5" fill="none"/><path d="M38 44 L132 44 L120 56 L50 56 Z" fill="#8A4A26"/><path d="M38 44 L132 44 L128 49 L42 49 Z" fill="#C2540A"/><path d="M58 42 Q85 28 112 42 Q85 36 58 42 Z" fill="#0E7A5F"/><rect x="70" y="34" width="16" height="10" rx="4" fill="#E8D9B0"/><rect x="88" y="34" width="16" height="10" rx="4" fill="#D9C48E"/><path d="M93 33 L93 41 M89 37 L97 37" stroke="#C8102E" strokeWidth="3"/><rect x="162" y="6" width="24" height="48" rx="4" fill="#F7F2E2" stroke="#12333C" strokeWidth="2"/>{[0,1,2,3,4].map((i)=>(<line key={i} x1="166" y1={14+i*9} x2={i<2?178:174} y2={14+i*9} stroke={i<2?'#C8102E':'#47636B'} strokeWidth="2.5" />))}<path d="M160 26 L166 22 L166 30 Z" fill="#C8102E"/></svg>
          </div>
        );
      case 'redo12_fire':
        return (
          <div className="relative z-10 min-h-0 flex-1 overflow-hidden -mx-3 -mt-3 px-2.5 pt-2 text-[#FFF6E8]" style={{ background: 'linear-gradient(180deg,#2A1410,#180C08)' }} >
            <div className="flex justify-between text-[6.5px] font-extrabold tracking-widest"><span>ELAKALENS</span><span className="rounded-full bg-[#C8102E] px-1.5 text-[#FFF3DC] bn-text">{cleanBadge}</span></div>
            <div className="mx-1 mt-1 [&>div]:line-clamp-2 [&>div]:text-[10px]">{hl}</div>
            <svg viewBox="0 0 200 58" className="mt-0.5 w-full">{[24,58,150,182].map((x,i)=>(<g key={i}><path d={`M${x-13} 44 Q${x-10} 22 ${x+3} 6 Q${x+13} 24 ${x+13} 44 Z`} fill="rgba(190,40,18,0.9)"/><path d={`M${x-8} 44 Q${x-6} 28 ${x+2} 16 Q${x+8} 30 ${x+8} 44 Z`} fill="rgba(240,110,30,0.95)"/><path d={`M${x-4} 44 Q${x-3} 34 ${x+1} 26 Q${x+5} 35 ${x+5} 44 Z`} fill="rgba(255,196,64,0.95)"/></g>))}<rect x="34" y="30" width="76" height="20" rx="4" fill="#C8102E"/><path d="M110 50 L110 34 L128 34 L142 44 L142 50 Z" fill="#A50D26"/><path d="M114 37 L126 37 L136 44 L114 44 Z" fill="#BFE3EE"/><rect x="34" y="45" width="108" height="4" fill="#FFD23E"/><circle cx="58" cy="40" r="7" fill="#FFF6E8"/><path d="M55 44 Q54 36 59 32 Q62 37 62 44 Z" fill="#E4572E"/><line x1="40" y1="27" x2="112" y2="16" stroke="#E8E2D4" strokeWidth="3.5"/><circle cx="54" cy="52" r="7" fill="#16181C" stroke="#3A3F47" strokeWidth="2"/><circle cx="122" cy="52" r="7" fill="#16181C" stroke="#3A3F47" strokeWidth="2"/><path d="M138 36 Q166 20 176 42" stroke="rgba(150,220,245,0.9)" strokeWidth="3" fill="none"/></svg>
          </div>
        );
      case 'redo12_ambulance':
        return (
          <div className="relative z-10 min-h-0 flex-1 overflow-hidden -mx-3 -mt-3 px-2.5 pt-2 text-[#123B2E]" style={{ background: 'linear-gradient(180deg,#EAF6F1,#DCEEE4)' }} >
            <div className="flex justify-between text-[6.5px] font-extrabold tracking-widest"><span>ELAKALENS</span><span className="rounded-full bg-[#0E7A5F] px-1.5 text-[#EAF6F1] bn-text">{cleanBadge}</span></div>
            <div className="mx-1 mt-1 [&>div]:line-clamp-2 [&>div]:text-[10px]">{hl}</div>
            <svg viewBox="0 0 200 58" className="mt-0.5 w-full"><path d="M150 46 L176 18 L202 46 Z" fill="#fff" stroke="#0E7A5F" strokeWidth="2.5"/><path d="M166 46 L176 30 L186 46 Z" fill="#0E7A5F"/><path d="M176 20 L176 28 M172 24 L180 24" stroke="#C8102E" strokeWidth="3.5"/><rect y="48" width="200" height="10" fill="#3E4A4A"/><rect x="8" y="22" width="86" height="26" rx="4" fill="#fff" stroke="rgba(18,59,46,0.4)" strokeWidth="2"/><path d="M94 48 L94 30 L110 30 L126 40 L126 48 Z" fill="#F2F7F4" stroke="rgba(18,59,46,0.4)" strokeWidth="2"/><path d="M98 33 L108 33 L120 40 L98 40 Z" fill="#BFE3EE"/><rect x="8" y="42" width="118" height="5" fill="#C8102E"/><path d="M30 27 L30 41 M23 34 L37 34" stroke="#C8102E" strokeWidth="6"/><circle cx="30" cy="50" r="7" fill="#22282E"/><circle cx="104" cy="50" r="7" fill="#22282E"/></svg>
          </div>
        );
      case 'redo12_traffic':
        return (
          <div className="relative z-10 min-h-0 flex-1 overflow-hidden -mx-3 -mt-3 px-2.5 pt-2 text-[#F4F7FA]" style={{ background: 'linear-gradient(180deg,#232B36,#171E27)' }} >
            <div className="flex justify-between text-[6.5px] font-extrabold tracking-widest"><span>ELAKALENS</span><span className="rounded-full bg-[#F2B90D] px-1.5 text-[#1A1405] bn-text">{cleanBadge}</span></div>
            <div className="mx-1 mt-1 [&>div]:line-clamp-2 [&>div]:text-[10px]">{hl}</div>
            <svg viewBox="0 0 200 58" className="mt-0.5 w-full"><rect y="36" width="200" height="22" fill="#141A21"/>{[8,38,68,98].map((x,i)=>(<path key={i} d={`M${x} 58 L${x+14} 58 L${x+22} 40 L${x+12} 40 Z`} fill="rgba(244,247,250,0.92)" />))}<rect x="152" y="2" width="34" height="50" rx="7" fill="#10151C" stroke="#F2B90D" strokeWidth="2.5"/><circle cx="169" cy="13" r="14" fill="rgba(255,59,48,0.35)"/><circle cx="169" cy="13" r="8.5" fill="#FF3B30"/><circle cx="169" cy="29" r="8.5" fill="rgba(255,176,58,0.4)"/><circle cx="169" cy="45" r="8.5" fill="rgba(46,213,115,0.4)"/><line x1="169" y1="52" x2="169" y2="58" stroke="#39434F" strokeWidth="5"/></svg>
          </div>
        );
      case 'redo12_parliament':
        return (
          <div className="relative z-10 min-h-0 flex-1 overflow-hidden -mx-3 -mt-3 px-2.5 pt-2 text-[#2E2414]" style={{ background: 'linear-gradient(120deg,#F7F1E2,#EFE3C8)' }} >
            <div className="flex justify-between text-[6.5px] font-extrabold tracking-widest"><span>ELAKALENS</span><span className="rounded-full bg-[#006A4E] px-1.5 text-[#F2F9F0] bn-text">{cleanBadge}</span></div>
            <div className="mx-1 mt-1 [&>div]:line-clamp-2 [&>div]:text-[10px]">{hl}</div>
            <svg viewBox="0 0 200 52" className="mt-0.5 w-full"><circle cx="128" cy="8" r="9" fill="#006A4E"/><text x="128" y="11" textAnchor="middle" fontSize="8" fontWeight="800" fill="#F2F9F0">৩৫০</text>{[0,1,2,3].map((ring)=>(<g key={ring}>{Array.from({length:11+ring*4}).map((_,i)=>{const n=11+ring*4;const t=n===1?0.5:i/(n-1);const a=Math.PI+t*Math.PI;const r=20+ring*9;const col=t<0.46?'#006A4E':t<0.76?'#C8102E':t<0.9?'#155E75':'#E8A33D';return <circle key={i} cx={128+Math.cos(a)*r*1.55} cy={50+Math.sin(a)*r} r="3.4" fill={col} stroke="rgba(255,252,242,0.9)" strokeWidth="0.8" />;})}</g>))}<path d="M116 52 L140 52 L134 42 L122 42 Z" fill="#7C4A26"/><circle cx="128" cy="38" r="4" fill="#8A5A3B"/></svg>
          </div>
        );
      case 'redo12_stock':
        return (
          <div className="relative z-10 min-h-0 flex-1 overflow-hidden -mx-3 -mt-3 px-2.5 pt-2 text-[#EDFBF2]" style={{ background: 'linear-gradient(120deg,#0A1410,#0E2018)' }} >
            <div className="flex justify-between text-[6.5px] font-extrabold tracking-widest"><span>ELAKALENS</span><span className="rounded-full bg-[#16A34A] px-1.5 text-[#EAFBF0] bn-text">{cleanBadge}</span></div>
            <div className="mx-1 mt-1 [&>div]:line-clamp-2 [&>div]:text-[10px]">{hl}</div>
            <svg viewBox="0 0 200 52" className="mt-0.5 w-full"><rect x="62" y="2" width="134" height="42" rx="5" fill="rgba(10,26,18,0.92)" stroke="rgba(74,222,128,0.5)" strokeWidth="2"/>{[[74,26,12,1],[88,20,16,1],[102,28,10,0],[116,16,14,1],[130,22,12,0],[144,12,16,1],[158,18,12,1],[172,10,14,1],[186,14,10,0]].map(([x,y,h,up],i)=>(<g key={i}><line x1={x} y1={y-6} x2={x} y2={y+h+6} stroke={up?'#22C55E':'#EF4444'} strokeWidth="2.5"/><rect x={x-4.5} y={y} width="9" height={h} rx="1.5" fill={up?'#22C55E':'#EF4444'} /></g>))}<path d="M74 32 L88 28 L102 33 L116 23 L130 28 L144 20 L158 24 L172 17 L186 19" stroke="#F2B90D" strokeWidth="2.5" fill="none"/><rect x="62" y="46" width="134" height="6" rx="3" fill="#16A34A"/></svg>
          </div>
        );
      case 'redo12_gold':
        return (
          <div className="relative z-10 min-h-0 flex-1 overflow-hidden -mx-3 -mt-3 px-2.5 pt-2 text-center text-[#FBF0D2]" style={{ background: 'radial-gradient(circle at 50% 40%,#3A2A10,#140E05)' }} >
            <div className="flex justify-between text-[6.5px] font-extrabold tracking-widest"><span>ELAKALENS</span><span className="rounded-full bg-[#C9A227] px-1.5 text-[#241A08] bn-text">{cleanBadge}</span></div>
            <div className="mx-1 mt-1 [&>div]:line-clamp-2 [&>div]:text-[10px]">{hl}</div>
            <svg viewBox="0 0 200 58" className="mx-auto mt-0.5 w-[92%]"><line x1="34" y1="16" x2="166" y2="10" stroke="#C9A227" strokeWidth="4"/><line x1="100" y1="50" x2="100" y2="13" stroke="#8A6A1E" strokeWidth="6"/><circle cx="100" cy="13" r="5" fill="#F2C94C"/><rect x="76" y="50" width="48" height="6" rx="3" fill="#C9A227"/><path d="M34 16 L16 36 M34 16 L52 36" stroke="rgba(242,201,76,0.85)" strokeWidth="2"/><path d="M12 36 Q34 48 56 36 Q34 42 12 36 Z" fill="#C9A227"/><path d="M22 36 L27 27 L41 27 L46 36 Z" fill="#F2C94C"/><path d="M166 10 L148 30 M166 10 L184 30" stroke="rgba(242,201,76,0.85)" strokeWidth="2"/><path d="M144 30 Q166 42 188 30 Q166 36 144 30 Z" fill="#C9A227"/><rect x="156" y="20" width="20" height="9" rx="2" fill="#A8842A"/><rect x="160" y="12" width="13" height="8" rx="2" fill="#8A6A1E"/></svg>
          </div>
        );
      case 'redo12_remit':
        return (
          <div className="relative z-10 min-h-0 flex-1 overflow-hidden -mx-3 -mt-3 px-2.5 pt-2 text-[#F2F9FF]" style={{ background: 'radial-gradient(circle at 50% 60%,#123A5E,#071A2E)' }} >
            <div className="flex justify-between text-[6.5px] font-extrabold tracking-widest"><span>ELAKALENS</span><span className="rounded-full bg-[#F2B90D] px-1.5 text-[#1A1405] bn-text">{cleanBadge}</span></div>
            <div className="mx-1 mt-1 [&>div]:line-clamp-2 [&>div]:text-[10px]">{hl}</div>
            <svg viewBox="0 0 200 58" className="mt-0.5 w-full"><circle cx="104" cy="30" r="25" fill="rgba(21,94,117,0.4)" stroke="rgba(127,212,220,0.9)" strokeWidth="2.5"/><ellipse cx="104" cy="30" rx="25" ry="8" fill="none" stroke="rgba(127,212,220,0.55)" strokeWidth="1.8"/><ellipse cx="104" cy="30" rx="10" ry="25" fill="none" stroke="rgba(127,212,220,0.55)" strokeWidth="1.8"/>{[[92,20],[112,16],[122,30],[98,40],[116,42]].map(([x,y],i)=>(<circle key={i} cx={x} cy={y} r="3" fill="#7FD4DC" />))}<circle cx="118" cy="20" r="4" fill="#F2B90D" stroke="#FFF6E2" strokeWidth="1.5"/><path d="M24 14 Q70 2 114 18 M24 48 Q70 34 114 22 M182 12 Q150 4 122 18" stroke="#F2B90D" strokeWidth="2" strokeDasharray="4 3" fill="none"/><circle cx="20" cy="14" r="9" fill="#22C55E"/><text x="20" y="18" textAnchor="middle" fontSize="10" fontWeight="800" fill="#fff">$</text><circle cx="20" cy="48" r="9" fill="#A855F7"/><text x="20" y="52" textAnchor="middle" fontSize="10" fontWeight="800" fill="#fff">£</text><circle cx="186" cy="12" r="9" fill="#3B82F6"/><text x="186" y="16" textAnchor="middle" fontSize="10" fontWeight="800" fill="#fff">€</text></svg>
          </div>
        );
      case 'redo12_garment':
        return (
          <div className="relative z-10 min-h-0 flex-1 overflow-hidden -mx-3 -mt-3 px-2.5 pt-2 text-[#3A2118]" style={{ background: 'linear-gradient(180deg,#FBF1E4,#EFD3B4)' }} >
            <div className="flex justify-between text-[6.5px] font-extrabold tracking-widest"><span>ELAKALENS</span><span className="rounded-full bg-[#BE3450] px-1.5 text-[#FFF3E8] bn-text">{cleanBadge}</span></div>
            <div className="mx-1 mt-1 [&>div]:line-clamp-2 [&>div]:text-[10px]">{hl}</div>
            <svg viewBox="0 0 200 58" className="mt-0.5 w-full"><rect x="6" y="46" width="140" height="5" fill="#8A5A33"/><rect x="30" y="14" width="16" height="32" rx="4" fill="#3E4A5A"/><rect x="30" y="8" width="72" height="18" rx="7" fill="#3E4A5A"/><rect x="88" y="8" width="17" height="30" rx="4" fill="#3E4A5A"/><line x1="96" y1="38" x2="96" y2="46" stroke="#8A929E" strokeWidth="3"/><circle cx="112" cy="17" r="10" fill="none" stroke="#2E3440" strokeWidth="4"/><circle cx="112" cy="17" r="3" fill="#BE3450"/><rect x="48" y="0" width="9" height="9" rx="2" fill="#BE3450"/><path d="M52 2 Q84 -4 96 12" stroke="#BE3450" strokeWidth="1.8" fill="none"/><path d="M14 46 Q70 38 128 44 L136 52 L120 52 Q64 47 14 50 Z" fill="#2E7D8A"/>{['#BE3450','#2E7D8A','#E8A33D','#5E7A3A'].map((c,i)=>(<g key={i}><rect x={154+i*11} y={12+(i%2)*6} width="9" height="42" rx="4" fill={c} /><ellipse cx={158.5+i*11} cy={13+(i%2)*6} rx="4.5" ry="2.4" fill="#F7EBD4" /></g>))}</svg>
          </div>
        );
      case 'redo12_port':
        return (
          <div className="relative z-10 min-h-0 flex-1 overflow-hidden -mx-3 -mt-3 px-2.5 pt-2 text-[#12333C]" style={{ background: 'linear-gradient(180deg,#BFE0EE,#7FB8C9)' }} >
            <div className="flex justify-between text-[6.5px] font-extrabold tracking-widest"><span>ELAKALENS</span><span className="rounded-full bg-[#0E5A6B] px-1.5 text-[#EAF6FA] bn-text">{cleanBadge}</span></div>
            <div className="mx-1 mt-1 [&>div]:line-clamp-2 [&>div]:text-[10px]">{hl}</div>
            <svg viewBox="0 0 200 52" className="mt-0.5 w-full"><path d="M60 44 L64 14 M84 44 L84 14 M52 14 L116 14 M74 4 L52 14 M74 4 L116 14" stroke="rgba(46,74,90,0.55)" strokeWidth="3.5" fill="none"/><rect y="42" width="200" height="10" fill="#1E6B7E"/><path d="M66 42 L196 42 L184 52 L76 52 Z" fill="#22303C"/><rect x="70" y="46" width="112" height="3" fill="#C8102E"/><rect x="72" y="24" width="16" height="18" rx="2" fill="#F2F5F4"/><rect x="75" y="27" width="10" height="4" fill="#BFE3EE"/><rect x="75" y="33" width="10" height="4" fill="#BFE3EE"/>{[['#C8102E',3],['#155E75',4],['#E8A33D',3],['#2E7D4F',2]].map(([c,n],si)=>(<g key={si}>{Array.from({length:Number(n)}).map((_,i)=>(<rect key={i} x={92+si*26} y={42-(i+1)*9} width="24" height="8" rx="1.5" fill={String(c)} />))}</g>))}</svg>
          </div>
        );
      case 'redo12_airport':
        return (
          <div className="relative z-10 min-h-0 flex-1 overflow-hidden -mx-3 -mt-3 px-2.5 pt-2 text-[#FFF6EA]" style={{ background: 'linear-gradient(180deg,#2A3A6B,#E88A5A 80%,#3A2A3E)' }} >
            <div className="flex justify-between text-[6.5px] font-extrabold tracking-widest"><span>ELAKALENS</span><span className="rounded-full bg-[#F2B90D] px-1.5 text-[#1A1405] bn-text">{cleanBadge}</span></div>
            <div className="mx-1 mt-1 [&>div]:line-clamp-2 [&>div]:text-[10px]">{hl}</div>
            <svg viewBox="0 0 200 52" className="mt-0.5 w-full"><circle cx="172" cy="30" r="11" fill="#F7B65E"/><path d="M96 52 L200 52 L172 34 L152 34 Z" fill="#23202E"/><path d="M140 52 L162 36" stroke="#F2B90D" strokeWidth="3.5" strokeDasharray="6 5"/>{[0,1,2,3].map((i)=>(<g key={i}><circle cx={104+i*16} cy={50-i*4.5} r={3.4-i*0.6} fill="#FFE096" /><circle cx={196-i*7} cy={50-i*4.5} r={3.4-i*0.6} fill="#FFE096" /></g>))}<g transform="translate(128 16) rotate(-14)"><path d="M-34 0 Q-36 -7 -20 -8 L24 -7 Q40 -6 42 0 Q40 6 24 7 L-20 7 Q-32 6 -34 0 Z" fill="#F2F5F8"/><path d="M-30 -5 L-22 -22 L-12 -22 L-8 -6 Z" fill="#006A4E"/><circle cx="-17" cy="-14" r="3.6" fill="#F42A41"/><path d="M-2 5 L14 5 L28 22 L16 23 Z" fill="#C9D6DE"/><rect x="-32" y="2" width="66" height="3" fill="#006A4E"/></g><path d="M52 34 Q84 26 104 20" stroke="rgba(255,246,234,0.75)" strokeWidth="3" fill="none"/></svg>
          </div>
        );
      case 'redo12_satellite':
        return (
          <div className="relative z-10 min-h-0 flex-1 overflow-hidden -mx-3 -mt-3 px-2.5 pt-2 text-[#F2F8FF]" style={{ background: 'radial-gradient(circle at 70% 30%,#16264E,#050B1E)' }} >
            <div className="flex justify-between text-[6.5px] font-extrabold tracking-widest"><span>ELAKALENS</span><span className="rounded-full bg-[#38BDF8] px-1.5 text-[#06222E] bn-text">{cleanBadge}</span></div>
            <div className="mx-1 mt-1 [&>div]:line-clamp-2 [&>div]:text-[10px]">{hl}</div>
            <svg viewBox="0 0 200 52" className="mt-0.5 w-full"><circle cx="168" cy="96" r="58" fill="#123A6B" stroke="rgba(127,212,220,0.95)" strokeWidth="2.5"/><ellipse cx="168" cy="96" rx="86" ry="34" fill="none" stroke="rgba(127,212,220,0.55)" strokeWidth="2" strokeDasharray="5 4" transform="rotate(-18 168 96)"/><g transform="translate(116 18) rotate(-18)"><rect x="-58" y="-11" width="40" height="22" rx="3" fill="#1D4E89" stroke="#7FD4DC" strokeWidth="1.8"/><rect x="18" y="-11" width="40" height="22" rx="3" fill="#1D4E89" stroke="#7FD4DC" strokeWidth="1.8"/><line x1="-18" y1="0" x2="18" y2="0" stroke="#C9D6DE" strokeWidth="4"/><rect x="-14" y="-14" width="28" height="28" rx="4" fill="#C9A227" stroke="#8A6A1E" strokeWidth="2"/><circle cx="0" cy="0" r="6" fill="#F2F5F8"/><circle cx="0" cy="0" r="2.6" fill="#38BDF8"/><path d="M-12 20 Q0 32 12 20 Q0 26 -12 20 Z" fill="#E8EEF2"/></g><path d="M104 38 A16 16 0 0 0 128 38 M98 44 A24 24 0 0 0 134 44" stroke="rgba(56,189,248,0.85)" strokeWidth="2.5" fill="none"/></svg>
          </div>
        );
      case 'redo13_erosion':
        return (
          <div className="relative z-10 min-h-0 flex-1 overflow-hidden -mx-3 -mt-3 px-2.5 pt-2 text-[#3A2410]" style={{ background: 'linear-gradient(180deg,#F6ECD4,#D9BE8C)' }} >
            <div className="flex justify-between text-[6.5px] font-extrabold tracking-widest"><span>ELAKALENS</span><span className="rounded-full bg-[#9A3412] px-1.5 text-[#FFF3E2] bn-text">{cleanBadge}</span></div>
            <div className="mx-1 mt-1 [&>div]:line-clamp-2 [&>div]:text-[10px]">{hl}</div>
            <svg viewBox="0 0 200 58" className="mt-0.5 w-full"><path d="M86 58 L200 58 L200 22 L118 34 Z" fill="#2E7D8A"/><path d="M0 34 L104 42 L92 50 L0 46 Z" fill="#C9A86A"/><path d="M0 46 L92 50 L84 58 L0 58 Z" fill="#A1763A"/><path d="M8 36 L34 40 L52 37 L78 43" stroke="#5C3F1C" strokeWidth="2.5" fill="none"/><g transform="rotate(8 74 30)"><rect x="52" y="18" width="44" height="24" fill="#F3E3C2"/><path d="M46 19 L74 4 L102 19 Z" fill="#9A3412"/><rect x="68" y="28" width="11" height="14" fill="#7A4A26"/></g><path d="M118 44 L146 54" stroke="#5C3F1C" strokeWidth="4"/><ellipse cx="152" cy="54" rx="15" ry="8" fill="#4E7263"/><rect x="170" y="4" width="22" height="46" rx="4" fill="#F7F2E2" stroke="#3A2410" strokeWidth="2"/>{[0,1,2,3].map((i)=>(<line key={i} x1="174" y1={13+i*10} x2={i>1?186:182} y2={13+i*10} stroke={i>1?'#B91C1C':'#7A5A30'} strokeWidth="2.5" />))}</svg>
          </div>
        );
      case 'redo13_cyclone':
        return (
          <div className="relative z-10 min-h-0 flex-1 overflow-hidden -mx-3 -mt-3 px-2.5 pt-2 text-[#F2F9FF]" style={{ background: 'linear-gradient(120deg,#22384A,#16262F)' }} >
            <div className="flex justify-between text-[6.5px] font-extrabold tracking-widest"><span>ELAKALENS</span><span className="rounded-full bg-[#E4572E] px-1.5 text-[#FFF3E2] bn-text">{cleanBadge}</span></div>
            <div className="mx-1 mt-1 [&>div]:line-clamp-2 [&>div]:text-[10px]">{hl}</div>
            <svg viewBox="0 0 200 52" className="mt-0.5 w-full">{[30,23,16].map((r,bi)=>(<g key={bi}>{[0,1,2].map((k)=>{const a0=bi*0.55+k*2.09;return <path key={k} d={`M${140+Math.cos(a0)*r} ${24+Math.sin(a0)*r*0.72} A${r} ${r*0.72} 0 0 1 ${140+Math.cos(a0+1.55)*r} ${24+Math.sin(a0+1.55)*r*0.72}`} stroke={bi%2?'rgba(148,210,226,0.9)':'rgba(232,246,250,0.95)'} strokeWidth="4.5" fill="none" strokeLinecap="round" />;})}</g>))}<circle cx="140" cy="24" r="6" fill="#0F222E" stroke="#E8F6FA" strokeWidth="2"/><circle cx="140" cy="24" r="2.4" fill="#7FD4DC"/><rect y="46" width="200" height="6" fill="rgba(10,26,34,0.6)"/><path d="M64 46 L70 30 L96 30 L102 46 Z" fill="#E8EEF2"/><path d="M58 31 L83 18 L108 31 Z" fill="#C2540A"/><path d="M83 21 L83 27 M80 24 L86 24" stroke="#FFF3E2" strokeWidth="2.5"/><line x1="72" y1="46" x2="70" y2="52" stroke="#5C4630" strokeWidth="3.5"/><line x1="94" y1="46" x2="96" y2="52" stroke="#5C4630" strokeWidth="3.5"/></svg>
          </div>
        );
      case 'redo13_quake':
        return (
          <div className="relative z-10 min-h-0 flex-1 overflow-hidden -mx-3 -mt-3 px-2.5 pt-2 text-[#33200E]" style={{ background: 'linear-gradient(180deg,#F2E4C8,#D8B87E)' }} >
            <div className="flex justify-between text-[6.5px] font-extrabold tracking-widest"><span>ELAKALENS</span><span className="rounded-full bg-[#7C2D12] px-1.5 text-[#FFF3E2] bn-text">{cleanBadge}</span></div>
            <div className="mx-1 mt-1 [&>div]:line-clamp-2 [&>div]:text-[10px]">{hl}</div>
            <svg viewBox="0 0 200 58" className="mt-0.5 w-full"><circle cx="168" cy="16" r="15" fill="none" stroke="rgba(185,28,28,0.4)" strokeWidth="3"/><circle cx="168" cy="16" r="10" fill="#7C2D12" stroke="#F6ECD4" strokeWidth="2"/><text x="168" y="20" textAnchor="middle" fontSize="9" fontWeight="800" fill="#FFF3E2">৬.২</text><g transform="rotate(-3 34 44)"><rect x="16" y="12" width="36" height="32" fill="#8A6A4A"/></g><g transform="rotate(3 66 44)"><rect x="52" y="20" width="28" height="24" fill="#A8845A"/></g><g transform="rotate(-2.5 138 44)"><rect x="120" y="14" width="36" height="30" fill="#7C5A38"/></g>{[[24,20],[38,20],[24,32],[130,22],[144,22],[130,34]].map(([x,y],i)=>(<rect key={i} x={x} y={y} width="8" height="9" fill="rgba(255,240,200,0.92)" />))}<path d="M0 44 L88 42 L80 50 L94 58 L0 58 Z" fill="#B98F4E"/><path d="M112 42 L200 44 L200 58 L118 58 L106 50 L120 46 Z" fill="#A1763A"/><path d="M88 42 L112 42 L120 46 L106 50 L118 58 L94 58 L94 50 L80 50 Z" fill="#33200E"/><path d="M84 44 L52 46 L34 44 M118 44 L152 46 L178 44" stroke="#4A3010" strokeWidth="2.5" fill="none"/></svg>
          </div>
        );
      case 'redo13_dengue':
        return (
          <div className="relative z-10 min-h-0 flex-1 overflow-hidden -mx-3 -mt-3 px-2.5 pt-2 text-[#14301F]" style={{ background: 'linear-gradient(180deg,#EAF6EC,#B9DCC2)' }} >
            <div className="flex justify-between text-[6.5px] font-extrabold tracking-widest"><span>ELAKALENS</span><span className="rounded-full bg-[#B91C1C] px-1.5 text-[#FFF3E2] bn-text">{cleanBadge}</span></div>
            <div className="mx-1 mt-1 [&>div]:line-clamp-2 [&>div]:text-[10px]">{hl}</div>
            <svg viewBox="0 0 200 58" className="mt-0.5 w-full"><path d="M0 0 L66 0 Q33 20 0 0 M66 0 L134 0 Q100 20 66 0 M134 0 L200 0 Q167 20 134 0" fill="rgba(255,255,255,0.6)"/><ellipse cx="152" cy="14" rx="26" ry="9" fill="rgba(190,225,240,0.7)" stroke="rgba(90,140,160,0.7)" transform="rotate(-24 152 14)"/><g transform="rotate(28 128 30)"><ellipse cx="142" cy="30" rx="26" ry="10" fill="#2E3440"/>{[126,138,150,162].map((x,i)=>(<rect key={i} x={x} y="20" width="4" height="20" fill="#F2F5F4" />))}<ellipse cx="112" cy="29" rx="13" ry="11" fill="#3E4A56"/><circle cx="96" cy="26" r="8" fill="#2E3440"/><circle cx="93" cy="23" r="4" fill="#7C2D12"/><line x1="90" y1="30" x2="64" y2="40" stroke="#2E3440" strokeWidth="2.5"/></g><path d="M104 40 L84 54 M120 42 L116 56 M140 40 L156 52" stroke="#2E3440" strokeWidth="3" fill="none"/><circle cx="128" cy="30" r="27" fill="none" stroke="rgba(185,28,28,0.92)" strokeWidth="4.5"/><line x1="109" y1="11" x2="147" y2="49" stroke="rgba(185,28,28,0.92)" strokeWidth="4.5"/><path d="M18 34 L54 34 L48 54 L24 54 Z" fill="#155E75"/><ellipse cx="36" cy="34" rx="18" ry="4" fill="#7FD4DC"/></svg>
          </div>
        );
      case 'redo13_vaccine':
        return (
          <div className="relative z-10 min-h-0 flex-1 overflow-hidden -mx-3 -mt-3 px-2.5 pt-2 text-[#0C2E3E]" style={{ background: 'linear-gradient(180deg,#EEF6FB,#C2DFEF)' }} >
            <div className="flex justify-between text-[6.5px] font-extrabold tracking-widest"><span>ELAKALENS</span><span className="rounded-full bg-[#0E7A5F] px-1.5 text-[#EAF6F1] bn-text">{cleanBadge}</span></div>
            <div className="mx-1 mt-1 [&>div]:line-clamp-2 [&>div]:text-[10px]">{hl}</div>
            <svg viewBox="0 0 200 58" className="mt-0.5 w-full"><path d="M138 4 Q160 -4 182 4 L182 30 Q182 46 160 56 Q138 46 138 30 Z" fill="#155E75"/><path d="M144 8 Q160 2 176 8 L176 29 Q176 42 160 50 Q144 42 144 29 Z" fill="#12A37E"/><path d="M160 14 L160 34 M150 24 L170 24" stroke="#fff" strokeWidth="7"/><path d="M148 40 L157 47 L174 32" stroke="#FFC24D" strokeWidth="4.5" fill="none" strokeLinecap="round"/><g transform="rotate(-38 104 40)"><rect x="62" y="32" width="76" height="16" rx="5" fill="rgba(255,255,255,0.95)" stroke="#155E75" strokeWidth="2.5"/><rect x="66" y="35" width="48" height="10" rx="3" fill="#7FD4DC"/><rect x="114" y="32" width="7" height="16" fill="#0E7A5F"/><line x1="138" y1="40" x2="168" y2="40" stroke="#5A6672" strokeWidth="2.5"/><rect x="52" y="28" width="8" height="24" rx="3" fill="#2E3440"/></g>{[[24,'#12A37E'],[52,'#155E75'],[80,'#E8A33D']].map(([x,c],i)=>(<g key={i}><rect x={Number(x)-11} y="18" width="22" height="36" rx="4" fill="rgba(255,255,255,0.95)" stroke="rgba(21,94,117,0.55)" strokeWidth="2"/><rect x={Number(x)-8} y="34" width="16" height="17" rx="3" fill={String(c)} /><rect x={Number(x)-7} y="11" width="14" height="8" rx="2" fill="#8A929E"/></g>))}</svg>
          </div>
        );
      case 'redo13_solar':
        return (
          <div className="relative z-10 min-h-0 flex-1 overflow-hidden -mx-3 -mt-3 px-2.5 pt-2 text-[#3A2410]" style={{ background: 'linear-gradient(180deg,#FBE3B4,#E8A96A)' }} >
            <div className="flex justify-between text-[6.5px] font-extrabold tracking-widest"><span>ELAKALENS</span><span className="rounded-full bg-[#B45309] px-1.5 text-[#FFF3D6] bn-text">{cleanBadge}</span></div>
            <div className="mx-1 mt-1 [&>div]:line-clamp-2 [&>div]:text-[10px]">{hl}</div>
            <svg viewBox="0 0 200 52" className="mt-0.5 w-full"><circle cx="176" cy="13" r="11" fill="#F59E0B" stroke="#FFF3D6" strokeWidth="2.5"/>{[0,45,90,135,180,225,270,315].map((a,i)=>(<line key={i} x1={176+Math.cos(a*Math.PI/180)*15} y1={13+Math.sin(a*Math.PI/180)*15} x2={176+Math.cos(a*Math.PI/180)*21} y2={13+Math.sin(a*Math.PI/180)*21} stroke="rgba(232,140,40,0.8)" strokeWidth="3" strokeLinecap="round" />))}<path d="M96 40 L200 36 L200 52 L96 52 Z" fill="#7A5A38"/><path d="M104 34 L122 20 L140 34 Z" fill="#5C4630"/><rect x="110" y="33" width="24" height="8" fill="#5C4630"/><path d="M146 33 L166 17 L186 33 Z" fill="#4A3826"/><rect x="153" y="32" width="26" height="9" fill="#4A3826"/><rect x="160" y="34" width="8" height="7" fill="#FFE9A8"/><g><path d="M58 44 L118 38 L118 50 L58 52 Z" fill="#1D4E89" stroke="#E8EEF2" strokeWidth="2.5"/><path d="M73 42.5 L73 51.5 M88 41 L88 51 M103 39.5 L103 50.5 M58 48 L118 44" stroke="rgba(190,230,248,0.85)" strokeWidth="1.8"/></g><g><path d="M126 42 L190 37 L190 49 L126 52 Z" fill="#1D4E89" stroke="#E8EEF2" strokeWidth="2.5"/><path d="M142 40.8 L142 51.2 M158 39.5 L158 50.5 M174 38.3 L174 49.8 M126 47 L190 43" stroke="rgba(190,230,248,0.85)" strokeWidth="1.8"/></g></svg>
          </div>
        );
      case 'redo13_wind':
        return (
          <div className="relative z-10 min-h-0 flex-1 overflow-hidden -mx-3 -mt-3 px-2.5 pt-2 text-[#0C2E3E]" style={{ background: 'linear-gradient(180deg,#DCEEF6,#8FC3DC)' }} >
            <div className="flex justify-between text-[6.5px] font-extrabold tracking-widest"><span>ELAKALENS</span><span className="rounded-full bg-[#155E75] px-1.5 text-[#EAF6FA] bn-text">{cleanBadge}</span></div>
            <div className="mx-1 mt-1 [&>div]:line-clamp-2 [&>div]:text-[10px]">{hl}</div>
            <svg viewBox="0 0 200 52" className="mt-0.5 w-full"><rect y="38" width="200" height="14" fill="#1E7A96"/><path d="M0 44 Q25 40 50 44 T100 44 T150 44 T200 44" stroke="rgba(220,245,250,0.85)" strokeWidth="2.5" fill="none"/><path d="M84 40 L200 34 L200 42 L96 44 Z" fill="#EAD9AC"/><path d="M52 12 Q78 4 96 10 Q106 14 100 21 Q95 26 90 20" stroke="rgba(255,255,255,0.95)" strokeWidth="3.5" fill="none" strokeLinecap="round"/>{[[118,38,30,0.4],[156,36,38,1.5],[188,39,26,2.6]].map(([x,base,h,rot],ti)=>(<g key={ti}><path d={`M${Number(x)-3} ${base} L${Number(x)-1.4} ${Number(base)-Number(h)} L${Number(x)+1.4} ${Number(base)-Number(h)} L${Number(x)+3} ${base} Z`} fill="#F2F5F7"/>{[0,1,2].map((b)=>{const a=Number(rot)+b*2.09;const len=Number(h)*0.52;return <path key={b} d={`M${x} ${Number(base)-Number(h)} L${Number(x)+Math.cos(a)*len} ${Number(base)-Number(h)+Math.sin(a)*len} L${Number(x)+Math.cos(a+1.57)*3.4} ${Number(base)-Number(h)+Math.sin(a+1.57)*3.4} Z`} fill="#fff" stroke="rgba(90,120,140,0.55)" strokeWidth="1.4" />;})}<circle cx={Number(x)} cy={Number(base)-Number(h)} r="3.4" fill="#C2540A" stroke="#fff" strokeWidth="1.6"/></g>))}</svg>
          </div>
        );
      case 'redo13_metro':
        return (
          <div className="relative z-10 min-h-0 flex-1 overflow-hidden -mx-3 -mt-3 px-2.5 pt-2 text-[#2E2414]" style={{ background: 'linear-gradient(180deg,#F3E9D8,#DCC39A)' }} >
            <div className="flex justify-between text-[6.5px] font-extrabold tracking-widest"><span>ELAKALENS</span><span className="rounded-full bg-[#006A4E] px-1.5 text-[#F2F9F0] bn-text">{cleanBadge}</span></div>
            <div className="mx-1 mt-1 [&>div]:line-clamp-2 [&>div]:text-[10px]">{hl}</div>
            <svg viewBox="0 0 200 52" className="mt-0.5 w-full">{[[8,26,20],[34,18,26],[66,30,18],[150,22,22],[178,30,18]].map(([x,y,w],i)=>(<rect key={i} x={x} y={y} width={w} height={52-Number(y)} fill="rgba(146,116,80,0.55)" />))}<rect y="46" width="200" height="6" fill="#4A4238"/><path d="M86 46 L82 34 L90 34 L94 46 Z M150 46 L146 34 L154 34 L158 46 Z" fill="#B9A888"/><rect x="52" y="30" width="148" height="6" fill="#8A7A5C"/><rect x="52" y="26" width="148" height="4" fill="#C9B992"/>{[56,112].map((x,i)=>(<g key={i}><rect x={x} y="6" width="52" height="21" rx="5" fill="#F2F5F7" stroke="rgba(90,110,130,0.6)" strokeWidth="2"/><rect x={x+2} y="19" width="48" height="5" fill="#006A4E"/><rect x={x+2} y="24" width="48" height="2.4" fill="#F42A41"/>{[0,1,2].map((k)=>(<rect key={k} x={x+7+k*15} y="10" width="11" height="7" rx="2" fill="#BFE3EE" />))}</g>))}<line x1="52" y1="2" x2="200" y2="2" stroke="rgba(70,80,95,0.75)" strokeWidth="2.4"/><rect x="96" y="38" width="56" height="11" rx="3.5" fill="#006A4E"/><circle cx="105" cy="43.5" r="3.6" fill="#F42A41" stroke="#fff" strokeWidth="1.4"/></svg>
          </div>
        );
      case 'redo13_padma':
        return (
          <div className="relative z-10 min-h-0 flex-1 overflow-hidden -mx-3 -mt-3 px-2.5 pt-2 text-[#F2F9FF]" style={{ background: 'linear-gradient(180deg,#0B1E3A,#081426)' }} >
            <div className="flex justify-between text-[6.5px] font-extrabold tracking-widest"><span>ELAKALENS</span><span className="rounded-full bg-[#F2B90D] px-1.5 text-[#1A1405] bn-text">{cleanBadge}</span></div>
            <div className="mx-1 mt-1 [&>div]:line-clamp-2 [&>div]:text-[10px]">{hl}</div>
            <svg viewBox="0 0 200 52" className="mt-0.5 w-full">{[[24,8],[58,14],[92,6],[130,16],[164,8]].map(([x,y],i)=>(<circle key={i} cx={x} cy={y} r="1.8" fill="rgba(220,238,255,0.9)" />))}<circle cx="182" cy="12" r="9" fill="#F7E8BE"/><rect y="40" width="200" height="12" fill="#0A2440"/><path d="M64 52 L68 34 L76 34 L80 52 Z M128 52 L132 34 L140 34 L144 52 Z" fill="#1C3554"/><rect x="30" y="30" width="170" height="5" fill="#24466E"/><path d="M30 16 L200 16 M30 30 L51 16 L72 30 L93 16 L114 30 L135 16 L156 30 L177 16 L198 30" stroke="rgba(148,190,226,0.85)" strokeWidth="2.6" fill="none"/>{[38,58,78,98,118,138,158,178,194].map((x,i)=>(<g key={i}><circle cx={x} cy="13.5" r="2.6" fill="#FFD98A"/><rect x={x-1.2} y={43+(i%3)*2.4} width="2.4" height="6" rx="1.2" fill="rgba(255,217,138,0.5)"/></g>))}<path d="M52 27 L96 27" stroke="rgba(255,240,200,0.95)" strokeWidth="3" strokeLinecap="round"/><path d="M128 23 L172 23" stroke="rgba(244,80,80,0.95)" strokeWidth="3" strokeLinecap="round"/></svg>
          </div>
        );
      case 'redo13_telescope':
        return (
          <div className="relative z-10 min-h-0 flex-1 overflow-hidden -mx-3 -mt-3 px-2.5 pt-2 text-[#F2F8FF]" style={{ background: 'radial-gradient(circle at 70% 30%,#1B2A5E,#070D26)' }} >
            <div className="flex justify-between text-[6.5px] font-extrabold tracking-widest"><span>ELAKALENS</span><span className="rounded-full bg-[#38BDF8] px-1.5 text-[#06222E] bn-text">{cleanBadge}</span></div>
            <div className="mx-1 mt-1 [&>div]:line-clamp-2 [&>div]:text-[10px]">{hl}</div>
            <svg viewBox="0 0 200 52" className="mt-0.5 w-full">{[[18,8],[44,16],[76,6],[104,20],[30,28]].map(([x,y],i)=>(<circle key={i} cx={x} cy={y} r="1.8" fill="rgba(226,240,255,0.9)" />))}<ellipse cx="162" cy="17" rx="34" ry="9" fill="none" stroke="rgba(242,201,76,0.6)" strokeWidth="3.4" transform="rotate(-16 162 17)"/><circle cx="162" cy="17" r="17" fill="#DE9A52"/><path d="M146 12 L178 12 M145 19 L179 19" stroke="rgba(255,240,210,0.55)" strokeWidth="3.4"/><path d="M132 24 A34 9 -16 0 0 192 10" fill="none" stroke="rgba(255,233,168,0.95)" strokeWidth="3.4"/><path d="M70 52 L118 38 L168 34 L200 40 L200 52 Z" fill="#0A1430"/><path d="M104 44 L88 52 M104 44 L106 52 M104 44 L122 52" stroke="#05091C" strokeWidth="4" strokeLinecap="round"/><g transform="rotate(-34 104 42)"><rect x="66" y="34" width="84" height="16" rx="8" fill="#0D1838" stroke="rgba(127,190,220,0.8)" strokeWidth="2"/><rect x="140" y="33" width="12" height="18" rx="4" fill="#38BDF8"/><rect x="92" y="34" width="6" height="16" fill="#F2B90D"/><circle cx="60" cy="42" r="4.4" fill="#38BDF8" stroke="#EAF6FA" strokeWidth="1.6"/></g><path d="M176 52 L176 42 A13 13 0 0 1 200 42 L200 52 Z" fill="#16264E"/></svg>
          </div>
        );
      case 'redo13_dna':
        return (
          <div className="relative z-10 min-h-0 flex-1 overflow-hidden -mx-3 -mt-3 px-2.5 pt-2 text-[#122E28]" style={{ background: 'linear-gradient(120deg,#F4FBF7,#CBE8DC)' }} >
            <div className="flex justify-between text-[6.5px] font-extrabold tracking-widest"><span>ELAKALENS</span><span className="rounded-full bg-[#6D28D9] px-1.5 text-[#F3EFFF] bn-text">{cleanBadge}</span></div>
            <div className="mx-1 mt-1 [&>div]:line-clamp-2 [&>div]:text-[10px]">{hl}</div>
            <svg viewBox="0 0 200 58" className="mt-0.5 w-full">{Array.from({length:13}).map((_,i)=>{const t=i/12;const y=4+t*50;const ph=t*Math.PI*4.4;const x1=140+Math.sin(ph)*34;const x2=140-Math.sin(ph)*34;const cols=[['#E4572E','#155E75'],['#6D28D9','#E8A33D'],['#0E7A5F','#BE3450']][Math.floor(i/2)%3];return (<g key={i}>{i%2===0&&(<><line x1={x1} y1={y} x2="140" y2={y} stroke={cols[0]} strokeWidth="3.4"/><line x1="140" y1={y} x2={x2} y2={y} stroke={cols[1]} strokeWidth="3.4"/></>)}<circle cx={x1} cy={y} r="4.6" fill="#6D28D9" stroke="#fff" strokeWidth="1.6"/><circle cx={x2} cy={y} r="4.6" fill="#0E7A5F" stroke="#fff" strokeWidth="1.6"/></g>);})}<path d="M34 16 L46 16 L62 54 L18 54 Z" fill="rgba(94,200,180,0.5)" stroke="rgba(14,122,95,0.8)" strokeWidth="2.4"/><path d="M27 40 L53 40 L62 54 L18 54 Z" fill="rgba(109,40,217,0.55)"/><rect x="30" y="9" width="20" height="8" rx="2.5" fill="rgba(255,255,255,0.9)" stroke="rgba(14,122,95,0.8)" strokeWidth="2"/>{[[82,'#E4572E'],[98,'#E8A33D'],[114,'#155E75']].map(([x,c],i)=>(<g key={i}><rect x={Number(x)-6} y="20" width="12" height="32" rx="6" fill="rgba(255,255,255,0.85)"/><rect x={Number(x)-4} y="34" width="8" height="15" rx="4" fill={String(c)} /></g>))}<rect x="70" y="38" width="56" height="5" rx="2.5" fill="#8A6230"/></svg>
          </div>
        );
      case 'redo13_robot':
        return (
          <div className="relative z-10 min-h-0 flex-1 overflow-hidden -mx-3 -mt-3 px-2.5 pt-2 text-[#F2F9FF]" style={{ background: 'linear-gradient(120deg,#10222E,#0A1A24)' }} >
            <div className="flex justify-between text-[6.5px] font-extrabold tracking-widest"><span>ELAKALENS</span><span className="rounded-full bg-[#2DD4BF] px-1.5 text-[#06222E] bn-text">{cleanBadge}</span></div>
            <div className="mx-1 mt-1 [&>div]:line-clamp-2 [&>div]:text-[10px]">{hl}</div>
            <svg viewBox="0 0 200 52" className="mt-0.5 w-full"><path d="M56 44 L84 44 L84 30 M150 8 L172 8 L172 22 M44 14 L64 14 L64 26" stroke="rgba(56,189,248,0.5)" strokeWidth="2.6" fill="none"/><circle cx="56" cy="44" r="3" fill="#0A1A24" stroke="#38BDF8" strokeWidth="2"/><circle cx="172" cy="22" r="3" fill="#2DD4BF"/><rect x="58" y="6" width="42" height="20" rx="7" fill="#EAF6FA"/><path d="M66 26 L60 36 L80 26 Z" fill="#EAF6FA"/><rect x="66" y="12" width="26" height="4" rx="2" fill="rgba(10,26,36,0.5)"/><rect x="66" y="19" width="18" height="4" rx="2" fill="rgba(10,26,36,0.5)"/><line x1="146" y1="12" x2="146" y2="4" stroke="#2A5064" strokeWidth="3.4"/><circle cx="146" cy="3.4" r="3.4" fill="#FFC24D"/><rect x="112" y="12" width="68" height="38" rx="15" fill="#DCE9F0" stroke="rgba(56,140,180,0.65)" strokeWidth="2.4"/><rect x="104" y="24" width="9" height="16" rx="4.5" fill="#2DD4BF"/><rect x="179" y="24" width="9" height="16" rx="4.5" fill="#2DD4BF"/><rect x="120" y="18" width="52" height="27" rx="11" fill="#0C2230"/><circle cx="135" cy="29" r="5" fill="#38BDF8"/><circle cx="137" cy="27" r="1.8" fill="#fff"/><circle cx="157" cy="29" r="5" fill="#38BDF8"/><circle cx="159" cy="27" r="1.8" fill="#fff"/><path d="M138 37 Q146 43 154 37" stroke="#2DD4BF" strokeWidth="3" fill="none" strokeLinecap="round"/><ellipse cx="127" cy="38" rx="4.4" ry="2.6" fill="rgba(244,114,182,0.65)"/><ellipse cx="165" cy="38" rx="4.4" ry="2.6" fill="rgba(244,114,182,0.65)"/></svg>
          </div>
        );

      default:
        return null;
    }
  };

  const renderBody = () => {
    switch (baseRendererId) {
      /* 1. Floating Portrait Quote */
      case 'nr_quote_floating_portrait':
        return (
          <>
            <div className="relative z-10 flex items-center justify-between gap-1 text-[7.5px]">
              <span className="font-extrabold uppercase tracking-wider opacity-75">ELAKALENS</span>
              <span className="font-bold truncate bn-text" style={{ color: palette.accent }}>
                {cleanBadge}
              </span>
            </div>
            <div
              className={`relative z-10 flex-1 ${compact ? 'my-1 p-1.5' : 'my-2 p-2.5'} rounded-lg border shadow-sm flex flex-col justify-between`}
              style={{
                backgroundColor: isLightBg ? '#FFFFFF' : palette.surface,
                borderColor: `${palette.text}18`,
              }}
            >
              <div
                className={`absolute ${compact ? '-top-1.5 right-1.5 w-7 h-7' : '-top-2.5 right-2.5 w-11 h-11'} rounded-full border-2 flex items-center justify-center shadow-sm`}
                style={{
                  backgroundColor: palette.surface,
                  borderColor: isLightBg ? '#FFFFFF' : palette.bg,
                }}
              >
                <div
                  className={`${compact ? 'w-3.5 h-3.5' : 'w-5 h-5'} rounded-full opacity-75`}
                  style={{ backgroundColor: palette.accent }}
                />
              </div>

              <div className={`${compact ? 'pr-7' : 'pr-11'}`}>
                <span
                  className={`${compact ? 'text-xs' : 'text-lg'} font-serif leading-none block opacity-55`}
                  style={{ color: palette.accent }}
                >
                  “
                </span>
                <div
                  className={`${compact ? 'text-[9px]' : 'text-[11px]'} font-bold leading-snug line-clamp-2 bn-text`}
                  style={{ fontFamily: `'${headlineFont}', sans-serif` }}
                >
                  {titlePreview}
                </div>
              </div>

              <div
                className="flex items-center justify-between gap-1 pt-1 border-t"
                style={{ borderColor: `${palette.text}15` }}
              >
                <span
                  className={`${compact ? 'text-[7px]' : 'text-[8.5px]'} font-semibold truncate opacity-80 bn-text`}
                >
                  {sampleSubhead || 'বিশেষজ্ঞ মতামত'}
                </span>
                <span
                  className={`${compact ? 'text-[6.5px] px-1' : 'text-[7.5px] px-1.5'} py-0.5 rounded font-bold text-white shrink-0 bn-text`}
                  style={{ backgroundColor: palette.accent }}
                >
                  {cleanBadge}
                </span>
              </div>
            </div>
          </>
        );

      /* 2. Split Editorial Quote */
      case 'nr_quote_split_editorial':
        return (
          <div
            className={`relative z-10 flex-1 flex items-stretch ${compact ? '-mx-2 -mt-2' : '-mx-3 -mt-3'} overflow-hidden`}
          >
            <div className="w-[44%] relative shrink-0" style={{ backgroundColor: palette.surface }}>
              <div
                className="absolute inset-0 opacity-35"
                style={{
                  background: `radial-gradient(circle at 45% 38%, ${palette.accent}, transparent 68%)`,
                }}
              />
              <div
                className="absolute inset-y-0 right-0 w-5"
                style={{
                  background: `linear-gradient(90deg, transparent, ${palette.bg})`,
                }}
              />
            </div>
            <div
              className={`flex-1 min-w-0 flex flex-col justify-between ${compact ? 'p-1.5' : 'p-2.5'}`}
            >
              <div className="text-[7px] font-bold uppercase tracking-wider opacity-70 truncate">
                ELAKALENS · {cleanBadge}
              </div>
              <div className="flex items-start gap-1 my-auto">
                {showHeadlineSideBar && (
                  <span
                    className="w-0.5 self-stretch rounded-full shrink-0"
                    style={{ backgroundColor: palette.accent }}
                  />
                )}
                <div className="min-w-0">
                  <span
                    className={`${compact ? 'text-xs' : 'text-base'} font-serif leading-none block opacity-60`}
                    style={{ color: palette.accent }}
                  >
                    “
                  </span>
                  <div
                    className={`${compact ? 'text-[9px]' : 'text-[10.5px]'} font-bold leading-snug line-clamp-3 bn-text`}
                    style={{ fontFamily: `'${headlineFont}', sans-serif` }}
                  >
                    {titlePreview}
                  </div>
                </div>
              </div>
              <div className="text-[7.5px] opacity-75 truncate bn-text">
                {sampleSubhead || preset.footerCta}
              </div>
            </div>
          </div>
        );

      /* 3. Data Table Brief */
      case 'nr_data_table_brief':
        return (
          <div className="relative z-10 flex-1 flex flex-col justify-between gap-1">
            <div className="flex items-start justify-between gap-1.5">
              <div className="min-w-0 flex-1 flex items-start gap-1">
                {showHeadlineSideBar && (
                  <span
                    className="w-1 h-5 rounded-full shrink-0 mt-0.5"
                    style={{ backgroundColor: palette.accent }}
                  />
                )}
                <div className="min-w-0">
                  <div className="text-[7px] font-bold uppercase tracking-wide opacity-75 truncate bn-text">
                    {cleanBadge}
                  </div>
                  <div
                    className={`${compact ? 'text-[9px]' : 'text-[10.5px]'} font-bold leading-tight line-clamp-2 bn-text`}
                    style={{ fontFamily: `'${headlineFont}', sans-serif` }}
                  >
                    {titlePreview}
                  </div>
                </div>
              </div>
              <div
                className={`${compact ? 'w-8 h-7' : 'w-11 h-9'} rounded border shrink-0`}
                style={{
                  backgroundColor: palette.surface,
                  borderColor: `${palette.accent}55`,
                }}
              />
            </div>

            <div
              className="rounded border overflow-hidden divide-y"
              style={{
                backgroundColor: isLightBg ? '#FFFFFF' : palette.surface,
                borderColor: `${palette.text}22`,
              }}
            >
              {rows.slice(0, compact ? 2 : 3).map((row, idx) => (
                <div
                  key={idx}
                  className={`flex items-center justify-between gap-1 ${compact ? 'px-1.5 py-0.5 text-[7px]' : 'px-2 py-1 text-[8px]'}`}
                  style={{
                    borderColor: `${palette.text}14`,
                    backgroundColor: idx % 2 === 1 ? `${palette.text}08` : 'transparent',
                  }}
                >
                  <span className="opacity-70 truncate bn-text">{row.label}</span>
                  <span
                    className="font-bold truncate tabular-nums bn-text"
                    style={{
                      color:
                        idx === rows.slice(0, compact ? 2 : 3).length - 1
                          ? palette.accent
                          : palette.text,
                    }}
                  >
                    {row.value}
                  </span>
                </div>
              ))}
            </div>
          </div>
        );

      /* 4. Sports Scoreboard Card */
      case 'nr_sports_scoreboard_card':
        return (
          <div className="relative z-10 flex-1 flex flex-col justify-between gap-1.5">
            <div
              className={`${compact ? 'h-9' : 'h-14'} rounded-md relative overflow-hidden flex items-end p-1.5`}
              style={{ backgroundColor: palette.surface }}
            >
              <div
                className="absolute inset-x-0 bottom-0 h-3"
                style={{
                  backgroundColor: palette.accent,
                  clipPath: 'polygon(0 55%, 100% 0, 100% 100%, 0% 100%)',
                }}
              />
              <span
                className="relative z-10 text-[7px] font-bold px-1 py-0.5 rounded text-white bn-text"
                style={{ backgroundColor: 'rgba(15,17,20,0.72)' }}
              >
                {cleanBadge}
              </span>
            </div>

            <div
              className={`${compact ? 'text-[9px]' : 'text-[10.5px]'} font-bold leading-tight truncate bn-text`}
              style={{ fontFamily: `'${headlineFont}', sans-serif` }}
            >
              {titlePreview}
            </div>

            <div className="grid grid-cols-3 gap-1">
              {rows.map((row, idx) => (
                <div
                  key={idx}
                  className="rounded border overflow-hidden text-center"
                  style={{
                    backgroundColor: isLightBg ? '#FFFFFF' : palette.surface,
                    borderColor: `${palette.accent}55`,
                  }}
                >
                  <div className="h-[2px] w-full" style={{ backgroundColor: palette.accent }} />
                  <div className={`${compact ? 'px-0.5 py-0.5' : 'px-1 py-1'}`}>
                    <div className="text-[6.5px] opacity-70 truncate bn-text">{row.label}</div>
                    <div className="text-[7.5px] font-extrabold truncate tabular-nums bn-text">
                      {row.value}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );

      /* 5. Breaking Broadcast Ticker & Classic Breaking Ticker/Wire */
      case 'nr_breaking_broadcast_ticker':
      case 'breaking_ticker_card':
      case 'breaking_wire':
      case 'live_breaking_bullet':
      case 'dark_bbc_breaking':
        return (
          <div
            className={`relative z-10 flex-1 flex flex-col justify-between ${compact ? '-mx-2 -mt-2' : '-mx-3 -mt-3'}`}
          >
            <div
              className="px-2 py-1 flex items-center justify-between text-[7.5px] font-extrabold text-white"
              style={{ backgroundColor: '#12151B' }}
            >
              <span
                className="px-1.5 py-0.5 rounded-sm bn-text"
                style={{ backgroundColor: palette.accent }}
              >
                {cleanBadge}
              </span>
              <span className="font-mono text-[#FACC15]">
                {preset.sampleTimeText || (baseRendererId === 'dark_bbc_breaking' ? 'BREAKING' : 'LIVE')}
              </span>
            </div>

            <div
              className="mx-1.5 my-1 flex-1 rounded border flex items-end p-1.5 relative overflow-hidden"
              style={{
                backgroundColor: palette.surface,
                borderColor: `${palette.accent}66`,
              }}
            >
              <div
                className="w-full rounded px-1.5 py-1 flex items-center gap-1"
                style={{
                  backgroundColor: isLightBg ? '#FFFFFFEE' : '#13171FEE',
                  borderLeft: `3px solid ${palette.accent}`,
                }}
              >
                <span
                  className={`${compact ? 'text-[8.5px]' : 'text-[10px]'} font-bold leading-tight line-clamp-2 bn-text`}
                  style={{ fontFamily: `'${headlineFont}', sans-serif` }}
                >
                  {titlePreview}
                </span>
              </div>
            </div>

            {baseRendererId === 'dark_bbc_breaking' ? (
              <div className="px-2 pb-0.5 flex items-center gap-1.5">
                <span
                  className="px-1.5 py-0.5 rounded-full text-[6.5px] font-bold text-white"
                  style={{ backgroundColor: palette.accent }}
                >
                  LIVE
                </span>
                <span
                  className="px-1.5 py-0.5 rounded-full text-[6.5px] font-bold text-white truncate bn-text"
                  style={{ backgroundColor: palette.accent }}
                >
                  {preset.footerCta}
                </span>
              </div>
            ) : (
              <div
                className="px-2 py-0.5 flex items-center justify-between text-[7px] font-bold text-white"
                style={{ backgroundColor: palette.accent }}
              >
                <span className="truncate">ELAKALENS WIRE</span>
                <span className="truncate opacity-90 bn-text">{preset.footerCta}</span>
              </div>
            )}
          </div>
        );

      /* 6. Top Headline + Framed Photo (Newsroom + Classic + Pro variants) */
      case 'nr_top_headline_framed':
      case 'headline_desk':
      case 'good_news_marker':
      case 'bdexpress_quote_fade':
        return (
          <div className="relative z-10 flex-1 flex flex-col justify-between gap-1.5">
            <div className="flex items-center justify-between text-[7.5px]">
              <span className="font-bold uppercase tracking-wider opacity-75">ELAKALENS</span>
              <span
                className={`font-bold bn-text ${
                  baseRendererId === 'good_news_marker' || baseRendererId === 'bdexpress_quote_fade'
                    ? 'px-1.5 py-0.5 rounded text-white'
                    : ''
                }`}
                style={
                  baseRendererId === 'good_news_marker' || baseRendererId === 'bdexpress_quote_fade'
                    ? { backgroundColor: palette.accent }
                    : { color: palette.accent }
                }
              >
                {cleanBadge}
              </span>
            </div>

            <div className="flex items-start gap-1">
              {showHeadlineSideBar && (
                <span
                  className="w-1 h-5 rounded-full shrink-0 mt-0.5"
                  style={{ backgroundColor: palette.accent }}
                />
              )}
              <div
                className={`${compact ? 'text-[9.5px]' : 'text-[11px]'} font-bold leading-snug line-clamp-2 bn-text ${
                  baseRendererId === 'nr_top_headline_framed' ? 'text-center flex-1' : 'flex-1'
                }`}
                style={{ fontFamily: `'${headlineFont}', sans-serif` }}
              >
                {baseRendererId === 'good_news_marker' && (
                  <span
                    className="inline-block w-3 h-2 rounded-sm mr-1 align-middle"
                    style={{ backgroundColor: palette.highlight }}
                  />
                )}
                {titlePreview}
              </div>
            </div>

            <div
              className="flex-1 rounded-md border-2 relative overflow-hidden"
              style={{
                backgroundColor: palette.surface,
                borderColor: `${palette.accent}88`,
              }}
            >
              <div
                className="absolute inset-0 opacity-25"
                style={{
                  background: `linear-gradient(135deg, ${palette.accent}, transparent 70%)`,
                }}
              />
            </div>
          </div>
        );

      /* 7. Seam Overlap / Portal / Emblem / Mid-Band / Angled Cards */
      case 'nr_seam_overlap_card':
      case 'shadhinjanapad_portal':
      case 'protifolon_center_emblem':
      case 'world_map_breaking':
      case 'center_badge_pill_card':
      case 'seam_logo_overlap':
      case 'mid_band_broadsheet':
      case 'break_news_ribbon_box':
        return (
          <div className="relative z-10 flex-1 flex flex-col justify-between">
            {baseRendererId === 'shadhinjanapad_portal' && (
              <div className="flex justify-center mb-1">
                <span
                  className="px-2 py-0.5 rounded-full text-[6.5px] font-bold border bn-text"
                  style={{ borderColor: `${palette.accent}66`, color: palette.accent }}
                >
                  🔍 {cleanBadge}
                </span>
              </div>
            )}
            <div
              className={`${baseRendererId === 'shadhinjanapad_portal' ? 'h-[44%]' : 'h-[52%]'} rounded-md relative border border-black/10`}
              style={{ backgroundColor: palette.surface }}
            >
              {baseRendererId === 'mid_band_broadsheet' ? (
                <div
                  className="absolute inset-x-0 -bottom-2 h-3.5 flex items-center justify-center text-[6.5px] font-bold text-white bn-text"
                  style={{ backgroundColor: palette.accent }}
                >
                  {cleanBadge}
                </div>
              ) : baseRendererId === 'seam_logo_overlap' ? (
                <div
                  className="absolute left-2 -bottom-2 px-2 py-0.5 rounded text-[6.5px] font-extrabold text-white shadow bn-text"
                  style={{ backgroundColor: palette.accent }}
                >
                  ELAKALENS
                </div>
              ) : baseRendererId === 'break_news_ribbon_box' ? (
                <div
                  className="absolute inset-x-2 -bottom-2 py-0.5 text-center text-[6.5px] font-extrabold text-white -skew-x-6 shadow bn-text"
                  style={{ backgroundColor: palette.accent }}
                >
                  {cleanBadge}
                </div>
              ) : (
                <div
                  className="absolute left-1/2 -bottom-2 -translate-x-1/2 px-2 py-0.5 rounded-full text-[7px] font-extrabold text-white shadow whitespace-nowrap bn-text"
                  style={{ backgroundColor: palette.accent }}
                >
                  {cleanBadge}
                </div>
              )}
            </div>

            <div className="pt-2.5 text-center space-y-0.5">
              <div
                className={`${compact ? 'text-[9px]' : 'text-[10.5px]'} font-bold leading-snug line-clamp-2 bn-text`}
                style={{ fontFamily: `'${headlineFont}', sans-serif` }}
              >
                {titlePreview}
              </div>
              {!compact && (
                <div className="text-[7.5px] opacity-65 truncate bn-text">
                  {sampleSubhead || preset.footerCta}
                </div>
              )}
            </div>
          </div>
        );

      /* 8. Atmospheric Fullbleed / Magazine Split / Poster Overlays */
      case 'nr_atmospheric_fullbleed':
      case 'magazine_split':
      case 'defense_sky_poster':
      case 'news_update_poster':
      case 'lower_third_signal':
        return (
          <div
            className="relative z-10 flex-1 rounded-md overflow-hidden p-2 flex flex-col justify-between"
            style={{
              background: `linear-gradient(180deg, ${palette.surface} 0%, ${palette.accent}55 45%, #0D1015 100%)`,
            }}
          >
            <div className="flex items-center justify-between text-[7px] text-white/85">
              <span className="font-extrabold tracking-wider">ELAKALENS</span>
              <span
                className="px-1.5 py-0.5 rounded font-bold text-white bn-text"
                style={{ backgroundColor: palette.accent }}
              >
                {cleanBadge}
              </span>
            </div>

            {baseRendererId === 'defense_sky_poster' && (
              <div className="my-auto flex justify-end">
                <span
                  className="w-6 h-6 rounded-full border-2 border-white/70 opacity-85"
                  style={{ backgroundColor: palette.highlight }}
                />
              </div>
            )}

            <div className="flex items-start gap-1.5">
              {(showHeadlineSideBar || baseRendererId === 'lower_third_signal') && (
                <span
                  className="w-1 h-6 rounded-full shrink-0 mt-0.5"
                  style={{ backgroundColor: palette.highlight }}
                />
              )}
              <div
                className={`${compact ? 'text-[9.5px]' : 'text-[11px]'} font-bold leading-snug text-white line-clamp-2 bn-text`}
                style={{ fontFamily: `'${headlineFont}', sans-serif` }}
              >
                {titlePreview}
              </div>
            </div>
          </div>
        );

      /* 9. Split Interview / Side Column */
      case 'nr_split_interview_faceoff':
      case 'side_column':
        return (
          <div
            className="relative z-10 flex-1 flex items-stretch gap-0 rounded overflow-hidden border"
            style={{ borderColor: `${palette.text}18` }}
          >
            <div className="w-1/2 relative" style={{ backgroundColor: palette.surface }}>
              <div
                className="absolute inset-0 opacity-30"
                style={{ background: `linear-gradient(180deg, transparent 55%, #0B0D11 100%)` }}
              />
            </div>
            <div className="w-[3px] relative shrink-0" style={{ backgroundColor: palette.accent }}>
              <span
                className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-2.5 h-2.5 rotate-45 border"
                style={{ backgroundColor: palette.bg, borderColor: palette.accent }}
              />
            </div>
            <div className={`flex-1 min-w-0 flex flex-col justify-between ${compact ? 'p-1.5' : 'p-2'}`}>
              <span className="text-[7px] font-bold truncate bn-text" style={{ color: palette.accent }}>
                {cleanBadge}
              </span>
              <div
                className={`${compact ? 'text-[8.5px]' : 'text-[10px]'} font-bold leading-snug line-clamp-3 bn-text`}
                style={{ fontFamily: `'${headlineFont}', sans-serif` }}
              >
                {titlePreview}
              </div>
              <span className="text-[7px] opacity-65 truncate bn-text">
                {sampleSubhead || preset.footerCta}
              </span>
            </div>
          </div>
        );

      /* 10. Broadsheet Newspaper & Print Editorial */
      case 'nr_broadsheet_newspaper':
      case 'broadsheet_front':
      case 'print_editorial':
      case 'masthead_frame':
      case 'campus_portal_frame':
      case 'crimson_world_deck':
      case 'sorboshesh_globe_frame':
      case 'sorboshesh_frame':
        return (
          <div className="relative z-10 flex-1 flex flex-col justify-between gap-1">
            <div
              className="pb-1 border-b-2 flex items-center justify-between"
              style={{ borderColor: baseRendererId === 'crimson_world_deck' ? palette.accent : palette.text }}
            >
              <span className="text-[7.5px] font-black tracking-widest uppercase">ELAKALENS</span>
              <span className="text-[7px] font-bold bn-text" style={{ color: palette.accent }}>
                {cleanBadge}
              </span>
            </div>

            {(baseRendererId === 'nr_broadsheet_newspaper' || baseRendererId === 'broadsheet_front') ? (
              <>
                <div
                  className={`${compact ? 'text-[9.5px]' : 'text-[11px]'} font-extrabold leading-tight line-clamp-2 bn-text`}
                  style={{ fontFamily: `'${headlineFont}', sans-serif` }}
                >
                  {titlePreview}
                </div>
                <div
                  className="flex-1 rounded-sm border relative overflow-hidden"
                  style={{ backgroundColor: palette.surface, borderColor: `${palette.text}33` }}
                >
                  <div
                    className="absolute inset-x-0 bottom-0 h-2 opacity-20"
                    style={{ backgroundColor: palette.text }}
                  />
                </div>
              </>
            ) : (
              <>
                <div
                  className="flex-1 rounded-sm border-2 relative overflow-hidden"
                  style={{
                    backgroundColor: palette.surface,
                    borderColor:
                      baseRendererId === 'crimson_world_deck' || baseRendererId === 'sorboshesh_frame'
                        ? palette.accent
                        : `${palette.text}28`,
                  }}
                >
                  {(baseRendererId === 'sorboshesh_globe_frame' || baseRendererId === 'sorboshesh_frame') && (
                    <span
                      className="absolute bottom-0 left-1/2 -translate-x-1/2 px-2 py-0.5 text-[6px] font-bold text-white rounded-t"
                      style={{ backgroundColor: palette.accent }}
                    >
                      GLOBE
                    </span>
                  )}
                </div>
                <div
                  className={`${compact ? 'text-[9px]' : 'text-[10.5px]'} font-extrabold leading-tight line-clamp-2 bn-text`}
                  style={{ fontFamily: `'${headlineFont}', sans-serif` }}
                >
                  {titlePreview}
                </div>
              </>
            )}
          </div>
        );

      /* 11. Video & Reels Frame */
      case 'nr_video_reels_frame':
      case 'video_interview_split':
        return (
          <div className="relative z-10 flex-1 flex flex-col justify-between gap-1">
            <div
              className="flex-1 rounded-md border relative overflow-hidden flex items-center justify-center"
              style={{ backgroundColor: palette.surface, borderColor: palette.accent }}
            >
              <span
                className="absolute top-1 left-1.5 text-[6.5px] font-black px-1 rounded text-white"
                style={{ backgroundColor: palette.accent }}
              >
                ● REC
              </span>
              <div
                className={`${compact ? 'w-6 h-6' : 'w-8 h-8'} rounded-full flex items-center justify-center border border-white/80 shadow`}
                style={{ backgroundColor: 'rgba(15, 17, 20, 0.78)' }}
              >
                <span className="text-[9px] text-white ml-0.5">▶</span>
              </div>
              <div className="absolute inset-x-1.5 bottom-1 h-1 rounded-full bg-black/30 overflow-hidden">
                <div className="w-2/5 h-full" style={{ backgroundColor: palette.accent }} />
              </div>
            </div>
            <div
              className={`${compact ? 'text-[8.5px]' : 'text-[10px]'} font-bold leading-tight truncate bn-text`}
              style={{ fontFamily: `'${headlineFont}', sans-serif` }}
            >
              {titlePreview}
            </div>
          </div>
        );

      /* 12. Ornamental Literature / Quote Column */
      case 'nr_ornamental_literature':
      case 'quote_column':
        return (
          <div
            className={`relative z-10 flex-1 rounded border-2 ${compact ? 'p-1.5' : 'p-2.5'} flex flex-col items-center justify-center text-center gap-1`}
            style={{
              borderColor: palette.accent,
              backgroundColor: palette.surface,
            }}
          >
            <span className="text-[8px] font-bold tracking-widest" style={{ color: palette.accent }}>
              {baseRendererId === 'quote_column' ? '❝ ❞' : '✦ ❖ ✦'}
            </span>
            <div
              className={`${compact ? 'text-[9px]' : 'text-[10.5px]'} font-bold leading-snug line-clamp-2 bn-text`}
              style={{ fontFamily: `'${headlineFont}', sans-serif` }}
            >
              {titlePreview}
            </div>
            <div
              className="h-[1.5px] w-10 rounded-full opacity-75"
              style={{ backgroundColor: palette.accent }}
            />
            {!compact && (
              <span className="text-[7.5px] opacity-75 truncate max-w-full bn-text">
                {sampleSubhead || cleanBadge}
              </span>
            )}
          </div>
        );

      /* 13. Pro Circle Quotes & Inset Circle Overlays */
      case 'news24_circle_quote':
      case 'quote_portrait_card':
      case 'alap_quote_portrait':
      case 'red_top_inset_quote':
      case 'inset_circle_overlay':
        return (
          <div className="relative z-10 flex-1 flex flex-col items-center justify-between gap-1 text-center">
            {baseRendererId === 'alap_quote_portrait' ? (
              <>
                <div
                  className={`${compact ? 'text-[9px]' : 'text-[10.5px]'} font-bold leading-snug line-clamp-2 bn-text`}
                  style={{ fontFamily: `'${headlineFont}', sans-serif`, color: palette.highlight }}
                >
                  {titlePreview}
                </div>
                <span
                  className="px-2 py-0.5 rounded-full text-[6.5px] font-bold text-white bn-text"
                  style={{ backgroundColor: palette.accent }}
                >
                  {cleanBadge}
                </span>
                <div
                  className={`${compact ? 'w-7 h-7' : 'w-10 h-10'} rounded-full border-2`}
                  style={{ backgroundColor: palette.surface, borderColor: palette.accent }}
                />
              </>
            ) : (
              <>
                <div
                  className={`${compact ? 'w-8 h-8' : 'w-12 h-12'} rounded-full border-2 flex items-center justify-center shrink-0`}
                  style={{ backgroundColor: palette.surface, borderColor: palette.accent }}
                >
                  <div
                    className={`${compact ? 'w-4 h-4' : 'w-6 h-6'} rounded-full opacity-70`}
                    style={{ backgroundColor: palette.accent }}
                  />
                </div>
                <div
                  className="w-full rounded border px-1.5 py-1 flex-1 flex items-center justify-center"
                  style={{
                    borderColor: `${palette.accent}77`,
                    backgroundColor: isLightBg ? '#FFFFFFCC' : palette.surface,
                  }}
                >
                  <span
                    className={`${compact ? 'text-[8.5px]' : 'text-[10px]'} font-bold leading-snug line-clamp-2 bn-text`}
                    style={{ fontFamily: `'${headlineFont}', sans-serif` }}
                  >
                    {titlePreview}
                  </span>
                </div>
              </>
            )}
          </div>
        );

      /* 14. Double Tilted Frame */
      case 'double_tilted_frame':
        return (
          <div className="relative z-10 flex-1 flex flex-col justify-between gap-1">
            <div
              className={`${compact ? 'text-[8.5px]' : 'text-[10px]'} font-bold text-center truncate bn-text`}
              style={{ color: palette.accent }}
            >
              {cleanBadge}
            </div>
            <div className="relative flex-1 flex items-center justify-center my-0.5">
              <div
                className="w-[74%] h-[82%] rounded border -rotate-3 shadow-sm"
                style={{ backgroundColor: palette.accent, opacity: 0.45, borderColor: palette.accent }}
              />
              <div
                className="absolute w-[74%] h-[82%] rounded border rotate-2 shadow-sm"
                style={{ backgroundColor: palette.surface, borderColor: palette.text }}
              />
            </div>
            <div
              className={`${compact ? 'text-[9px]' : 'text-[10px]'} font-bold leading-tight text-center line-clamp-2 bn-text`}
              style={{ fontFamily: `'${headlineFont}', sans-serif` }}
            >
              {titlePreview}
            </div>
          </div>
        );

      /* 15. Torn Paper Collage */
      case 'torn_paper_collage':
        return (
          <div className="relative z-10 flex-1 flex flex-col justify-between overflow-hidden rounded">
            <div className="flex-1" style={{ backgroundColor: palette.surface }} />
            <div
              className="px-2 py-1 -my-1 rotate-[-1deg] shadow-sm text-center"
              style={{ backgroundColor: '#FAF7F0', color: '#16181D' }}
            >
              <span
                className="inline-block px-1 rounded text-[7px] font-bold mr-1"
                style={{ backgroundColor: '#FACC15' }}
              >
                {cleanBadge}
              </span>
              <span
                className={`${compact ? 'text-[8.5px]' : 'text-[10px]'} font-bold line-clamp-1 bn-text`}
                style={{ fontFamily: `'${headlineFont}', sans-serif` }}
              >
                {titlePreview}
              </span>
            </div>
            <div className="h-4" style={{ backgroundColor: palette.accent }} />
          </div>
        );

      /* 16. Floating White Card / Floating Sheet */
      case 'floating_white_card':
      case 'floating_sheet':
        return (
          <div
            className="relative z-10 flex-1 rounded-md p-2 flex flex-col justify-end"
            style={{ backgroundColor: palette.surface }}
          >
            <div
              className="rounded-md p-2 shadow-md border text-center space-y-0.5"
              style={{
                backgroundColor: isLightBg ? '#FFFFFF' : palette.bg,
                borderColor: `${palette.accent}55`,
              }}
            >
              <div className="text-[7px] font-bold bn-text" style={{ color: palette.accent }}>
                {cleanBadge}
              </div>
              <div
                className={`${compact ? 'text-[9px]' : 'text-[10px]'} font-bold leading-snug line-clamp-2 bn-text`}
                style={{ fontFamily: `'${headlineFont}', sans-serif` }}
              >
                {titlePreview}
              </div>
            </div>
          </div>
        );

      /* 17. Left Stripe Editorial & Angled Breaking Deck */
      case 'left_stripe_editorial':
      case 'angled_breaking_deck':
        return (
          <div
            className={`relative z-10 flex-1 flex items-stretch ${compact ? '-mx-2 -mt-2' : '-mx-3 -mt-3'} overflow-hidden`}
          >
            <div className="w-2.5 shrink-0" style={{ backgroundColor: palette.accent }} />
            <div className="flex-1 flex flex-col justify-between p-2 gap-1">
              <div className="flex items-center justify-between text-[7px]">
                <span
                  className="px-1.5 py-0.5 rounded-sm font-bold text-white bn-text"
                  style={{ backgroundColor: palette.accent }}
                >
                  {cleanBadge}
                </span>
                <span className="opacity-70 font-mono">ELAKALENS</span>
              </div>
              <div className="flex-1 rounded-sm" style={{ backgroundColor: palette.surface }} />
              <div
                className={`${compact ? 'text-[9px]' : 'text-[10.5px]'} font-bold leading-tight line-clamp-2 bn-text`}
                style={{ fontFamily: `'${headlineFont}', sans-serif` }}
              >
                {titlePreview}
              </div>
            </div>
          </div>
        );

      /* 18. Polaroid Press, Photo Essay, Minimal Digest, Speaker Quote Banner */
      case 'polaroid_press':
      case 'photo_essay':
      case 'minimal_digest':
      case 'nr_photo_first_split':
        return (
          <div className="relative z-10 flex-1 flex flex-col justify-between gap-1">
            <div
              className="h-[54%] rounded-md relative overflow-hidden border border-black/10"
              style={{ backgroundColor: palette.surface }}
            >
              <div
                className="absolute inset-x-0 top-0 h-5 opacity-60"
                style={{ background: 'linear-gradient(180deg, rgba(10,12,16,0.55), transparent)' }}
              />
              <span className="absolute top-1 left-1.5 text-[7px] font-extrabold tracking-wider text-white">
                ELAKALENS
              </span>
              <span
                className="absolute left-1.5 -bottom-2 px-2 py-0.5 rounded-full text-[7px] font-extrabold text-white shadow whitespace-nowrap bn-text"
                style={{ backgroundColor: palette.accent }}
              >
                {cleanBadge}
              </span>
            </div>

            <div className="pt-2 space-y-0.5">
              <div className="h-[3px] w-8 rounded-full" style={{ backgroundColor: palette.accent }} />
              <div
                className={`${compact ? 'text-[9.5px]' : 'text-[11px]'} font-bold leading-snug line-clamp-2 bn-text`}
                style={{ fontFamily: `'${headlineFont}', sans-serif` }}
              >
                {titlePreview}
              </div>
              {!compact && (
                <div className="text-[7.5px] opacity-65 truncate bn-text">
                  {sampleSubhead || preset.footerCta}
                </div>
              )}
            </div>
          </div>
        );

      case 'nr_magazine_stack':
        return (
          <div
            className="relative z-10 flex-1 rounded-md overflow-hidden p-2 flex flex-col justify-between"
            style={{
              background: `linear-gradient(180deg, ${palette.surface} 0%, ${palette.accent}44 42%, #0D1015 100%)`,
            }}
          >
            <div className="text-center space-y-0.5">
              <div className="text-[7px] font-extrabold tracking-widest text-white/90">ELAKALENS</div>
              <div className="flex justify-center">
                <span
                  className="px-1.5 py-0.5 rounded font-bold text-white text-[7px] bn-text"
                  style={{ backgroundColor: palette.accent }}
                >
                  {cleanBadge}
                </span>
              </div>
            </div>

            <div className="space-y-1">
              <div className="h-[3px] w-7 rounded-full" style={{ backgroundColor: palette.highlight }} />
              <div
                className={`${compact ? 'text-[9.5px]' : 'text-[11px]'} font-bold leading-snug text-white line-clamp-3 bn-text`}
                style={{ fontFamily: `'${headlineFont}', sans-serif` }}
              >
                {titlePreview}
              </div>
            </div>
          </div>
        );

      case 'nr_kicker_lead':
        return (
          <div className="relative z-10 flex-1 flex flex-col justify-between gap-1">
            <div className="flex items-center justify-between text-[7.5px]">
              <span className="font-bold uppercase tracking-wider opacity-75">ELAKALENS</span>
              <span className="font-bold opacity-70">আজ</span>
            </div>

            <div className="space-y-1">
              <span className="text-[7.5px] font-extrabold uppercase tracking-widest bn-text" style={{ color: palette.accent }}>
                {cleanBadge}
              </span>
              <div className="h-[2.5px] w-7 rounded-full" style={{ backgroundColor: palette.accent }} />
              <div
                className={`${compact ? 'text-[10px]' : 'text-[12px]'} font-bold leading-snug line-clamp-2 bn-text`}
                style={{ fontFamily: `'${headlineFont}', sans-serif` }}
              >
                {titlePreview}
              </div>
            </div>

            <div
              className="flex-1 rounded-sm border relative overflow-hidden"
              style={{
                backgroundColor: palette.surface,
                borderColor: `${palette.text}33`,
                boxShadow: `4px 4px 0 ${palette.accent}`,
              }}
            />
          </div>
        );

      case 'speaker_quote_banner':
      default:
        return (
          <div
            className={`relative z-10 flex-1 flex flex-col justify-between gap-1 ${
              baseRendererId === 'polaroid_press' ? 'p-1.5 border rounded bg-white/90 text-[#16181D]' : ''
            }`}
          >
            <div
              className="flex-1 rounded-sm border relative overflow-hidden"
              style={{ backgroundColor: palette.surface, borderColor: `${palette.text}20` }}
            >
              <span
                className="absolute top-1 left-1 px-1.5 py-0.5 rounded text-[6.5px] font-bold text-white bn-text"
                style={{ backgroundColor: palette.accent }}
              >
                {cleanBadge}
              </span>
            </div>
            <div
              className={`${compact ? 'text-[9px]' : 'text-[10px]'} font-bold leading-snug line-clamp-2 bn-text`}
              style={{ fontFamily: `'${headlineFont}', sans-serif` }}
            >
              {titlePreview}
            </div>
          </div>
        );
    }
  };

  return (
    <div
      className={`relative w-full ${heightCls} rounded-lg overflow-hidden border border-black/10 dark:border-white/10 select-none flex flex-col justify-between`}
      style={{ backgroundColor: palette.bg, color: palette.text }}
    >
      {showTopBorder &&
        baseRendererId !== 'nr_breaking_broadcast_ticker' &&
        baseRendererId !== 'breaking_ticker_card' && (
          <div
            className="absolute top-0 inset-x-0 h-[3px] z-20"
            style={{ backgroundColor: palette.accent }}
          />
        )}

      {showCornerFrame && (
        <MiniCornerMarks styleType={cornerFrameStyle} color={palette.accent} compact={compact} />
      )}

      {preset.designVariant ? renderRedoBody() : renderBody()}

      {preset.designVariant ? (
        /* Advertisement bar (all 12 redo designs): cream field — warm dark
           on batch-1 dark cards — dashed ad frame, 'বিজ্ঞাপন' label; reads
           as paid space at the bottom, not house branding. */
        <div
          className="relative z-10 mt-1.5 flex items-center gap-1.5 px-2 py-1.5 -mx-3 -mb-3"
          style={{
            backgroundColor: darkAdMini ? '#211407' : '#FFF6E0',
            borderTop: `3px solid ${darkAdMini ? '#F59E0B' : '#B45309'}`,
            color: darkAdMini ? '#FFF3D6' : '#2A1D08',
          }}
        >
          <span
            className="pointer-events-none absolute inset-1 border border-dashed"
            style={{ borderColor: darkAdMini ? 'rgba(245,158,11,0.65)' : 'rgba(180,83,9,0.55)' }}
          />
          <span className="relative flex h-4 w-4 shrink-0 items-center justify-center rounded text-[7px] font-black text-white" style={{ backgroundColor: palette.accent }}>
            আ
          </span>
          <span className="relative min-w-0 flex-1">
            <span className="inline-block rounded-full bg-[#B45309] px-1.5 text-[6px] font-black leading-[1.5] text-white bn-text">বিজ্ঞাপন</span>
            <span className="block truncate text-[7.5px] font-extrabold leading-tight bn-text">আপনার প্রতিষ্ঠানের বিজ্ঞাপন দিন</span>
          </span>
          <span className="relative shrink-0 rounded-full px-1.5 py-0.5 text-[6px] font-black text-white" style={{ backgroundColor: palette.accent }}>
            017XX-XXXXXX
          </span>
        </div>
      ) : (
      <>
      {/* Quiet Editorial Footer Strip */}
      <div
        className={`relative z-10 pt-1 mt-1 border-t flex items-center justify-between ${compact ? 'text-[6.5px]' : 'text-[8px]'} opacity-85`}
        style={{ borderColor: `${palette.text}20` }}
      >
        <span className="font-mono flex items-center gap-1 truncate">
          elakalens.com
          {showQr && (
            <span
              className="inline-block w-2 h-2 rounded-[1.5px] border shrink-0"
              style={{ borderColor: palette.accent, backgroundColor: `${palette.accent}33` }}
              title="QR"
            />
          )}
          {showSponsor && (
            <span
              className="inline-block w-3 h-1.5 rounded-sm opacity-75 shrink-0"
              style={{ backgroundColor: palette.highlight }}
              title="Sponsor"
            />
          )}
        </span>
        <span
          className="font-semibold truncate max-w-[95px] bn-text"
          style={{ color: palette.accent }}
        >
          {preset.footerCta}
        </span>
      </div>
      </>
      )}
    </div>
  );
};
