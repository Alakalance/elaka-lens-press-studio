import React, { useState } from 'react';
import { FONT_LIBRARY } from '../constants/library';
import { isSponsorExpired, resolveActiveSponsor } from '../utils/canvasHelpers';
import { StyleColorControl, StyleFontPicker, StyleScaleSlider } from './StyleControls';
import type {
  SponsorCtaStyle,
  SponsorFormat,
  SponsorItem,
  SponsorMode,
  SponsorPos,
  StudioState,
} from '../types/studio';

interface TabSponsorsProps {
  state: StudioState;
  onUpdateState: (patch: Partial<StudioState>) => void;
  onNextRotatedSponsor: () => void;
  onSelectSponsor: (id: string) => void;
  onDeleteSponsor: (id: string) => void;
  onSaveSponsor: (item: SponsorItem, isEdit: boolean) => void;
  onNotify: (msg: string, type?: 'info' | 'error' | 'success') => void;
}

export const TabSponsors: React.FC<TabSponsorsProps> = ({
  state,
  onUpdateState,
  onNextRotatedSponsor,
  onSelectSponsor,
  onDeleteSponsor,
  onSaveSponsor,
  onNotify,
}) => {
  const [formOpen, setFormOpen] = useState(false);
  const [editId, setEditId] = useState<string>('');
  const [formFormat, setFormFormat] = useState<SponsorFormat>('auto_strip');
  const [name, setName] = useState('');
  const [tagline, setTagline] = useState('');
  const [cta, setCta] = useState('');
  const [accentColor, setAccentColor] = useState('#0B6E8A');
  const [toneMode, setToneMode] = useState<'theme' | 'custom'>('theme');
  const [logoUrl, setLogoUrl] = useState('');
  const [bannerUrl, setBannerUrl] = useState('');
  const [targetCategory, setTargetCategory] = useState('');
  const [expiresAt, setExpiresAt] = useState('');

  const activeSp = resolveActiveSponsor(state);
  const bnFonts = FONT_LIBRARY.filter((f) => f.lang === 'bn').concat(state.customFonts || []);
  const hasSponsorStyle =
    Boolean(state.sponsorNameFont) ||
    (Number(state.sponsorNameScale) || 1) !== 1 ||
    Boolean(state.sponsorNameColor) ||
    (Number(state.sponsorTaglineScale) || 1) !== 1 ||
    Boolean(state.sponsorTaglineColor) ||
    Boolean(state.sponsorBarBg) ||
    Boolean(state.sponsorCtaUseCustomColor);

  const openForm = (id: string | null) => {
    const sp = id ? state.sponsors.find((s) => s.id === id) : null;
    setEditId(sp ? sp.id : '');
    setName(sp ? sp.name : '');
    setTagline(sp ? sp.tagline || '' : '');
    setCta(sp ? sp.cta || '' : '');
    setAccentColor(sp ? sp.accentColor || '#0B6E8A' : '#0B6E8A');
    setToneMode(sp ? sp.toneMode || 'theme' : 'theme');
    setLogoUrl(sp ? sp.logoUrl || '' : '');
    setBannerUrl(sp ? sp.bannerUrl || '' : '');
    setTargetCategory(sp ? sp.targetCategory || '' : '');
    setExpiresAt(sp ? sp.expiresAt || '' : '');
    setFormFormat(sp ? sp.format || 'auto_strip' : 'auto_strip');
    setFormOpen(true);
  };

  const handleBannerUpload = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setBannerUrl(reader.result);
        onNotify('ব্যানার ছবি লোড হয়েছে। এখন সেভ করুন।');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSave = () => {
    const trimmed = name.trim();
    if (!trimmed) {
      onNotify('অনুগ্রহ করে প্রতিষ্ঠানের নাম লিখুন।', 'error');
      return;
    }
    const item: SponsorItem = {
      id: editId || `sp_${Date.now()}`,
      format: formFormat,
      name: trimmed,
      tagline: tagline.trim(),
      cta: cta.trim(),
      accentColor,
      toneMode,
      logoUrl: logoUrl.trim(),
      bannerUrl: bannerUrl.trim(),
      targetCategory: targetCategory.trim(),
      expiresAt,
    };
    onSaveSponsor(item, Boolean(editId));
    setFormOpen(false);
  };

  return (
    <div className="space-y-4">
      {/* Master Ad Section Controls */}
      <section className="rounded-2xl bg-panel border border-hairline p-4 sm:p-5 space-y-3.5">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="flex items-center gap-2 text-sm font-bold text-inkLight bn-text">
              <svg
                className="w-4 h-4 text-[#F2C94C]"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
              </svg>
              <span>অ্যাড / স্পন্সর সেকশন</span>
            </h2>
            <p className="text-xs text-inkMuted mt-0.5 bn-text">
              বন্ধ করলে ক্লিন নিউজ ফটোকার্ড রেন্ডার হবে
            </p>
          </div>
          <label className="relative inline-flex items-center cursor-pointer shrink-0">
            <input
              type="checkbox"
              checked={state.sponsorEnabled}
              onChange={(e) => onUpdateState({ sponsorEnabled: e.target.checked })}
              className="sr-only peer"
            />
            <div className="w-11 h-6 bg-[#2E323A] rounded-full peer peer-checked:after:translate-x-5 after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-[#F1F0EC] after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#34B37A]" />
          </label>
        </div>

        {/* Position & Dimensions */}
        <div className="pt-3 border-t border-hairline space-y-3">
          <span className="block text-xs sm:text-[13px] font-bold text-inkLight bn-text">
            অবস্থান ও জায়গা (Position & Size)
          </span>
          <div className="grid grid-cols-3 gap-1.5 p-1.5 rounded-xl bg-desk border border-hairline">
            {(
              [
                { id: 'bottom', label: 'নিচে' },
                { id: 'top', label: 'ওপরে' },
                { id: 'floating', label: 'কাস্টম Y' },
              ] as Array<{ id: SponsorPos; label: string }>
            ).map((pos) => (
              <button
                key={pos.id}
                type="button"
                onClick={() => onUpdateState({ sponsorPos: pos.id })}
                className={
                  state.sponsorPos === pos.id
                    ? 'py-2 rounded-lg text-xs font-semibold bg-[#F1F0EC] text-[#131417] cursor-pointer bn-text'
                    : 'py-2 rounded-lg text-xs font-medium text-inkMuted cursor-pointer bn-text'
                }
              >
                {pos.label}
              </button>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            <div className="bg-desk border border-hairline rounded-xl p-3">
              <div className="flex justify-between text-xs text-inkMuted mb-1 bn-text">
                <span>উচ্চতা</span>
                <span className="font-mono font-semibold text-inkLight">{state.sponsorHeight}px</span>
              </div>
              <input
                type="range"
                min={72}
                max={220}
                value={state.sponsorHeight}
                onChange={(e) => onUpdateState({ sponsorHeight: Number(e.target.value) })}
                className="w-full cursor-pointer"
              />
            </div>
            <div className="bg-desk border border-hairline rounded-xl p-3">
              <div className="flex justify-between text-xs text-inkMuted mb-1 bn-text">
                <span>প্রস্থ</span>
                <span className="font-mono font-semibold text-inkLight">
                  {state.sponsorWidthPct}%
                </span>
              </div>
              <input
                type="range"
                min={50}
                max={100}
                value={state.sponsorWidthPct}
                onChange={(e) => onUpdateState({ sponsorWidthPct: Number(e.target.value) })}
                className="w-full cursor-pointer"
              />
            </div>
            <div className="bg-desk border border-hairline rounded-xl p-3">
              <div className="flex justify-between text-xs text-inkMuted mb-1 bn-text">
                <span>কর্নার রাউন্ড</span>
                <span className="font-mono font-semibold text-inkLight">{state.sponsorRadius}px</span>
              </div>
              <input
                type="range"
                min={0}
                max={28}
                value={state.sponsorRadius}
                onChange={(e) => onUpdateState({ sponsorRadius: Number(e.target.value) })}
                className="w-full cursor-pointer"
              />
            </div>
            <div
              className={`bg-desk border border-hairline rounded-xl p-3 ${
                state.sponsorPos !== 'floating' ? 'opacity-45' : ''
              }`}
            >
              <div className="flex justify-between text-xs text-inkMuted mb-1 bn-text">
                <span>ফ্লোটিং Y</span>
                <span className="font-mono font-semibold text-inkLight">
                  {state.sponsorFloatingY}%
                </span>
              </div>
              <input
                type="range"
                min={2}
                max={98}
                value={state.sponsorFloatingY}
                onChange={(e) => onUpdateState({ sponsorFloatingY: Number(e.target.value) })}
                className="w-full cursor-pointer"
              />
            </div>
          </div>

          {/* Sub-elements & Right CTA Button */}
          <div className="rounded-xl bg-desk border border-hairline p-3.5 space-y-2.5">
            <div className="text-xs font-bold text-inkLight bn-text">
              ভেতরের অংশ ও ডানপাশের রেক্টেঙ্গেল বাটন
            </div>
            <div className="flex items-center gap-3.5 flex-wrap">
              <label className="inline-flex items-center gap-1.5 text-xs text-inkLight cursor-pointer bn-text">
                <input
                  type="checkbox"
                  checked={state.sponsorShowLogo}
                  onChange={(e) => onUpdateState({ sponsorShowLogo: e.target.checked })}
                  className="w-3.5 h-3.5 accent-[#34B37A] cursor-pointer"
                />
                <span>লোগো বক্স</span>
              </label>
              <label className="inline-flex items-center gap-1.5 text-xs text-inkLight cursor-pointer bn-text">
                <input
                  type="checkbox"
                  checked={state.sponsorShowPrefix}
                  onChange={(e) => onUpdateState({ sponsorShowPrefix: e.target.checked })}
                  className="w-3.5 h-3.5 accent-[#34B37A] cursor-pointer"
                />
                <span>&apos;সৌজন্যে&apos;</span>
              </label>
              <label className="inline-flex items-center gap-1.5 text-xs text-inkLight cursor-pointer bn-text">
                <input
                  type="checkbox"
                  checked={state.sponsorShowCtaBtn}
                  onChange={(e) => onUpdateState({ sponsorShowCtaBtn: e.target.checked })}
                  className="w-3.5 h-3.5 accent-[#34B37A] cursor-pointer"
                />
                <span>ডানপাশের বাটন</span>
              </label>
            </div>

            <div
              className={`space-y-2.5 pt-2 border-t border-hairline ${
                !state.sponsorShowCtaBtn ? 'opacity-40 pointer-events-none' : ''
              }`}
            >
              <div className="grid grid-cols-4 gap-1.5">
                {(
                  [
                    { id: 'solid', label: 'সলিড' },
                    { id: 'pill', label: 'পিল' },
                    { id: 'outline', label: 'আউটলাইন' },
                    { id: 'text_only', label: 'বক্স ছাড়া' },
                  ] as Array<{ id: SponsorCtaStyle; label: string }>
                ).map((st) => (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => onUpdateState({ sponsorCtaStyle: st.id })}
                    className={
                      state.sponsorCtaStyle === st.id
                        ? 'py-1.5 rounded-lg border border-[#F1F0EC] bg-elevated text-xs font-semibold text-inkLight cursor-pointer bn-text'
                        : 'py-1.5 rounded-lg border border-hairline bg-panel text-xs text-inkMuted cursor-pointer bn-text'
                    }
                  >
                    {st.label}
                  </button>
                ))}
              </div>
              <div className="flex items-center justify-between gap-2">
                <label className="inline-flex items-center gap-1.5 text-xs text-inkMuted cursor-pointer bn-text">
                  <input
                    type="checkbox"
                    checked={state.sponsorCtaUseCustomColor}
                    onChange={(e) =>
                      onUpdateState({ sponsorCtaUseCustomColor: e.target.checked })
                    }
                    className="w-3.5 h-3.5 cursor-pointer"
                  />
                  <span>কাস্টম বাটন রঙ</span>
                </label>
                <div className="flex items-center gap-2.5">
                  <label className="inline-flex items-center gap-1 text-xs text-inkMuted">
                    BG{' '}
                    <input
                      type="color"
                      value={state.sponsorCtaCustomBg}
                      onChange={(e) =>
                        onUpdateState({ sponsorCtaCustomBg: e.target.value })
                      }
                      className="w-6 h-6 bg-transparent border-0 cursor-pointer"
                    />
                  </label>
                  <label className="inline-flex items-center gap-1 text-xs text-inkMuted">
                    Text{' '}
                    <input
                      type="color"
                      value={state.sponsorCtaCustomText}
                      onChange={(e) =>
                        onUpdateState({ sponsorCtaCustomText: e.target.value })
                      }
                      className="w-6 h-6 bg-transparent border-0 cursor-pointer"
                    />
                  </label>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Rotation Mode */}
        <div className="pt-3 border-t border-hairline space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs text-inkMuted bn-text">স্পন্সর প্রদর্শন মোড</span>
            <button
              type="button"
              onClick={onNextRotatedSponsor}
              className="text-xs font-semibold text-[#8CE6B8] hover:underline cursor-pointer bn-text"
            >
              ↻ পরের স্পন্সর
            </button>
          </div>
          <div className="grid grid-cols-3 gap-1.5 p-1.5 rounded-xl bg-desk border border-hairline">
            {(
              [
                { id: 'fixed', label: 'নির্দিষ্ট' },
                { id: 'rotate', label: 'অটো-রোটেট' },
                { id: 'category', label: 'ক্যাটাগরি' },
              ] as Array<{ id: SponsorMode; label: string }>
            ).map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => onUpdateState({ sponsorMode: m.id })}
                className={
                  state.sponsorMode === m.id
                    ? 'py-1.5 rounded-lg text-xs font-semibold bg-[#F1F0EC] text-[#131417] cursor-pointer bn-text'
                    : 'py-1.5 rounded-lg text-xs font-medium text-inkMuted cursor-pointer bn-text'
                }
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Sponsor Text Styling */}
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
            <span>স্পন্সর লেখার স্টাইল</span>
          </h2>
          {hasSponsorStyle && (
            <button
              type="button"
              onClick={() =>
                onUpdateState({
                  sponsorNameFont: null,
                  sponsorNameScale: 1,
                  sponsorNameColor: null,
                  sponsorTaglineScale: 1,
                  sponsorTaglineColor: null,
                  sponsorBarBg: null,
                  sponsorCtaUseCustomColor: false,
                })
              }
              className="px-2.5 py-1 rounded-lg text-[11px] font-semibold border border-hairline bg-desk text-inkMuted hover:text-inkLight cursor-pointer bn-text"
            >
              সব ডিফল্টে ফিরুন
            </button>
          )}
        </div>
        <p className="text-[11.5px] text-inkMuted bn-text">
          বিজ্ঞাপন বারের লেখা নিজের মতো সাজান — ডিফল্ট দিলে ডিজাইনের নিজের স্টাইল ফিরবে।
        </p>

        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-inkLight bn-text">
            ওপরের ছোট লেখা (বিজ্ঞাপন লেবেল)
          </label>
          <input
            type="text"
            value={
              state.sponsorPrefixText === 'সৌজন্যে' ? '' : state.sponsorPrefixText || ''
            }
            onChange={(e) => onUpdateState({ sponsorPrefixText: e.target.value })}
            placeholder="বিজ্ঞাপন"
            className="w-full rounded-xl bg-desk border border-hairline px-3 py-2 text-xs sm:text-[13px] text-inkLight outline-none focus:border-[#34B37A] bn-text"
          />
          <p className="text-[10.5px] text-inkMuted bn-text">
            খালি রাখলে ডিফল্ট লেখা (বিজ্ঞাপন / সৌজন্যে) দেখাবে।
          </p>
        </div>

        <StyleFontPicker
          label="প্রতিষ্ঠানের নামের ফন্ট"
          value={state.sponsorNameFont}
          defaultLabel="ডিফল্ট ফন্ট"
          fonts={bnFonts}
          onChange={(fontId) => onUpdateState({ sponsorNameFont: fontId })}
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <StyleScaleSlider
            label="নামের আকার"
            value={state.sponsorNameScale}
            minPct={70}
            maxPct={150}
            onChange={(scale) => onUpdateState({ sponsorNameScale: scale })}
          />
          <StyleScaleSlider
            label="ট্যাগলাইনের আকার"
            value={state.sponsorTaglineScale}
            minPct={70}
            maxPct={160}
            onChange={(scale) => onUpdateState({ sponsorTaglineScale: scale })}
          />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <StyleColorControl
            label="নামের রঙ"
            value={state.sponsorNameColor}
            onChange={(color) => onUpdateState({ sponsorNameColor: color })}
          />
          <StyleColorControl
            label="ট্যাগলাইনের রঙ"
            value={state.sponsorTaglineColor}
            onChange={(color) => onUpdateState({ sponsorTaglineColor: color })}
          />
          <StyleColorControl
            label="বারের ব্যাকগ্রাউন্ড রঙ"
            value={state.sponsorBarBg}
            onChange={(color) => onUpdateState({ sponsorBarBg: color })}
          />
          <StyleColorControl
            label="ফোন বাটনের ব্যাকগ্রাউন্ড"
            value={state.sponsorCtaUseCustomColor ? state.sponsorCtaCustomBg : null}
            onChange={(color) =>
              color
                ? onUpdateState({ sponsorCtaUseCustomColor: true, sponsorCtaCustomBg: color })
                : onUpdateState({ sponsorCtaUseCustomColor: false })
            }
          />
          <StyleColorControl
            label="ফোন বাটনের লেখার রঙ"
            value={state.sponsorCtaUseCustomColor ? state.sponsorCtaCustomText : null}
            onChange={(color) =>
              color
                ? onUpdateState({ sponsorCtaUseCustomColor: true, sponsorCtaCustomText: color })
                : onUpdateState({ sponsorCtaUseCustomColor: false })
            }
          />
        </div>
      </section>

      {/* Active Sponsor List */}
      <section className="rounded-2xl bg-panel border border-hairline p-4 sm:p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-inkLight bn-text">আনলিমিটেড স্পন্সর তালিকা</h3>
          <button
            type="button"
            onClick={() => openForm(null)}
            className="px-3.5 py-2 rounded-xl bg-[#F1F0EC] hover:bg-white text-[#131417] text-xs font-bold cursor-pointer bn-text"
          >
            + নতুন স্পন্সর
          </button>
        </div>

        <div className="space-y-2.5">
          {state.sponsors.length === 0 ? (
            <div className="text-xs text-inkMuted text-center py-3 bn-text">
              কোনো স্পন্সর নেই। &quot;+ নতুন স্পন্সর&quot; বাটনে ক্লিক করে যোগ করুন।
            </div>
          ) : (
            state.sponsors.map((sp) => {
              const isCurrent = activeSp && activeSp.id === sp.id;
              const expired = isSponsorExpired(sp);
              return (
                <div
                  key={sp.id}
                  className={`p-3 rounded-xl border ${
                    isCurrent ? 'border-[#34B37A] bg-elevated' : 'border-hairline bg-desk'
                  } flex items-center justify-between gap-2`}
                >
                  <button
                    type="button"
                    onClick={() => onSelectSponsor(sp.id)}
                    className="text-left min-w-0 flex-1 cursor-pointer"
                  >
                    <div className="flex items-center gap-1.5">
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: sp.accentColor || '#00B8FF' }}
                      />
                      <span className="text-xs sm:text-[13px] font-bold text-inkLight truncate bn-text">
                        {sp.name}
                      </span>
                      {expired && (
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-red-950 text-red-300 bn-text">
                          মেয়াদ শেষ
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] text-inkMuted truncate mt-0.5 bn-text">
                      {sp.format === 'ready_image'
                        ? 'রেডি ব্যানার ছবি'
                        : sp.tagline || sp.cta || ''}
                    </div>
                  </button>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => openForm(sp.id)}
                      className="px-2 py-1 rounded-lg bg-panel hover:bg-[#2C313B] border border-hairline text-[11px] text-inkLight cursor-pointer bn-text"
                    >
                      এডিট
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteSponsor(sp.id)}
                      className="px-2 py-1 rounded-lg bg-panel hover:bg-red-950/60 border border-hairline text-[11px] text-inkMuted hover:text-red-300 cursor-pointer"
                    >
                      ✕
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </section>

      {/* Add / Edit Sponsor Form */}
      {formOpen && (
        <section className="rounded-2xl bg-panel border border-[#34B37A]/50 p-4 sm:p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-[#8CE6B8] bn-text">
              {editId ? 'স্পন্সর তথ্য এডিট করুন' : 'নতুন স্পন্সর যোগ করুন'}
            </h3>
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="text-sm text-inkMuted hover:text-inkLight cursor-pointer"
            >
              ✕
            </button>
          </div>

          <div className="grid grid-cols-2 gap-1.5 p-1.5 rounded-xl bg-desk border border-hairline">
            <button
              type="button"
              onClick={() => setFormFormat('auto_strip')}
              className={
                formFormat === 'auto_strip'
                  ? 'py-1.5 rounded-lg text-xs font-semibold bg-[#F1F0EC] text-[#131417] cursor-pointer bn-text'
                  : 'py-1.5 rounded-lg text-xs font-medium text-inkMuted cursor-pointer bn-text'
              }
            >
              লোগো + টেক্সট
            </button>
            <button
              type="button"
              onClick={() => setFormFormat('ready_image')}
              className={
                formFormat === 'ready_image'
                  ? 'py-1.5 rounded-lg text-xs font-semibold bg-[#F1F0EC] text-[#131417] cursor-pointer bn-text'
                  : 'py-1.5 rounded-lg text-xs font-medium text-inkMuted cursor-pointer bn-text'
              }
            >
              রেডি ব্যানার ছবি
            </button>
          </div>

          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="প্রতিষ্ঠানের নাম *"
            className="w-full rounded-xl bg-desk border border-hairline px-3 py-2 text-xs sm:text-[13px] text-inkLight outline-none bn-text"
          />

          {formFormat === 'auto_strip' ? (
            <div className="space-y-2.5">
              <input
                type="text"
                value={tagline}
                onChange={(e) => setTagline(e.target.value)}
                placeholder="ট্যাগলাইন / অফার"
                className="w-full rounded-xl bg-desk border border-hairline px-3 py-2 text-xs sm:text-[13px] text-inkLight outline-none bn-text"
              />
              <div className="grid grid-cols-2 gap-2.5">
                <input
                  type="text"
                  value={cta}
                  onChange={(e) => setCta(e.target.value)}
                  placeholder="বাটন লেখা (যেমন: 017XX...)"
                  className="rounded-xl bg-desk border border-hairline px-3 py-2 text-xs sm:text-[13px] text-inkLight outline-none bn-text"
                />
                <div className="flex items-center gap-2 px-3 rounded-xl bg-desk border border-hairline">
                  <span className="text-xs text-inkMuted bn-text">রঙ:</span>
                  <input
                    type="color"
                    value={accentColor}
                    onChange={(e) => setAccentColor(e.target.value)}
                    className="w-6 h-6 bg-transparent border-0 cursor-pointer"
                  />
                  <select
                    value={toneMode}
                    onChange={(e) => setToneMode(e.target.value as 'theme' | 'custom')}
                    className="bg-transparent text-xs text-inkLight outline-none bn-text"
                  >
                    <option value="theme" className="bg-desk">
                      থিম
                    </option>
                    <option value="custom" className="bg-desk">
                      কাস্টম
                    </option>
                  </select>
                </div>
              </div>
              <input
                type="url"
                value={logoUrl}
                onChange={(e) => setLogoUrl(e.target.value)}
                placeholder="স্পন্সর লোগো URL (ঐচ্ছিক)"
                className="w-full rounded-xl bg-desk border border-hairline px-3 py-2 text-xs text-inkLight outline-none"
              />
            </div>
          ) : (
            <div className="space-y-2.5">
              <input
                type="url"
                value={bannerUrl}
                onChange={(e) => setBannerUrl(e.target.value)}
                placeholder="রেডি ব্যানার ছবির URL (1080×140px)"
                className="w-full rounded-xl bg-desk border border-hairline px-3 py-2 text-xs text-inkLight outline-none"
              />
              <label className="block text-center py-2.5 rounded-xl bg-desk border border-dashed border-hairline text-xs text-inkMuted hover:text-inkLight cursor-pointer bn-text">
                অথবা ব্যানার ছবি আপলোড করুন
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) handleBannerUpload(f);
                    e.currentTarget.value = '';
                  }}
                  className="hidden"
                />
              </label>
            </div>
          )}

          <div className="grid grid-cols-2 gap-2.5">
            <input
              type="text"
              value={targetCategory}
              onChange={(e) => setTargetCategory(e.target.value)}
              placeholder="টার্গেট ক্যাটাগরি (খালি=সব)"
              className="rounded-xl bg-desk border border-hairline px-3 py-2 text-xs text-inkLight outline-none bn-text"
            />
            <input
              type="date"
              value={expiresAt}
              onChange={(e) => setExpiresAt(e.target.value)}
              className="rounded-xl bg-desk border border-hairline px-3 py-2 text-xs text-inkLight outline-none"
            />
          </div>

          <div className="flex gap-2.5">
            <button
              type="button"
              onClick={handleSave}
              className="flex-1 py-2.5 rounded-xl bg-[#34B37A] hover:bg-[#2DA16C] text-[#0A1610] text-xs sm:text-[13px] font-bold cursor-pointer bn-text"
            >
              সেভ করুন
            </button>
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="px-4 py-2.5 rounded-xl bg-elevated text-xs sm:text-[13px] text-inkMuted cursor-pointer bn-text"
            >
              বাতিল
            </button>
          </div>
        </section>
      )}
    </div>
  );
};
