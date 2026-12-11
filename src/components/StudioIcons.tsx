import React from 'react';

export function HeaderLensLogoIcon({ className = 'w-10 h-10 shrink-0' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 40 40" fill="none">
      <rect width="40" height="40" rx="10" fill="#13161B" stroke="#2A2F38" />
      <circle cx="18" cy="18" r="9.5" stroke="#00B8FF" strokeWidth="2.8" />
      <line x1="25" y1="25" x2="31.5" y2="31.5" stroke="#00B8FF" strokeWidth="3" strokeLinecap="round" />
      <circle cx="18" cy="16.5" r="3" fill="#10D96B" />
      <rect x="14.5" y="20" width="7" height="3.2" rx="1.2" fill="#10D96B" />
      <circle cx="27" cy="10.5" r="2.6" fill="#FF3B30" />
    </svg>
  );
}

export function TemplateThumbIcon({ id }: { id: string }) {
  switch (id) {
    case 'shadhinjanapad_portal':
      return (
        <svg className="w-7 h-6 shrink-0" viewBox="0 0 28 24" fill="none">
          <rect x="1" y="1" width="26" height="22" rx="2.5" stroke="currentColor" strokeWidth="1.4" />
          <rect x="8.5" y="2.3" width="11" height="2.4" rx="1.2" fill="#00B8FF" fillOpacity="0.45" />
          <rect x="3" y="6" width="22" height="9" rx="3" fill="#EF4444" fillOpacity="0.4" />
          <line x1="6" y1="17.2" x2="22" y2="17.2" stroke="currentColor" strokeWidth="1.6" />
          <polygon points="9,19 19,19 18,21 9,21" fill="#F59E0B" />
        </svg>
      );
    case 'defense_sky_poster':
      return (
        <svg className="w-7 h-6 shrink-0" viewBox="0 0 28 24" fill="none">
          <rect x="1" y="1" width="26" height="22" rx="2.5" fill="#0284C7" fillOpacity="0.3" stroke="currentColor" strokeWidth="1.4" />
          <line x1="4" y1="5.5" x2="24" y2="5.5" stroke="#FFFFFF" strokeWidth="1.7" />
          <line x1="6" y1="8.2" x2="22" y2="8.2" stroke="#7DD3FC" strokeWidth="1.6" />
          <circle cx="13" cy="14.5" r="3.4" fill="#10D96B" />
          <path d="M5 19.5L15 14l8 5.5" stroke="#E2E8F0" strokeWidth="1.5" />
        </svg>
      );
    case 'double_tilted_frame':
      return (
        <svg className="w-7 h-6 shrink-0" viewBox="0 0 28 24" fill="none">
          <rect x="1" y="1" width="26" height="22" rx="2.5" stroke="currentColor" strokeWidth="1.4" />
          <line x1="7" y1="4" x2="21" y2="4" stroke="#EF4444" strokeWidth="1.8" />
          <rect x="5" y="6.2" width="18" height="9.5" rx="2" transform="rotate(-4 14 11)" fill="#EF4444" fillOpacity="0.45" />
          <rect x="5.5" y="6.5" width="17" height="9" rx="2" fill="#E2E8F0" fillOpacity="0.35" stroke="currentColor" strokeWidth="1" />
          <line x1="6" y1="18.2" x2="22" y2="18.2" stroke="#FACC15" strokeWidth="1.6" />
          <rect x="1" y="21" width="26" height="2" fill="#FFFFFF" />
        </svg>
      );
    case 'sorboshesh_globe_frame':
      return (
        <svg className="w-7 h-6 shrink-0" viewBox="0 0 28 24" fill="none">
          <rect x="1" y="1" width="26" height="22" rx="2.5" fill="#1E1B4B" stroke="currentColor" strokeWidth="1.4" />
          <rect x="2.5" y="2.2" width="10" height="2.4" fill="#EF4444" />
          <rect x="14.5" y="2.2" width="11" height="2.4" stroke="#FFFFFF" strokeWidth="0.9" />
          <rect x="10" y="5.4" width="8" height="2.2" rx="1.1" fill="#FFFFFF" stroke="#EF4444" strokeWidth="0.8" />
          <rect x="3.5" y="8.4" width="21" height="8" fill="#FFFFFF" stroke="#EF4444" strokeWidth="1.2" />
          <polygon points="7,23 9,20 19,20 21,23" fill="#EF4444" />
        </svg>
      );
    case 'torn_paper_collage':
      return (
        <svg className="w-7 h-6 shrink-0" viewBox="0 0 28 24" fill="none">
          <rect x="1" y="1" width="26" height="22" rx="2.5" stroke="currentColor" strokeWidth="1.4" />
          <rect x="1" y="12.5" width="26" height="10.5" fill="#DC2626" fillOpacity="0.65" />
          <rect x="3.5" y="6" width="21" height="8" rx="1.5" fill="#F8FAFC" stroke="currentColor" strokeWidth="0.9" />
          <rect x="6" y="8.6" width="16" height="2.4" fill="#FACC15" />
          <circle cx="14" cy="14" r="1.6" fill="#10D96B" />
        </svg>
      );
    case 'bdexpress_quote_fade':
      return (
        <svg className="w-7 h-6 shrink-0" viewBox="0 0 28 24" fill="none">
          <rect x="1" y="1" width="26" height="22" rx="2.5" stroke="currentColor" strokeWidth="1.4" />
          <line x1="3.5" y1="6.5" x2="13" y2="6.5" stroke="currentColor" strokeWidth="1.6" />
          <rect x="14.5" y="5.2" width="9.5" height="2.6" fill="#DC2626" />
          <rect x="9" y="8.8" width="13" height="2.6" fill="#DC2626" />
          <rect x="1" y="14.5" width="26" height="8.5" fill="#64748B" fillOpacity="0.45" />
        </svg>
      );
    case 'red_top_inset_quote':
      return (
        <svg className="w-7 h-6 shrink-0" viewBox="0 0 28 24" fill="none">
          <rect x="1" y="1" width="26" height="22" rx="2.5" stroke="currentColor" strokeWidth="1.4" />
          <rect x="1" y="1" width="26" height="10.5" fill="#DC2626" />
          <rect x="12" y="1" width="4" height="3.2" rx="0.8" fill="#FFFFFF" />
          <rect x="5" y="5.2" width="18" height="8.5" fill="#94A3B8" stroke="#FFFFFF" strokeWidth="1.1" />
          <circle cx="8.5" cy="9.5" r="2.4" fill="#00B8FF" stroke="#FFFFFF" strokeWidth="0.9" />
          <line x1="5" y1="16.8" x2="23" y2="16.8" stroke="currentColor" strokeWidth="1.6" />
          <line x1="6" y1="19.5" x2="22" y2="19.5" stroke="#DC2626" strokeWidth="1.6" />
        </svg>
      );
    case 'news24_circle_quote':
      return (
        <svg className="w-7 h-6 shrink-0" viewBox="0 0 28 24" fill="none">
          <rect x="1" y="1" width="26" height="22" rx="2.5" stroke="currentColor" strokeWidth="1.4" />
          <circle cx="14" cy="7.2" r="4.3" fill="#00B8FF" fillOpacity="0.45" stroke="currentColor" strokeWidth="1.1" />
          <rect x="4" y="11" width="20" height="6.5" rx="1.5" stroke="#DC2626" strokeWidth="1.2" />
          <line x1="7" y1="14.2" x2="21" y2="14.2" stroke="currentColor" strokeWidth="1.5" />
          <rect x="1" y="20.5" width="26" height="2.5" fill="#991B1B" />
        </svg>
      );
    case 'protifolon_center_emblem':
      return (
        <svg className="w-7 h-6 shrink-0" viewBox="0 0 28 24" fill="none">
          <rect x="1" y="1" width="26" height="22" rx="2.5" stroke="currentColor" strokeWidth="1.4" />
          <rect x="3" y="4" width="22" height="9.5" rx="3" fill="#10D96B" fillOpacity="0.35" stroke="#DC2626" strokeWidth="1.4" />
          <rect x="11.5" y="11.5" width="5" height="4.5" rx="1" fill="#FFFFFF" stroke="#DC2626" strokeWidth="1" />
          <line x1="5" y1="18.2" x2="23" y2="18.2" stroke="#DC2626" strokeWidth="1.6" />
          <rect x="1" y="20.8" width="26" height="2.2" fill="#DC2626" />
        </svg>
      );
    case 'good_news_marker':
      return (
        <svg className="w-7 h-6 shrink-0" viewBox="0 0 28 24" fill="none">
          <rect x="1" y="1" width="26" height="22" rx="2.5" stroke="currentColor" strokeWidth="1.4" />
          <line x1="3" y1="4.5" x2="25" y2="4.5" stroke="currentColor" strokeWidth="1" />
          <rect x="3.5" y="6.5" width="12" height="2.6" fill="#FACC15" />
          <line x1="4" y1="11" x2="21" y2="11" stroke="currentColor" strokeWidth="1.6" />
          <rect x="4" y="13.5" width="19" height="7" fill="#F59E0B" fillOpacity="0.45" />
          <path d="M21 21.5h4l-1.5-1.5" stroke="currentColor" strokeWidth="1.3" />
        </svg>
      );
    case 'speaker_quote_banner':
      return (
        <svg className="w-7 h-6 shrink-0" viewBox="0 0 28 24" fill="none">
          <rect x="1" y="1" width="26" height="22" rx="2.5" stroke="currentColor" strokeWidth="1.4" />
          <rect x="1" y="1" width="26" height="11" fill="#10D96B" fillOpacity="0.32" />
          <line x1="1" y1="12" x2="27" y2="12" stroke="#F59E0B" strokeWidth="1.6" strokeDasharray="2 1.5" />
          <line x1="5" y1="16" x2="23" y2="16" stroke="currentColor" strokeWidth="1.6" />
          <rect x="8" y="18.5" width="12" height="2.8" fill="#F59E0B" />
        </svg>
      );
    case 'world_map_breaking':
      return (
        <svg className="w-7 h-6 shrink-0" viewBox="0 0 28 24" fill="none">
          <rect x="1" y="1" width="26" height="22" rx="2.5" stroke="currentColor" strokeWidth="1.4" />
          <rect x="1" y="1" width="26" height="11" rx="2" fill="#00B8FF" fillOpacity="0.32" />
          <rect x="8" y="10.5" width="12" height="3" rx="1.5" fill="#EF4444" />
          <rect x="3" y="15" width="1.5" height="4.5" fill="#EF4444" />
          <line x1="6.5" y1="16.5" x2="24" y2="16.5" stroke="currentColor" strokeWidth="1.6" />
          <rect x="1" y="20.5" width="26" height="2.5" fill="#EF4444" />
        </svg>
      );
    case 'sorboshesh_frame':
      return (
        <svg className="w-7 h-6 shrink-0" viewBox="0 0 28 24" fill="none">
          <rect x="1" y="1" width="26" height="22" rx="2.5" fill="#062832" stroke="currentColor" strokeWidth="1.4" />
          <rect x="2.5" y="2.5" width="2.2" height="3" fill="#EF4444" />
          <rect x="19" y="2.5" width="6.5" height="2.6" fill="#FFFFFF" stroke="#EF4444" strokeWidth="0.8" />
          <rect x="3.5" y="6.5" width="21" height="9" fill="#FFFFFF" stroke="#EF4444" strokeWidth="1.3" />
          <polygon points="7,23 9,19.8 19,19.8 21,23" fill="#EF4444" />
        </svg>
      );
    case 'live_breaking_bullet':
      return (
        <svg className="w-7 h-6 shrink-0" viewBox="0 0 28 24" fill="none">
          <rect x="1" y="1" width="26" height="22" rx="2.5" fill="#090A0D" stroke="currentColor" strokeWidth="1.4" />
          <rect x="19" y="2.5" width="6" height="2.4" rx="1.2" fill="#EF4444" />
          <rect x="1" y="9" width="18" height="3.2" fill="#EF4444" />
          <rect x="9" y="12.2" width="10" height="2.8" fill="#FFFFFF" />
          <rect x="3.5" y="16" width="21" height="5.5" stroke="#FFFFFF" strokeWidth="1" />
        </svg>
      );
    case 'crimson_world_deck':
      return (
        <svg className="w-7 h-6 shrink-0" viewBox="0 0 28 24" fill="none">
          <rect x="1" y="1" width="26" height="22" rx="2.5" fill="#7F1D1D" stroke="currentColor" strokeWidth="1.4" />
          <rect x="2.5" y="2" width="23" height="10.5" fill="#00B8FF" fillOpacity="0.35" stroke="#DC2626" strokeWidth="1.4" />
          <line x1="6" y1="15.5" x2="22" y2="15.5" stroke="#FFFFFF" strokeWidth="1.6" />
          <line x1="7" y1="18.2" x2="21" y2="18.2" stroke="#FACC15" strokeWidth="1.6" />
          <rect x="1" y="21" width="26" height="2" fill="#450A0A" />
        </svg>
      );
    case 'alap_quote_portrait':
      return (
        <svg className="w-7 h-6 shrink-0" viewBox="0 0 28 24" fill="none">
          <rect x="1" y="1" width="26" height="22" rx="2.5" fill="#18181B" stroke="currentColor" strokeWidth="1.4" />
          <line x1="5" y1="7.5" x2="23" y2="7.5" stroke="#FACC15" strokeWidth="1.6" />
          <line x1="7" y1="10.2" x2="21" y2="10.2" stroke="#FACC15" strokeWidth="1.6" />
          <rect x="6" y="12.5" width="16" height="4" rx="2" fill="#EF4444" />
          <circle cx="14" cy="19.5" r="3" fill="#94A3B8" />
        </svg>
      );
    case 'break_news_ribbon_box':
      return (
        <svg className="w-7 h-6 shrink-0" viewBox="0 0 28 24" fill="none">
          <rect x="1" y="1" width="26" height="22" rx="2.5" fill="#0F172A" stroke="currentColor" strokeWidth="1.4" />
          <rect x="4" y="4.5" width="20" height="9.5" fill="#38BDF8" fillOpacity="0.3" stroke="#FFFFFF" strokeWidth="1.1" />
          <rect x="5" y="12.5" width="18" height="3" fill="#EF4444" />
          <line x1="6" y1="18" x2="22" y2="18" stroke="#FFFFFF" strokeWidth="1.5" />
        </svg>
      );
    case 'dark_bbc_breaking':
      return (
        <svg className="w-7 h-6 shrink-0" viewBox="0 0 28 24" fill="none">
          <rect x="1" y="1" width="26" height="22" rx="2.5" fill="#09090B" stroke="currentColor" strokeWidth="1.4" />
          <rect x="20" y="2.5" width="5.5" height="2.4" fill="#EF4444" />
          <rect x="3" y="12.5" width="8" height="2.5" fill="#EF4444" />
          <rect x="11" y="12.5" width="5.5" height="2.5" fill="#FFFFFF" />
          <line x1="3" y1="17" x2="23" y2="17" stroke="#FFFFFF" strokeWidth="1.6" />
          <rect x="3" y="19.8" width="8" height="2" rx="1" fill="#EF4444" />
          <rect x="13" y="19.8" width="12" height="2" rx="1" fill="#EF4444" />
        </svg>
      );
    case 'news_update_poster':
      return (
        <svg className="w-7 h-6 shrink-0" viewBox="0 0 28 24" fill="none">
          <rect x="1" y="1" width="26" height="22" rx="2.5" fill="#1E293B" stroke="currentColor" strokeWidth="1.4" />
          <line x1="5" y1="4.5" x2="23" y2="4.5" stroke="#FFFFFF" strokeWidth="2.2" />
          <rect x="16" y="6.8" width="7" height="2.4" fill="#F87171" />
          <line x1="3.5" y1="14.5" x2="13" y2="14.5" stroke="#FFFFFF" strokeWidth="1.8" />
          <line x1="3.5" y1="17.5" x2="15" y2="17.5" stroke="#EF4444" strokeWidth="1.8" />
        </svg>
      );
    case 'angled_breaking_deck':
      return (
        <svg className="w-7 h-6 shrink-0" viewBox="0 0 28 24" fill="none">
          <rect x="1" y="1" width="26" height="22" rx="2.5" stroke="currentColor" strokeWidth="1.4" />
          <polygon points="1,1 13,1 10,6 1,6" fill="#00B8FF" />
          <polygon points="17,2 27,2 27,5.5 15.5,5.5" fill="#EF4444" />
          <rect x="1" y="13" width="26" height="6.5" fill="#1E293B" />
          <rect x="1" y="19.5" width="26" height="3.5" fill="#EF4444" />
        </svg>
      );
    case 'seam_logo_overlap':
      return (
        <svg className="w-7 h-6 shrink-0" viewBox="0 0 28 24" fill="none">
          <rect x="1" y="1" width="26" height="22" rx="2.5" stroke="currentColor" strokeWidth="1.4" />
          <rect x="1" y="1" width="26" height="11" fill="#00B8FF" fillOpacity="0.35" />
          <rect x="2.5" y="9.5" width="11" height="4" rx="1.5" fill="#0F172A" stroke="#00B8FF" strokeWidth="1" />
          <rect x="3" y="15.5" width="1.8" height="5" fill="#F1F0EC" />
          <line x1="7" y1="16.5" x2="23" y2="16.5" stroke="currentColor" strokeWidth="1.8" />
        </svg>
      );
    case 'mid_band_broadsheet':
      return (
        <svg className="w-7 h-6 shrink-0" viewBox="0 0 28 24" fill="none">
          <rect x="1" y="1" width="26" height="22" rx="2.5" stroke="currentColor" strokeWidth="1.4" />
          <rect x="1" y="1" width="26" height="10" fill="#10D96B" fillOpacity="0.35" />
          <rect x="1" y="11" width="26" height="3" fill="#2563EB" />
          <line x1="6" y1="16.5" x2="22" y2="16.5" stroke="currentColor" strokeWidth="1.8" />
          <rect x="1" y="20" width="26" height="3" fill="#2563EB" />
        </svg>
      );
    case 'campus_portal_frame':
      return (
        <svg className="w-7 h-6 shrink-0" viewBox="0 0 28 24" fill="none">
          <rect x="1" y="1" width="26" height="22" rx="2.5" stroke="currentColor" strokeWidth="1.4" />
          <rect x="3" y="4.5" width="22" height="9" rx="2.5" fill="#00B8FF" fillOpacity="0.35" stroke="currentColor" strokeWidth="1" />
          <line x1="5" y1="16" x2="23" y2="16" stroke="currentColor" strokeWidth="1.8" />
          <line x1="2" y1="18.8" x2="14" y2="18.8" stroke="#1E293B" strokeWidth="1.8" />
          <line x1="14" y1="18.8" x2="26" y2="18.8" stroke="#EF4444" strokeWidth="1.8" />
        </svg>
      );
    case 'floating_white_card':
      return (
        <svg className="w-7 h-6 shrink-0" viewBox="0 0 28 24" fill="none">
          <rect x="1" y="1" width="26" height="22" rx="2.5" fill="#00B8FF" fillOpacity="0.28" stroke="currentColor" strokeWidth="1.4" />
          <rect x="16" y="8" width="8.5" height="3.2" rx="1.2" fill="#EF4444" />
          <rect x="3.5" y="10.5" width="21" height="9" rx="2" fill="#F8FAFC" />
          <line x1="7" y1="14" x2="21" y2="14" stroke="#0F172A" strokeWidth="1.8" />
        </svg>
      );
    case 'center_badge_pill_card':
      return (
        <svg className="w-7 h-6 shrink-0" viewBox="0 0 28 24" fill="none">
          <rect x="1" y="1" width="26" height="22" rx="2.5" stroke="currentColor" strokeWidth="1.4" />
          <rect x="1" y="1" width="26" height="10" fill="#10D96B" fillOpacity="0.3" />
          <rect x="4" y="11" width="20" height="9.5" rx="2" fill="#E2E8F0" />
          <rect x="7" y="9" width="14" height="3.6" rx="1.8" fill="#2563EB" />
          <rect x="9" y="19" width="10" height="3" rx="1.5" fill="#2563EB" />
        </svg>
      );
    case 'left_stripe_editorial':
      return (
        <svg className="w-7 h-6 shrink-0" viewBox="0 0 28 24" fill="none">
          <rect x="1" y="1" width="26" height="22" rx="2.5" stroke="currentColor" strokeWidth="1.4" />
          <rect x="1" y="1" width="3.5" height="22" fill="#EF4444" />
          <rect x="4.5" y="1" width="22.5" height="10.5" fill="#F2C94C" fillOpacity="0.35" />
          <rect x="6" y="10" width="9" height="3" fill="#EF4444" />
          <line x1="6" y1="16" x2="22" y2="16" stroke="currentColor" strokeWidth="1.8" />
        </svg>
      );
    case 'inset_circle_overlay':
      return (
        <svg className="w-7 h-6 shrink-0" viewBox="0 0 28 24" fill="none">
          <rect x="1" y="1" width="26" height="22" rx="2.5" fill="#EF4444" fillOpacity="0.28" stroke="currentColor" strokeWidth="1.4" />
          <circle cx="8" cy="8.5" r="4.2" fill="#00B8FF" fillOpacity="0.5" stroke="#FFFFFF" strokeWidth="1.3" />
          <rect x="9" y="13.5" width="10" height="2.6" rx="1.3" fill="#EF4444" />
          <line x1="5" y1="18.5" x2="23" y2="18.5" stroke="#FFFFFF" strokeWidth="1.8" />
        </svg>
      );
    case 'lower_third_signal':
      return (
        <svg className="w-7 h-6 shrink-0" viewBox="0 0 28 24" fill="none">
          <rect x="1" y="1" width="26" height="22" rx="2.5" stroke="currentColor" strokeWidth="1.4" />
          <rect x="1" y="3" width="9" height="3" fill="#EF4444" />
          <rect x="1" y="11.5" width="12" height="2.5" fill="#EF4444" />
          <line x1="3" y1="16" x2="22" y2="16" stroke="currentColor" strokeWidth="1.8" />
          <rect x="3" y="18" width="16" height="2.6" fill="#EF4444" />
        </svg>
      );
    case 'masthead_frame':
      return (
        <svg className="w-7 h-6 shrink-0" viewBox="0 0 28 24" fill="none">
          <rect x="1" y="1" width="26" height="22" rx="2.5" stroke="currentColor" strokeWidth="1.4" />
          <line x1="3" y1="5" x2="25" y2="5" stroke="currentColor" strokeWidth="1.5" />
          <rect x="3" y="7" width="22" height="9" rx="1.5" fill="currentColor" fillOpacity="0.25" />
          <line x1="3" y1="19" x2="21" y2="19" stroke="currentColor" strokeWidth="1.8" />
        </svg>
      );
    case 'magazine_split':
      return (
        <svg className="w-7 h-6 shrink-0" viewBox="0 0 28 24" fill="none">
          <rect x="1" y="1" width="26" height="22" rx="2.5" fill="currentColor" fillOpacity="0.22" stroke="currentColor" strokeWidth="1.4" />
          <line x1="4" y1="16" x2="24" y2="16" stroke="currentColor" strokeWidth="1.8" />
          <line x1="4" y1="19.5" x2="18" y2="19.5" stroke="#00B8FF" strokeWidth="1.8" />
        </svg>
      );
    case 'headline_desk':
      return (
        <svg className="w-7 h-6 shrink-0" viewBox="0 0 28 24" fill="none">
          <rect x="1" y="1" width="26" height="22" rx="2.5" stroke="currentColor" strokeWidth="1.4" />
          <line x1="4" y1="5.5" x2="24" y2="5.5" stroke="currentColor" strokeWidth="1.8" />
          <line x1="4" y1="9" x2="17" y2="9" stroke="currentColor" strokeWidth="1.6" opacity="0.65" />
          <rect x="3" y="12" width="22" height="9" rx="1.5" fill="currentColor" fillOpacity="0.28" />
        </svg>
      );
    case 'side_column':
      return (
        <svg className="w-7 h-6 shrink-0" viewBox="0 0 28 24" fill="none">
          <rect x="1" y="1" width="26" height="22" rx="2.5" stroke="currentColor" strokeWidth="1.4" />
          <rect x="3" y="3.5" width="9.5" height="17" rx="1.5" fill="currentColor" fillOpacity="0.3" />
          <line x1="15" y1="8" x2="25" y2="8" stroke="currentColor" strokeWidth="1.8" />
          <line x1="15" y1="12" x2="24" y2="12" stroke="currentColor" strokeWidth="1.6" opacity="0.7" />
        </svg>
      );
    case 'custom_builder':
      return (
        <svg className="w-7 h-6 shrink-0" viewBox="0 0 28 24" fill="none">
          <rect x="1" y="1" width="26" height="22" rx="2.5" stroke="#00B8FF" strokeWidth="1.4" strokeDasharray="3 2" />
          <circle cx="14" cy="12" r="4" stroke="#10D96B" strokeWidth="1.5" />
          <path d="M14 6v12M8 12h12" stroke="#00B8FF" strokeWidth="1.4" />
        </svg>
      );
    case 'nr_top_headline_framed':
      return (
        <svg className="w-7 h-6 shrink-0" viewBox="0 0 28 24" fill="none">
          <rect x="1" y="1" width="26" height="22" rx="2.5" stroke="currentColor" strokeWidth="1.4" />
          <line x1="5" y1="5" x2="23" y2="5" stroke="currentColor" strokeWidth="1.8" />
          <line x1="7" y1="8" x2="21" y2="8" stroke="currentColor" strokeWidth="1.4" opacity="0.65" />
          <rect x="3.5" y="10.5" width="21" height="10" rx="2" fill="#00B8FF" fillOpacity="0.3" stroke="currentColor" strokeWidth="1.1" />
        </svg>
      );
    case 'nr_seam_overlap_card':
      return (
        <svg className="w-7 h-6 shrink-0" viewBox="0 0 28 24" fill="none">
          <rect x="1" y="1" width="26" height="22" rx="2.5" stroke="currentColor" strokeWidth="1.4" />
          <rect x="1" y="1" width="26" height="11" rx="2" fill="#10D96B" fillOpacity="0.35" />
          <rect x="3.5" y="9" width="21" height="11" rx="2" fill="#F8FAFC" fillOpacity="0.2" stroke="currentColor" strokeWidth="1.1" />
          <rect x="9" y="7.5" width="10" height="3" rx="1.5" fill="#EF4444" />
          <line x1="6" y1="14" x2="22" y2="14" stroke="currentColor" strokeWidth="1.6" />
        </svg>
      );
    case 'nr_atmospheric_fullbleed':
      return (
        <svg className="w-7 h-6 shrink-0" viewBox="0 0 28 24" fill="none">
          <rect x="1" y="1" width="26" height="22" rx="2.5" fill="#0F172A" stroke="currentColor" strokeWidth="1.4" />
          <rect x="1" y="12" width="26" height="11" rx="2" fill="#000000" fillOpacity="0.55" />
          <rect x="3.5" y="13" width="7" height="2.2" rx="1" fill="#F59E0B" />
          <line x1="3.5" y1="17.5" x2="23" y2="17.5" stroke="#FFFFFF" strokeWidth="1.8" />
          <line x1="3.5" y1="20.2" x2="17" y2="20.2" stroke="#94A3B8" strokeWidth="1.4" />
        </svg>
      );
    case 'nr_quote_floating_portrait':
      return (
        <svg className="w-7 h-6 shrink-0" viewBox="0 0 28 24" fill="none">
          <rect x="1" y="1" width="26" height="22" rx="2.5" stroke="currentColor" strokeWidth="1.4" />
          <rect x="3.5" y="6" width="19" height="13" rx="2" fill="currentColor" fillOpacity="0.14" stroke="currentColor" strokeWidth="1" />
          <circle cx="21" cy="7" r="3.6" fill="#00B8FF" fillOpacity="0.5" stroke="#FFFFFF" strokeWidth="1.1" />
          <line x1="6" y1="12" x2="19" y2="12" stroke="currentColor" strokeWidth="1.5" />
          <line x1="6" y1="15.5" x2="15" y2="15.5" stroke="#F59E0B" strokeWidth="1.5" />
        </svg>
      );
    case 'nr_quote_split_editorial':
      return (
        <svg className="w-7 h-6 shrink-0" viewBox="0 0 28 24" fill="none">
          <rect x="1" y="1" width="26" height="22" rx="2.5" stroke="currentColor" strokeWidth="1.4" />
          <rect x="1" y="1" width="11.5" height="22" rx="2" fill="#00B8FF" fillOpacity="0.35" />
          <line x1="14.5" y1="9" x2="25" y2="9" stroke="currentColor" strokeWidth="1.7" />
          <line x1="14.5" y1="12.5" x2="23" y2="12.5" stroke="currentColor" strokeWidth="1.5" />
          <line x1="14.5" y1="16.5" x2="20" y2="16.5" stroke="#F59E0B" strokeWidth="1.5" />
        </svg>
      );
    case 'nr_breaking_broadcast_ticker':
      return (
        <svg className="w-7 h-6 shrink-0" viewBox="0 0 28 24" fill="none">
          <rect x="1" y="1" width="26" height="22" rx="2.5" stroke="currentColor" strokeWidth="1.4" />
          <rect x="1" y="1" width="26" height="3.5" fill="#DC2626" />
          <rect x="3" y="6" width="22" height="8" rx="1" fill="#38BDF8" fillOpacity="0.28" />
          <rect x="3" y="15.2" width="22" height="4.2" rx="1" fill="currentColor" fillOpacity="0.22" />
          <rect x="1" y="20.5" width="26" height="2.5" fill="#DC2626" />
        </svg>
      );
    case 'nr_data_table_brief':
      return (
        <svg className="w-7 h-6 shrink-0" viewBox="0 0 28 24" fill="none">
          <rect x="1" y="1" width="26" height="22" rx="2.5" stroke="currentColor" strokeWidth="1.4" />
          <line x1="3.5" y1="5.5" x2="16" y2="5.5" stroke="currentColor" strokeWidth="1.6" />
          <rect x="18" y="3.5" width="7" height="5" rx="1" fill="#10D96B" fillOpacity="0.45" />
          <rect x="3.5" y="10.5" width="21" height="9.5" rx="1.5" stroke="currentColor" strokeWidth="1" />
          <line x1="3.5" y1="13.8" x2="24.5" y2="13.8" stroke="currentColor" strokeWidth="0.8" opacity="0.6" />
          <line x1="3.5" y1="17" x2="24.5" y2="17" stroke="currentColor" strokeWidth="0.8" opacity="0.6" />
          <line x1="12" y1="10.5" x2="12" y2="20" stroke="currentColor" strokeWidth="0.8" opacity="0.6" />
        </svg>
      );
    case 'nr_sports_scoreboard_card':
      return (
        <svg className="w-7 h-6 shrink-0" viewBox="0 0 28 24" fill="none">
          <rect x="1" y="1" width="26" height="22" rx="2.5" stroke="currentColor" strokeWidth="1.4" />
          <polygon points="1,1 27,1 27,9.5 1,12" fill="#10D96B" fillOpacity="0.38" />
          <line x1="1" y1="12" x2="27" y2="9.5" stroke="#EF4444" strokeWidth="1.6" />
          <rect x="3" y="16" width="6.5" height="4.5" rx="1" stroke="#F59E0B" strokeWidth="1" />
          <rect x="10.7" y="16" width="6.5" height="4.5" rx="1" stroke="#F59E0B" strokeWidth="1" />
          <rect x="18.5" y="16" width="6.5" height="4.5" rx="1" stroke="#F59E0B" strokeWidth="1" />
        </svg>
      );
    case 'nr_split_interview_faceoff':
      return (
        <svg className="w-7 h-6 shrink-0" viewBox="0 0 28 24" fill="none">
          <rect x="1" y="1" width="26" height="22" rx="2.5" stroke="currentColor" strokeWidth="1.4" />
          <rect x="1" y="1" width="13" height="22" rx="2" fill="#38BDF8" fillOpacity="0.35" />
          <line x1="14" y1="1" x2="14" y2="23" stroke="#EF4444" strokeWidth="1.6" />
          <line x1="16.5" y1="8.5" x2="25" y2="8.5" stroke="currentColor" strokeWidth="1.6" />
          <line x1="16.5" y1="12" x2="24" y2="12" stroke="currentColor" strokeWidth="1.5" opacity="0.7" />
          <line x1="16.5" y1="15.5" x2="22" y2="15.5" stroke="currentColor" strokeWidth="1.4" opacity="0.5" />
        </svg>
      );
    case 'nr_broadsheet_newspaper':
      return (
        <svg className="w-7 h-6 shrink-0" viewBox="0 0 28 24" fill="none">
          <rect x="1" y="1" width="26" height="22" rx="2.5" stroke="currentColor" strokeWidth="1.4" />
          <line x1="3" y1="5" x2="25" y2="5" stroke="currentColor" strokeWidth="1.2" />
          <line x1="3" y1="6.6" x2="25" y2="6.6" stroke="currentColor" strokeWidth="0.7" />
          <line x1="3" y1="9.5" x2="24" y2="9.5" stroke="currentColor" strokeWidth="1.8" />
          <rect x="3" y="12" width="22" height="8" fill="currentColor" fillOpacity="0.26" />
        </svg>
      );
    case 'nr_video_reels_frame':
      return (
        <svg className="w-7 h-6 shrink-0" viewBox="0 0 28 24" fill="none">
          <rect x="1" y="1" width="26" height="22" rx="2.5" fill="#0F172A" stroke="currentColor" strokeWidth="1.4" />
          <rect x="3" y="4.5" width="22" height="11" rx="2" fill="#38BDF8" fillOpacity="0.28" />
          <circle cx="14" cy="10" r="2.8" fill="#000000" fillOpacity="0.65" stroke="#FFFFFF" strokeWidth="1" />
          <line x1="5" y1="14" x2="23" y2="14" stroke="#EF4444" strokeWidth="1.2" />
          <line x1="4" y1="18.5" x2="23" y2="18.5" stroke="#FFFFFF" strokeWidth="1.6" />
        </svg>
      );
    case 'nr_ornamental_literature':
      return (
        <svg className="w-7 h-6 shrink-0" viewBox="0 0 28 24" fill="none">
          <rect x="1" y="1" width="26" height="22" rx="2.5" stroke="currentColor" strokeWidth="1.4" />
          <rect x="3" y="3" width="22" height="18" stroke="#F59E0B" strokeWidth="0.9" strokeOpacity="0.7" />
          <ellipse cx="14" cy="9" rx="4.5" ry="3.2" fill="#10D96B" fillOpacity="0.35" stroke="#F59E0B" strokeWidth="0.9" />
          <line x1="7" y1="15.5" x2="21" y2="15.5" stroke="currentColor" strokeWidth="1.5" />
          <line x1="9" y1="18.2" x2="19" y2="18.2" stroke="currentColor" strokeWidth="1.3" opacity="0.65" />
        </svg>
      );
    default:
      return (
        <svg className="w-7 h-6 shrink-0" viewBox="0 0 28 24" fill="none">
          <rect x="1" y="1" width="26" height="22" rx="2.5" stroke="currentColor" strokeWidth="1.4" />
          <rect x="2" y="2" width="24" height="10.5" rx="1.5" fill="currentColor" fillOpacity="0.28" />
          <line x1="4" y1="16" x2="24" y2="16" stroke="currentColor" strokeWidth="1.8" />
          <line x1="4" y1="19.5" x2="18" y2="19.5" stroke="currentColor" strokeWidth="1.6" opacity="0.65" />
        </svg>
      );
  }
}

export function CustomBoxThumbIcon({ id }: { id: string }) {
  switch (id) {
    case 'classic_top':
      return (
        <svg className="w-8 h-7 shrink-0" viewBox="0 0 32 28" fill="none">
          <rect x="1.5" y="1.5" width="29" height="25" rx="3" stroke="currentColor" strokeWidth="1.5" />
          <rect x="2" y="2" width="28" height="13" rx="2" fill="#00B8FF" fillOpacity="0.45" />
          <line x1="5" y1="18.5" x2="25" y2="18.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          <line x1="5" y1="22.5" x2="19" y2="22.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" opacity="0.65" />
        </svg>
      );
    case 'bottom_photo':
      return (
        <svg className="w-8 h-7 shrink-0" viewBox="0 0 32 28" fill="none">
          <rect x="1.5" y="1.5" width="29" height="25" rx="3" stroke="currentColor" strokeWidth="1.5" />
          <line x1="5" y1="6" x2="25" y2="6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          <line x1="5" y1="10" x2="19" y2="10" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" opacity="0.65" />
          <rect x="4" y="13" width="24" height="11" rx="2.5" fill="#10D96B" fillOpacity="0.45" />
        </svg>
      );
    case 'full_scrim':
      return (
        <svg className="w-8 h-7 shrink-0" viewBox="0 0 32 28" fill="none">
          <rect x="1.5" y="1.5" width="29" height="25" rx="3" fill="#00B8FF" fillOpacity="0.32" stroke="currentColor" strokeWidth="1.5" />
          <line x1="5" y1="17" x2="26" y2="17" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
          <line x1="5" y1="21.5" x2="20" y2="21.5" stroke="#F2C94C" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'inset_card':
      return (
        <svg className="w-8 h-7 shrink-0" viewBox="0 0 32 28" fill="none">
          <rect x="1.5" y="1.5" width="29" height="25" rx="3" stroke="currentColor" strokeWidth="1.5" />
          <rect x="5" y="4.5" width="22" height="11" rx="2.5" fill="#00B8FF" fillOpacity="0.45" />
          <line x1="5" y1="19" x2="25" y2="19" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          <line x1="5" y1="23" x2="18" y2="23" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" opacity="0.65" />
        </svg>
      );
    case 'center_poster':
      return (
        <svg className="w-8 h-7 shrink-0" viewBox="0 0 32 28" fill="none">
          <rect x="1.5" y="1.5" width="29" height="25" rx="3" stroke="currentColor" strokeWidth="1.5" />
          <rect x="2" y="2" width="28" height="12" rx="1.5" fill="#F2C94C" fillOpacity="0.42" />
          <line x1="7" y1="18" x2="25" y2="18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          <line x1="10" y1="22" x2="22" y2="22" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" opacity="0.65" />
        </svg>
      );
    case 'hero_photo':
      return (
        <svg className="w-8 h-7 shrink-0" viewBox="0 0 32 28" fill="none">
          <rect x="1.5" y="1.5" width="29" height="25" rx="3" stroke="currentColor" strokeWidth="1.5" />
          <rect x="2" y="2" width="28" height="16.5" rx="1.5" fill="#10D96B" fillOpacity="0.45" />
          <line x1="5" y1="22" x2="25" y2="22" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'headline_focus':
      return (
        <svg className="w-8 h-7 shrink-0" viewBox="0 0 32 28" fill="none">
          <rect x="1.5" y="1.5" width="29" height="25" rx="3" stroke="currentColor" strokeWidth="1.5" />
          <rect x="2" y="2" width="28" height="9" rx="1.5" fill="#00B8FF" fillOpacity="0.45" />
          <line x1="5" y1="14.5" x2="26" y2="14.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          <line x1="5" y1="18.5" x2="24" y2="18.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" opacity="0.8" />
          <line x1="5" y1="22.5" x2="18" y2="22.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" opacity="0.6" />
        </svg>
      );
    case 'quote_text_only':
      return (
        <svg className="w-8 h-7 shrink-0" viewBox="0 0 32 28" fill="none">
          <rect x="1.5" y="1.5" width="29" height="25" rx="3" stroke="currentColor" strokeWidth="1.5" />
          <rect x="5" y="9" width="2.5" height="10" rx="1" fill="#00B8FF" />
          <line x1="10" y1="10.5" x2="26" y2="10.5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
          <line x1="10" y1="14.5" x2="24" y2="14.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" opacity="0.8" />
          <line x1="10" y1="18.5" x2="19" y2="18.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" opacity="0.6" />
        </svg>
      );
    default:
      return (
        <svg className="w-8 h-7 shrink-0" viewBox="0 0 32 28" fill="none">
          <rect x="1.5" y="1.5" width="29" height="25" rx="3" stroke="#34B37A" strokeWidth="1.5" />
          <rect x="4" y="4" width="24" height="11" rx="2" fill="#34B37A" fillOpacity="0.35" />
          <line x1="5" y1="19" x2="26" y2="19" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          <line x1="5" y1="23" x2="18" y2="23" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" opacity="0.65" />
        </svg>
      );
  }
}
