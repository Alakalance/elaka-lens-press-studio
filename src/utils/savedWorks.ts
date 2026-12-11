import { STORAGE_KEY_SAVED_WORKS } from '../constants/library';
import type { SavedWorkItem } from '../types/studio';

export const MAX_SAVED_WORKS = 50;

export function stripHeadlineMarkers(raw: string): string {
  const cleaned = (raw || '').replace(/\*/g, '').replace(/\s+/g, ' ').trim();
  return cleaned || 'শিরোনামহীন প্রেস কার্ড';
}

export function loadSavedWorks(): SavedWorkItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_SAVED_WORKS);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((item) => item && typeof item === 'object' && typeof item.id === 'string')
      .slice(0, MAX_SAVED_WORKS);
  } catch {
    return [];
  }
}

export function persistSavedWorks(items: SavedWorkItem[]): SavedWorkItem[] {
  const capped = items.slice(0, MAX_SAVED_WORKS);
  try {
    localStorage.setItem(STORAGE_KEY_SAVED_WORKS, JSON.stringify(capped));
    return capped;
  } catch {
    // If localStorage quota is tight, strip thumbnails from older works first
    const trimmed = capped.map((item, idx) =>
      idx >= 8 ? { ...item, thumbnailDataUrl: '' } : item
    );
    try {
      localStorage.setItem(STORAGE_KEY_SAVED_WORKS, JSON.stringify(trimmed));
      return trimmed;
    } catch {
      const minimal = capped.map((item) => ({ ...item, thumbnailDataUrl: '' }));
      try {
        localStorage.setItem(STORAGE_KEY_SAVED_WORKS, JSON.stringify(minimal));
      } catch {
        // ignore if storage completely unavailable
      }
      return minimal;
    }
  }
}

export function generateCanvasThumbnail(canvas: HTMLCanvasElement | null): string {
  if (!canvas || canvas.width === 0 || canvas.height === 0) return '';
  try {
    const targetW = 320;
    const targetH = Math.max(1, Math.round((canvas.height / canvas.width) * targetW));
    const thumb = document.createElement('canvas');
    thumb.width = targetW;
    thumb.height = targetH;
    const ctx = thumb.getContext('2d');
    if (!ctx) return '';
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(canvas, 0, 0, targetW, targetH);
    return thumb.toDataURL('image/jpeg', 0.7);
  } catch {
    return '';
  }
}

export function formatSavedTimestampBn(isoString: string): string {
  try {
    const dt = new Date(isoString);
    if (Number.isNaN(dt.getTime())) return 'সাম্প্রতিক';
    const diffMs = Date.now() - dt.getTime();
    const diffMin = Math.floor(diffMs / 60000);
    if (diffMin < 1) return 'এইমাত্র';
    if (diffMin < 60) return `${diffMin} মি. আগে`;
    const diffHr = Math.floor(diffMin / 60);
    if (diffHr < 24) return `${diffHr} ঘ. আগে`;
    return dt.toLocaleDateString('bn-BD', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return 'সাম্প্রতিক';
  }
}
