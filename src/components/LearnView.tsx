import React from 'react';
import { ArrowRight, Command, Cpu, Image, Keyboard, Layers } from 'lucide-react';

interface LearnViewProps {
  onOpenEditor: () => void;
  onOpenTemplates: () => void;
}

const WORKFLOW_STEPS = [
  {
    num: '০১',
    title: 'কনটেন্ট, ছবি ও *হাইলাইট*',
    desc: 'কনটেন্ট ট্যাবে খবরের শিরোনাম, উপ-শিরোনাম এবং ছবি দিন। শিরোনামের কোনো শব্দকে *তারকা চিহ্ন* (*স্মার্ট ট্রাফিক*) দিয়ে ঘিরলে সেটি থিমের হাইলাইট রঙে দেখাবে।',
  },
  {
    num: '০২',
    title: '১৪৪টি টেমপ্লেট ও ২০ ফন্ট',
    desc: 'থিম ও ফন্ট ট্যাব থেকে নিউজপ্রিন্ট বা চারকোল প্যালেট বেছে নিন। বামে, মাঝে বা ডানে গ্লোবাল অ্যালাইনমেন্ট এবং প্রো টেমপ্লেটে ক্লিন ব্যাকগ্রাউন্ড মোড চালু করা যায়।',
  },
  {
    num: '০৩',
    title: 'সরাসরি ড্র্যাগ ও শেপ/স্টিকার',
    desc: 'ক্যানভাসের ওপর "✥ ড্র্যাগ মোড" বা "✎ টেক্সট এডিট" চালু করে যেকোনো লেখা, লোগো, ছবি, বর্ডার বা স্টিকার সরাসরি টেনে সরান ও ছোট-বড় করুন।',
  },
  {
    num: '০৪',
    title: 'স্পন্সর, QR ও প্রিভিউ',
    desc: 'স্পন্সর ট্যাবে ব্র্যান্ড স্ট্রিপ সেট করুন এবং Facebook, Instagram বা YouTube প্রিভিউ মোডে কার্ডটি কেমন দেখাবে তা যাচাই করে এক্সপোর্ট করুন।',
  },
];

const SHORTCUTS = [
  {
    keys: ['Space + Drag', 'Right-Click + Drag'],
    title: 'ছবি প্যান করুন (Pan Inside Frame)',
    desc: 'এডিটর ক্যানভাসে স্পেস চেপে ধরে বা মাউসের ডান বাটন চেপে টেনে ফ্রেমের ভেতর ছবির ফোকাস পজিশন ঠিক করুন।',
  },
  {
    keys: ['Ctrl + Z', 'Ctrl + Y / Ctrl+Shift+Z'],
    title: 'আনডু ও রিডু (Undo / Redo)',
    desc: 'ভুলবশত কোনো লেখা, রঙ বা লেআউট বদলে ফেললে ইনপুটের বাইরে থাকা অবস্থায় দ্রুত আগের ধাপে ফিরে যান বা পুনরায় প্রয়োগ করুন।',
  },
  {
    keys: ['Ctrl + V'],
    title: 'ক্লিপবোর্ড থেকে সরাসরি ছবি পেস্ট (Paste Image)',
    desc: 'স্ক্রিনশট বা কপি করা যেকোনো ছবি এডিটরে সরাসরি Ctrl + V চাপলেই মূল খবরের ছবি হিসেবে বসে যাবে।',
  },
];

export const LearnView: React.FC<LearnViewProps> = ({
  onOpenEditor,
  onOpenTemplates,
}) => {
  return (
    <main className="bg-desk text-inkLight min-h-[calc(100vh-4rem)]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-10">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-hairline pb-6">
          <div className="space-y-2 max-w-2xl">
            <p className="text-xs font-medium text-inkMuted bn-text">
              দ্রুত ব্যবহার নির্দেশিকা · বাংলা ও ইংরেজি ওয়ার্কফ্লো
            </p>
            <h1 className="editorial-display text-2xl sm:text-3xl font-extrabold tracking-tight text-inkLight [text-wrap:balance] bn-text">
              ElakaLens Press Studio গাইড ও শর্টকাট
            </h1>
            <p className="text-xs sm:text-sm text-inkMuted leading-relaxed bn-text">
              কয়েক মিনিটে পেশাদার নিউজ ফটোকার্ড তৈরির ৪ ধাপের নিয়ম, কীবোর্ড শর্টকাট, 4K/HD এক্সপোর্ট এবং AI অটোমেশন টিপস।
            </p>
          </div>
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onOpenTemplates}
              className="px-3.5 py-2 rounded-lg bg-panel hover:bg-elevated border border-hairline text-xs font-semibold text-inkLight transition-colors whitespace-nowrap cursor-pointer bn-text"
            >
              টেমপ্লেট দেখুন
            </button>
            <button
              type="button"
              onClick={onOpenEditor}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#16181D] hover:bg-[#242830] text-[#F7F5F0] dark:bg-[#F1EFEA] dark:hover:bg-white dark:text-[#141619] text-xs font-bold transition-colors whitespace-nowrap cursor-pointer bn-text"
            >
              <span>এডিটর খুলুন</span>
              <ArrowRight className="w-3.5 h-3.5 shrink-0" />
            </button>
          </div>
        </div>

        {/* Section 1: 4-Step Workflow */}
        <section className="space-y-4">
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 text-editorialTeal shrink-0" />
            <h2 className="editorial-display text-lg sm:text-xl font-bold text-inkLight bn-text">
              ৪-ধাপের নিউজরুম ওয়ার্কফ্লো (4-Step Workflow)
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {WORKFLOW_STEPS.map((step) => (
              <div
                key={step.num}
                className="rounded-xl bg-panel border border-hairline p-5 space-y-2"
              >
                <div className="text-xs font-mono tabular-nums font-bold text-editorialTeal">
                  ধাপ {step.num}
                </div>
                <h3 className="text-sm font-bold text-inkLight bn-text">{step.title}</h3>
                <p className="text-xs text-inkMuted leading-relaxed bn-text">{step.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Section 2: Keyboard Shortcuts */}
        <section className="space-y-4">
          <div className="flex items-center gap-2">
            <Keyboard className="w-4 h-4 text-editorialTeal shrink-0" />
            <h2 className="editorial-display text-lg sm:text-xl font-bold text-inkLight bn-text">
              প্রয়োজনীয় কীবোর্ড ও মাউস শর্টকাট
            </h2>
          </div>

          <div className="rounded-xl bg-panel border border-hairline divide-y divide-hairline">
            {SHORTCUTS.map((sc) => (
              <div
                key={sc.title}
                className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="space-y-1 max-w-2xl">
                  <h3 className="text-sm font-bold text-inkLight bn-text">{sc.title}</h3>
                  <p className="text-xs text-inkMuted leading-relaxed bn-text">{sc.desc}</p>
                </div>
                <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                  {sc.keys.map((k) => (
                    <kbd
                      key={k}
                      className="px-2.5 py-1 rounded-md bg-desk border border-hairline font-mono text-xs font-semibold text-inkLight whitespace-nowrap"
                    >
                      {k}
                    </kbd>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Section 3: 4K Export & AI Automation Tips */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="rounded-xl bg-panel border border-hairline p-5 sm:p-6 space-y-3">
            <div className="flex items-center gap-2 text-sm font-bold text-inkLight bn-text">
              <Image className="w-4 h-4 text-editorialTeal shrink-0" />
              <span>হাই-রেজল্যুশন ও 4K-রেডি এক্সপোর্ট টিপস</span>
            </div>
            <ul className="space-y-2 text-xs text-inkMuted leading-relaxed bn-text">
              <li>
                ১. পরিষ্কার প্রিন্ট ও সোশ্যাল শার্পনেসের জন্য সবসময় কম্পিউটার বা ফোনের লোকাল গ্যালারি থেকে হাই-রেজল্যুশন ছবি (ন্যূনতম ১০৮০px) আপলোড করুন।
              </li>
              <li>
                ২. বাইরের কিছু ওয়েবসাইটের URL ছবির CORS লকের কারণে PNG এক্সপোর্ট আটকাতে পারে—সে ক্ষেত্রে Ctrl+V পেস্ট বা ফাইল আপলোড সবচেয়ে নির্ভরযোগ্য।
              </li>
              <li>
                ৩. Facebook ও Instagram-এর জন্য ৪:৫ পোর্ট্রেট রেশিও (1080×1350) ব্যবহার করলে ফিডে কার্ড বড় ও স্পষ্ট দেখায়; আর স্কয়ার বা X/LinkedIn পোস্টের জন্য ১:১ (1080×1080) বেছে নিন।
              </li>
            </ul>
          </div>

          <div className="rounded-xl bg-panel border border-hairline p-5 sm:p-6 space-y-3">
            <div className="flex items-center gap-2 text-sm font-bold text-inkLight bn-text">
              <Cpu className="w-4 h-4 text-editorialCrimson shrink-0" />
              <span>AI অটোমেশন ও ব্র্যান্ড প্রিসেট টিপস</span>
            </div>
            <ul className="space-y-2 text-xs text-inkMuted leading-relaxed bn-text">
              <li>
                ১. "সেভ ও AI" ট্যাব থেকে আপনার চ্যানেলের লোগো, ফন্ট, রঙ ও ফুটারসহ সম্পূর্ণ Master Config JSON কপি বা ডাউনলোড করে রাখুন।
              </li>
              <li>
                ২. অটোমেশন স্ক্রিপ্ট বা যেকোনো AI অ্যাসিস্ট্যান্ট থেকে পাওয়া স্টোরি JSON (<span className="font-mono">headline, subhead, category, url</span>) সরাসরি ইনপুট করে এক ক্লিকে কার্ড তৈরি করুন।
              </li>
              <li>
                ৩. স্পন্সর ট্যাবে একাধিক স্পন্সর যোগ করে "Rotate" বা "Category Match" মোড চালু রাখলে প্রতি নতুন স্টোরির সাথে প্রাসঙ্গিক স্পন্সর ব্যানার স্বয়ংক্রিয়ভাবে বসবে।
              </li>
            </ul>
            <div className="pt-1 flex items-center gap-2 text-xs font-medium text-inkMuted bn-text">
              <Command className="w-3.5 h-3.5 text-editorialTeal shrink-0" />
              <span>টিপস: প্রতিটি সফল কার্ড "সেভ" বাটনে ক্লিক করে আমার কাজে জমা রাখুন।</span>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
};
