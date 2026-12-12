import React from 'react';
import type { FontDef } from '../types/studio';

/* Shared controls for the user style-override sections
   (থিম ও ফন্ট → শিরোনামের ফন্ট ও স্টাইল, স্পন্সর → স্পন্সর লেখার স্টাইল).
   Every control has a ডিফল্ট state meaning "template's own design". */

export const STYLE_SWATCHES = [
  '#141619',
  '#FFFFFF',
  '#B8292F',
  '#C82333',
  '#B45309',
  '#D97706',
  '#F2C94C',
  '#0B6E8A',
  '#00A8E8',
  '#0CA858',
  '#166534',
  '#1E3A8A',
  '#6D28D9',
  '#DB2777',
];

interface StyleFontPickerProps {
  label: string;
  /** null = template/design default */
  value: string | null;
  defaultLabel: string;
  fonts: FontDef[];
  onChange: (fontId: string | null) => void;
}

export const StyleFontPicker: React.FC<StyleFontPickerProps> = ({
  label,
  value,
  defaultLabel,
  fonts,
  onChange,
}) => (
  <div className="space-y-1.5" data-style-label={label}>
    <span className="block text-xs font-semibold text-inkLight bn-text">{label}</span>
    <div className="grid grid-cols-2 gap-1.5 max-h-[196px] overflow-y-auto pr-1">
      <button
        type="button"
        onClick={() => onChange(null)}
        className={`text-left p-2 rounded-xl border transition cursor-pointer ${
          value === null
            ? 'border-[#34B37A] bg-elevated'
            : 'border-hairline bg-desk hover:bg-elevated/70'
        }`}
      >
        <div
          className={`text-[11px] font-semibold ${
            value === null ? 'text-[#8CE6B8]' : 'text-inkMuted'
          } bn-text`}
        >
          {defaultLabel}
        </div>
        <div className="text-[13px] font-bold text-inkLight mt-0.5 truncate bn-text">
          ডিজাইন অনুযায়ী
        </div>
      </button>
      {fonts.map((f) => {
        const active = f.id === value;
        return (
          <button
            key={f.id}
            type="button"
            onClick={() => onChange(f.id)}
            className={`text-left p-2 rounded-xl border transition cursor-pointer ${
              active
                ? 'border-[#00B8FF] bg-elevated'
                : 'border-hairline bg-desk hover:bg-elevated/70'
            }`}
          >
            <div
              className={`text-[11px] font-semibold truncate ${
                active ? 'text-[#7DD3FC]' : 'text-inkMuted'
              }`}
            >
              {f.label}
            </div>
            <div
              className="text-[15px] font-bold text-inkLight mt-0.5 truncate"
              style={{ fontFamily: `'${f.id}', 'Hind Siliguri', sans-serif` }}
            >
              {f.sample}
            </div>
          </button>
        );
      })}
    </div>
  </div>
);

interface StyleColorControlProps {
  label: string;
  /** null = design default */
  value: string | null;
  onChange: (color: string | null) => void;
}

export const StyleColorControl: React.FC<StyleColorControlProps> = ({
  label,
  value,
  onChange,
}) => (
  <div className="space-y-1.5" data-style-label={label}>
    <div className="flex items-center justify-between gap-2">
      <span className="text-xs font-semibold text-inkLight bn-text">{label}</span>
      <button
        type="button"
        onClick={() => onChange(null)}
        className={`px-2 py-0.5 rounded-lg text-[11px] font-semibold border cursor-pointer bn-text ${
          value === null
            ? 'border-[#34B37A] bg-elevated text-[#8CE6B8]'
            : 'border-hairline bg-desk text-inkMuted hover:text-inkLight'
        }`}
      >
        ডিফল্ট
      </button>
    </div>
    <div className="flex items-center gap-1.5 flex-wrap">
      {STYLE_SWATCHES.map((c) => {
        const active = value !== null && value.toLowerCase() === c.toLowerCase();
        return (
          <button
            key={c}
            type="button"
            title={c}
            onClick={() => onChange(c)}
            className={`w-6 h-6 rounded-full border cursor-pointer ${
              active
                ? 'border-[#00B8FF] ring-2 ring-[#00B8FF]/50'
                : 'border-white/25 hover:border-white/60'
            }`}
            style={{ backgroundColor: c }}
          />
        );
      })}
      <label
        className="inline-flex items-center gap-1 pl-1.5 pr-2 py-0.5 rounded-full border border-dashed border-hairline bg-desk cursor-pointer"
        title="নিজের রঙ বেছে নিন"
      >
        <input
          type="color"
          value={value || '#B8292F'}
          onChange={(e) => onChange(e.target.value)}
          className="w-5 h-5 bg-transparent border-0 cursor-pointer p-0"
        />
        <span className="text-[10.5px] text-inkMuted bn-text">নিজের রঙ</span>
      </label>
    </div>
  </div>
);

interface StyleScaleSliderProps {
  label: string;
  /** 1 = design size */
  value: number;
  minPct: number;
  maxPct: number;
  onChange: (scale: number) => void;
}

export const StyleScaleSlider: React.FC<StyleScaleSliderProps> = ({
  label,
  value,
  minPct,
  maxPct,
  onChange,
}) => {
  const pct = Math.round((Number(value) || 1) * 100);
  return (
    <div className="bg-desk border border-hairline rounded-xl p-3" data-style-label={label}>
      <div className="flex justify-between items-center text-xs text-inkMuted mb-1.5 bn-text">
        <span>{label}</span>
        <span className="flex items-center gap-1.5">
          <span className="font-mono font-semibold text-inkLight">{pct}%</span>
          {pct !== 100 && (
            <button
              type="button"
              onClick={() => onChange(1)}
              className="px-1.5 py-0.5 rounded-lg text-[10.5px] font-semibold border border-hairline bg-panel text-inkMuted hover:text-inkLight cursor-pointer bn-text"
            >
              ডিফল্ট
            </button>
          )}
        </span>
      </div>
      <input
        type="range"
        min={minPct}
        max={maxPct}
        value={pct}
        onChange={(e) => onChange(Number(e.target.value) / 100)}
        className="w-full cursor-pointer"
      />
    </div>
  );
};
