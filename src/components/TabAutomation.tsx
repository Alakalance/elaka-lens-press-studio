import React, { useMemo, useState } from 'react';
import { DEFAULT_AI_STORY_JSON } from '../constants/library';
import { buildExportableConfig } from '../utils/canvasHelpers';
import type { StudioState } from '../types/studio';

interface TabAutomationProps {
  state: StudioState;
  onSaveNamedPreset: (name: string) => void;
  onApplySavedPreset: (id: string) => void;
  onDeleteSavedPreset: (id: string) => void;
  onCopyMasterConfig: (jsonStr: string) => void;
  onDownloadMasterConfig: (jsonStr: string) => void;
  onApplyAiStoryJson: (rawJson: string) => void;
}

export const TabAutomation: React.FC<TabAutomationProps> = ({
  state,
  onSaveNamedPreset,
  onApplySavedPreset,
  onDeleteSavedPreset,
  onCopyMasterConfig,
  onDownloadMasterConfig,
  onApplyAiStoryJson,
}) => {
  const [presetName, setPresetName] = useState('');
  const [aiStoryJson, setAiStoryJson] = useState(DEFAULT_AI_STORY_JSON);

  const masterJson = useMemo(
    () => JSON.stringify(buildExportableConfig(state), null, 2),
    [state]
  );

  return (
    <div className="space-y-4">
      {/* Save Named Preset */}
      <section className="rounded-2xl bg-panel border border-hairline p-4 sm:p-5 space-y-3">
        <h2 className="flex items-center gap-2 text-sm font-bold text-inkLight bn-text">
          <svg
            className="w-4 h-4 text-[#10D96B]"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" />
            <polyline points="17 21 17 13 7 13 7 21" />
          </svg>
          <span>ডিজাইন প্রিসেট সংরক্ষণ (AI Master)</span>
        </h2>
        <p className="text-xs text-inkMuted leading-relaxed bn-text">
          আপনার পছন্দের ডিজাইন সেভ রাখুন—এই JSON কনফিগ অনুযায়ী আপনার AI অটোমেশন ফটোকার্ড বানাবে।
        </p>
        <div className="flex gap-2">
          <input
            type="text"
            value={presetName}
            onChange={(e) => setPresetName(e.target.value)}
            placeholder="প্রিসেটের নাম (যেমন: ব্রেকিং নিউজ থিম)"
            className="flex-1 rounded-xl bg-desk border border-hairline px-3 py-2 text-xs sm:text-[13px] text-inkLight outline-none bn-text"
          />
          <button
            type="button"
            onClick={() => {
              onSaveNamedPreset(presetName);
              if (presetName.trim()) setPresetName('');
            }}
            className="px-4 py-2 rounded-xl bg-[#34B37A] hover:bg-[#2DA16C] text-[#0A1610] text-xs sm:text-[13px] font-bold cursor-pointer bn-text"
          >
            সেভ
          </button>
        </div>

        <div className="space-y-2">
          {state.savedPresets.length === 0 ? (
            <div className="text-xs text-inkMuted py-2 bn-text">
              এখনো কোনো প্রিসেট সেভ করা হয়নি।
            </div>
          ) : (
            state.savedPresets.map((p) => (
              <div
                key={p.id}
                className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-desk border border-hairline"
              >
                <span className="text-xs font-semibold text-inkLight truncate bn-text">
                  {p.name}
                </span>
                <div className="flex gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => onApplySavedPreset(p.id)}
                    className="px-2.5 py-1 rounded-lg bg-[#F1F0EC] text-[#131417] text-[11px] font-bold cursor-pointer bn-text"
                  >
                    ব্যবহার
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteSavedPreset(p.id)}
                    className="px-2 py-1 rounded-lg bg-panel text-[11px] text-inkMuted hover:text-red-300 cursor-pointer"
                  >
                    ✕
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </section>

      {/* Master Config Export */}
      <section className="rounded-2xl bg-panel border border-hairline p-4 sm:p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-inkLight bn-text">AI Master Config JSON</h3>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => onCopyMasterConfig(masterJson)}
              className="px-3 py-1.5 rounded-lg bg-elevated hover:bg-[#2C313B] border border-hairline text-xs font-medium text-inkLight cursor-pointer bn-text"
            >
              কপি
            </button>
            <button
              type="button"
              onClick={() => onDownloadMasterConfig(masterJson)}
              className="px-3 py-1.5 rounded-lg bg-elevated hover:bg-[#2C313B] border border-hairline text-xs font-semibold text-[#8CE6B8] cursor-pointer bn-text"
            >
              ডাউনলোড .json
            </button>
          </div>
        </div>
        <textarea
          rows={6}
          readOnly
          value={masterJson}
          className="w-full rounded-xl bg-desk border border-hairline p-3 text-xs font-mono text-[#9CE3B8] outline-none resize-none"
        />
      </section>

      {/* AI Story Payload Simulator */}
      <section className="rounded-2xl bg-panel border border-hairline p-4 sm:p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-inkLight bn-text">AI নিউজ JSON টেস্টার (ai_drafts)</h3>
          <button
            type="button"
            onClick={() => onApplyAiStoryJson(aiStoryJson)}
            className="px-3.5 py-1.5 rounded-xl bg-[#00B8FF] text-[#07151E] text-xs font-bold cursor-pointer bn-text"
          >
            কার্ডে প্রয়োগ করুন
          </button>
        </div>
        <textarea
          rows={6}
          value={aiStoryJson}
          onChange={(e) => setAiStoryJson(e.target.value)}
          className="w-full rounded-xl bg-desk border border-hairline p-3 text-xs font-mono text-inkLight outline-none resize-none"
        />
      </section>
    </div>
  );
};
