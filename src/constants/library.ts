import type {
  CustomElementKind,
  CustomLayoutBoxDef,
  FontDef,
  PaletteDef,
  SponsorItem,
  TemplateDef,
  TextElementKey,
} from '../types/studio';

export const STORAGE_KEY_WORKSPACE = 'elakalens_press_workspace_v4';
export const STORAGE_KEY_SPONSORS = 'elakalens_press_sponsors_v4';
export const STORAGE_KEY_PRESETS = 'elakalens_press_presets_v4';
export const STORAGE_KEY_FONTS = 'elakalens_press_custom_fonts_v1';
export const STORAGE_KEY_SAVED_WORKS = 'elakalens_press_saved_works_v1';
export const STORAGE_KEY_THEME = 'elakalens_press_theme_v1';

export const FONT_LIBRARY: FontDef[] = [
  { id: 'Noto Serif Bengali', label: 'নোটো সেরিফ', lang: 'bn', weight: 700, sample: 'সম্পাদকীয় সংবাদ' },
  { id: 'Hind Siliguri', label: 'হিন্দ শিলিগুড়ি', lang: 'bn', weight: 700, sample: 'আধুনিক নিউজ' },
  { id: 'Anek Bangla', label: 'অনেক বাংলা', lang: 'bn', weight: 800, sample: 'ব্রেকিং হেডলাইন' },
  { id: 'Tiro Bangla', label: 'তিরো বাংলা', lang: 'bn', weight: 400, sample: 'ক্লাসিক পত্রিকা' },
  { id: 'Mina', label: 'মিনা বোল্ড', lang: 'bn', weight: 700, sample: 'স্পষ্ট শিরোনাম' },
  { id: 'Alkatra', label: 'আলকাত্রা', lang: 'bn', weight: 700, sample: 'ডিসপ্লে স্টাইল' },
  { id: 'Galada', label: 'গালাদা স্ক্রিপ্ট', lang: 'bn', weight: 400, sample: 'ফিচার ও সংস্কৃতি' },
  { id: 'Baloo Da 2', label: 'বালু দা ২', lang: 'bn', weight: 800, sample: 'কমিউনিটি পোর্টাল' },
  { id: 'Atma', label: 'আত্মা ক্রিয়েটিভ', lang: 'bn', weight: 700, sample: 'ভিন্নধর্মী খবর' },
  { id: 'Noto Sans Bengali', label: 'নোটো স্যান্স', lang: 'bn', weight: 800, sample: 'নিউজরুম স্ট্যান্ডার্ড' },
  { id: 'Playfair Display', label: 'Playfair Display', lang: 'en', weight: 700, sample: 'Editorial Press' },
  { id: 'Fraunces', label: 'Fraunces Soft', lang: 'en', weight: 800, sample: 'Feature Story' },
  { id: 'Newsreader', label: 'Newsreader', lang: 'en', weight: 700, sample: 'Daily Broadsheet' },
  { id: 'DM Serif Display', label: 'DM Serif', lang: 'en', weight: 400, sample: 'Frontpage Ink' },
  { id: 'Bricolage Grotesque', label: 'Bricolage', lang: 'en', weight: 800, sample: 'Modern Dispatch' },
  { id: 'Syne', label: 'Syne Bold', lang: 'en', weight: 800, sample: 'Culture & Tech' },
  { id: 'Oswald', label: 'Oswald Impact', lang: 'en', weight: 700, sample: 'BREAKING WIRE' },
  { id: 'Bebas Neue', label: 'Bebas Neue', lang: 'en', weight: 400, sample: 'HEADLINE DESK' },
  { id: 'Space Grotesk', label: 'Space Grotesk', lang: 'en', weight: 700, sample: 'Civic Intel' },
  { id: 'Montserrat', label: 'Montserrat', lang: 'en', weight: 800, sample: 'Global Report' },
];

export const TEMPLATES: TemplateDef[] = [
  { id: 'shadhinjanapad_portal', isNew: true, nameBn: 'স্বাধীন জনপদ পোর্টাল', descBn: 'সার্চ পিল + রাউন্ড ছবি + রিবন CTA', icon: '<svg class="w-7 h-6 shrink-0" viewBox="0 0 28 24" fill="none"><rect x="1" y="1" width="26" height="22" rx="2.5" stroke="currentColor" stroke-width="1.4"/><rect x="8.5" y="2.3" width="11" height="2.4" rx="1.2" fill="#00B8FF" fill-opacity="0.45"/><rect x="3" y="6" width="22" height="9" rx="3" fill="#EF4444" fill-opacity="0.4"/><line x1="6" y1="17.2" x2="22" y2="17.2" stroke="currentColor" stroke-width="1.6"/><polygon points="9,19 19,19 18,21 9,21" fill="#F59E0B"/></svg>' },
  { id: 'defense_sky_poster', isNew: true, nameBn: 'ডিফেন্স স্কাই পোস্টার', descBn: 'স্কাই গ্রেডিয়েন্ট + সার্কেল ব্যাজ + কার্ল', icon: '<svg class="w-7 h-6 shrink-0" viewBox="0 0 28 24" fill="none"><rect x="1" y="1" width="26" height="22" rx="2.5" fill="#0284C7" fill-opacity="0.3" stroke="currentColor" stroke-width="1.4"/><line x1="4" y1="5.5" x2="24" y2="5.5" stroke="#FFFFFF" stroke-width="1.7"/><line x1="6" y1="8.2" x2="22" y2="8.2" stroke="#7DD3FC" stroke-width="1.6"/><circle cx="13" cy="14.5" r="3.4" fill="#10D96B"/><path d="M5 19.5L15 14l8 5.5" stroke="#E2E8F0" stroke-width="1.5"/></svg>' },
  { id: 'double_tilted_frame', isNew: true, nameBn: 'ডাবল টিল্টেড ব্রেকিং', descBn: 'বাঁকানো ডাবল ফ্রেম + অ্যাড টিকার', icon: '<svg class="w-7 h-6 shrink-0" viewBox="0 0 28 24" fill="none"><rect x="1" y="1" width="26" height="22" rx="2.5" stroke="currentColor" stroke-width="1.4"/><line x1="7" y1="4" x2="21" y2="4" stroke="#EF4444" stroke-width="1.8"/><rect x="5" y="6.2" width="18" height="9.5" rx="2" transform="rotate(-4 14 11)" fill="#EF4444" fill-opacity="0.45"/><rect x="5.5" y="6.5" width="17" height="9" rx="2" fill="#E2E8F0" fill-opacity="0.35" stroke="currentColor" stroke-width="1"/><line x1="6" y1="18.2" x2="22" y2="18.2" stroke="#FACC15" stroke-width="1.6"/><rect x="1" y="21" width="26" height="2" fill="#FFFFFF"/></svg>' },
  { id: 'sorboshesh_globe_frame', isNew: true, nameBn: 'সর্বশেষ নিউজ গ্লোব', descBn: 'বক্স হেডার + ডেট পিল + গ্লোব ডেক', icon: '<svg class="w-7 h-6 shrink-0" viewBox="0 0 28 24" fill="none"><rect x="1" y="1" width="26" height="22" rx="2.5" fill="#1E1B4B" stroke="currentColor" stroke-width="1.4"/><rect x="2.5" y="2.2" width="10" height="2.4" fill="#EF4444"/><rect x="14.5" y="2.2" width="11" height="2.4" stroke="#FFFFFF" stroke-width="0.9"/><rect x="10" y="5.4" width="8" height="2.2" rx="1.1" fill="#FFFFFF" stroke="#EF4444" stroke-width="0.8"/><rect x="3.5" y="8.4" width="21" height="8" fill="#FFFFFF" stroke="#EF4444" stroke-width="1.2"/><polygon points="7,23 9,20 19,20 21,23" fill="#EF4444"/></svg>' },
  { id: 'torn_paper_collage', isNew: true, nameBn: 'ছেঁড়া কাগজ কোলাজ', descBn: 'টর্ন পেপার + হলুদ মার্কার + রেড ডেক', icon: '<svg class="w-7 h-6 shrink-0" viewBox="0 0 28 24" fill="none"><rect x="1" y="1" width="26" height="22" rx="2.5" stroke="currentColor" stroke-width="1.4"/><rect x="1" y="12.5" width="26" height="10.5" fill="#DC2626" fill-opacity="0.65"/><rect x="3.5" y="6" width="21" height="8" rx="1.5" fill="#F8FAFC" stroke="currentColor" stroke-width="0.9"/><rect x="6" y="8.6" width="16" height="2.4" fill="#FACC15"/><circle cx="14" cy="14" r="1.6" fill="#10D96B"/></svg>' },
  { id: 'bdexpress_quote_fade', isNew: true, nameBn: 'বিডিএক্সপ্রেস কোট ফেড', descBn: 'হোয়াইট গ্রিড + লাল ব্লক + স্মুথ ফেড', icon: '<svg class="w-7 h-6 shrink-0" viewBox="0 0 28 24" fill="none"><rect x="1" y="1" width="26" height="22" rx="2.5" stroke="currentColor" stroke-width="1.4"/><line x1="3.5" y1="6.5" x2="13" y2="6.5" stroke="currentColor" stroke-width="1.6"/><rect x="14.5" y="5.2" width="9.5" height="2.6" fill="#DC2626"/><rect x="9" y="8.8" width="13" height="2.6" fill="#DC2626"/><rect x="1" y="14.5" width="26" height="8.5" fill="#64748B" fill-opacity="0.45"/></svg>' },
  { id: 'red_top_inset_quote', isNew: true, nameBn: 'লাল হেডার ও ইনসেট কোট', descBn: 'টপ লাল ডেক + সার্কেল ইনসেট + ২-রঙ', icon: '<svg class="w-7 h-6 shrink-0" viewBox="0 0 28 24" fill="none"><rect x="1" y="1" width="26" height="22" rx="2.5" stroke="currentColor" stroke-width="1.4"/><rect x="1" y="1" width="26" height="10.5" fill="#DC2626"/><rect x="12" y="1" width="4" height="3.2" rx="0.8" fill="#FFFFFF"/><rect x="5" y="5.2" width="18" height="8.5" fill="#94A3B8" stroke="#FFFFFF" stroke-width="1.1"/><circle cx="8.5" cy="9.5" r="2.4" fill="#00B8FF" stroke="#FFFFFF" stroke-width="0.9"/><line x1="5" y1="16.8" x2="23" y2="16.8" stroke="currentColor" stroke-width="1.6"/><line x1="6" y1="19.5" x2="22" y2="19.5" stroke="#DC2626" stroke-width="1.6"/></svg>' },
  { id: 'news24_circle_quote', isNew: true, nameBn: 'নিউজ২৪ সার্কেল কোট', descBn: 'গোল পোর্ট্রেট + কোট বক্স + স্পিকার', icon: '<svg class="w-7 h-6 shrink-0" viewBox="0 0 28 24" fill="none"><rect x="1" y="1" width="26" height="22" rx="2.5" stroke="currentColor" stroke-width="1.4"/><circle cx="14" cy="7.2" r="4.3" fill="#00B8FF" fill-opacity="0.45" stroke="currentColor" stroke-width="1.1"/><rect x="4" y="11" width="20" height="6.5" rx="1.5" stroke="#DC2626" stroke-width="1.2"/><line x1="7" y1="14.2" x2="21" y2="14.2" stroke="currentColor" stroke-width="1.5"/><rect x="1" y="20.5" width="26" height="2.5" fill="#991B1B"/></svg>' },
  { id: 'protifolon_center_emblem', isNew: true, nameBn: 'প্রতিফলন সেন্টার এমব্লেম', descBn: 'লাল রাউন্ড ফ্রেম + সেন্টার লোগো বক্স', icon: '<svg class="w-7 h-6 shrink-0" viewBox="0 0 28 24" fill="none"><rect x="1" y="1" width="26" height="22" rx="2.5" stroke="currentColor" stroke-width="1.4"/><rect x="3" y="4" width="22" height="9.5" rx="3" fill="#10D96B" fill-opacity="0.35" stroke="#DC2626" stroke-width="1.4"/><rect x="11.5" y="11.5" width="5" height="4.5" rx="1" fill="#FFFFFF" stroke="#DC2626" stroke-width="1"/><line x1="5" y1="18.2" x2="23" y2="18.2" stroke="#DC2626" stroke-width="1.6"/><rect x="1" y="20.8" width="26" height="2.2" fill="#DC2626"/></svg>' },

  { id: 'good_news_marker', isNew: true, nameBn: 'গুড নিউজ হাইলাইট', descBn: 'মার্কার ব্রাশ হাইলাইট + ফ্রেম ছবি', icon: '<svg class="w-7 h-6 shrink-0" viewBox="0 0 28 24" fill="none"><rect x="1" y="1" width="26" height="22" rx="2.5" stroke="currentColor" stroke-width="1.4"/><line x1="3" y1="4.5" x2="25" y2="4.5" stroke="currentColor" stroke-width="1"/><rect x="3.5" y="6.5" width="12" height="2.6" fill="#FACC15"/><line x1="4" y1="11" x2="21" y2="11" stroke="currentColor" stroke-width="1.6"/><rect x="4" y="13.5" width="19" height="7" fill="#F59E0B" fill-opacity="0.45"/><path d="M21 21.5h4l-1.5-1.5" stroke="currentColor" stroke-width="1.3"/></svg>' },
  { id: 'speaker_quote_banner', isNew: true, nameBn: 'কোটেশন ও স্পিকার ব্যানার', descBn: 'টপ পোর্ট্রেট + উক্তি ও বক্তা ব্যানার', icon: '<svg class="w-7 h-6 shrink-0" viewBox="0 0 28 24" fill="none"><rect x="1" y="1" width="26" height="22" rx="2.5" stroke="currentColor" stroke-width="1.4"/><rect x="1" y="1" width="26" height="11" fill="#10D96B" fill-opacity="0.32"/><line x1="1" y1="12" x2="27" y2="12" stroke="#F59E0B" stroke-width="1.6" stroke-dasharray="2 1.5"/><line x1="5" y1="16" x2="23" y2="16" stroke="currentColor" stroke-width="1.6"/><rect x="8" y="18.5" width="12" height="2.8" fill="#F59E0B"/></svg>' },
  { id: 'world_map_breaking', isNew: true, nameBn: 'ওয়ার্ল্ড ম্যাপ ব্রেকিং', descBn: 'রাউন্ড ছবি + সেন্টার পিল + লাল বার', icon: '<svg class="w-7 h-6 shrink-0" viewBox="0 0 28 24" fill="none"><rect x="1" y="1" width="26" height="22" rx="2.5" stroke="currentColor" stroke-width="1.4"/><rect x="1" y="1" width="26" height="11" rx="2" fill="#00B8FF" fill-opacity="0.32"/><rect x="8" y="10.5" width="12" height="3" rx="1.5" fill="#EF4444"/><rect x="3" y="15" width="1.5" height="4.5" fill="#EF4444"/><line x1="6.5" y1="16.5" x2="24" y2="16.5" stroke="currentColor" stroke-width="1.6"/><rect x="1" y="20.5" width="26" height="2.5" fill="#EF4444"/></svg>' },
  { id: 'sorboshesh_frame', isNew: true, nameBn: 'সর্বশেষ সংবাদ ফ্রেম', descBn: 'ডার্ক টিল + লাল বর্ডার + ট্রাপিজয়েড', icon: '<svg class="w-7 h-6 shrink-0" viewBox="0 0 28 24" fill="none"><rect x="1" y="1" width="26" height="22" rx="2.5" fill="#062832" stroke="currentColor" stroke-width="1.4"/><rect x="2.5" y="2.5" width="2.2" height="3" fill="#EF4444"/><rect x="19" y="2.5" width="6.5" height="2.6" fill="#FFFFFF" stroke="#EF4444" stroke-width="0.8"/><rect x="3.5" y="6.5" width="21" height="9" fill="#FFFFFF" stroke="#EF4444" stroke-width="1.3"/><polygon points="7,23 9,19.8 19,19.8 21,23" fill="#EF4444"/></svg>' },
  { id: 'live_breaking_bullet', isNew: true, nameBn: 'লাইভ ব্রেকিং বুলেট', descBn: 'LIVE ব্যাজ + স্ল্যাশ ব্রেকিং + ফ্রেম', icon: '<svg class="w-7 h-6 shrink-0" viewBox="0 0 28 24" fill="none"><rect x="1" y="1" width="26" height="22" rx="2.5" fill="#090A0D" stroke="currentColor" stroke-width="1.4"/><rect x="19" y="2.5" width="6" height="2.4" rx="1.2" fill="#EF4444"/><rect x="1" y="9" width="18" height="3.2" fill="#EF4444"/><rect x="9" y="12.2" width="10" height="2.8" fill="#FFFFFF"/><rect x="3.5" y="16" width="21" height="5.5" stroke="#FFFFFF" stroke-width="1"/></svg>' },
  { id: 'crimson_world_deck', isNew: true, nameBn: 'ফ্যামিলি কার্ড ক্রিমসন', descBn: 'লাল বর্ডার ছবি + গোল্ড হাইলাইট', icon: '<svg class="w-7 h-6 shrink-0" viewBox="0 0 28 24" fill="none"><rect x="1" y="1" width="26" height="22" rx="2.5" fill="#7F1D1D" stroke="currentColor" stroke-width="1.4"/><rect x="2.5" y="2" width="23" height="10.5" fill="#00B8FF" fill-opacity="0.35" stroke="#DC2626" stroke-width="1.4"/><line x1="6" y1="15.5" x2="22" y2="15.5" stroke="#FFFFFF" stroke-width="1.6"/><line x1="7" y1="18.2" x2="21" y2="18.2" stroke="#FACC15" stroke-width="1.6"/><rect x="1" y="21" width="26" height="2" fill="#450A0A"/></svg>' },
  { id: 'alap_quote_portrait', isNew: true, nameBn: 'আলাপ উক্তি ও পোর্ট্রেট', descBn: 'উপরে হলুদ উক্তি + মাঝে লাল পিল', icon: '<svg class="w-7 h-6 shrink-0" viewBox="0 0 28 24" fill="none"><rect x="1" y="1" width="26" height="22" rx="2.5" fill="#18181B" stroke="currentColor" stroke-width="1.4"/><line x1="5" y1="7.5" x2="23" y2="7.5" stroke="#FACC15" stroke-width="1.6"/><line x1="7" y1="10.2" x2="21" y2="10.2" stroke="#FACC15" stroke-width="1.6"/><rect x="6" y="12.5" width="16" height="4" rx="2" fill="#EF4444"/><circle cx="14" cy="19.5" r="3" fill="#94A3B8"/></svg>' },
  { id: 'break_news_ribbon_box', isNew: true, nameBn: 'ব্রেক নিউজ রিবন বক্স', descBn: 'নেভি-রেড গ্রেডিয়েন্ট + স্ল্যাশ রিবন', icon: '<svg class="w-7 h-6 shrink-0" viewBox="0 0 28 24" fill="none"><rect x="1" y="1" width="26" height="22" rx="2.5" fill="#0F172A" stroke="currentColor" stroke-width="1.4"/><rect x="4" y="4.5" width="20" height="9.5" fill="#38BDF8" fill-opacity="0.3" stroke="#FFFFFF" stroke-width="1.1"/><rect x="5" y="12.5" width="18" height="3" fill="#EF4444"/><line x1="6" y1="18" x2="22" y2="18" stroke="#FFFFFF" stroke-width="1.5"/></svg>' },
  { id: 'dark_bbc_breaking', isNew: true, nameBn: 'ডার্ক বিবিসি ব্রেকিং', descBn: 'স্ল্যাশ ব্রেকিং + ডুয়াল পিল বাটন', icon: '<svg class="w-7 h-6 shrink-0" viewBox="0 0 28 24" fill="none"><rect x="1" y="1" width="26" height="22" rx="2.5" fill="#09090B" stroke="currentColor" stroke-width="1.4"/><rect x="20" y="2.5" width="5.5" height="2.4" fill="#EF4444"/><rect x="3" y="12.5" width="8" height="2.5" fill="#EF4444"/><rect x="11" y="12.5" width="5.5" height="2.5" fill="#FFFFFF"/><line x1="3" y1="17" x2="23" y2="17" stroke="#FFFFFF" stroke-width="1.6"/><rect x="3" y="19.8" width="8" height="2" rx="1" fill="#EF4444"/><rect x="13" y="19.8" width="12" height="2" rx="1" fill="#EF4444"/></svg>' },
  { id: 'news_update_poster', isNew: true, nameBn: 'নিউজ আপডেট ওভারলে', descBn: 'টপ বিগ টাইটেল + বটম লেফট হেডলাইন', icon: '<svg class="w-7 h-6 shrink-0" viewBox="0 0 28 24" fill="none"><rect x="1" y="1" width="26" height="22" rx="2.5" fill="#1E293B" stroke="currentColor" stroke-width="1.4"/><line x1="5" y1="4.5" x2="23" y2="4.5" stroke="#FFFFFF" stroke-width="2.2"/><rect x="16" y="6.8" width="7" height="2.4" fill="#F87171"/><line x1="3.5" y1="14.5" x2="13" y2="14.5" stroke="#FFFFFF" stroke-width="1.8"/><line x1="3.5" y1="17.5" x2="15" y2="17.5" stroke="#EF4444" stroke-width="1.8"/></svg>' },

  { id: 'angled_breaking_deck', isNew: true, nameBn: 'অ্যাঙ্গেল ব্রেকিং ডেক', descBn: 'তির্যক হেডার + লাল সোশ্যাল বার', icon: '<svg class="w-7 h-6 shrink-0" viewBox="0 0 28 24" fill="none"><rect x="1" y="1" width="26" height="22" rx="2.5" stroke="currentColor" stroke-width="1.4"/><polygon points="1,1 13,1 10,6 1,6" fill="#00B8FF"/><polygon points="17,2 27,2 27,5.5 15.5,5.5" fill="#EF4444"/><rect x="1" y="13" width="26" height="6.5" fill="#1E293B"/><rect x="1" y="19.5" width="26" height="3.5" fill="#EF4444"/></svg>' },
  { id: 'seam_logo_overlap', isNew: true, nameBn: 'সেম-লোগো ওভারল্যাপ', descBn: 'ছবির সীমানায় লোগো + সাইড বার', icon: '<svg class="w-7 h-6 shrink-0" viewBox="0 0 28 24" fill="none"><rect x="1" y="1" width="26" height="22" rx="2.5" stroke="currentColor" stroke-width="1.4"/><rect x="1" y="1" width="26" height="11" fill="#00B8FF" fill-opacity="0.35"/><rect x="2.5" y="9.5" width="11" height="4" rx="1.5" fill="#0F172A" stroke="#00B8FF" stroke-width="1"/><rect x="3" y="15.5" width="1.8" height="5" fill="#F1F0EC"/><line x1="7" y1="16.5" x2="23" y2="16.5" stroke="currentColor" stroke-width="1.8"/></svg>' },
  { id: 'mid_band_broadsheet', isNew: true, nameBn: 'মিড-ব্যান্ড ব্রডশিট', descBn: 'মাঝে তারিখ ব্যান্ড + বটম বার', icon: '<svg class="w-7 h-6 shrink-0" viewBox="0 0 28 24" fill="none"><rect x="1" y="1" width="26" height="22" rx="2.5" stroke="currentColor" stroke-width="1.4"/><rect x="1" y="1" width="26" height="10" fill="#10D96B" fill-opacity="0.35"/><rect x="1" y="11" width="26" height="3" fill="#2563EB"/><line x1="6" y1="16.5" x2="22" y2="16.5" stroke="currentColor" stroke-width="1.8"/><rect x="1" y="20" width="26" height="3" fill="#2563EB"/></svg>' },
  { id: 'campus_portal_frame', isNew: true, nameBn: 'ক্যাম্পাস / পোর্টাল ফ্রেম', descBn: 'রাউন্ড ফ্রেম ছবি + ডুয়াল রুল', icon: '<svg class="w-7 h-6 shrink-0" viewBox="0 0 28 24" fill="none"><rect x="1" y="1" width="26" height="22" rx="2.5" stroke="currentColor" stroke-width="1.4"/><rect x="3" y="4.5" width="22" height="9" rx="2.5" fill="#00B8FF" fill-opacity="0.35" stroke="currentColor" stroke-width="1"/><line x1="5" y1="16" x2="23" y2="16" stroke="currentColor" stroke-width="1.8"/><line x1="2" y1="18.8" x2="14" y2="18.8" stroke="#1E293B" stroke-width="1.8"/><line x1="14" y1="18.8" x2="26" y2="18.8" stroke="#EF4444" stroke-width="1.8"/></svg>' },
  { id: 'floating_white_card', isNew: true, nameBn: 'ওভারল্যাপিং হোয়াইট কার্ড', descBn: 'ফুল ছবি + ভাসমান সাদা বক্স', icon: '<svg class="w-7 h-6 shrink-0" viewBox="0 0 28 24" fill="none"><rect x="1" y="1" width="26" height="22" rx="2.5" fill="#00B8FF" fill-opacity="0.28" stroke="currentColor" stroke-width="1.4"/><rect x="16" y="8" width="8.5" height="3.2" rx="1.2" fill="#EF4444"/><rect x="3.5" y="10.5" width="21" height="9" rx="2" fill="#F8FAFC"/><line x1="7" y1="14" x2="21" y2="14" stroke="#0F172A" stroke-width="1.8"/></svg>' },
  { id: 'center_badge_pill_card', isNew: true, nameBn: 'সেন্টার ব্যাজ ও পিল CTA', descBn: 'মাঝে ব্রেকিং পিল + অ্যাকশন বাটন', icon: '<svg class="w-7 h-6 shrink-0" viewBox="0 0 28 24" fill="none"><rect x="1" y="1" width="26" height="22" rx="2.5" stroke="currentColor" stroke-width="1.4"/><rect x="1" y="1" width="26" height="10" fill="#10D96B" fill-opacity="0.3"/><rect x="4" y="11" width="20" height="9.5" rx="2" fill="#E2E8F0"/><rect x="7" y="9" width="14" height="3.6" rx="1.8" fill="#2563EB"/><rect x="9" y="19" width="10" height="3" rx="1.5" fill="#2563EB"/></svg>' },
  { id: 'left_stripe_editorial', isNew: true, nameBn: 'লেফট স্ট্রাইপ এডিটোরিয়াল', descBn: 'বামে ফুল লাল বার + প্রোগ্রেস রুল', icon: '<svg class="w-7 h-6 shrink-0" viewBox="0 0 28 24" fill="none"><rect x="1" y="1" width="26" height="22" rx="2.5" stroke="currentColor" stroke-width="1.4"/><rect x="1" y="1" width="3.5" height="22" fill="#EF4444"/><rect x="4.5" y="1" width="22.5" height="10.5" fill="#F2C94C" fill-opacity="0.35"/><rect x="6" y="10" width="9" height="3" fill="#EF4444"/><line x1="6" y1="16" x2="22" y2="16" stroke="currentColor" stroke-width="1.8"/></svg>' },
  { id: 'inset_circle_overlay', isNew: true, nameBn: 'ইনসেট সার্কেল ব্রেকিং', descBn: 'গোল ইনসেট ছবি + রেড ভিনিয়েট', icon: '<svg class="w-7 h-6 shrink-0" viewBox="0 0 28 24" fill="none"><rect x="1" y="1" width="26" height="22" rx="2.5" fill="#EF4444" fill-opacity="0.28" stroke="currentColor" stroke-width="1.4"/><circle cx="8" cy="8.5" r="4.2" fill="#00B8FF" fill-opacity="0.5" stroke="#FFFFFF" stroke-width="1.3"/><rect x="9" y="13.5" width="10" height="2.6" rx="1.3" fill="#EF4444"/><line x1="5" y1="18.5" x2="23" y2="18.5" stroke="#FFFFFF" stroke-width="1.8"/></svg>' },
  { id: 'lower_third_signal', isNew: true, nameBn: 'সিগন্যাল লোয়ার-থার্ড', descBn: 'ডুয়াল রিবন + লাল হাইলাইট ব্লক', icon: '<svg class="w-7 h-6 shrink-0" viewBox="0 0 28 24" fill="none"><rect x="1" y="1" width="26" height="22" rx="2.5" stroke="currentColor" stroke-width="1.4"/><rect x="1" y="3" width="9" height="3" fill="#EF4444"/><rect x="1" y="11.5" width="12" height="2.5" fill="#EF4444"/><line x1="3" y1="16" x2="22" y2="16" stroke="currentColor" stroke-width="1.8"/><rect x="3" y="18" width="16" height="2.6" fill="#EF4444"/></svg>' },

  { id: 'print_editorial', nameBn: 'প্রিন্ট এডিটোরিয়াল', descBn: 'ক্লিন ফটো ও ম্যাট টেক্সট ডেক' },
  { id: 'masthead_frame', nameBn: 'মাস্টহেড ফ্রেম', descBn: 'আলাদা টপ হেডার + ফ্রেমড ছবি' },
  { id: 'magazine_split', nameBn: 'ম্যাগাজিন ফিচার', descBn: 'ফুল-ব্লিড ছবি + বটম স্ক্রিম' },
  { id: 'headline_desk', nameBn: 'হেডলাইন ডেস্ক', descBn: 'ওপরে শিরোনাম + নিচে ছবি' },
  { id: 'broadsheet_front', nameBn: 'ব্রডশিট ফ্রন্টপেজ', descBn: 'ডাবল-রুল সংবাদপত্র স্টাইল' },
  { id: 'floating_sheet', nameBn: 'ফ্লোটিং প্রেস শিট', descBn: 'ছবির ওপর ভাসমান পেপার কার্ড' },
  { id: 'polaroid_press', nameBn: 'আর্কাইভ প্রেস ফ্রেম', descBn: 'চারপাশে প্রিন্ট বর্ডার ম্যাট' },
  { id: 'photo_essay', nameBn: 'ফটো-এসে ডকুমেন্টারি', descBn: 'বড় ফটোজার্নালিজম ফ্রেম' },
  { id: 'side_column', nameBn: 'সাইড কলাম স্প্লিট', descBn: 'বামে ছবি ও ডানে কলাম' },
  { id: 'breaking_wire', nameBn: 'ব্রেকিং ওয়্যার ডেস্ক', descBn: 'হাই-ইমপ্যাক্ট নিউজরুম ওয়্যার' },
  { id: 'quote_column', nameBn: 'মতামত ও উদ্ধৃতি', descBn: 'কোটেশন মার্ক + কলাম লুক' },
  { id: 'minimal_digest', nameBn: 'মিনিমাল ডাইজেস্ট', descBn: 'আন্তর্জাতিক হোয়াইটস্পেস' },
  { id: 'quote_portrait_card', nameBn: 'কোট ও পোর্ট্রেট কার্ড', descBn: 'গোল পোর্ট্রেট + উদ্ধৃতি ও বক্তা' },
  { id: 'breaking_ticker_card', nameBn: 'ব্রেকিং টিকার কার্ড', descBn: 'জরুরি ব্রডকাস্ট বার + নিচে টিকার' },
  { id: 'video_interview_split', nameBn: 'ভিডিও ও সাক্ষাৎকার কার্ড', descBn: 'প্লে আইকন ভিডিও ফ্রেম + ডেক' },
  { id: 'nr_top_headline_framed', isNewsroom: true, nameBn: 'টপ হেডলাইন ও ফ্রেমড ফটো', descBn: 'উপরে শিরোনাম + নিচে ম্যাট ফ্রেম ছবি' },
  { id: 'nr_seam_overlap_card', isNewsroom: true, nameBn: 'সিম ওভারল্যাপ কার্ড', descBn: 'ছবির সীমানায় ভাসমান কার্ড ও ব্যাজ' },
  { id: 'nr_atmospheric_fullbleed', isNewsroom: true, nameBn: 'অ্যাটমোসফেরিক ফুল-ব্লিড', descBn: 'পুরো কার্ডে ছবি + স্মুথ ডার্ক স্ক্রিম' },
  { id: 'nr_quote_floating_portrait', isNewsroom: true, nameBn: 'ভাসমান কোট ও গোল পোর্ট্রেট', descBn: 'কার্ডের কোনায় গোল ছবি + বড় উক্তি' },
  { id: 'nr_quote_split_editorial', isNewsroom: true, nameBn: 'স্প্লিট ফেদার কোট', descBn: 'বামে ফেদার পোর্ট্রেট + ডানে উক্তি' },
  { id: 'nr_breaking_broadcast_ticker', isNewsroom: true, nameBn: 'টিভি ব্রডকাস্ট ও টিকার', descBn: 'লাইভ বার + লোয়ার-থার্ড + টিকার টেপ' },
  { id: 'nr_data_table_brief', isNewsroom: true, nameBn: 'ডাটা টেবিল ও চাকরির কার্ড', descBn: 'সংক্ষিপ্ত তথ্য সারণি + থাম্বনেইল' },
  { id: 'nr_sports_scoreboard_card', isNewsroom: true, nameBn: 'স্পোর্টস স্কোরবোর্ড কার্ড', descBn: 'ডায়াগনাল কাট ছবি + স্কোর টাইলস' },
  { id: 'nr_split_interview_faceoff', isNewsroom: true, nameBn: '৫০/৫০ ফেসঅফ সাক্ষাৎকার', descBn: 'বামে ফুল ছবি + ডানে এডিটোরিয়াল প্যানেল' },
  { id: 'nr_broadsheet_newspaper', isNewsroom: true, nameBn: 'ব্রডশিট ফ্রন্টপেজ প্রো', descBn: 'ডাবল রুল মাস্টহেড + কলাম ক্যাপশন' },
  { id: 'nr_video_reels_frame', isNewsroom: true, nameBn: 'সিনেমা ও রিলস প্লেয়ার', descBn: 'প্লে বাটন + টাইমলাইন স্ক্রাবার ফ্রেম' },
  { id: 'nr_ornamental_literature', isNewsroom: true, nameBn: 'সাহিত্য ও বুক ফ্রেম', descBn: 'মার্জিন বর্ডার + মেডালিয়ন + ফুলের রুল' },
  { id: 'nr_photo_first_split', isNewsroom: true, nameBn: 'ছবি-প্রথম স্প্লিট', descBn: 'উপরে ছবি + নিচে শক্ত হেডলাইন ডেক' },
  { id: 'nr_magazine_stack', isNewsroom: true, nameBn: 'ম্যাগাজিন স্ট্যাক', descBn: 'ফুল-ব্লিড ছবি + নিচের তৃতীয়াংশে শিরোনাম' },
  { id: 'nr_kicker_lead', isNewsroom: true, nameBn: 'কিকার-নেতৃত্বাধীন সম্পাদকীয়', descBn: 'কিকার + বড় শিরোনাম + নিচে ছবি' },
  { id: 'custom_builder', nameBn: '✦ কাস্টম ডিজাইন', descBn: 'নিজের মতো ছবি ও লেআউট' },
];

export const CUSTOM_LAYOUT_BOXES: CustomLayoutBoxDef[] = [
  {
    id: 'classic_top',
    nameBn: 'টপ ফটো এডিটোরিয়াল',
    descBn: 'উপরে ৫৪% ছবি + নিচে শিরোনাম',
    photoLayout: 'top',
    photoHeightPct: 54,
    photoRadius: 0,
    overlayOpacity: 68,
    logoPos: 'left',
    textAlign: 'left',
    iconSvg: '<svg class="w-8 h-7 shrink-0" viewBox="0 0 32 28" fill="none"><rect x="1.5" y="1.5" width="29" height="25" rx="3" stroke="currentColor" stroke-width="1.5"/><rect x="2" y="2" width="28" height="13" rx="2" fill="#00B8FF" fill-opacity="0.45"/><line x1="5" y1="18.5" x2="25" y2="18.5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><line x1="5" y1="22.5" x2="19" y2="22.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" opacity="0.65"/></svg>',
  },
  {
    id: 'bottom_photo',
    nameBn: 'বটম ফটো ডেক',
    descBn: 'উপরে শিরোনাম + নিচে রাউন্ড ছবি',
    photoLayout: 'bottom',
    photoHeightPct: 50,
    photoRadius: 12,
    overlayOpacity: 68,
    logoPos: 'left',
    textAlign: 'left',
    iconSvg: '<svg class="w-8 h-7 shrink-0" viewBox="0 0 32 28" fill="none"><rect x="1.5" y="1.5" width="29" height="25" rx="3" stroke="currentColor" stroke-width="1.5"/><line x1="5" y1="6" x2="25" y2="6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><line x1="5" y1="10" x2="19" y2="10" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" opacity="0.65"/><rect x="4" y="13" width="24" height="11" rx="2.5" fill="#10D96B" fill-opacity="0.45"/></svg>',
  },
  {
    id: 'full_scrim',
    nameBn: 'ফুল ব্যাকগ্রাউন্ড ওভারলে',
    descBn: 'পুরো কার্ডে ছবি + ডার্ক শেড',
    photoLayout: 'full_bg',
    photoHeightPct: 54,
    photoRadius: 0,
    overlayOpacity: 72,
    logoPos: 'left',
    textAlign: 'left',
    iconSvg: '<svg class="w-8 h-7 shrink-0" viewBox="0 0 32 28" fill="none"><rect x="1.5" y="1.5" width="29" height="25" rx="3" fill="#00B8FF" fill-opacity="0.32" stroke="currentColor" stroke-width="1.5"/><line x1="5" y1="17" x2="26" y2="17" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round"/><line x1="5" y1="21.5" x2="20" y2="21.5" stroke="#F2C94C" stroke-width="2" stroke-linecap="round"/></svg>',
  },
  {
    id: 'inset_card',
    nameBn: 'রাউন্ডেড ইনসেট ফ্রেম',
    descBn: 'হেডার + চারপাশে মার্জিন ছবি',
    photoLayout: 'inset',
    photoHeightPct: 52,
    photoRadius: 18,
    overlayOpacity: 68,
    logoPos: 'masthead',
    textAlign: 'left',
    iconSvg: '<svg class="w-8 h-7 shrink-0" viewBox="0 0 32 28" fill="none"><rect x="1.5" y="1.5" width="29" height="25" rx="3" stroke="currentColor" stroke-width="1.5"/><rect x="5" y="4.5" width="22" height="11" rx="2.5" fill="#00B8FF" fill-opacity="0.45"/><line x1="5" y1="19" x2="25" y2="19" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><line x1="5" y1="23" x2="18" y2="23" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" opacity="0.65"/></svg>',
  },
  {
    id: 'center_poster',
    nameBn: 'সেন্টার পোস্টার কার্ড',
    descBn: 'মাঝখানে অ্যালাইন করা শিরোনাম',
    photoLayout: 'top',
    photoHeightPct: 50,
    photoRadius: 0,
    overlayOpacity: 68,
    logoPos: 'masthead',
    textAlign: 'center',
    iconSvg: '<svg class="w-8 h-7 shrink-0" viewBox="0 0 32 28" fill="none"><rect x="1.5" y="1.5" width="29" height="25" rx="3" stroke="currentColor" stroke-width="1.5"/><rect x="2" y="2" width="28" height="12" rx="1.5" fill="#F2C94C" fill-opacity="0.42"/><line x1="7" y1="18" x2="25" y2="18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><line x1="10" y1="22" x2="22" y2="22" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" opacity="0.65"/></svg>',
  },
  {
    id: 'hero_photo',
    nameBn: 'বড় ফটো স্টোরি (৬৬%)',
    descBn: 'ছবি বেশি জায়গা জুড়ে + ডানে লোগো',
    photoLayout: 'top',
    photoHeightPct: 66,
    photoRadius: 0,
    overlayOpacity: 68,
    logoPos: 'right',
    textAlign: 'left',
    iconSvg: '<svg class="w-8 h-7 shrink-0" viewBox="0 0 32 28" fill="none"><rect x="1.5" y="1.5" width="29" height="25" rx="3" stroke="currentColor" stroke-width="1.5"/><rect x="2" y="2" width="28" height="16.5" rx="1.5" fill="#10D96B" fill-opacity="0.45"/><line x1="5" y1="22" x2="25" y2="22" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  },
  {
    id: 'headline_focus',
    nameBn: 'হেডলাইন ফোকাস (৩৮%)',
    descBn: 'ছোট ব্যানার ছবি + বড় শিরোনাম',
    photoLayout: 'top',
    photoHeightPct: 38,
    photoRadius: 0,
    overlayOpacity: 68,
    logoPos: 'left',
    textAlign: 'left',
    iconSvg: '<svg class="w-8 h-7 shrink-0" viewBox="0 0 32 28" fill="none"><rect x="1.5" y="1.5" width="29" height="25" rx="3" stroke="currentColor" stroke-width="1.5"/><rect x="2" y="2" width="28" height="9" rx="1.5" fill="#00B8FF" fill-opacity="0.45"/><line x1="5" y1="14.5" x2="26" y2="14.5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><line x1="5" y1="18.5" x2="24" y2="18.5" stroke="currentColor" stroke-width="2" stroke-linecap="round" opacity="0.8"/><line x1="5" y1="22.5" x2="18" y2="22.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" opacity="0.6"/></svg>',
  },
  {
    id: 'quote_text_only',
    nameBn: 'ছবি ছাড়া টাইপোগ্রাফি',
    descBn: 'ক্লিন ব্যাকগ্রাউন্ড ও বোল্ড টেক্সট',
    photoLayout: 'none',
    photoHeightPct: 54,
    photoRadius: 0,
    overlayOpacity: 68,
    logoPos: 'left',
    textAlign: 'left',
    iconSvg: '<svg class="w-8 h-7 shrink-0" viewBox="0 0 32 28" fill="none"><rect x="1.5" y="1.5" width="29" height="25" rx="3" stroke="currentColor" stroke-width="1.5"/><rect x="5" y="9" width="2.5" height="10" rx="1" fill="#00B8FF"/><line x1="10" y1="10.5" x2="26" y2="10.5" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><line x1="10" y1="14.5" x2="24" y2="14.5" stroke="currentColor" stroke-width="2" stroke-linecap="round" opacity="0.8"/><line x1="10" y1="18.5" x2="19" y2="18.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" opacity="0.6"/></svg>',
  },
];

export const PALETTES: PaletteDef[] = [
  { id: 'newsprint_ivory', name: 'নিউজপ্রিন্ট আইভরি', bg: '#F3EFE6', surface: '#E8E2D5', text: '#16181C', accent: '#B8292F', highlight: '#B8292F' },
  { id: 'matte_charcoal', name: 'ম্যাট চারকোল', bg: '#16191D', surface: '#1E2228', text: '#F2F0EA', accent: '#00A8E8', highlight: '#F2C94C' },
  { id: 'deep_forest', name: 'ডিপ ফরেস্ট প্রেস', bg: '#12221D', surface: '#182C26', text: '#EEF3F0', accent: '#10D96B', highlight: '#F2C94C' },
  { id: 'slate_broadsheet', name: 'স্লেট ব্রডশিট', bg: '#19222C', surface: '#222D39', text: '#F0F4F8', accent: '#38BDF8', highlight: '#FBBF24' },
  { id: 'warm_sand', name: 'ওয়ার্ম স্যান্ড', bg: '#EDE4D3', surface: '#E2D6C0', text: '#241E18', accent: '#9A3412', highlight: '#9A3412' },
  { id: 'classic_white', name: 'ক্লাসিক হোয়াইট', bg: '#FFFFFF', surface: '#F3F4F6', text: '#111827', accent: '#0369A1', highlight: '#C81E1E' },
  { id: 'salmon_ft', name: 'স্যালমন ফিন্যান্সিয়াল', bg: '#FBE8D9', surface: '#F2D7C3', text: '#1F1A17', accent: '#9B2226', highlight: '#0F5C6E' },
  { id: 'oxford_burgundy', name: 'অক্সফোর্ড বার্গান্ডি', bg: '#261419', surface: '#321B21', text: '#F7ECEF', accent: '#E11D48', highlight: '#FCD34D' },
  { id: 'monsoon_teal', name: 'মনসুন টিল', bg: '#11262B', surface: '#173239', text: '#EAF4F6', accent: '#2DD4BF', highlight: '#FDE047' },
  { id: 'stone_journal', name: 'স্টোন জার্নাল', bg: '#E7E5E4', surface: '#DCD9D6', text: '#1C1917', accent: '#1E40AF', highlight: '#B91C1C' },
  { id: 'sepia_archive', name: 'সেপিয়া আর্কাইভ', bg: '#231D18', surface: '#2E2620', text: '#F4ECE1', accent: '#D97706', highlight: '#FBBF24' },
  { id: 'olive_dispatch', name: 'অলিভ ডিসপ্যাচ', bg: '#1B2118', surface: '#242B20', text: '#EFF2EC', accent: '#84CC16', highlight: '#FDE047' },
];

export const SAMPLE_STORIES = {
  bn: [
    {
      category: 'আমার এলাকা',
      headline: 'ঢাকার প্রধান সড়কগুলোতে *স্মার্ট ট্রাফিক* ব্যবস্থা, কমবে নিত্যদিনের ভোগান্তি',
      subhead: 'প্রথম ধাপে ২২টি ব্যস্ত মোড়ে স্বয়ংক্রিয় সিগন্যাল ও ডেডিকেটেড বাস লেন চালু হচ্ছে আগামী মাস থেকে।',
      credit: 'সংগৃহীত',
      url: 'https://elakalens.com/news/dhaka-smart-traffic-2026',
    },
    {
      category: 'আন্তর্জাতিক',
      headline: 'বিশ্ববাজারে জ্বালানি তেলের দামে *বড় পতন*, স্বস্তি ফিরছে আমদানিকারক দেশগুলোতে',
      subhead: 'আন্তর্জাতিক সরবরাহ বৃদ্ধি পাওয়ায় এক সপ্তাহে ব্যারেলপ্রতি দাম কমেছে প্রায় ৬ শতাংশ।',
      credit: 'রয়টার্স / সংগৃহীত',
      url: 'https://elakalens.com/world/global-oil-price-drop',
    },
    {
      category: 'অর্থনীতি',
      headline: 'রপ্তানি আয়ে *নতুন রেকর্ড*, রেমিট্যান্স প্রবাহেও ইতিবাচক গতি অব্যাহত',
      subhead: 'চলতি অর্থবছরের প্রথম প্রান্তিকে বৈদেশিক মুদ্রার রিজার্ভ বেড়েছে উল্লেখযোগ্য হারে।',
      credit: 'ফাইল ছবি',
      url: 'https://elakalens.com/economy/export-remittance-record',
    },
  ],
  en: [
    {
      category: 'LOCAL INTEL',
      headline: 'Dhaka Launches *Smart Traffic* Corridors Across 22 Major Intersections',
      subhead: 'Automated signal timing and dedicated commuter lanes aim to cut peak-hour delays by 35%.',
      credit: 'Collected',
      url: 'https://elakalens.com/en/dhaka-smart-traffic',
    },
    {
      category: 'WORLD',
      headline: 'Global Crude Prices Hit *Six-Month Low* Amid Rising Supply Forecasts',
      subhead: 'Energy analysts expect easing import costs across South Asian markets through early 2027.',
      credit: 'File Photo',
      url: 'https://elakalens.com/en/global-crude-low',
    },
  ],
};

export const TEXT_ELEMENT_META: Array<{
  key: TextElementKey;
  label: string;
  defaultSize: number;
  defaultBold: boolean;
  defaultItalic: boolean;
}> = [
  { key: 'headline', label: 'মূল শিরোনাম', defaultSize: 58, defaultBold: true, defaultItalic: false },
  { key: 'subhead', label: 'উপ-শিরোনাম', defaultSize: 23, defaultBold: false, defaultItalic: false },
  { key: 'breakingBadge', label: 'ব্রেকিং / টপ ব্যাজ', defaultSize: 28, defaultBold: true, defaultItalic: false },
  { key: 'category', label: 'ক্যাটাগরি', defaultSize: 20, defaultBold: true, defaultItalic: false },
  { key: 'date', label: 'তারিখ', defaultSize: 19, defaultBold: false, defaultItalic: false },
  { key: 'time', label: 'সময়', defaultSize: 19, defaultBold: true, defaultItalic: false },
  { key: 'credit', label: 'ছবির সূত্র', defaultSize: 18, defaultBold: true, defaultItalic: false },
  { key: 'domain', label: 'ওয়েবসাইট', defaultSize: 21, defaultBold: true, defaultItalic: false },
  { key: 'socialHandle', label: 'সোশ্যাল হ্যান্ডেল', defaultSize: 20, defaultBold: true, defaultItalic: false },
  { key: 'footerCta', label: 'বিস্তারিত কমেন্টে', defaultSize: 21, defaultBold: true, defaultItalic: false },
  { key: 'qrBadge', label: 'QR স্ক্যান লেখা', defaultSize: 11, defaultBold: true, defaultItalic: false },
  { key: 'sponsor', label: 'স্পন্সর লেখা', defaultSize: 25, defaultBold: true, defaultItalic: false },
];

export const TEMPLATE_ELEMENT_CATALOG: Array<{
  key: string;
  label: string;
  section: 'top' | 'middle' | 'bottom' | 'decor';
  textKey?: TextElementKey;
}> = [
  { key: 'breakingBadge', label: 'ব্রেকিং / টপ ব্যাজ', section: 'top', textKey: 'breakingBadge' },
  { key: 'logo', label: 'ব্র্যান্ড লোগো', section: 'top' },
  { key: 'category', label: 'ক্যাটাগরি পিল', section: 'top', textKey: 'category' },
  { key: 'date', label: 'তারিখ', section: 'top', textKey: 'date' },
  { key: 'time', label: 'সময় / ঘড়ি', section: 'top', textKey: 'time' },
  { key: 'photo', label: 'মূল ছবি / ফ্রেম', section: 'middle' },
  { key: 'insetPhoto', label: '২য় ইনসেট সার্কেল ছবি', section: 'middle' },
  { key: 'credit', label: 'ছবির সূত্র', section: 'middle', textKey: 'credit' },
  { key: 'headline', label: 'মূল শিরোনাম', section: 'middle', textKey: 'headline' },
  { key: 'subhead', label: 'উপ-শিরোনাম / বক্তা', section: 'middle', textKey: 'subhead' },
  { key: 'footerCta', label: 'বিস্তারিত কমেন্টে / CTA', section: 'bottom', textKey: 'footerCta' },
  { key: 'domain', label: 'ওয়েবসাইট / ডোমেইন', section: 'bottom', textKey: 'domain' },
  { key: 'socialHandle', label: 'সোশ্যাল হ্যান্ডেল', section: 'bottom', textKey: 'socialHandle' },
  { key: 'qr', label: 'QR কোড বক্স', section: 'bottom', textKey: 'qrBadge' },
  { key: 'sponsor', label: 'স্পন্সর / অ্যাড ব্যানার', section: 'bottom', textKey: 'sponsor' },
  { key: 'templateChrome', label: 'সব ডিজাইন বার ও শেপ (মাস্টার)', section: 'decor' },
  { key: 'chromeHeader', label: 'উপরের রঙিন হেডার / LIVE ব্যাজ', section: 'decor' },
  { key: 'chromeFrame', label: 'ছবির বর্ডার / বাঁকানো ফ্রেম', section: 'decor' },
  { key: 'chromeCardBox', label: 'ভাসমান সাদা কার্ড / কোট বক্স', section: 'decor' },
  { key: 'chromeFooterBar', label: 'নিচের / মাঝের রঙিন বার ও রুল', section: 'decor' },
  { key: 'chromeAccents', label: 'অতিরক্ত ডট, তীর, কোট ও অলংকার', section: 'decor' },
];

export interface ElementShapePreset {
  id: string;
  kind: CustomElementKind;
  label: string;
  glyph: string;
  defaultText: string;
  widthPct: number;
  height: number;
  fontSize: number;
  bgColor: string;
  secondaryColor?: string;
  textColor: string;
  borderColor: string;
  borderWidth: number;
  bgOpacity: number;
  radius: number;
  rotation?: number;
}

export const ELEMENT_SHAPE_LIBRARY: ElementShapePreset[] = [
  { id: 'circle', kind: 'circle', label: 'বৃত্ত (Circle)', glyph: '●', defaultText: '', widthPct: 18, height: 180, fontSize: 28, bgColor: '#EF4444', secondaryColor: '#F59E0B', textColor: '#FFFFFF', borderColor: '#FFFFFF', borderWidth: 3, bgOpacity: 85, radius: 90 },
  { id: 'triangle', kind: 'triangle', label: 'ত্রিভুজ (Triangle)', glyph: '▲', defaultText: '', widthPct: 18, height: 160, fontSize: 24, bgColor: '#F59E0B', secondaryColor: '#EF4444', textColor: '#FFFFFF', borderColor: '#FFFFFF', borderWidth: 2, bgOpacity: 90, radius: 0 },
  { id: 'diamond', kind: 'diamond', label: 'ডায়মন্ড (Diamond)', glyph: '◆', defaultText: '', widthPct: 17, height: 170, fontSize: 24, bgColor: '#00B8FF', secondaryColor: '#1D4ED8', textColor: '#FFFFFF', borderColor: '#FFFFFF', borderWidth: 2, bgOpacity: 88, radius: 0 },
  { id: 'star', kind: 'star', label: 'তারা (Star)', glyph: '★', defaultText: '', widthPct: 16, height: 160, fontSize: 24, bgColor: '#FACC15', secondaryColor: '#F59E0B', textColor: '#111827', borderColor: '#FFFFFF', borderWidth: 2, bgOpacity: 96, radius: 0 },
  { id: 'hexagon', kind: 'hexagon', label: 'ষড়ভুজ (Hexagon)', glyph: '⬡', defaultText: '', widthPct: 18, height: 160, fontSize: 24, bgColor: '#10D96B', secondaryColor: '#047857', textColor: '#FFFFFF', borderColor: '#FFFFFF', borderWidth: 2, bgOpacity: 88, radius: 0 },
  { id: 'arrow', kind: 'arrow', label: 'তীর (Arrow)', glyph: '➜', defaultText: 'দেখুন', widthPct: 26, height: 68, fontSize: 22, bgColor: '#EF4444', secondaryColor: '#FACC15', textColor: '#FFFFFF', borderColor: '#FFFFFF', borderWidth: 0, bgOpacity: 95, radius: 8 },
  { id: 'callout', kind: 'callout', label: 'উক্তি বাবল (Callout)', glyph: '💬', defaultText: 'গুরুত্বপূর্ণ তথ্য', widthPct: 44, height: 84, fontSize: 24, bgColor: '#FFFFFF', secondaryColor: '#E2E8F0', textColor: '#0F172A', borderColor: '#EF4444', borderWidth: 3, bgOpacity: 96, radius: 18 },
  { id: 'ribbon', kind: 'ribbon', label: 'তির্যক রিবন (Ribbon)', glyph: '▰', defaultText: 'ব্রেকিং নিউজ', widthPct: 46, height: 56, fontSize: 25, bgColor: '#DC2626', secondaryColor: '#991B1B', textColor: '#FFFFFF', borderColor: '#FACC15', borderWidth: 0, bgOpacity: 98, radius: 4 },
  { id: 'frame', kind: 'frame', label: 'খোলা ফ্রেম (Frame)', glyph: '▢', defaultText: '', widthPct: 50, height: 220, fontSize: 22, bgColor: '#00B8FF', secondaryColor: '#FFFFFF', textColor: '#FFFFFF', borderColor: '#FACC15', borderWidth: 5, bgOpacity: 0, radius: 18 },
  { id: 'live_dot', kind: 'live_dot', label: 'লাইভ পালস (LIVE)', glyph: '🔴', defaultText: 'LIVE', widthPct: 20, height: 48, fontSize: 22, bgColor: '#DC2626', secondaryColor: '#FCA5A5', textColor: '#FFFFFF', borderColor: '#FFFFFF', borderWidth: 2, bgOpacity: 96, radius: 24 },
  { id: 'verified', kind: 'verified', label: 'ভেরিফায়েড চেক', glyph: '✔', defaultText: '✓', widthPct: 9, height: 92, fontSize: 40, bgColor: '#0095F6', secondaryColor: '#38BDF8', textColor: '#FFFFFF', borderColor: '#FFFFFF', borderWidth: 3, bgOpacity: 100, radius: 46 },
  { id: 'quote_mark', kind: 'quote_mark', label: 'কোট চিহ্ন (“ ”)', glyph: '“', defaultText: '“', widthPct: 14, height: 110, fontSize: 90, bgColor: '#FACC15', secondaryColor: '#EF4444', textColor: '#FACC15', borderColor: '#FFFFFF', borderWidth: 0, bgOpacity: 0, radius: 0 },
  { id: 'glow', kind: 'glow', label: 'গ্লো / স্পটলাইট', glyph: '✦', defaultText: '', widthPct: 38, height: 340, fontSize: 20, bgColor: '#00B8FF', secondaryColor: '#FACC15', textColor: '#FFFFFF', borderColor: '#FFFFFF', borderWidth: 0, bgOpacity: 55, radius: 999 },
  { id: 'box', kind: 'box', label: 'আয়তক্ষেত্র (Box)', glyph: '▬', defaultText: '', widthPct: 48, height: 96, fontSize: 24, bgColor: '#0F172A', secondaryColor: '#1E293B', textColor: '#FFFFFF', borderColor: '#00B8FF', borderWidth: 2, bgOpacity: 80, radius: 14 },
  { id: 'divider', kind: 'divider', label: 'ডিভাইডার রুল', glyph: '―', defaultText: '', widthPct: 58, height: 6, fontSize: 16, bgColor: '#FACC15', secondaryColor: '#EF4444', textColor: '#FFFFFF', borderColor: '#FFFFFF', borderWidth: 0, bgOpacity: 100, radius: 3 },
  { id: 'badge', kind: 'badge', label: 'ট্যাগ পিল (Badge)', glyph: '🏷', defaultText: 'নতুন আপডেট', widthPct: 32, height: 48, fontSize: 22, bgColor: '#DC2626', secondaryColor: '#991B1B', textColor: '#FFFFFF', borderColor: '#FFFFFF', borderWidth: 0, bgOpacity: 96, radius: 24 },
  { id: 'text', kind: 'text', label: 'ফ্রি টেক্সট বক্স', glyph: 'T', defaultText: 'নতুন টেক্সট', widthPct: 44, height: 58, fontSize: 30, bgColor: '#0C0E11', textColor: '#FFFFFF', borderColor: '#FFFFFF', borderWidth: 0, bgOpacity: 0, radius: 8 },
];

export interface StickerPreset {
  id: string;
  text: string;
  label: string;
  group: 'stamps' | 'reactions' | 'topics';
  bgColor: string;
  textColor: string;
  borderColor: string;
  borderWidth: number;
  bgOpacity: number;
  widthPct: number;
  height: number;
  fontSize: number;
  radius: number;
  rotation?: number;
}

export const STICKER_EMOJI_GROUPS: StickerPreset[] = [
  // News Stamps
  { id: 'st_breaking', text: 'BREAKING', label: 'BREAKING', group: 'stamps', bgColor: '#DC2626', textColor: '#FFFFFF', borderColor: '#FACC15', borderWidth: 2, bgOpacity: 98, widthPct: 28, height: 50, fontSize: 25, radius: 8, rotation: -4 },
  { id: 'st_breaking_bn', text: 'ব্রেকিং!', label: 'ব্রেকিং স্ট্যাম্প', group: 'stamps', bgColor: '#DC2626', textColor: '#FFFFFF', borderColor: '#FFFFFF', borderWidth: 2, bgOpacity: 98, widthPct: 25, height: 52, fontSize: 26, radius: 10, rotation: -3 },
  { id: 'st_exclusive', text: 'EXCLUSIVE', label: 'EXCLUSIVE', group: 'stamps', bgColor: '#FACC15', textColor: '#111827', borderColor: '#111827', borderWidth: 2, bgOpacity: 98, widthPct: 28, height: 48, fontSize: 22, radius: 8, rotation: 3 },
  { id: 'st_fact', text: 'FACT CHECK ✓', label: 'FACT CHECK', group: 'stamps', bgColor: '#10D96B', textColor: '#052E16', borderColor: '#FFFFFF', borderWidth: 2, bgOpacity: 96, widthPct: 32, height: 48, fontSize: 21, radius: 24, rotation: 0 },
  { id: 'st_alert', text: '🚨 ALERT', label: 'ALERT', group: 'stamps', bgColor: '#EA580C', textColor: '#FFFFFF', borderColor: '#FEF08A', borderWidth: 2, bgOpacity: 96, widthPct: 24, height: 48, fontSize: 22, radius: 24, rotation: 0 },
  { id: 'st_viral', text: '🔥 VIRAL', label: 'VIRAL', group: 'stamps', bgColor: '#7C3AED', textColor: '#FFFFFF', borderColor: '#FDE047', borderWidth: 2, bgOpacity: 95, widthPct: 24, height: 48, fontSize: 22, radius: 24, rotation: -3 },
  { id: 'st_watch', text: '▶ ভিডিও দেখুন', label: 'ভিডিও দেখুন', group: 'stamps', bgColor: '#0F172A', textColor: '#FFFFFF', borderColor: '#38BDF8', borderWidth: 2, bgOpacity: 92, widthPct: 32, height: 48, fontSize: 21, radius: 24, rotation: 0 },
  { id: 'st_swipe', text: 'বিস্তারিত →', label: 'বিস্তারিত →', group: 'stamps', bgColor: '#0284C7', textColor: '#FFFFFF', borderColor: '#FFFFFF', borderWidth: 2, bgOpacity: 94, widthPct: 26, height: 46, fontSize: 21, radius: 23, rotation: 0 },

  // Reactions & Emojis (standalone transparent circle/free)
  ...[
    { text: '🚨', label: 'সাইরেন' },
    { text: '📢', label: 'মাইক' },
    { text: '🔴', label: 'লাল বিন্দু' },
    { text: '🔥', label: 'আগুন' },
    { text: '⚡', label: 'বিদ্যুৎ' },
    { text: '💥', label: 'বিস্ফোরণ' },
    { text: '😱', label: 'অবাক' },
    { text: '😡', label: 'ক্ষুব্ধ' },
    { text: '😢', label: 'দুঃখিত' },
    { text: '🤔', label: 'চিন্তিত' },
    { text: '👏', label: 'হাততালি' },
    { text: '❤️', label: 'ভালোবাসা' },
    { text: '💯', label: '১০০%' },
    { text: '✅', label: 'সঠিক' },
    { text: '❌', label: 'ভুল/না' },
    { text: '⚠️', label: 'সতর্কতা' },
    { text: '👀', label: 'নজর' },
    { text: '👇', label: 'নিচে' },
  ].map((em, idx) => ({
    id: `em_react_${idx}`,
    text: em.text,
    label: em.label,
    group: 'reactions' as const,
    bgColor: '#0F172A',
    textColor: '#FFFFFF',
    borderColor: '#FFFFFF',
    borderWidth: 0,
    bgOpacity: 0,
    widthPct: 12,
    height: 110,
    fontSize: 78,
    radius: 55,
    rotation: 0,
  })),

  // Bangladesh, News & Topics
  ...[
    { text: '🇧🇩', label: 'বাংলাদেশ' },
    { text: '🎙️', label: 'মাইক্রোফোন' },
    { text: '📰', label: 'পত্রিকা' },
    { text: '📺', label: 'টিভি' },
    { text: '📍', label: 'লোকেশন' },
    { text: '🏏', label: 'ক্রিকেট' },
    { text: '⚽', label: 'ফুটবল' },
    { text: '🏆', label: 'ট্রফি' },
    { text: '🏛️', label: 'ভবন' },
    { text: '⚖️', label: 'আদালত' },
    { text: '💰', label: 'অর্থ' },
    { text: '📈', label: 'গ্রাফ' },
    { text: '🏥', label: 'স্বাস্থ্য' },
    { text: '🎓', label: 'শিক্ষা' },
    { text: '🌧️', label: 'আবহাওয়া' },
    { text: '🚦', label: 'ট্রাফিক' },
  ].map((em, idx) => ({
    id: `em_topic_${idx}`,
    text: em.text,
    label: em.label,
    group: 'topics' as const,
    bgColor: '#0F172A',
    textColor: '#FFFFFF',
    borderColor: '#FFFFFF',
    borderWidth: 0,
    bgOpacity: 0,
    widthPct: 12,
    height: 110,
    fontSize: 78,
    radius: 55,
    rotation: 0,
  })),
];

export const DEFAULT_SPONSORS: SponsorItem[] = [
  {
    id: 'sp_default_1',
    format: 'auto_strip',
    name: 'এলাকালেন্স কমিউনিটি ডিরেক্টরি',
    tagline: 'আপনার এলাকার জরুরি সেবা, হাসপাতাল ও ব্যবসা প্রতিষ্ঠানের নির্ভরযোগ্য তথ্য',
    cta: 'elakalens.com',
    accentColor: '#00B8FF',
    toneMode: 'theme',
    logoUrl: '',
    bannerUrl: '',
    targetCategory: '',
    expiresAt: '',
  },
  {
    id: 'sp_default_2',
    format: 'auto_strip',
    name: 'আপনার প্রতিষ্ঠানের বিজ্ঞাপন দিন',
    tagline: 'এখানে যেকোনো ব্র্যান্ড, দোকান বা স্পন্সরের নাম ও অফার ডাইনামিকভাবে বসবে',
    cta: '017XX-XXXXXX',
    accentColor: '#0B6E8A',
    toneMode: 'custom',
    logoUrl: '',
    bannerUrl: '',
    targetCategory: '',
    expiresAt: '',
  },
];

export const DEFAULT_AI_STORY_JSON = JSON.stringify(
  {
    lang: 'bn',
    category: 'ব্রেকিং',
    headline: 'মেট্রোরেলের নতুন সময়সূচি ঘোষণা, *সকাল ৭টা* থেকেই চলবে ট্রেন',
    subhead: 'যাত্রীদের চাহিদার কথা বিবেচনা করে শুক্রবারসহ প্রতিদিন চলাচলের সময় বাড়ানো হয়েছে।',
    credit: 'ফাইল ছবি',
    url: 'https://elakalens.com/news/metro-rail-new-schedule',
  },
  null,
  2
);
