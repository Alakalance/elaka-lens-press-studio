import React, { useMemo, useState } from 'react';
import {
  Check,
  Copy,
  Edit3,
  FolderKanban,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { MAX_SAVED_WORKS, formatSavedTimestampBn } from '../utils/savedWorks';
import type { SavedWorkItem } from '../types/studio';

interface MyWorksViewProps {
  savedWorks: SavedWorkItem[];
  activeWorkId: string | null;
  onCreateNewCard: () => void;
  onEditWork: (id: string) => void;
  onDuplicateWork: (id: string) => void;
  onRenameWork: (id: string, nextTitle: string) => void;
  onDeleteWork: (id: string) => void;
}

export const MyWorksView: React.FC<MyWorksViewProps> = ({
  savedWorks,
  activeWorkId,
  onCreateNewCard,
  onEditWork,
  onDuplicateWork,
  onRenameWork,
  onDeleteWork,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameDraft, setRenameDraft] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const filteredWorks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return savedWorks;
    return savedWorks.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.templateNameBn.toLowerCase().includes(q)
    );
  }, [savedWorks, searchQuery]);

  const startRename = (item: SavedWorkItem) => {
    setConfirmDeleteId(null);
    setRenamingId(item.id);
    setRenameDraft(item.title);
  };

  const commitRename = (id: string) => {
    const trimmed = renameDraft.trim();
    if (trimmed) {
      onRenameWork(id, trimmed);
    }
    setRenamingId(null);
    setRenameDraft('');
  };

  return (
    <main className="bg-desk text-inkLight min-h-[calc(100vh-4rem)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6">
        {/* Header Bar */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-hairline pb-5">
          <div className="space-y-1.5">
            <p className="text-xs font-medium text-inkMuted tabular-nums bn-text">
              ব্রাউজার স্টোরেজ · সংরক্ষিত {savedWorks.length} / {MAX_SAVED_WORKS}টি কার্ড
            </p>
            <h1 className="editorial-display text-2xl sm:text-3xl font-extrabold tracking-tight text-inkLight bn-text">
              আমার সংরক্ষিত কাজ
            </h1>
            <p className="text-xs sm:text-sm text-inkMuted bn-text">
              সেভ করা সব ফটোকার্ড এখান থেকে পুনরায় এডিট, ডুপ্লিকেট, নাম পরিবর্তন বা ডিলিট করতে পারবেন।
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
            <div className="relative">
              <Search className="w-4 h-4 text-inkMuted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="শিরোনাম দিয়ে খুঁজুন..."
                className="w-full sm:w-64 rounded-lg bg-panel border border-hairline pl-9 pr-8 py-2 text-xs sm:text-sm text-inkLight placeholder:text-inkMuted/80 outline-none focus:border-editorialTeal bn-text"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="সার্চ মুছুন"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-inkMuted hover:text-inkLight cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={onCreateNewCard}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-[#16181D] hover:bg-[#242830] text-[#F7F5F0] dark:bg-[#F1EFEA] dark:hover:bg-white dark:text-[#141619] text-xs sm:text-sm font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer bn-text"
            >
              <Plus className="w-4 h-4 shrink-0" />
              <span>নতুন কার্ড</span>
            </button>
          </div>
        </div>

        {/* Empty State or Filtered Results */}
        {savedWorks.length === 0 ? (
          <div className="rounded-xl bg-panel border border-hairline p-10 sm:p-14 text-center max-w-xl mx-auto space-y-4">
            <div className="w-12 h-12 rounded-xl bg-desk border border-hairline flex items-center justify-center mx-auto text-inkMuted">
              <FolderKanban className="w-6 h-6" />
            </div>
            <div className="space-y-1.5">
              <h2 className="text-lg font-bold text-inkLight bn-text">
                আপনার প্রজেক্ট তালিকা এখনো খালি
              </h2>
              <p className="text-xs sm:text-sm text-inkMuted leading-relaxed bn-text">
                এডিটরে যেকোনো ফটোকার্ড তৈরি করে উপরের "সেভ" বাটনে চাপ দিলে অটো-থাম্বনেইলসহ সর্বোচ্চ ৫০টি কার্ড এখানে জমা থাকবে।
              </p>
            </div>
            <button
              type="button"
              onClick={onCreateNewCard}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#16181D] hover:bg-[#242830] text-[#F7F5F0] dark:bg-[#F1EFEA] dark:hover:bg-white dark:text-[#141619] text-xs sm:text-sm font-bold transition-colors cursor-pointer bn-text"
            >
              <Plus className="w-4 h-4 shrink-0" />
              <span>প্রথম কার্ড তৈরি করুন</span>
            </button>
          </div>
        ) : filteredWorks.length === 0 ? (
          <div className="rounded-xl bg-panel border border-hairline p-10 text-center space-y-3">
            <p className="text-sm font-semibold text-inkLight bn-text">
              "{searchQuery}" শিরোনামে কোনো সেভ করা কার্ড পাওয়া যায়নি
            </p>
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="px-4 py-2 rounded-lg bg-elevated border border-hairline text-xs font-semibold text-inkLight cursor-pointer bn-text"
            >
              সার্চ মুছে সব দেখুন
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {filteredWorks.map((item) => {
              const isActive = item.id === activeWorkId;
              const isRenaming = renamingId === item.id;
              const isConfirmingDelete = confirmDeleteId === item.id;

              return (
                <article
                  key={item.id}
                  className={`rounded-xl bg-panel border p-3.5 flex flex-col justify-between gap-3 transition-colors ${
                    isActive ? 'border-editorialTeal' : 'border-hairline'
                  }`}
                >
                  {/* Thumbnail */}
                  <button
                    type="button"
                    onClick={() => onEditWork(item.id)}
                    className="w-full h-48 rounded-lg bg-desk border border-hairline overflow-hidden flex items-center justify-center cursor-pointer group"
                  >
                    {item.thumbnailDataUrl ? (
                      <img
                        src={item.thumbnailDataUrl}
                        alt={item.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-200"
                      />
                    ) : (
                      <div className="p-4 text-center space-y-1.5">
                        <FolderKanban className="w-6 h-6 mx-auto text-inkMuted" />
                        <p className="text-xs font-semibold text-inkLight line-clamp-2 bn-text">
                          {item.title}
                        </p>
                      </div>
                    )}
                  </button>

                  {/* Title / Inline Rename + Unboxed Metadata */}
                  <div className="space-y-1.5 min-w-0">
                    {isRenaming ? (
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          commitRename(item.id);
                        }}
                        className="flex items-center gap-1.5"
                      >
                        <input
                          type="text"
                          value={renameDraft}
                          onChange={(e) => setRenameDraft(e.target.value)}
                          autoFocus
                          className="flex-1 min-w-0 rounded-md bg-desk border border-editorialTeal px-2.5 py-1 text-xs font-semibold text-inkLight outline-none bn-text"
                        />
                        <button
                          type="submit"
                          aria-label="নাম সেভ করুন"
                          className="p-1.5 rounded-md bg-editorialTeal text-white cursor-pointer"
                        >
                          <Check className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setRenamingId(null)}
                          aria-label="বাতিল"
                          className="p-1.5 rounded-md bg-elevated border border-hairline text-inkMuted cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </form>
                    ) : (
                      <h2 className="text-sm font-bold text-inkLight truncate bn-text" title={item.title}>
                        {item.title}
                      </h2>
                    )}

                    <div className="flex items-center gap-1.5 text-[11.5px] text-inkMuted truncate tabular-nums bn-text">
                      <span className="truncate">{item.templateNameBn}</span>
                      <span aria-hidden="true">·</span>
                      <span className="shrink-0">{item.aspectRatio}</span>
                      <span aria-hidden="true">·</span>
                      <span className="shrink-0">{formatSavedTimestampBn(item.updatedAt)}</span>
                    </div>
                  </div>

                  {/* Card Actions */}
                  {isConfirmingDelete ? (
                    <div className="pt-2.5 border-t border-hairline flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-editorialCrimson bn-text">
                        মুছে ফেলবেন?
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            onDeleteWork(item.id);
                            setConfirmDeleteId(null);
                          }}
                          className="px-2.5 py-1.5 rounded-md bg-editorialCrimson text-white text-xs font-semibold cursor-pointer bn-text"
                        >
                          হ্যাঁ, মুছুন
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="px-2.5 py-1.5 rounded-md bg-elevated border border-hairline text-xs font-medium text-inkMuted cursor-pointer bn-text"
                        >
                          না
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="pt-2.5 border-t border-hairline flex items-center justify-between gap-1.5">
                      <button
                        type="button"
                        onClick={() => onEditWork(item.id)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-elevated hover:bg-hairline/70 border border-hairline text-xs font-semibold text-inkLight transition-colors whitespace-nowrap cursor-pointer bn-text"
                      >
                        <Edit3 className="w-3.5 h-3.5 shrink-0" />
                        <span>এডিট</span>
                      </button>

                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => onDuplicateWork(item.id)}
                          title="ডুপ্লিকেট"
                          aria-label="ডুপ্লিকেট"
                          className="p-1.5 rounded-md bg-desk hover:bg-elevated border border-hairline text-inkMuted hover:text-inkLight transition-colors cursor-pointer"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => startRename(item)}
                          title="নাম বদলান"
                          aria-label="নাম বদলান"
                          className="p-1.5 rounded-md bg-desk hover:bg-elevated border border-hairline text-inkMuted hover:text-inkLight transition-colors cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(item.id)}
                          title="মুছুন"
                          aria-label="মুছুন"
                          className="p-1.5 rounded-md bg-desk hover:bg-editorialCrimson/15 border border-hairline text-inkMuted hover:text-editorialCrimson transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
};
