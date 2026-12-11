import React, { useState } from 'react';
import { CUSTOM_LAYOUT_BOXES } from '../constants/library';
import { CustomBoxThumbIcon } from './StudioIcons';
import type {
  CtaBoxStyle,
  CustomPhotoLayout,
  LogoPos,
  PosMode,
  StudioState,
} from '../types/studio';

interface TabLayoutProps {
  state: StudioState;
  onSetDragMode: (enabled: boolean) => void;
  onActivateCustomBuilder: () => void;
  onResetAllCustomPositions: () => void;
  onApplyCustomLayoutBox: (boxId: string) => void;
  onApplySavedPreset: (presetId: string) => void;
  onDeleteSavedPreset: (presetId: string) => void;
  onSaveCustomLayoutPreset: (name: string) => void;
  onSetCustomPhotoLayout: (layout: CustomPhotoLayout) => void;
  onUpdateCustomBuilderField: (patch: Partial<StudioState>) => void;
  onSetLogoPosition: (pos: LogoPos) => void;
  onSetElementPosMode: (el: 'domain' | 'footerCta' | 'qr', mode: PosMode) => void;
  onSetCustomElementXY: (el: 'logo' | 'domain' | 'footerCta' | 'qr', x: number | null, y: number | null) => void;
  onUpdateState: (patch: Partial<StudioState>) => void;
  onUpdateDomainStyle: (patch: {
    domainShowDot?: boolean;
    domainShowBox?: boolean;
    domainFontSize?: number;
  }) => void;
  onUpdateCtaStyle: (patch: {
    footerCtaBoxStyle?: CtaBoxStyle;
    footerCtaFontSize?: number;
    footerCtaShowBox?: boolean;
  }) => void;
}

export const TabLayout: React.FC<TabLayoutProps> = ({
  state,
  onSetDragMode,
  onActivateCustomBuilder,
  onResetAllCustomPositions,
  onApplyCustomLayoutBox,
  onApplySavedPreset,
  onDeleteSavedPreset,
  onSaveCustomLayoutPreset,
  onSetCustomPhotoLayout,
  onUpdateCustomBuilderField,
  onSetLogoPosition,
  onSetElementPosMode,
  onSetCustomElementXY,
  onUpdateState,
  onUpdateDomainStyle,
  onUpdateCtaStyle,
}) => {
  const [presetName, setPresetName] = useState('');
  const userCustomPresets = (state.savedPresets || []).filter((p) => p.isCustomBox);
  const totalBoxes = CUSTOM_LAYOUT_BOXES.length + userCustomPresets.length;

  return (
    <div className="space-y-4">
      {/* 3A. INTERACTIVE DRAG MODE & CUSTOM CARD BUILDER */}
      <section className="rounded-2xl bg-panel border border-[#00B8FF]/45 p-4 sm:p-5 space-y-3.5">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="flex items-center gap-2 text-sm font-bold text-[#7DD3FC] bn-text">
              <svg
                className="w-4 h-4"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <polyline points="5 9 2 12 5 15" />
                <polyline points="9 5 12 2 15 5" />
                <polyline points="15 19 12 22 9 19" />
                <polyline points="19 9 22 12 19 15" />
                <line x1="2" y1="12" x2="22" y2="12" />
                <line x1="12" y1="2" x2="12" y2="22" />
              </svg>
              <span>ড্র্যাগ মোড ও কাস্টম ডিজাইন</span>
            </h2>
            <p className="text-xs text-inkMuted mt-1 bn-text">
              ড্র্যাগ মোড চালু করলে ডানপাশের কার্ডেই যেকোনো এলিমেন্ট টেনে সরানো যাবে
            </p>
          </div>
          <label className="relative inline-flex items-center cursor-pointer shrink-0">
            <input
              type="checkbox"
              checked={state.dragMode}
              onChange={(e) => onSetDragMode(e.target.checked)}
              className="sr-only peer"
            />
            <div className="w-11 h-6 bg-[#2E323A] rounded-full peer peer-checked:after:translate-x-5 after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-[#F1F0EC] after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#00B8FF]" />
          </label>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={onActivateCustomBuilder}
            className="py-2.5 px-3 rounded-xl bg-[#16181D] hover:bg-[#242830] text-[#F7F5F0] dark:bg-[#F1EFEA] dark:hover:bg-white dark:text-[#141619] text-xs sm:text-[13px] font-bold transition cursor-pointer bn-text"
          >
            ✦ কাস্টম বিল্ডার চালু
          </button>
          <button
            type="button"
            onClick={onResetAllCustomPositions}
            className="py-2.5 px-3 rounded-xl bg-elevated hover:bg-hairline/70 text-inkLight border border-hairline text-xs sm:text-[13px] font-medium transition cursor-pointer bn-text"
          >
            ↺ সব পজিশন রিসেট
          </button>
        </div>

        {/* Box-Style Custom Layout Options & Save New Preset */}
        <div className="pt-3 border-t border-hairline space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="flex items-center gap-1.5 text-xs sm:text-[13px] font-bold text-inkLight bn-text">
              <svg
                className="w-4 h-4 text-[#00B8FF]"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <rect x="3" y="3" width="7" height="7" rx="1" />
                <rect x="14" y="3" width="7" height="7" rx="1" />
                <rect x="14" y="14" width="7" height="7" rx="1" />
                <rect x="3" y="14" width="7" height="7" rx="1" />
              </svg>
              <span>কাস্টম লেআউট অপশন (বক্স স্টাইল)</span>
            </span>
            <span className="text-[11px] px-2 py-0.5 rounded-md bg-desk border border-hairline text-[#8CE6B8] font-medium bn-text">
              {totalBoxes}টি বক্স অপশন
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2 max-h-[300px] overflow-y-auto pr-1">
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

            {userCustomPresets.map((pr) => {
              const active = state.activePresetId === pr.id;
              return (
                <div
                  key={pr.id}
                  className={`flex items-center justify-between gap-1.5 p-2.5 rounded-xl border transition ${
                    active
                      ? 'border-[#34B37A] bg-elevated'
                      : 'border-hairline bg-desk hover:bg-elevated/70'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => onApplySavedPreset(pr.id)}
                    className="flex items-start gap-2 text-left min-w-0 flex-1 cursor-pointer"
                  >
                    <svg
                      className="w-7 h-6 shrink-0 text-[#34B37A] mt-0.5"
                      viewBox="0 0 28 24"
                      fill="none"
                    >
                      <rect
                        x="1.5"
                        y="1.5"
                        width="25"
                        height="21"
                        rx="3"
                        stroke="currentColor"
                        strokeWidth="1.6"
                      />
                      <polygon
                        points="14,5 16.2,9.5 21,10.2 17.5,13.6 18.3,18.4 14,16.1 9.7,18.4 10.5,13.6 7,10.2 11.8,9.5"
                        fill="currentColor"
                        fillOpacity="0.45"
                      />
                    </svg>
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-bold text-[#8CE6B8] truncate bn-text">
                        {pr.name}
                      </div>
                      <div className="text-[10px] text-inkMuted bn-text">সেভ করা প্রিসেট</div>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteSavedPreset(pr.id)}
                    title="মুছুন"
                    className="p-1 rounded-lg text-xs text-inkMuted hover:text-[#FCA5A5] cursor-pointer"
                  >
                    ✕
                  </button>
                </div>
              );
            })}
          </div>

          <div className="rounded-xl bg-desk border border-[#34B37A]/40 p-3 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#8CE6B8] bn-text">
                + নতুন প্রিসেট হিসেবে সেভ করুন
              </span>
              <span className="text-[11px] text-inkMuted bn-text">উপরে বক্স হিসেবে যুক্ত হবে</span>
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={presetName}
                onChange={(e) => setPresetName(e.target.value)}
                placeholder="নতুন প্রিসেটের নাম লিখুন (যেমন: স্পোর্টস কার্ড)"
                className="flex-1 rounded-xl bg-panel border border-hairline px-3 py-2 text-xs sm:text-[13px] text-inkLight outline-none focus:border-[#34B37A] bn-text"
              />
              <button
                type="button"
                onClick={() => {
                  onSaveCustomLayoutPreset(presetName);
                  setPresetName('');
                }}
                className="px-3.5 py-2 rounded-xl bg-[#34B37A] hover:bg-[#2DA16C] text-[#0A1610] text-xs sm:text-[13px] font-bold shrink-0 transition cursor-pointer bn-text"
              >
                সেভ করুন
              </button>
            </div>
          </div>
        </div>

        {/* Custom Card Structure */}
        <div className="pt-3 border-t border-hairline space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs sm:text-[13px] font-bold text-inkLight bn-text">
              কাস্টম কার্ড স্ট্রাকচার
            </span>
            <span className="text-xs px-2 py-0.5 rounded-lg bg-desk border border-hairline text-inkMuted bn-text">
              {state.template === 'custom_builder' ? 'কাস্টম মোড সক্রিয়' : 'প্রিসেট মোড'}
            </span>
          </div>

          <div className="grid grid-cols-5 gap-1.5">
            {(
              [
                { id: 'top', label: 'ওপরে' },
                { id: 'bottom', label: 'নিচে' },
                { id: 'full_bg', label: 'ফুল BG' },
                { id: 'inset', label: 'ইনসেট' },
                { id: 'none', label: 'ছবি ছাড়া' },
              ] as Array<{ id: CustomPhotoLayout; label: string }>
            ).map((pl) => (
              <button
                key={pl.id}
                type="button"
                onClick={() => onSetCustomPhotoLayout(pl.id)}
                className={
                  state.customPhotoLayout === pl.id
                    ? 'flex flex-col items-center gap-1 py-2 rounded-xl border border-[#F1F0EC] bg-elevated text-[11px] font-semibold text-inkLight cursor-pointer bn-text'
                    : 'flex flex-col items-center gap-1 py-2 rounded-xl border border-hairline bg-desk text-[11px] text-inkMuted cursor-pointer bn-text'
                }
              >
                {pl.id === 'top' && (
                  <svg className="w-4 h-4" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4">
                    <rect x="2" y="2" width="12" height="12" rx="1.5" />
                    <rect x="2" y="2" width="12" height="6" fill="currentColor" opacity="0.5" />
                  </svg>
                )}
                {pl.id === 'bottom' && (
                  <svg className="w-4 h-4" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4">
                    <rect x="2" y="2" width="12" height="12" rx="1.5" />
                    <rect x="2" y="8" width="12" height="6" fill="currentColor" opacity="0.5" />
                  </svg>
                )}
                {pl.id === 'full_bg' && (
                  <svg className="w-4 h-4" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4">
                    <rect x="2" y="2" width="12" height="12" rx="1.5" fill="currentColor" opacity="0.45" />
                  </svg>
                )}
                {pl.id === 'inset' && (
                  <svg className="w-4 h-4" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4">
                    <rect x="2" y="2" width="12" height="12" rx="1.5" />
                    <rect x="4" y="4" width="8" height="5" rx="1" fill="currentColor" opacity="0.5" />
                  </svg>
                )}
                {pl.id === 'none' && (
                  <svg className="w-4 h-4" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4">
                    <rect x="2" y="2" width="12" height="12" rx="1.5" />
                    <line x1="4.5" y1="6" x2="11.5" y2="6" />
                    <line x1="4.5" y1="10" x2="9.5" y2="10" />
                  </svg>
                )}
                <span>{pl.label}</span>
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div className="bg-desk border border-hairline rounded-xl p-3">
              <div className="flex justify-between text-xs text-inkMuted mb-1.5 bn-text">
                <span>ছবির উচ্চতা</span>
                <span className="font-mono font-semibold text-inkLight">
                  {state.customPhotoHeightPct}%
                </span>
              </div>
              <input
                type="range"
                min={25}
                max={82}
                value={state.customPhotoHeightPct}
                onChange={(e) =>
                  onUpdateCustomBuilderField({ customPhotoHeightPct: Number(e.target.value) })
                }
                className="w-full cursor-pointer"
              />
            </div>
            <div className="bg-desk border border-hairline rounded-xl p-3">
              <div className="flex justify-between text-xs text-inkMuted mb-1.5 bn-text">
                <span>ছবির রাউন্ড</span>
                <span className="font-mono font-semibold text-inkLight">
                  {state.customPhotoRadius}px
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={40}
                value={state.customPhotoRadius}
                onChange={(e) =>
                  onUpdateCustomBuilderField({ customPhotoRadius: Number(e.target.value) })
                }
                className="w-full cursor-pointer"
              />
            </div>
            <div className="bg-desk border border-hairline rounded-xl p-3">
              <div className="flex justify-between text-xs text-inkMuted mb-1.5 bn-text">
                <span>শিরোনাম Y</span>
                <span className="font-mono font-semibold text-inkLight">
                  {state.headlineOffsetY}px
                </span>
              </div>
              <input
                type="range"
                min={-150}
                max={150}
                value={state.headlineOffsetY}
                onChange={(e) =>
                  onUpdateCustomBuilderField({ headlineOffsetY: Number(e.target.value) })
                }
                className="w-full cursor-pointer"
              />
            </div>
            <div className="bg-desk border border-hairline rounded-xl p-3">
              <div className="flex justify-between text-xs text-inkMuted mb-1.5 bn-text">
                <span>BG ডার্কনেস</span>
                <span className="font-mono font-semibold text-inkLight">
                  {state.customOverlayOpacity}%
                </span>
              </div>
              <input
                type="range"
                min={15}
                max={95}
                value={state.customOverlayOpacity}
                onChange={(e) =>
                  onUpdateCustomBuilderField({ customOverlayOpacity: Number(e.target.value) })
                }
                className="w-full cursor-pointer"
              />
            </div>
          </div>

          <label className="flex items-center justify-between px-3 py-2.5 rounded-xl bg-desk border border-hairline text-xs sm:text-[13px] text-inkLight cursor-pointer bn-text">
            <span>ফুটার ডিভাইডার লাইন দেখান</span>
            <input
              type="checkbox"
              checked={state.showFooterRule}
              onChange={(e) => onUpdateCustomBuilderField({ showFooterRule: e.target.checked })}
              className="w-4 h-4 accent-[#34B37A] cursor-pointer"
            />
          </label>
        </div>
      </section>

      {/* 3B. LOGO CUSTOM POSITION */}
      <section className="rounded-2xl bg-panel border border-hairline p-4 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-xs sm:text-[13px] font-bold text-inkLight bn-text">
            ১. এলাকালেন্স লোগো
          </h3>
          <div className="flex items-center gap-2">
            <select
              value={state.logoPos}
              onChange={(e) => onSetLogoPosition(e.target.value as LogoPos)}
              className="rounded-lg bg-desk border border-hairline px-2.5 py-1.5 text-xs text-inkLight outline-none bn-text"
            >
              <option value="left">অটো (বামে)</option>
              <option value="right">অটো (ডানে)</option>
              <option value="masthead">হেডার বার</option>
              <option value="custom">কাস্টম (X/Y)</option>
            </select>
            <input
              type="checkbox"
              checked={state.showLogo}
              onChange={(e) => onUpdateState({ showLogo: e.target.checked })}
              className="w-4 h-4 accent-[#34B37A] cursor-pointer"
            />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2.5">
          <div className="bg-desk border border-hairline rounded-xl p-3">
            <div className="flex justify-between text-xs text-inkMuted mb-1 bn-text">
              <span>X (বাম-ডান)</span>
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
            <div className="flex justify-between text-xs text-inkMuted mb-1 bn-text">
              <span>Y (উপর-নিচ)</span>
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
      </section>

      {/* 3C. DOMAIN CUSTOM POSITION */}
      <section className="rounded-2xl bg-panel border border-hairline p-4 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-xs sm:text-[13px] font-bold text-inkLight bn-text">
            ২. ওয়েবসাইট লেখা (elakalens.com)
          </h3>
          <div className="flex items-center gap-2">
            <select
              value={state.domainPosMode}
              onChange={(e) => onSetElementPosMode('domain', e.target.value as PosMode)}
              className="rounded-lg bg-desk border border-hairline px-2.5 py-1.5 text-xs text-inkLight outline-none bn-text"
            >
              <option value="auto">অটো (ফুটার)</option>
              <option value="custom">কাস্টম (X/Y)</option>
            </select>
            <input
              type="checkbox"
              checked={state.showDomain}
              onChange={(e) => onUpdateState({ showDomain: e.target.checked })}
              className="w-4 h-4 accent-[#34B37A] cursor-pointer"
            />
          </div>
        </div>
        <div className="flex items-center gap-3 flex-wrap">
          <label className="inline-flex items-center gap-1.5 text-xs text-inkMuted cursor-pointer bn-text">
            <input
              type="checkbox"
              checked={state.domainShowDot}
              onChange={(e) => onUpdateDomainStyle({ domainShowDot: e.target.checked })}
              className="w-3.5 h-3.5 cursor-pointer"
            />
            <span>রঙিন ডট</span>
          </label>
          <label className="inline-flex items-center gap-1.5 text-xs text-inkMuted cursor-pointer bn-text">
            <input
              type="checkbox"
              checked={state.domainShowBox}
              onChange={(e) => onUpdateDomainStyle({ domainShowBox: e.target.checked })}
              className="w-3.5 h-3.5 cursor-pointer"
            />
            <span>বক্স ফ্রেম</span>
          </label>
          <div className="flex items-center gap-1.5 ml-auto">
            <span className="text-xs text-inkMuted bn-text">সাইজ:</span>
            <input
              type="range"
              min={14}
              max={34}
              value={state.domainFontSize}
              onChange={(e) => onUpdateDomainStyle({ domainFontSize: Number(e.target.value) })}
              className="w-16 cursor-pointer"
            />
            <span className="text-xs font-mono font-semibold text-inkLight">
              {state.domainFontSize}px
            </span>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2.5">
          <div className="bg-desk border border-hairline rounded-xl p-3">
            <div className="flex justify-between text-xs text-inkMuted mb-1 bn-text">
              <span>X</span>
              <span className="font-mono font-semibold text-inkLight">{state.domainX}%</span>
            </div>
            <input
              type="range"
              min={2}
              max={90}
              value={state.domainX}
              onChange={(e) => onSetCustomElementXY('domain', Number(e.target.value), null)}
              className="w-full cursor-pointer"
            />
          </div>
          <div className="bg-desk border border-hairline rounded-xl p-3">
            <div className="flex justify-between text-xs text-inkMuted mb-1 bn-text">
              <span>Y</span>
              <span className="font-mono font-semibold text-inkLight">{state.domainY}%</span>
            </div>
            <input
              type="range"
              min={2}
              max={96}
              value={state.domainY}
              onChange={(e) => onSetCustomElementXY('domain', null, Number(e.target.value))}
              className="w-full cursor-pointer"
            />
          </div>
        </div>
      </section>

      {/* 3D. FOOTER CTA CUSTOM POSITION & BOX */}
      <section className="rounded-2xl bg-panel border border-hairline p-4 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-xs sm:text-[13px] font-bold text-inkLight bn-text">
            ৩. বিস্তারিত কমেন্টে ও বক্স
          </h3>
          <div className="flex items-center gap-2">
            <select
              value={state.footerCtaPosMode}
              onChange={(e) => onSetElementPosMode('footerCta', e.target.value as PosMode)}
              className="rounded-lg bg-desk border border-hairline px-2.5 py-1.5 text-xs text-inkLight outline-none bn-text"
            >
              <option value="auto">অটো (ফুটার)</option>
              <option value="custom">কাস্টম (X/Y)</option>
            </select>
            <input
              type="checkbox"
              checked={state.showFooterCta}
              onChange={(e) => onUpdateState({ showFooterCta: e.target.checked })}
              className="w-4 h-4 accent-[#34B37A] cursor-pointer"
            />
          </div>
        </div>
        <div className="flex items-center gap-2.5 flex-wrap">
          <label className="inline-flex items-center gap-1.5 text-xs text-inkLight cursor-pointer bn-text">
            <input
              type="checkbox"
              checked={state.footerCtaShowBox}
              onChange={(e) => onUpdateCtaStyle({ footerCtaShowBox: e.target.checked })}
              className="w-3.5 h-3.5 accent-[#34B37A] cursor-pointer"
            />
            <span>বক্স রাখুন</span>
          </label>
          <select
            value={state.footerCtaBoxStyle}
            onChange={(e) =>
              onUpdateCtaStyle({ footerCtaBoxStyle: e.target.value as CtaBoxStyle })
            }
            className="rounded-lg bg-desk border border-hairline px-2 py-1 text-xs text-inkLight outline-none bn-text"
          >
            <option value="subtle">সফট বক্স</option>
            <option value="solid">সলিড রঙ</option>
            <option value="outline">আউটলাইন</option>
          </select>
          <div className="flex items-center gap-1.5 ml-auto">
            <input
              type="range"
              min={14}
              max={32}
              value={state.footerCtaFontSize}
              onChange={(e) =>
                onUpdateCtaStyle({ footerCtaFontSize: Number(e.target.value) })
              }
              className="w-16 cursor-pointer"
            />
            <span className="text-xs font-mono font-semibold text-inkLight">
              {state.footerCtaFontSize}px
            </span>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2.5">
          <div className="bg-desk border border-hairline rounded-xl p-3">
            <div className="flex justify-between text-xs text-inkMuted mb-1 bn-text">
              <span>X</span>
              <span className="font-mono font-semibold text-inkLight">{state.footerCtaX}%</span>
            </div>
            <input
              type="range"
              min={5}
              max={95}
              value={state.footerCtaX}
              onChange={(e) => onSetCustomElementXY('footerCta', Number(e.target.value), null)}
              className="w-full cursor-pointer"
            />
          </div>
          <div className="bg-desk border border-hairline rounded-xl p-3">
            <div className="flex justify-between text-xs text-inkMuted mb-1 bn-text">
              <span>Y</span>
              <span className="font-mono font-semibold text-inkLight">{state.footerCtaY}%</span>
            </div>
            <input
              type="range"
              min={2}
              max={96}
              value={state.footerCtaY}
              onChange={(e) => onSetCustomElementXY('footerCta', null, Number(e.target.value))}
              className="w-full cursor-pointer"
            />
          </div>
        </div>
      </section>

      {/* 3E. QR CODE CUSTOM POSITION */}
      <section className="rounded-2xl bg-panel border border-hairline p-4 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-xs sm:text-[13px] font-bold text-inkLight bn-text">
            ৪. কিউআর কোড (QR Code)
          </h3>
          <div className="flex items-center gap-2">
            <select
              value={state.qrPosMode}
              onChange={(e) => onSetElementPosMode('qr', e.target.value as PosMode)}
              className="rounded-lg bg-desk border border-hairline px-2.5 py-1.5 text-xs text-inkLight outline-none bn-text"
            >
              <option value="auto">অটো (ফুটার)</option>
              <option value="custom">কাস্টম (X/Y)</option>
            </select>
            <input
              type="checkbox"
              checked={state.showQr}
              onChange={(e) => onUpdateState({ showQr: e.target.checked })}
              className="w-4 h-4 accent-[#34B37A] cursor-pointer"
            />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2.5">
          <div className="bg-desk border border-hairline rounded-xl p-3">
            <div className="flex justify-between text-xs text-inkMuted mb-1 bn-text">
              <span>X</span>
              <span className="font-mono font-semibold text-inkLight">{state.qrX}%</span>
            </div>
            <input
              type="range"
              min={2}
              max={92}
              value={state.qrX}
              onChange={(e) => onSetCustomElementXY('qr', Number(e.target.value), null)}
              className="w-full cursor-pointer"
            />
          </div>
          <div className="bg-desk border border-hairline rounded-xl p-3">
            <div className="flex justify-between text-xs text-inkMuted mb-1 bn-text">
              <span>Y</span>
              <span className="font-mono font-semibold text-inkLight">{state.qrY}%</span>
            </div>
            <input
              type="range"
              min={2}
              max={92}
              value={state.qrY}
              onChange={(e) => onSetCustomElementXY('qr', null, Number(e.target.value))}
              className="w-full cursor-pointer"
            />
          </div>
        </div>
      </section>
    </div>
  );
};
