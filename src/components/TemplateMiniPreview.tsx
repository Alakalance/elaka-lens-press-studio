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
  const titlePreview = (sampleHeadline || preset.nameBn).replace(/\*/g, '');
  const rows = (sampleInfoRows && sampleInfoRows.length ? sampleInfoRows : DEFAULT_SAMPLE_ROWS).slice(
    0,
    3
  );
  const heightCls = compact ? 'h-28 p-2' : 'h-44 p-3';
  const cleanBadge = badgeText.replace(/^[●❝▶⚡🔴✦\s]+/, '').trim() || badgeText;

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

      {renderBody()}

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
    </div>
  );
};
