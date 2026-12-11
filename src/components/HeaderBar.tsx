import React from 'react';
import { ArrowLeft, ArrowRight, BookmarkCheck, Download, Moon, Sun } from 'lucide-react';
import { HeaderLensLogoIcon } from './StudioIcons';
import type { AppView, CardLang, ThemeMode } from '../types/studio';

interface HeaderBarProps {
  activeView: AppView;
  themeMode: ThemeMode;
  cardLang: CardLang;
  savedWorksCount: number;
  saveStatus?: 'idle' | 'saving' | 'saved';
  onNavigateView: (view: AppView) => void;
  onToggleTheme: () => void;
  onSetCardLanguage: (lang: CardLang) => void;
  onSaveWorkspace: () => void;
  onDownloadHD: () => void;
}

const NAV_ITEMS: Array<{ id: Exclude<AppView, 'editor'>; label: string }> = [
  { id: 'home', label: 'হোম' },
  { id: 'templates', label: 'টেমপ্লেট' },
  { id: 'myworks', label: 'আমার কাজ' },
  { id: 'learn', label: 'শিখুন' },
];

export const HeaderBar: React.FC<HeaderBarProps> = ({
  activeView,
  themeMode,
  cardLang,
  savedWorksCount,
  saveStatus = 'idle',
  onNavigateView,
  onToggleTheme,
  onSetCardLanguage,
  onSaveWorkspace,
  onDownloadHD,
}) => {
  const isEditor = activeView === 'editor';

  if (isEditor) {
    return (
      <header className="h-16 bg-panel border-b border-hairline px-3.5 sm:px-6 flex items-center justify-between gap-3 sticky top-0 z-30">
        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
          <button
            type="button"
            onClick={() => onNavigateView('home')}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-elevated hover:bg-hairline/70 border border-hairline text-xs font-semibold text-inkLight transition-colors whitespace-nowrap shrink-0 cursor-pointer bn-text"
          >
            <ArrowLeft className="w-3.5 h-3.5 shrink-0" />
            <span>গ্যালারি</span>
          </button>

          <div className="h-5 w-px bg-hairline hidden sm:block shrink-0" />

          <div className="flex items-center gap-2.5 min-w-0">
            <HeaderLensLogoIcon className="w-8 h-8 shrink-0 hidden sm:block" />
            <span className="text-sm sm:text-[15px] font-bold tracking-tight text-inkLight truncate editorial-display">
              ElakaLens Press Studio
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {saveStatus !== 'idle' && (
            <span
              className={`hidden lg:inline text-xs font-medium whitespace-nowrap shrink-0 bn-text ${
                saveStatus === 'saved' ? 'text-editorialTeal' : 'text-inkMuted'
              }`}
            >
              {saveStatus === 'saving' ? 'সেভ হচ্ছে...' : '✓ সেভ করা হয়েছে'}
            </span>
          )}

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label="থিম পরিবর্তন"
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-desk hover:bg-elevated border border-hairline text-xs font-medium text-inkMuted hover:text-inkLight transition-colors whitespace-nowrap shrink-0 cursor-pointer bn-text"
          >
            {themeMode === 'dark' ? (
              <Sun className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            ) : (
              <Moon className="w-3.5 h-3.5 text-inkMuted shrink-0" />
            )}
            <span className="hidden md:inline">মোড</span>
          </button>

          <div className="flex items-center bg-desk border border-hairline rounded-lg p-0.5 shrink-0">
            <button
              type="button"
              onClick={() => onSetCardLanguage('bn')}
              className={
                cardLang === 'bn'
                  ? 'px-2.5 py-1 rounded-md text-xs font-semibold bg-[#16181D] text-[#F7F5F0] dark:bg-[#F1EFEA] dark:text-[#141619] cursor-pointer whitespace-nowrap bn-text'
                  : 'px-2.5 py-1 rounded-md text-xs font-medium text-inkMuted hover:text-inkLight cursor-pointer whitespace-nowrap bn-text'
              }
            >
              বাংলা
            </button>
            <button
              type="button"
              onClick={() => onSetCardLanguage('en')}
              className={
                cardLang === 'en'
                  ? 'px-2.5 py-1 rounded-md text-xs font-semibold bg-[#16181D] text-[#F7F5F0] dark:bg-[#F1EFEA] dark:text-[#141619] cursor-pointer whitespace-nowrap'
                  : 'px-2.5 py-1 rounded-md text-xs font-medium text-inkMuted hover:text-inkLight cursor-pointer whitespace-nowrap'
              }
            >
              English
            </button>
          </div>

          <button
            type="button"
            onClick={onSaveWorkspace}
            title="আমার কাজে সেভ করুন"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-elevated hover:bg-hairline/70 border border-hairline text-xs sm:text-[13px] font-semibold text-editorialTeal transition-colors whitespace-nowrap shrink-0 cursor-pointer bn-text"
          >
            <BookmarkCheck className="w-4 h-4 shrink-0" />
            <span className="hidden sm:inline">সেভ</span>
          </button>

          <button
            type="button"
            onClick={onDownloadHD}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#16181D] hover:bg-[#272B30] text-[#F7F5F0] dark:bg-[#F1EFEA] dark:hover:bg-white dark:text-[#141619] text-xs sm:text-[13px] font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer bn-text"
          >
            <Download className="w-3.5 h-3.5 shrink-0" />
            <span>ডাউনলোড</span>
          </button>
        </div>
      </header>
    );
  }

  return (
    <header className="bg-panel border-b border-hairline sticky top-0 z-30">
      <div className="max-w-7xl mx-auto h-16 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-6">
        {/* Zone 1: Brand mark */}
        <button
          type="button"
          onClick={() => onNavigateView('home')}
          className="flex items-center gap-2.5 text-left whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-editorialTeal rounded-lg"
        >
          <HeaderLensLogoIcon className="w-8 h-8 shrink-0" />
          <span className="text-base sm:text-[17px] font-bold tracking-tight text-inkLight editorial-display whitespace-nowrap shrink-0">
            ElakaLens Press Studio
          </span>
        </button>

        {/* Zone 2: Clean typographic navigation tabs */}
        <nav className="hidden md:flex items-center gap-6" aria-label="প্রধান মেনু">
          {NAV_ITEMS.map((item) => {
            const active = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigateView(item.id)}
                className={`relative py-5 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer bn-text ${
                  active
                    ? 'text-inkLight'
                    : 'text-inkMuted hover:text-inkLight'
                }`}
              >
                <span>
                  {item.label}
                  {item.id === 'myworks' && savedWorksCount > 0 ? (
                    <span className="ml-1.5 text-xs font-mono tabular-nums text-inkMuted">
                      ({savedWorksCount})
                    </span>
                  ) : null}
                </span>
                {active && (
                  <span className="absolute inset-x-0 bottom-0 h-0.5 bg-editorialCrimson" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Theme switcher + Primary CTA */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onToggleTheme}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-desk hover:bg-elevated border border-hairline text-xs font-semibold text-inkLight transition-colors whitespace-nowrap shrink-0 cursor-pointer bn-text"
          >
            {themeMode === 'dark' ? (
              <Sun className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            ) : (
              <Moon className="w-3.5 h-3.5 text-inkMuted shrink-0" />
            )}
            <span>মোড</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigateView('editor')}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#16181D] hover:bg-[#242830] text-[#F7F5F0] dark:bg-[#F1EFEA] dark:hover:bg-white dark:text-[#141619] text-xs sm:text-[13px] font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer bn-text"
          >
            <span>শুরু করুন</span>
            <ArrowRight className="w-3.5 h-3.5 shrink-0" />
          </button>
        </div>
      </div>

      {/* Compact mobile navigation row */}
      <nav
        className="md:hidden border-t border-hairline px-3 py-1.5 flex items-center justify-around gap-1 bg-desk/70"
        aria-label="মোবাইল মেনু"
      >
        {NAV_ITEMS.map((item) => {
          const active = activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigateView(item.id)}
              className={`px-2.5 py-1.5 rounded-md text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer bn-text ${
                active
                  ? 'bg-panel text-inkLight border border-hairline'
                  : 'text-inkMuted hover:text-inkLight'
              }`}
            >
              {item.label}
              {item.id === 'myworks' && savedWorksCount > 0 ? (
                <span className="ml-1 font-mono tabular-nums text-[11px] opacity-75">
                  ({savedWorksCount})
                </span>
              ) : null}
            </button>
          );
        })}
      </nav>
    </header>
  );
};
