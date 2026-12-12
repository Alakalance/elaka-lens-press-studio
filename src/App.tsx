import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ExportModal } from './components/ExportModal';
import { HeaderBar } from './components/HeaderBar';
import { HomeView } from './components/HomeView';
import { LearnView } from './components/LearnView';
import { MyWorksView } from './components/MyWorksView';
import { PreviewStage } from './components/PreviewStage';
import { TabAutomation } from './components/TabAutomation';
import { TabContent } from './components/TabContent';
import { TabDesign } from './components/TabDesign';
import { TabLayout } from './components/TabLayout';
import { TabSponsors } from './components/TabSponsors';
import { TemplateGalleryView } from './components/TemplateGalleryView';
import {
  TemplatePreviewModal,
  type TemplatePreviewOverrides,
} from './components/TemplatePreviewModal';
import {
  CUSTOM_LAYOUT_BOXES,
  ELEMENT_SHAPE_LIBRARY,
  PALETTES,
  SAMPLE_STORIES,
  STORAGE_KEY_FONTS,
  STORAGE_KEY_PRESETS,
  STORAGE_KEY_SPONSORS,
  STORAGE_KEY_THEME,
  STORAGE_KEY_WORKSPACE,
  TEMPLATES,
  TEXT_ELEMENT_META,
} from './constants/library';
import { applyCatalogPresetToState } from './constants/templateCatalog';
import type {
  AppView,
  AspectRatio,
  CardLang,
  CatalogTemplatePreset,
  CtaBoxStyle,
  CustomCanvasElement,
  CustomElementKind,
  CustomPhotoLayout,
  FontDef,
  InteractiveBox,
  LogoPos,
  PosMode,
  PreviewMode,
  SavedWorkItem,
  ShapeStyle,
  SponsorItem,
  StudioState,
  TabId,
  TextElementKey,
  ThemeMode,
} from './types/studio';
import {
  buildExportableConfig,
  createInitialStudioState,
  getFormattedDate,
  getTextElementStyle,
  resolveActiveSponsor,
} from './utils/canvasHelpers';
import { renderPressCanvas, resolveCanvasDimensions } from './utils/canvasRenderer';
import {
  generateCanvasThumbnail,
  loadSavedWorks,
  persistSavedWorks,
  stripHeadlineMarkers,
} from './utils/savedWorks';

type ToastKind = 'success' | 'info' | 'error';

function getShowFieldForKey(key: string): keyof StudioState | null {
  if (key === 'headline') return 'showHeadline';
  if (key === 'subhead') return 'showSubhead';
  if (key === 'photo') return 'showPhoto';
  if (key === 'breakingBadge') return 'showBreakingBadge';
  if (key === 'category') return 'showCategory';
  if (key === 'date') return 'showDate';
  if (key === 'time') return 'showTime';
  if (key === 'credit') return 'showCredit';
  if (key === 'domain') return 'showDomain';
  if (key === 'socialHandle') return 'showSocialHandle';
  if (key === 'footerCta') return 'showFooterCta';
  if (key === 'qr' || key === 'qrBadge') return 'showQr';
  if (key === 'logo') return 'showLogo';
  if (key === 'sponsor') return 'sponsorEnabled';
  if (key === 'templateChrome') return 'showTemplateChrome';
  return null;
}

function mergeConfigIntoState(prev: StudioState, cfg: Record<string, unknown>): StudioState {
  if (!cfg || typeof cfg !== 'object') return prev;
  const next: StudioState = { ...prev, textStyles: { ...prev.textStyles } };
  const record = next as unknown as Record<string, unknown>;
  Object.keys(cfg).forEach((k) => {
    if (k in next && cfg[k] !== undefined && k !== 'textStyles') {
      record[k] = cfg[k];
    }
  });
  if (cfg.textStyles && typeof cfg.textStyles === 'object') {
    const incoming = cfg.textStyles as Record<string, Record<string, unknown>>;
    (Object.keys(incoming) as TextElementKey[]).forEach((elKey) => {
      const base = getTextElementStyle(prev, elKey);
      next.textStyles[elKey] = {
        ...base,
        ...incoming[elKey],
      };
    });
  }
  getTextElementStyle(next, 'breakingBadge');
  next.deletedElements = Array.isArray(next.deletedElements) ? next.deletedElements : [];
  // Self-heal the stranded legacy state (section ON + sponsor element
  // deleted): the visible toggle wins, so the bar comes back on load
  // instead of staying hidden behind an ON switch.
  if (next.sponsorEnabled) {
    next.deletedElements = next.deletedElements.filter((k) => k !== 'sponsor');
  }
  next.elementOffsets =
    next.elementOffsets && typeof next.elementOffsets === 'object' ? next.elementOffsets : {};
  next.customElements = Array.isArray(next.customElements) ? next.customElements : [];
  next.infoRows =
    Array.isArray(cfg.infoRows) && cfg.infoRows.length > 0
      ? (cfg.infoRows as StudioState['infoRows'])
      : prev.infoRows;
  next.subheadAboveHeadline = Boolean(next.subheadAboveHeadline);
  next.showHeadline = next.showHeadline !== false;
  next.showSubhead = next.showSubhead !== false;
  next.showPhoto = next.showPhoto !== false;
  next.showBreakingBadge = next.showBreakingBadge !== false;
  next.showTime = next.showTime !== false;
  next.showSocialHandle = next.showSocialHandle !== false;
  next.showTemplateChrome = next.showTemplateChrome !== false;
  next.proCleanBgMode = Boolean(next.proCleanBgMode);
  next.cardAlignOverride = next.cardAlignOverride || 'auto';
  next.photoFrameScale = Number(next.photoFrameScale) || 100;
  next.photoFrameRadiusOverride =
    next.photoFrameRadiusOverride === null || next.photoFrameRadiusOverride === undefined
      ? null
      : Number(next.photoFrameRadiusOverride);
  next.insetPhotoScale = Number(next.insetPhotoScale) || 100;
  // Style overrides: a config saved before these existed has no keys for
  // them, so reset to design defaults instead of leaking the current
  // card's overrides into the opened one.
  const has = (k: string) => Object.prototype.hasOwnProperty.call(cfg, k);
  if (!has('headlineFontOverride')) next.headlineFontOverride = null;
  if (!has('headlineColorOverride')) next.headlineColorOverride = null;
  if (!has('highlightColorOverride')) next.highlightColorOverride = null;
  if (!has('subheadFontOverride')) next.subheadFontOverride = null;
  if (!has('subheadColorOverride')) next.subheadColorOverride = null;
  if (!has('sponsorNameFont')) next.sponsorNameFont = null;
  if (!has('sponsorNameColor')) next.sponsorNameColor = null;
  if (!has('sponsorTaglineColor')) next.sponsorTaglineColor = null;
  if (!has('sponsorBarBg')) next.sponsorBarBg = null;
  next.headlineSizeScale = has('headlineSizeScale')
    ? Math.max(0.8, Math.min(1.3, Number(next.headlineSizeScale) || 1))
    : 1;
  next.subheadSizeScale = has('subheadSizeScale')
    ? Math.max(0.7, Math.min(1.5, Number(next.subheadSizeScale) || 1))
    : 1;
  next.sponsorNameScale = has('sponsorNameScale')
    ? Math.max(0.7, Math.min(1.5, Number(next.sponsorNameScale) || 1))
    : 1;
  next.sponsorTaglineScale = has('sponsorTaglineScale')
    ? Math.max(0.7, Math.min(1.6, Number(next.sponsorTaglineScale) || 1))
    : 1;
  return next;
}

export default function App() {
  const [state, setState] = useState<StudioState>(() => {
    const initial = createInitialStudioState();
    try {
      const savedRaw = localStorage.getItem(STORAGE_KEY_WORKSPACE);
      if (savedRaw) {
        return mergeConfigIntoState(initial, JSON.parse(savedRaw));
      }
    } catch {
      // ignore corrupted workspace storage
    }
    return initial;
  });

  const [activeView, setActiveView] = useState<AppView>('home');
  const [themeMode, setThemeMode] = useState<ThemeMode>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY_THEME);
      if (stored === 'light' || stored === 'dark') return stored;
    } catch {
      // ignore storage errors
    }
    return 'dark';
  });
  const [savedWorks, setSavedWorks] = useState<SavedWorkItem[]>(() => loadSavedWorks());
  const [activeWorkId, setActiveWorkId] = useState<string | null>(null);
  const [activeCatalogPresetId, setActiveCatalogPresetId] = useState<string | null>(null);
  const [previewPreset, setPreviewPreset] = useState<CatalogTemplatePreset | null>(null);
  const [exportModalOpen, setExportModalOpen] = useState<boolean>(false);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved'>('idle');

  const [photoUrlInput, setPhotoUrlInput] = useState<string>('');
  const [hoveredBoxKey, setHoveredBoxKey] = useState<string | null>(null);
  const [activeDragKey, setActiveDragKey] = useState<string | null>(null);
  const [selectedMediaKey, setSelectedMediaKey] = useState<'photo' | 'insetPhoto' | 'logo' | null>(null);
  const [asyncTick, setAsyncTick] = useState<number>(0);
  const [snapshotUrl, setSnapshotUrl] = useState<string>('');
  const [toast, setToast] = useState<{ msg: string; kind: ToastKind } | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const interactiveBoxesRef = useRef<Record<string, InteractiveBox>>({});
  const snapshotUrlRef = useRef<string>('');
  const toastTimerRef = useRef<number | null>(null);
  const activeWorkIdRef = useRef<string | null>(null);
  activeWorkIdRef.current = activeWorkId;
  const savedWorksRef = useRef<SavedWorkItem[]>([]);
  savedWorksRef.current = savedWorks;
  const prevActiveViewRef = useRef<AppView>(activeView);
  const lastAutoSavedHashRef = useRef<string>('');
  const autoSaveTimerRef = useRef<number | null>(null);
  const historyPastRef = useRef<string[]>([]);
  const historyFutureRef = useRef<string[]>([]);
  const lastTrackedSnapshotRef = useRef<string>('');
  const skipHistoryRef = useRef<boolean>(false);
  const [historyAvailability, setHistoryAvailability] = useState<{
    canUndo: boolean;
    canRedo: boolean;
  }>({ canUndo: false, canRedo: false });

  const syncHistoryFlags = useCallback(() => {
    const nextUndo = historyPastRef.current.length > 0;
    const nextRedo = historyFutureRef.current.length > 0;
    setHistoryAvailability((prev) =>
      prev.canUndo === nextUndo && prev.canRedo === nextRedo
        ? prev
        : { canUndo: nextUndo, canRedo: nextRedo }
    );
  }, []);

  const updateSnapshotUrl = useCallback((nextUrl: string) => {
    if (nextUrl && nextUrl !== snapshotUrlRef.current) {
      snapshotUrlRef.current = nextUrl;
      setSnapshotUrl(nextUrl);
    }
  }, []);

  const showToast = useCallback((msg: string, kind: ToastKind = 'success') => {
    setToast({ msg, kind });
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, 3200);
  }, []);

  const triggerAsyncRedraw = useCallback(() => {
    setAsyncTick((t) => t + 1);
  }, []);

  // Sync light/dark class on <html>
  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', themeMode === 'dark');
    try {
      localStorage.setItem(STORAGE_KEY_THEME, themeMode);
    } catch {
      // ignore
    }
  }, [themeMode]);

  const toggleThemeMode = useCallback(() => {
    setThemeMode((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  // Inject saved custom Google Font links once on mount + re-render when fonts are ready
  useEffect(() => {
    state.customFonts.forEach((cf) => {
      if (cf.cssUrl) {
        const existing = document.querySelector(`link[href="${cf.cssUrl}"]`);
        if (!existing) {
          const link = document.createElement('link');
          link.rel = 'stylesheet';
          link.href = cf.cssUrl;
          document.head.appendChild(link);
        }
      }
    });
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        setAsyncTick((t) => t + 1);
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Render canvas whenever state, hover, drag, view, or async assets change
  useEffect(() => {
    const canvas = canvasRef.current;
    if (canvas && activeView === 'editor') {
      interactiveBoxesRef.current = renderPressCanvas(
        canvas,
        state,
        { hoveredBoxKey, activeDragKey },
        triggerAsyncRedraw
      );
      if (state.previewMode !== 'card' || (!hoveredBoxKey && !activeDragKey)) {
        try {
          updateSnapshotUrl(canvas.toDataURL('image/jpeg', 0.85));
        } catch {
          // ignore tainted canvas errors on external URLs without CORS
        }
      }
      return;
    }

    // Generate lightweight specimen preview when viewing Home
    if (activeView === 'home') {
      try {
        const off = document.createElement('canvas');
        const { W, H } = resolveCanvasDimensions(state);
        off.width = W;
        off.height = H;
        renderPressCanvas(off, state, { hoveredBoxKey: null, activeDragKey: null }, triggerAsyncRedraw);
        updateSnapshotUrl(off.toDataURL('image/jpeg', 0.82));
      } catch {
        // ignore tainted canvas
      }
    }
  }, [state, hoveredBoxKey, activeDragKey, asyncTick, activeView, triggerAsyncRedraw, updateSnapshotUrl]);

  // Lightweight Undo/Redo snapshot tracker
  useEffect(() => {
    const serialized = JSON.stringify({
      ...buildExportableConfig(state),
      headline: state.headline,
      subhead: state.subhead,
      category: state.category,
      creditText: state.creditText,
      dateText: state.dateText,
      qrUrl: state.qrUrl,
    });
    if (!lastTrackedSnapshotRef.current) {
      lastTrackedSnapshotRef.current = serialized;
      return;
    }
    if (skipHistoryRef.current) {
      skipHistoryRef.current = false;
      lastTrackedSnapshotRef.current = serialized;
      return;
    }
    if (serialized !== lastTrackedSnapshotRef.current) {
      historyPastRef.current = [...historyPastRef.current.slice(-29), lastTrackedSnapshotRef.current];
      historyFutureRef.current = [];
      lastTrackedSnapshotRef.current = serialized;
      syncHistoryFlags();
    }
  }, [state, syncHistoryFlags]);

  const updateState = useCallback((patch: Partial<StudioState>) => {
    if (patch.template !== undefined) {
      setActiveCatalogPresetId(null);
    }
    setState((prev) => {
      const next = { ...prev, ...patch };
      // Turning the sponsor section on must also undo an earlier canvas
      // delete of the sponsor element; otherwise the toggle reads ON and
      // the sponsor sits in the list, yet no bar is ever drawn.
      if (patch.sponsorEnabled === true) {
        next.deletedElements = (next.deletedElements || []).filter((k) => k !== 'sponsor');
      }
      return next;
    });
  }, []);

  const persistSponsors = useCallback((sponsors: SponsorItem[]) => {
    try {
      localStorage.setItem(STORAGE_KEY_SPONSORS, JSON.stringify(sponsors));
    } catch {
      // ignore
    }
  }, []);

  const persistPresets = useCallback((presets: StudioState['savedPresets']) => {
    try {
      localStorage.setItem(STORAGE_KEY_PRESETS, JSON.stringify(presets));
    } catch {
      // ignore
    }
  }, []);

  const setCardLanguage = useCallback((lang: CardLang) => {
    setState((prev) => {
      const sample = SAMPLE_STORIES[lang][0];
      const nextTextStyles = { ...prev.textStyles };
      if (lang === 'en') {
        nextTextStyles.headline = { ...getTextElementStyle(prev, 'headline'), fontId: 'Playfair Display' };
        nextTextStyles.subhead = { ...getTextElementStyle(prev, 'subhead'), fontId: 'Inter' };
        nextTextStyles.breakingBadge = { ...getTextElementStyle(prev, 'breakingBadge'), fontId: 'Inter' };
        nextTextStyles.category = { ...getTextElementStyle(prev, 'category'), fontId: 'Inter' };
        nextTextStyles.date = { ...getTextElementStyle(prev, 'date'), fontId: 'Inter' };
        nextTextStyles.time = { ...getTextElementStyle(prev, 'time'), fontId: 'Inter' };
        nextTextStyles.credit = { ...getTextElementStyle(prev, 'credit'), fontId: 'Inter' };
        nextTextStyles.footerCta = { ...getTextElementStyle(prev, 'footerCta'), fontId: 'Inter' };
        nextTextStyles.qrBadge = { ...getTextElementStyle(prev, 'qrBadge'), fontId: 'Inter' };
      } else {
        nextTextStyles.headline = { ...getTextElementStyle(prev, 'headline'), fontId: 'Noto Serif Bengali' };
        nextTextStyles.subhead = { ...getTextElementStyle(prev, 'subhead'), fontId: 'Hind Siliguri' };
        nextTextStyles.breakingBadge = { ...getTextElementStyle(prev, 'breakingBadge'), fontId: 'Hind Siliguri' };
        nextTextStyles.category = { ...getTextElementStyle(prev, 'category'), fontId: 'Hind Siliguri' };
        nextTextStyles.date = { ...getTextElementStyle(prev, 'date'), fontId: 'Hind Siliguri' };
        nextTextStyles.time = { ...getTextElementStyle(prev, 'time'), fontId: 'Hind Siliguri' };
        nextTextStyles.credit = { ...getTextElementStyle(prev, 'credit'), fontId: 'Hind Siliguri' };
        nextTextStyles.footerCta = { ...getTextElementStyle(prev, 'footerCta'), fontId: 'Hind Siliguri' };
        nextTextStyles.qrBadge = { ...getTextElementStyle(prev, 'qrBadge'), fontId: 'Hind Siliguri' };
      }

      return {
        ...prev,
        cardLang: lang,
        sampleIdx: 0,
        fontFilter: lang,
        fontId: lang === 'en' ? 'Playfair Display' : 'Noto Serif Bengali',
        textStyles: nextTextStyles,
        category: sample.category,
        headline: sample.headline,
        subhead: sample.subhead,
        creditText: sample.credit,
        qrUrl: sample.url,
        dateText: getFormattedDate(lang),
        breakingBadgeText: lang === 'en' ? '● BREAKING NEWS' : '● ব্রেকিং নিউজ',
        footerCta: lang === 'en' ? 'Read full story in comments' : 'বিস্তারিত কমেন্টে',
        qrBadgeText: lang === 'en' ? 'SCAN' : 'স্ক্যান করুন',
        sponsorPrefixText: lang === 'en' ? 'PRESENTED BY' : 'সৌজন্যে',
      };
    });
  }, []);

  const loadSampleStory = useCallback(() => {
    setState((prev) => {
      const list = SAMPLE_STORIES[prev.cardLang] || SAMPLE_STORIES.bn;
      const nextIdx = (prev.sampleIdx + 1) % list.length;
      const item = list[nextIdx];
      return {
        ...prev,
        sampleIdx: nextIdx,
        category: item.category,
        headline: item.headline,
        subhead: item.subhead,
        creditText: item.credit,
        qrUrl: item.url,
      };
    });
    showToast('নতুন স্যাম্পল স্টোরি লোড হয়েছে।', 'info');
  }, [showToast]);

  const buildWorkConfig = useCallback(
    (targetState: StudioState): Record<string, unknown> => ({
      ...buildExportableConfig(targetState),
      headline: targetState.headline,
      subhead: targetState.subhead,
      category: targetState.category,
      creditText: targetState.creditText,
      dateText: targetState.dateText,
      qrUrl: targetState.qrUrl,
      photoUrl: targetState.photoUrl,
    }),
    []
  );

  // Auto-save: workspace snapshot only (reload-restore). It must NEVER
  // write to or overwrite "আমার কাজ" — saved copies change only via সেভ.
  const persistWorkspaceSnapshot = useCallback(
    (targetState: StudioState, silent = false) => {
      try {
        localStorage.setItem(STORAGE_KEY_WORKSPACE, JSON.stringify(buildWorkConfig(targetState)));
        persistSponsors(targetState.sponsors);
        setSaveStatus('saved');
        if (!silent) {
          showToast('ওয়ার্কস্পেস সেভ হয়েছে।');
        }
      } catch {
        setSaveStatus('idle');
        if (!silent) {
          showToast('সেটিংস সেভ করতে সমস্যা হয়েছে।', 'error');
        }
      }
    },
    [buildWorkConfig, persistSponsors, showToast]
  );

  // সেভ button: always store a NEW copy in "আমার কাজ" so earlier saves are
  // never overwritten — unless the card is byte-identical to the active
  // saved item, in which case there is nothing new to save.
  const saveCurrentWorkspace = useCallback(() => {
    try {
      const workConfig = buildWorkConfig(state);
      localStorage.setItem(STORAGE_KEY_WORKSPACE, JSON.stringify(workConfig));
      persistSponsors(state.sponsors);

      const activeItem = savedWorksRef.current.find((w) => w.id === activeWorkIdRef.current);
      if (activeItem && JSON.stringify(activeItem.config) === JSON.stringify(workConfig)) {
        setSaveStatus('saved');
        showToast('এই কার্ডটা আগেই সেভ করা আছে।', 'info');
        return;
      }

      const tplMeta = TEMPLATES.find((t) => t.id === state.template);
      const newId = `work_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      const item: SavedWorkItem = {
        id: newId,
        title: stripHeadlineMarkers(state.headline),
        templateId: state.template,
        templateNameBn: tplMeta?.nameBn || 'প্রিন্ট এডিটোরিয়াল',
        aspectRatio: state.aspectRatio,
        cardLang: state.cardLang,
        thumbnailDataUrl: generateCanvasThumbnail(canvasRef.current),
        updatedAt: new Date().toISOString(),
        config: workConfig,
      };
      const nextList = persistSavedWorks([item, ...savedWorksRef.current]);
      savedWorksRef.current = nextList;
      setSavedWorks(nextList);
      activeWorkIdRef.current = newId;
      setActiveWorkId(newId);
      setSaveStatus('saved');
      showToast("নতুন কপি হিসেবে 'আমার কাজ'-এ সেভ হয়েছে!");
    } catch {
      setSaveStatus('idle');
      showToast('সেটিংস সেভ করতে সমস্যা হয়েছে।', 'error');
    }
  }, [buildWorkConfig, persistSponsors, showToast, state]);

  // Debounced auto-save of the workspace snapshot while editing
  // (reload-restore only; "আমার কাজ" is written solely by the সেভ button)
  useEffect(() => {
    const serialized = JSON.stringify({
      ...buildExportableConfig(state),
      headline: state.headline,
      subhead: state.subhead,
      category: state.category,
      creditText: state.creditText,
      dateText: state.dateText,
      qrUrl: state.qrUrl,
      photoUrl: state.photoUrl,
    });

    const enteringEditor = prevActiveViewRef.current !== 'editor' && activeView === 'editor';
    prevActiveViewRef.current = activeView;

    if (!lastAutoSavedHashRef.current || activeView !== 'editor' || enteringEditor) {
      lastAutoSavedHashRef.current = serialized;
      if (enteringEditor) setSaveStatus('idle');
      return;
    }

    if (serialized === lastAutoSavedHashRef.current) {
      return;
    }

    setSaveStatus('saving');
    if (autoSaveTimerRef.current) {
      window.clearTimeout(autoSaveTimerRef.current);
    }

    autoSaveTimerRef.current = window.setTimeout(() => {
      lastAutoSavedHashRef.current = serialized;
      persistWorkspaceSnapshot(state, true);
    }, 1200);

    return () => {
      if (autoSaveTimerRef.current) {
        window.clearTimeout(autoSaveTimerRef.current);
      }
    };
  }, [state, activeView, persistWorkspaceSnapshot]);

  /* ---- All-Text & Shape Handlers ---- */
  const selectActiveTextElement = useCallback((elKey: TextElementKey, openFloatingBar = false) => {
    setSelectedMediaKey(null);
    setState((prev) => ({
      ...prev,
      activeCustomElementId: null,
      activeTextElement: elKey,
      designFontTarget: elKey,
      stageQuickBarOpen: openFloatingBar ? true : prev.stageQuickBarOpen,
    }));
  }, []);

  const deleteTemplateElement = useCallback(
    (rawKey: string) => {
      const canonical = rawKey === 'qrBadge' ? 'qr' : rawKey;
      setSelectedMediaKey((cur) => (cur === canonical ? null : cur));
      setState((prev) => {
        const nextDeleted = Array.isArray(prev.deletedElements) ? [...prev.deletedElements] : [];
        if (!nextDeleted.includes(canonical)) nextDeleted.push(canonical);
        const next: StudioState = {
          ...prev,
          deletedElements: nextDeleted,
          activeCustomElementId: null,
        };
        const field = getShowFieldForKey(canonical);
        if (field) {
          (next as unknown as Record<string, unknown>)[field] = false;
        }
        const activeCanonical = prev.activeTextElement === 'qrBadge' ? 'qr' : prev.activeTextElement;
        if (activeCanonical === canonical) {
          next.stageQuickBarOpen = false;
        }
        return next;
      });
      showToast('অংশটি কার্ড থেকে বাদ দেওয়া হয়েছে। নিচ থেকে চাইলে আবার ফিরিয়ে আনতে পারবেন।', 'info');
    },
    [showToast]
  );

  const restoreTemplateElement = useCallback(
    (rawKey: string) => {
      const canonical = rawKey === 'qrBadge' ? 'qr' : rawKey;
      setState((prev) => {
        const nextDeleted = (prev.deletedElements || []).filter(
          (k) => k !== canonical && k !== rawKey && !(canonical === 'qr' && k === 'qrBadge')
        );
        const next: StudioState = {
          ...prev,
          deletedElements: nextDeleted,
        };
        const field = getShowFieldForKey(canonical);
        if (field) {
          (next as unknown as Record<string, unknown>)[field] = true;
        }
        return next;
      });
      showToast('বাদ দেওয়া অংশটি কার্ডে ফিরিয়ে আনা হয়েছে।');
    },
    [showToast]
  );

  const restoreAllDeletedElements = useCallback(() => {
    setState((prev) => ({
      ...prev,
      deletedElements: [],
      showHeadline: true,
      showSubhead: true,
      showPhoto: true,
      showBreakingBadge: true,
      showCategory: true,
      showDate: true,
      showTime: true,
      showCredit: true,
      showDomain: true,
      showSocialHandle: true,
      showFooterCta: true,
      showQr: true,
      showLogo: true,
      sponsorEnabled: true,
      showTemplateChrome: true,
    }));
    showToast('সব বাদ দেওয়া অংশ আবার কার্ডে ফিরিয়ে আনা হয়েছে।');
  }, [showToast]);

  const addCustomElement = useCallback(
    (kind: CustomElementKind, preset?: Partial<CustomCanvasElement>) => {
      const id = `ce_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      setSelectedMediaKey(null);
      setState((prev) => {
        const isEn = prev.cardLang === 'en';
        const baseFont = isEn ? 'Inter' : 'Hind Siliguri';
        const shapePreset = ELEMENT_SHAPE_LIBRARY.find((p) => p.kind === kind);
        let newEl: CustomCanvasElement;
        if (kind === 'badge') {
          newEl = {
            id,
            kind: 'badge',
            label: 'কাস্টম ব্যাজ',
            text: isEn ? 'EXCLUSIVE' : 'এক্সক্লুসিভ',
            x: 50,
            y: 14,
            widthPct: 38,
            height: 52,
            fontId: baseFont,
            fontSize: 22,
            bold: true,
            italic: false,
            textColor: '#FFFFFF',
            bgColor: prev.accentColor || '#DC2626',
            bgOpacity: 96,
            borderColor: '#FFFFFF',
            borderWidth: 0,
            radius: 26,
            rotation: 0,
            align: 'center',
            visible: true,
          };
        } else if (kind === 'box') {
          newEl = {
            id,
            kind: 'box',
            label: 'কাস্টম বক্স',
            text: isEn ? 'Key Highlight Note' : 'বিশেষ তথ্য / নোট বক্স',
            x: 50,
            y: 74,
            widthPct: 78,
            height: 86,
            fontId: baseFont,
            fontSize: 24,
            bold: true,
            italic: false,
            textColor: '#FFFFFF',
            bgColor: '#0F172A',
            bgOpacity: 88,
            borderColor: prev.accentColor || '#00B8FF',
            borderWidth: 3,
            radius: 16,
            rotation: 0,
            align: 'center',
            visible: true,
          };
        } else if (kind === 'divider') {
          newEl = {
            id,
            kind: 'divider',
            label: 'ডিভাইডার বার',
            text: '',
            x: 50,
            y: 52,
            widthPct: 76,
            height: 8,
            fontId: baseFont,
            fontSize: 18,
            bold: true,
            italic: false,
            textColor: '#FFFFFF',
            bgColor: prev.accentColor || '#00B8FF',
            bgOpacity: 100,
            borderColor: '#FFFFFF',
            borderWidth: 0,
            radius: 4,
            rotation: 0,
            align: 'center',
            visible: true,
          };
        } else if (shapePreset) {
          const offsetN = (prev.customElements?.length || 0) % 5;
          newEl = {
            id,
            kind,
            label: shapePreset.label,
            text: shapePreset.defaultText,
            x: 24 + offsetN * 12,
            y: 26 + offsetN * 8,
            widthPct: shapePreset.widthPct,
            height: shapePreset.height,
            fontId: baseFont,
            fontSize: shapePreset.fontSize,
            bold: true,
            italic: false,
            textColor: shapePreset.textColor,
            bgColor: shapePreset.bgColor,
            secondaryColor: shapePreset.secondaryColor,
            bgOpacity: shapePreset.bgOpacity,
            borderColor: shapePreset.borderColor,
            borderWidth: shapePreset.borderWidth,
            radius: shapePreset.radius,
            rotation: shapePreset.rotation || 0,
            align: 'center',
            visible: true,
          };
        } else {
          newEl = {
            id,
            kind,
            label: kind === 'sticker' ? 'স্টিকার' : 'নতুন টেক্সট',
            text: kind === 'sticker' ? '🔥' : isEn ? 'Custom Headline / Note' : 'নতুন কাস্টম লেখা',
            x: 50,
            y: 22,
            widthPct: kind === 'sticker' ? 16 : 72,
            height: kind === 'sticker' ? 110 : 56,
            fontId: baseFont,
            fontSize: kind === 'sticker' ? 76 : 30,
            bold: true,
            italic: false,
            textColor: '#FFFFFF',
            bgColor: '#0C0E11',
            bgOpacity: 0,
            borderColor: '#FFFFFF',
            borderWidth: 0,
            radius: 10,
            rotation: 0,
            align: 'center',
            visible: true,
          };
        }
        if (preset) {
          newEl = { ...newEl, ...preset, id, kind };
        }
        return {
          ...prev,
          customElements: [...(prev.customElements || []), newEl],
          activeCustomElementId: id,
          stageQuickBarOpen: true,
        };
      });
      showToast('নতুন এলিমেন্ট যোগ হয়েছে! কার্ডের উপর টেনে সরান বা লিখে এডিট করুন।');
    },
    [showToast]
  );

  const updateCustomElement = useCallback((id: string, patch: Partial<CustomCanvasElement>) => {
    setState((prev) => ({
      ...prev,
      customElements: (prev.customElements || []).map((el) =>
        el.id === id ? { ...el, ...patch } : el
      ),
    }));
  }, []);

  const deleteCustomElement = useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        customElements: (prev.customElements || []).filter((el) => el.id !== id),
        activeCustomElementId:
          prev.activeCustomElementId === id ? null : prev.activeCustomElementId,
        stageQuickBarOpen:
          prev.activeCustomElementId === id ? false : prev.stageQuickBarOpen,
      }));
      showToast('কাস্টম এলিমেন্ট মুছে ফেলা হয়েছে।', 'info');
    },
    [showToast]
  );

  const duplicateCustomElement = useCallback(
    (id: string) => {
      const newId = `ce_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      setState((prev) => {
        const src = (prev.customElements || []).find((el) => el.id === id);
        if (!src) return prev;
        const copy: CustomCanvasElement = {
          ...src,
          id: newId,
          label: `${src.label} (কপি)`,
          x: Math.min(92, src.x + 4),
          y: Math.min(94, src.y + 6),
        };
        return {
          ...prev,
          customElements: [...prev.customElements, copy],
          activeCustomElementId: newId,
        };
      });
      showToast('এলিমেন্ট ডুপ্লিকেট হয়েছে।');
    },
    [showToast]
  );

  const moveCustomElementOrder = useCallback((id: string, dir: 'up' | 'down') => {
    setState((prev) => {
      const list = [...(prev.customElements || [])];
      const idx = list.findIndex((el) => el.id === id);
      if (idx === -1) return prev;
      const targetIdx = dir === 'up' ? idx + 1 : idx - 1;
      if (targetIdx < 0 || targetIdx >= list.length) return prev;
      const tmp = list[idx];
      list[idx] = list[targetIdx];
      list[targetIdx] = tmp;
      return { ...prev, customElements: list };
    });
  }, []);

  const handleActiveElementVisibleChange = useCallback((checked: boolean) => {
    setState((prev) => {
      const elKey = prev.activeTextElement || 'headline';
      const canonical = elKey === 'qrBadge' ? 'qr' : elKey;
      const prevDeleted = Array.isArray(prev.deletedElements) ? prev.deletedElements : [];
      const nextDeleted = checked
        ? prevDeleted.filter((k) => k !== canonical && k !== elKey)
        : prevDeleted.includes(canonical)
          ? prevDeleted
          : [...prevDeleted, canonical];
      const next: StudioState = {
        ...prev,
        deletedElements: nextDeleted,
      };
      const field = getShowFieldForKey(canonical);
      if (field) {
        (next as unknown as Record<string, unknown>)[field] = checked;
      }
      return next;
    });
  }, []);

  const handleActiveElementTextInput = useCallback(
    (val: string) => {
      setState((prev) => {
        const elKey = prev.activeTextElement || 'headline';
        if (elKey === 'headline') return { ...prev, headline: val };
        if (elKey === 'subhead') return { ...prev, subhead: val };
        if (elKey === 'breakingBadge') {
          return {
            ...prev,
            breakingBadgeText: val,
            showBreakingBadge: val.trim() ? true : prev.showBreakingBadge,
          };
        }
        if (elKey === 'category') {
          return { ...prev, category: val, showCategory: val.trim() ? true : prev.showCategory };
        }
        if (elKey === 'date') {
          return { ...prev, dateText: val, showDate: val.trim() ? true : prev.showDate };
        }
        if (elKey === 'credit') {
          return { ...prev, creditText: val, showCredit: val.trim() ? true : prev.showCredit };
        }
        if (elKey === 'domain') {
          return { ...prev, domainText: val, showDomain: val.trim() ? true : prev.showDomain };
        }
        if (elKey === 'socialHandle') {
          return {
            ...prev,
            socialHandleText: val,
            showSocialHandle: val.trim() ? true : prev.showSocialHandle,
          };
        }
        if (elKey === 'time') {
          return { ...prev, timeText: val, showTime: val.trim() ? true : prev.showTime };
        }
        if (elKey === 'footerCta') {
          return {
            ...prev,
            footerCta: val,
            showFooterCta: val.trim() ? true : prev.showFooterCta,
          };
        }
        if (elKey === 'qrBadge') return { ...prev, qrBadgeText: val };
        if (elKey === 'sponsor') {
          const sp = resolveActiveSponsor(prev);
          if (!sp) return prev;
          const nextSponsors = prev.sponsors.map((item) =>
            item.id === sp.id ? { ...item, name: val } : item
          );
          persistSponsors(nextSponsors);
          return { ...prev, sponsors: nextSponsors };
        }
        return prev;
      });
    },
    [persistSponsors]
  );

  const handleActiveElementFontChange = useCallback((fontId: string) => {
    setState((prev) => {
      const elKey = prev.activeTextElement || 'headline';
      const cur = getTextElementStyle(prev, elKey);
      return {
        ...prev,
        fontId: elKey === 'headline' ? fontId : prev.fontId,
        textStyles: {
          ...prev.textStyles,
          [elKey]: { ...cur, fontId },
        },
      };
    });
  }, []);

  const handleStepTextElementSize = useCallback((delta: number) => {
    setState((prev) => {
      const elKey = prev.activeTextElement || 'headline';
      const cur = getTextElementStyle(prev, elKey);
      const nextSize = Math.max(9, Math.min(92, (Number(cur.size) || 22) + delta));
      return {
        ...prev,
        fontSize: elKey === 'headline' ? nextSize : prev.fontSize,
        textStyles: {
          ...prev.textStyles,
          [elKey]: { ...cur, size: nextSize },
        },
      };
    });
  }, []);

  const handleToggleTextElementBold = useCallback(() => {
    setState((prev) => {
      const elKey = prev.activeTextElement || 'headline';
      const cur = getTextElementStyle(prev, elKey);
      return {
        ...prev,
        textStyles: {
          ...prev.textStyles,
          [elKey]: { ...cur, bold: !cur.bold },
        },
      };
    });
  }, []);

  const handleToggleTextElementItalic = useCallback(() => {
    setState((prev) => {
      const elKey = prev.activeTextElement || 'headline';
      const cur = getTextElementStyle(prev, elKey);
      return {
        ...prev,
        textStyles: {
          ...prev.textStyles,
          [elKey]: { ...cur, italic: !cur.italic },
        },
      };
    });
  }, []);

  const handleActiveElementColorChange = useCallback((hex: string) => {
    setState((prev) => {
      const elKey = prev.activeTextElement || 'headline';
      const cur = getTextElementStyle(prev, elKey);
      return {
        ...prev,
        textStyles: {
          ...prev.textStyles,
          [elKey]: { ...cur, color: hex },
        },
      };
    });
  }, []);

  const handleResetActiveElementColor = useCallback(() => {
    handleActiveElementColorChange('auto');
  }, [handleActiveElementColorChange]);

  const handleSetActiveElementShapeStyle = useCallback((shapeStyle: ShapeStyle) => {
    setState((prev) => {
      const elKey = prev.activeTextElement || 'headline';
      const cur = getTextElementStyle(prev, elKey);
      const next: StudioState = {
        ...prev,
        textStyles: {
          ...prev.textStyles,
          [elKey]: { ...cur, shapeStyle },
        },
      };
      if (elKey === 'domain') next.domainShowBox = shapeStyle !== 'none';
      if (elKey === 'footerCta') next.footerCtaShowBox = shapeStyle !== 'none';
      return next;
    });
  }, []);

  const handleActiveElementShapePropsChange = useCallback(
    (patch: { shapeBg?: string; shapeOpacity?: number; shapeRadius?: number }) => {
      setState((prev) => {
        const elKey = prev.activeTextElement || 'headline';
        const cur = getTextElementStyle(prev, elKey);
        return {
          ...prev,
          textStyles: {
            ...prev.textStyles,
            [elKey]: { ...cur, ...patch },
          },
        };
      });
    },
    []
  );

  const handleResetActiveElementShapeBg = useCallback(() => {
    handleActiveElementShapePropsChange({ shapeBg: 'auto' });
  }, [handleActiveElementShapePropsChange]);

  const setCustomElementXY = useCallback(
    (el: 'logo' | 'domain' | 'footerCta' | 'qr', xVal: number | null, yVal: number | null) => {
      setState((prev) => {
        if (el === 'logo') {
          return {
            ...prev,
            logoPos: 'custom',
            logoX: xVal !== null ? Math.max(0, Math.min(92, Number(xVal))) : prev.logoX,
            logoY: yVal !== null ? Math.max(0, Math.min(94, Number(yVal))) : prev.logoY,
          };
        }
        if (el === 'domain') {
          return {
            ...prev,
            domainPosMode: 'custom',
            domainX: xVal !== null ? Math.max(2, Math.min(90, Number(xVal))) : prev.domainX,
            domainY: yVal !== null ? Math.max(2, Math.min(96, Number(yVal))) : prev.domainY,
          };
        }
        if (el === 'footerCta') {
          return {
            ...prev,
            footerCtaPosMode: 'custom',
            footerCtaX: xVal !== null ? Math.max(5, Math.min(95, Number(xVal))) : prev.footerCtaX,
            footerCtaY: yVal !== null ? Math.max(2, Math.min(96, Number(yVal))) : prev.footerCtaY,
          };
        }
        return {
          ...prev,
          qrPosMode: 'custom',
          qrX: xVal !== null ? Math.max(2, Math.min(92, Number(xVal))) : prev.qrX,
          qrY: yVal !== null ? Math.max(2, Math.min(92, Number(yVal))) : prev.qrY,
        };
      });
    },
    []
  );

  const handleActiveElementXYSlider = useCallback(
    (xv: number, yv: number) => {
      setState((prev) => {
        const elKey = prev.activeTextElement || 'headline';
        if (elKey === 'domain') {
          return {
            ...prev,
            domainPosMode: 'custom',
            domainX: Math.max(2, Math.min(90, xv)),
            domainY: Math.max(2, Math.min(96, yv)),
          };
        }
        if (elKey === 'footerCta') {
          return {
            ...prev,
            footerCtaPosMode: 'custom',
            footerCtaX: Math.max(5, Math.min(95, xv)),
            footerCtaY: Math.max(2, Math.min(96, yv)),
          };
        }
        if (elKey === 'qrBadge') {
          return {
            ...prev,
            qrPosMode: 'custom',
            qrX: Math.max(2, Math.min(92, xv)),
            qrY: Math.max(2, Math.min(92, yv)),
          };
        }
        if (elKey === 'category') {
          return { ...prev, categoryPosMode: 'custom', categoryX: xv, categoryY: yv };
        }
        if (elKey === 'date') {
          return { ...prev, datePosition: 'custom', dateX: xv, dateY: yv };
        }
        if (elKey === 'credit') {
          return { ...prev, creditPosMode: 'custom', creditX: xv, creditY: yv };
        }
        if (elKey === 'headline') {
          return {
            ...prev,
            headlineOffsetX: Math.round((xv - 50) * 5),
            headlineOffsetY: Math.round((yv - 50) * 4),
          };
        }
        if (elKey === 'subhead') {
          return {
            ...prev,
            subheadOffsetX: Math.round((xv - 50) * 5),
            subheadOffsetY: Math.round((yv - 50) * 4),
          };
        }
        if (elKey === 'sponsor') {
          return { ...prev, sponsorPos: 'floating', sponsorFloatingY: yv };
        }
        if (elKey === 'breakingBadge' || elKey === 'time' || elKey === 'socialHandle') {
          return {
            ...prev,
            elementOffsets: {
              ...(prev.elementOffsets || {}),
              [elKey]: {
                dx: Math.round((xv - 50) * 5),
                dy: Math.round((yv - 50) * 4),
              },
            },
          };
        }
        return prev;
      });
    },
    []
  );

  const handleResetActiveElementPosition = useCallback(() => {
    setState((prev) => {
      const elKey = prev.activeTextElement || 'headline';
      if (elKey === 'domain') return { ...prev, domainPosMode: 'auto' };
      if (elKey === 'footerCta') return { ...prev, footerCtaPosMode: 'auto' };
      if (elKey === 'qrBadge') return { ...prev, qrPosMode: 'auto' };
      if (elKey === 'category') return { ...prev, categoryPosMode: 'auto' };
      if (elKey === 'date') return { ...prev, datePosition: 'above_headline' };
      if (elKey === 'credit') return { ...prev, creditPosMode: 'auto' };
      if (elKey === 'headline') return { ...prev, headlineOffsetX: 0, headlineOffsetY: 0 };
      if (elKey === 'subhead') return { ...prev, subheadOffsetX: 0, subheadOffsetY: 0 };
      if (elKey === 'sponsor') return { ...prev, sponsorPos: 'bottom' };
      if (elKey === 'breakingBadge' || elKey === 'time' || elKey === 'socialHandle') {
        const nextOffsets = { ...(prev.elementOffsets || {}) };
        delete nextOffsets[elKey];
        return { ...prev, elementOffsets: nextOffsets };
      }
      return prev;
    });
    showToast('নির্বাচিত অংশের অবস্থান অটো লেআউটে ফিরে গেছে।', 'info');
  }, [showToast]);

  const handleResetCurrentElementCustomization = useCallback(() => {
    let label = '';
    setState((prev) => {
      const elKey = prev.activeTextElement || 'headline';
      const meta = TEXT_ELEMENT_META.find((m) => m.key === elKey) || TEXT_ELEMENT_META[0];
      label = meta.label;
      const defaultFontId =
        elKey === 'headline'
          ? prev.cardLang === 'en'
            ? 'Playfair Display'
            : 'Noto Serif Bengali'
          : elKey === 'domain'
            ? 'Inter'
            : prev.cardLang === 'en'
              ? 'Inter'
              : 'Hind Siliguri';

      const nextOffsets = { ...(prev.elementOffsets || {}) };
      delete nextOffsets[elKey];

      const next: StudioState = {
        ...prev,
        elementOffsets: nextOffsets,
        textStyles: {
          ...prev.textStyles,
          [elKey]: {
            fontId: defaultFontId,
            size: meta.defaultSize,
            bold: meta.defaultBold,
            italic: meta.defaultItalic,
            color: 'auto',
            shapeStyle:
              elKey === 'category' || elKey === 'credit'
                ? 'solid'
                : elKey === 'footerCta'
                  ? 'subtle'
                  : 'none',
            shapeBg: elKey === 'credit' ? '#0C0E11' : 'auto',
            shapeOpacity: 85,
            shapeRadius: elKey === 'credit' ? 0 : 6,
          },
        },
      };
      if (elKey === 'domain') next.domainPosMode = 'auto';
      else if (elKey === 'footerCta') next.footerCtaPosMode = 'auto';
      else if (elKey === 'qrBadge') next.qrPosMode = 'auto';
      else if (elKey === 'category') next.categoryPosMode = 'auto';
      else if (elKey === 'date') next.datePosition = 'above_headline';
      else if (elKey === 'credit') next.creditPosMode = 'auto';
      else if (elKey === 'headline') {
        next.headlineOffsetX = 0;
        next.headlineOffsetY = 0;
      } else if (elKey === 'subhead') {
        next.subheadOffsetX = 0;
        next.subheadOffsetY = 0;
      } else if (elKey === 'sponsor') next.sponsorPos = 'bottom';
      return next;
    });
    if (label) {
      showToast(`"${label}"-এর স্টাইল ও পজিশন রিসেট হয়েছে।`, 'info');
    }
  }, [showToast]);

  const handleSyncWebsiteAcrossCard = useCallback(() => {
    let hostShown = 'elakalens.com';
    setState((prev) => {
      const raw = (prev.domainText || '').trim() || 'elakalens.com';
      const cleanHost = raw.replace(/^https?:\/\//i, '').replace(/\/+$/, '');
      const fullUrl = /^https?:\/\//i.test(raw) ? raw : `https://${cleanHost}`;
      hostShown = cleanHost;
      let changedSp = false;
      const nextSponsors = prev.sponsors.map((sp) => {
        if (!sp.cta || /elakalens\.com/i.test(sp.cta)) {
          changedSp = true;
          return { ...sp, cta: cleanHost };
        }
        return sp;
      });
      if (changedSp) persistSponsors(nextSponsors);
      return {
        ...prev,
        qrUrl: fullUrl,
        sponsors: nextSponsors,
      };
    });
    showToast(`"${hostShown}" ওয়েবসাইটটি ফুটার, স্পন্সর বাটন ও QR লিংকে আপডেট হয়েছে!`);
  }, [persistSponsors, showToast]);

  /* ---- Logo, Photo & Inset Photo Handlers ---- */
  const handleUploadLogoFile = useCallback(
    (file: File) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result !== 'string') return;
        const img = new Image();
        img.onload = () => {
          updateState({ customLogoImg: img });
          showToast('আপনার নিজস্ব লোগো সফলভাবে বসানো হয়েছে।');
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    },
    [updateState, showToast]
  );

  const handleResetCustomLogo = useCallback(() => {
    updateState({ customLogoImg: null });
    showToast('ডিফল্ট এলাকালেন্স ভেক্টর লোগো চালু হয়েছে।', 'info');
  }, [updateState, showToast]);

  const handleUploadPhotoFile = useCallback(
    (file: File) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result !== 'string') return;
        const img = new Image();
        img.onload = () => {
          updateState({ photoImg: img, photoUrl: '' });
          showToast('খবরের ছবি আপলোড হয়েছে।');
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    },
    [updateState, showToast]
  );

  const loadPhotoByUrl = useCallback(
    (rawUrl: string) => {
      const url = rawUrl.trim();
      if (!url) {
        showToast('অনুগ্রহ করে ছবির ডাইরেক্ট URL পেস্ট করুন।', 'error');
        return;
      }
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        updateState({ photoImg: img, photoUrl: url });
        showToast('URL থেকে ছবি লোড হয়েছে।');
      };
      img.onerror = () =>
        showToast('এই URL থেকে ছবি লোড করা যায়নি। ফাইল আপলোড ব্যবহার করুন।', 'error');
      img.src = url;
    },
    [updateState, showToast]
  );

  const handleClearNewsPhoto = useCallback(() => {
    updateState({ photoImg: null, photoUrl: '' });
    showToast('ছবি সরানো হয়েছে।', 'info');
  }, [updateState, showToast]);

  const handleUploadInsetPhotoFile = useCallback(
    (file: File) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result !== 'string') return;
        const img = new Image();
        img.onload = () => {
          updateState({ insetPhotoImg: img });
          showToast('২য় ইনসেট ছবি গোল ফ্রেমে বসানো হয়েছে।');
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    },
    [updateState, showToast]
  );

  const handleClearInsetPhoto = useCallback(() => {
    updateState({ insetPhotoImg: null });
    showToast('২য় ইনসেট ছবি সরানো হয়েছে।', 'info');
  }, [updateState, showToast]);

  /* ---- Design & Font Handlers ---- */
  const handleSelectPalette = useCallback((paletteId: string) => {
    const pal = PALETTES.find((p) => p.id === paletteId);
    if (!pal) return;
    setState((prev) => ({
      ...prev,
      paletteId: pal.id,
      bgColor: pal.bg,
      textColor: pal.text,
      accentColor: pal.accent,
      highlightColor: pal.highlight,
    }));
  }, []);

  const handleApplyCustomLayoutBox = useCallback((boxId: string) => {
    const box = CUSTOM_LAYOUT_BOXES.find((b) => b.id === boxId);
    if (!box) return;
    setState((prev) => ({
      ...prev,
      template: 'custom_builder',
      activeCustomBoxId: box.id,
      activePresetId: null,
      customPhotoLayout: box.photoLayout,
      customPhotoHeightPct: box.photoHeightPct,
      customPhotoRadius: box.photoRadius,
      customOverlayOpacity: box.overlayOpacity,
      logoPos: box.logoPos,
      textAlign: box.textAlign,
    }));
  }, []);

  const handleDesignFontTargetChange = useCallback((target: TextElementKey | 'all') => {
    setState((prev) => ({
      ...prev,
      designFontTarget: target,
      activeTextElement: target !== 'all' ? target : prev.activeTextElement,
    }));
  }, []);

  const handleSelectFont = useCallback((fontId: string) => {
    setState((prev) => {
      const target = prev.designFontTarget || 'headline';
      const nextTextStyles = { ...prev.textStyles };
      if (target === 'all') {
        TEXT_ELEMENT_META.forEach((m) => {
          const cur = getTextElementStyle(prev, m.key);
          nextTextStyles[m.key] = { ...cur, fontId };
        });
      } else {
        const cur = getTextElementStyle(prev, target);
        nextTextStyles[target] = { ...cur, fontId };
      }
      return {
        ...prev,
        fontId: target === 'all' || target === 'headline' ? fontId : prev.fontId,
        textStyles: nextTextStyles,
      };
    });
  }, []);

  const handleAddCustomGoogleFont = useCallback(
    (rawInput: string, lang: 'bn' | 'en') => {
      const raw = rawInput.trim();
      if (!raw) {
        showToast('অনুগ্রহ করে Google Font-এর নাম বা লিংক দিন।', 'error');
        return;
      }
      let family = raw;
      let cssUrl = '';
      if (/^https?:\/\//i.test(raw)) {
        cssUrl = raw;
        const m = raw.match(/family=([^:&]+)/);
        family = m ? decodeURIComponent(m[1]).replace(/\+/g, ' ') : 'CustomWebFont';
      } else {
        cssUrl = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(family).replace(
          /%20/g,
          '+'
        )}:ital,wght@0,400;0,600;0,700;0,800;1,400;1,700&display=swap`;
      }

      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = cssUrl;
      document.head.appendChild(link);

      const newFont: FontDef = {
        id: family,
        label: family,
        lang,
        weight: 700,
        sample: lang === 'bn' ? 'নতুন বাংলা ফন্ট' : 'New Custom Font',
        cssUrl,
      };

      setState((prev) => {
        const updatedCustom = prev.customFonts.filter((f) => f.id !== family).concat(newFont);
        try {
          localStorage.setItem(STORAGE_KEY_FONTS, JSON.stringify(updatedCustom));
        } catch {
          // ignore
        }
        const target = prev.designFontTarget || 'headline';
        const nextTextStyles = { ...prev.textStyles };
        if (target === 'all') {
          TEXT_ELEMENT_META.forEach((m) => {
            nextTextStyles[m.key] = { ...getTextElementStyle(prev, m.key), fontId: family };
          });
        } else {
          nextTextStyles[target] = { ...getTextElementStyle(prev, target), fontId: family };
        }
        return {
          ...prev,
          customFonts: updatedCustom,
          fontFilter: 'custom',
          fontId: target === 'all' || target === 'headline' ? family : prev.fontId,
          textStyles: nextTextStyles,
        };
      });

      if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(() => setAsyncTick((t) => t + 1));
      }
      showToast(`"${family}" ফন্টটি যুক্ত ও প্রয়োগ করা হয়েছে!`);
    },
    [showToast]
  );

  const handleUploadLocalFont = useCallback(
    async (file: File, lang: 'bn' | 'en') => {
      const baseName =
        file.name
          .replace(/\.[^.]+$/, '')
          .replace(/[^a-zA-Z0-9\u0980-\u09FF _-]/g, '')
          .trim() || 'CustomFont';
      try {
        const buf = await file.arrayBuffer();
        const face = new FontFace(baseName, buf);
        await face.load();
        document.fonts.add(face);

        const newFont: FontDef = {
          id: baseName,
          label: baseName,
          lang,
          weight: 700,
          sample: lang === 'bn' ? 'কাস্টম বাংলা ফন্ট' : 'Local Custom Font',
        };
        setState((prev) => {
          const updatedCustom = prev.customFonts.filter((f) => f.id !== baseName).concat(newFont);
          const target = prev.designFontTarget || 'headline';
          const nextTextStyles = { ...prev.textStyles };
          if (target === 'all') {
            TEXT_ELEMENT_META.forEach((m) => {
              nextTextStyles[m.key] = { ...getTextElementStyle(prev, m.key), fontId: baseName };
            });
          } else {
            nextTextStyles[target] = { ...getTextElementStyle(prev, target), fontId: baseName };
          }
          return {
            ...prev,
            customFonts: updatedCustom,
            fontFilter: 'custom',
            fontId: target === 'all' || target === 'headline' ? baseName : prev.fontId,
            textStyles: nextTextStyles,
          };
        });
        showToast(`"${baseName}" ফন্ট ফাইলটি লোড হয়েছে!`);
      } catch {
        showToast('ফন্ট ফাইলটি লোড করা যায়নি। সঠিক .ttf / .otf / .woff ফাইল দিন।', 'error');
      }
    },
    [showToast]
  );

  const handleTypographySizeChange = useCallback((size: number) => {
    setState((prev) => {
      const target = prev.designFontTarget || 'headline';
      const elKey: TextElementKey = target === 'all' ? 'headline' : target;
      const cur = getTextElementStyle(prev, elKey);
      return {
        ...prev,
        fontSize: elKey === 'headline' ? size : prev.fontSize,
        textStyles: {
          ...prev.textStyles,
          [elKey]: { ...cur, size },
        },
      };
    });
  }, []);

  const handleStepSelectedDesignFontSize = useCallback((delta: number) => {
    setState((prev) => {
      const target = prev.designFontTarget === 'all' ? 'headline' : prev.designFontTarget || 'headline';
      const cur = getTextElementStyle(prev, target);
      const nextSize = Math.max(10, Math.min(92, (Number(cur.size) || 24) + delta));
      return {
        ...prev,
        fontSize: target === 'headline' ? nextSize : prev.fontSize,
        textStyles: {
          ...prev.textStyles,
          [target]: { ...cur, size: nextSize },
        },
      };
    });
  }, []);

  const handleToggleDesignTargetBold = useCallback(() => {
    setState((prev) => {
      const target = prev.designFontTarget || 'headline';
      const nextTextStyles = { ...prev.textStyles };
      if (target === 'all') {
        const nextVal = !getTextElementStyle(prev, 'headline').bold;
        TEXT_ELEMENT_META.forEach((m) => {
          nextTextStyles[m.key] = { ...getTextElementStyle(prev, m.key), bold: nextVal };
        });
      } else {
        const cur = getTextElementStyle(prev, target);
        nextTextStyles[target] = { ...cur, bold: !cur.bold };
      }
      return { ...prev, textStyles: nextTextStyles };
    });
  }, []);

  const handleToggleDesignTargetItalic = useCallback(() => {
    setState((prev) => {
      const target = prev.designFontTarget || 'headline';
      const nextTextStyles = { ...prev.textStyles };
      if (target === 'all') {
        const nextVal = !getTextElementStyle(prev, 'headline').italic;
        TEXT_ELEMENT_META.forEach((m) => {
          nextTextStyles[m.key] = { ...getTextElementStyle(prev, m.key), italic: nextVal };
        });
      } else {
        const cur = getTextElementStyle(prev, target);
        nextTextStyles[target] = { ...cur, italic: !cur.italic };
      }
      return { ...prev, textStyles: nextTextStyles };
    });
  }, []);

  /* ---- Layout & Preset Handlers ---- */
  const handleSetDragMode = useCallback(
    (enabled: boolean) => {
      setState((prev) => ({
        ...prev,
        dragMode: enabled,
        textEditMode: enabled ? false : prev.textEditMode,
      }));
      if (enabled) {
        showToast('ড্র্যাগ মোড চালু: কার্ডের লোগো, লেখা, QR বা স্পন্সর চেপে ধরে সরান।', 'info');
      }
    },
    [showToast]
  );

  const handleSetTextEditMode = useCallback(
    (enabled: boolean) => {
      setState((prev) => ({
        ...prev,
        textEditMode: enabled,
        stageQuickBarOpen: enabled,
        dragMode: enabled ? false : prev.dragMode,
      }));
      if (enabled) {
        showToast('টেক্সট এডিট মোড চালু: কার্ডের যেকোনো লেখায় ক্লিক করে এডিট ও ফন্ট পরিবর্তন করুন।', 'info');
      }
    },
    [showToast]
  );

  const handleResetAllCustomPositions = useCallback(() => {
    setState((prev) => ({
      ...prev,
      logoPos: 'left',
      domainPosMode: 'auto',
      footerCtaPosMode: 'auto',
      qrPosMode: 'auto',
      categoryPosMode: 'auto',
      creditPosMode: 'auto',
      datePosition: prev.datePosition === 'custom' ? 'above_headline' : prev.datePosition,
      headlineOffsetX: 0,
      headlineOffsetY: 0,
      subheadOffsetX: 0,
      subheadOffsetY: 0,
      elementOffsets: {},
      subheadAboveHeadline: false,
      sponsorPos: prev.sponsorPos === 'floating' ? 'bottom' : prev.sponsorPos,
    }));
    showToast('সব এলিমেন্টের অবস্থান ডিফল্ট অটো লেআউটে ফিরে গেছে।', 'info');
  }, [showToast]);

  const handleSaveCustomLayoutPreset = useCallback(
    (rawName: string) => {
      const name = rawName.trim() || `কাস্টম প্রিসেট #${(state.savedPresets || []).length + 1}`;
      const newPreset = {
        id: `preset_${Date.now()}`,
        name,
        isCustomBox: true,
        config: buildExportableConfig(state),
      };
      setState((prev) => {
        const nextPresets = [newPreset, ...prev.savedPresets];
        persistPresets(nextPresets);
        return { ...prev, savedPresets: nextPresets, activePresetId: newPreset.id };
      });
      showToast(`"${name}" নতুন প্রিসেট বক্স হিসেবে সেভ হয়েছে!`);
    },
    [state, persistPresets, showToast]
  );

  const handleSaveNamedPreset = useCallback(
    (rawName: string) => {
      const name = rawName.trim();
      if (!name) {
        showToast('প্রিসেটের একটি নাম লিখুন।', 'error');
        return;
      }
      const newPreset = {
        id: `preset_${Date.now()}`,
        name,
        isCustomBox: true,
        config: buildExportableConfig(state),
      };
      setState((prev) => {
        const nextPresets = [newPreset, ...prev.savedPresets];
        persistPresets(nextPresets);
        return { ...prev, savedPresets: nextPresets };
      });
      showToast(`"${name}" প্রিসেট সেভ হয়েছে!`);
    },
    [state, persistPresets, showToast]
  );

  const handleApplySavedPreset = useCallback(
    (id: string) => {
      const pr = state.savedPresets.find((p) => p.id === id);
      if (!pr) return;
      setState((prev) => ({
        ...mergeConfigIntoState(prev, pr.config),
        activePresetId: pr.id,
      }));
      showToast(`"${pr.name}" প্রিসেট লোড হয়েছে।`, 'info');
    },
    [state.savedPresets, showToast]
  );

  const handleDeleteSavedPreset = useCallback(
    (id: string) => {
      setState((prev) => {
        const nextPresets = prev.savedPresets.filter((p) => p.id !== id);
        persistPresets(nextPresets);
        return {
          ...prev,
          savedPresets: nextPresets,
          activePresetId: prev.activePresetId === id ? null : prev.activePresetId,
        };
      });
    },
    [persistPresets]
  );

  /* ---- Sponsor CRUD ---- */
  const handleSelectSponsor = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      selectedSponsorId: id,
      sponsorMode: 'fixed',
      // Picking a sponsor from the list means "show this one": enable the
      // section and undo any earlier canvas delete of the sponsor element.
      sponsorEnabled: true,
      deletedElements: (prev.deletedElements || []).filter((k) => k !== 'sponsor'),
    }));
  }, []);

  const handleDeleteSponsor = useCallback(
    (id: string) => {
      setState((prev) => {
        const nextSponsors = prev.sponsors.filter((s) => s.id !== id);
        persistSponsors(nextSponsors);
        return {
          ...prev,
          sponsors: nextSponsors,
          selectedSponsorId:
            prev.selectedSponsorId === id ? nextSponsors[0]?.id ?? null : prev.selectedSponsorId,
        };
      });
      showToast('স্পন্সর মুছে ফেলা হয়েছে।', 'info');
    },
    [persistSponsors, showToast]
  );

  const handleSaveSponsor = useCallback(
    (item: SponsorItem, isEdit: boolean) => {
      setState((prev) => {
        const nextSponsors = isEdit
          ? prev.sponsors.map((s) => (s.id === item.id ? item : s))
          : [item, ...prev.sponsors];
        persistSponsors(nextSponsors);
        return {
          ...prev,
          sponsors: nextSponsors,
          selectedSponsorId: item.id,
          // Saving a sponsor applies it to the card (as the toast says):
          // enable the section, pin this sponsor, and undo any earlier
          // canvas delete so the bar actually appears/updates.
          sponsorEnabled: true,
          sponsorMode: 'fixed',
          deletedElements: (prev.deletedElements || []).filter((k) => k !== 'sponsor'),
        };
      });
      showToast('স্পন্সর সেভ ও কার্ডে প্রয়োগ করা হয়েছে।');
    },
    [persistSponsors, showToast]
  );

  const handleNextRotatedSponsor = useCallback(() => {
    setState((prev) => {
      const nextIdx = (prev.rotateIndex + 1) % Math.max(1, prev.sponsors.length);
      return {
        ...prev,
        rotateIndex: nextIdx,
        sponsorEnabled: true,
        deletedElements: (prev.deletedElements || []).filter((k) => k !== 'sponsor'),
        selectedSponsorId:
          prev.sponsorMode === 'fixed' && prev.sponsors.length
            ? prev.sponsors[nextIdx].id
            : prev.selectedSponsorId,
      };
    });
  }, []);

  /* ---- Automation Handlers ---- */
  const handleCopyMasterConfig = useCallback(
    async (jsonStr: string) => {
      try {
        await navigator.clipboard.writeText(jsonStr);
        showToast('AI Master Config JSON কপি হয়েছে।');
      } catch {
        showToast('কপি করা যায়নি।', 'error');
      }
    },
    [showToast]
  );

  const handleDownloadMasterConfig = useCallback((jsonStr: string) => {
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `elakalens-master-config-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  }, []);

  const handleApplyAiStoryJson = useCallback(
    (rawJson: string) => {
      const raw = rawJson.trim();
      if (!raw) return;
      try {
        const data = JSON.parse(raw) as {
          lang?: CardLang;
          category?: string;
          headline?: string;
          subhead?: string;
          credit?: string;
          url?: string;
          imageUrl?: string;
        };
        if (data.lang && (data.lang === 'bn' || data.lang === 'en') && data.lang !== state.cardLang) {
          setCardLanguage(data.lang);
        }
        setState((prev) => ({
          ...prev,
          category: data.category !== undefined ? data.category : prev.category,
          showCategory: data.category !== undefined ? Boolean(data.category) : prev.showCategory,
          headline: data.headline !== undefined ? data.headline : prev.headline,
          subhead: data.subhead !== undefined ? data.subhead : prev.subhead,
          creditText: data.credit !== undefined ? data.credit : prev.creditText,
          qrUrl: data.url !== undefined ? data.url : prev.qrUrl,
        }));
        if (data.imageUrl) {
          setPhotoUrlInput(data.imageUrl);
          loadPhotoByUrl(data.imageUrl);
        }
        showToast('AI নিউজ JSON কার্ডে প্রয়োগ হয়েছে!');
      } catch {
        showToast('সঠিক JSON ফরম্যাট দিন।', 'error');
      }
    },
    [state.cardLang, setCardLanguage, loadPhotoByUrl, showToast]
  );

  /* ---- Canvas Drag & Click Handlers ---- */
  const handleCanvasDragMove = useCallback(
    (
      key: string,
      newX: number,
      newY: number,
      boxW: number,
      boxH: number,
      ptX: number,
      ptY: number,
      origPtX: number,
      origPtY: number,
      origHlX: number,
      origHlY: number,
      origSubX: number,
      origSubY: number,
      origElDx: number,
      origElDy: number,
      canvasW: number,
      canvasH: number
    ) => {
      setState((prev) => {
        if (key.startsWith('custom:')) {
          const id = key.slice(7);
          const cxPct = Math.max(4, Math.min(96, Math.round(((newX + boxW / 2) / canvasW) * 100)));
          const cyPct = Math.max(3, Math.min(97, Math.round(((newY + boxH / 2) / canvasH) * 100)));
          return {
            ...prev,
            customElements: (prev.customElements || []).map((el) =>
              el.id === id ? { ...el, x: cxPct, y: cyPct } : el
            ),
          };
        }
        if (
          key === 'breakingBadge' ||
          key === 'time' ||
          key === 'socialHandle' ||
          key === 'photo' ||
          key === 'insetPhoto'
        ) {
          const maxDx = key === 'photo' || key === 'insetPhoto' ? 540 : 420;
          const maxDy = key === 'photo' || key === 'insetPhoto' ? 680 : 520;
          const dx = Math.max(-maxDx, Math.min(maxDx, Math.round(origElDx + (ptX - origPtX))));
          const dy = Math.max(-maxDy, Math.min(maxDy, Math.round(origElDy + (ptY - origPtY))));
          return {
            ...prev,
            elementOffsets: {
              ...(prev.elementOffsets || {}),
              [key]: { dx, dy },
            },
          };
        }
        if (key === 'logo') {
          return {
            ...prev,
            logoPos: 'custom',
            logoX: Math.max(0, Math.min(92, Math.round((newX / canvasW) * 100))),
            logoY: Math.max(0, Math.min(94, Math.round((newY / canvasH) * 100))),
          };
        }
        if (key === 'domain') {
          const midY = newY + boxH / 2;
          return {
            ...prev,
            domainPosMode: 'custom',
            domainX: Math.max(2, Math.min(90, Math.round((newX / canvasW) * 100))),
            domainY: Math.max(2, Math.min(96, Math.round((midY / canvasH) * 100))),
          };
        }
        if (key === 'footerCta') {
          const midX = newX + boxW / 2;
          const midY = newY + boxH / 2;
          return {
            ...prev,
            footerCtaPosMode: 'custom',
            footerCtaX: Math.max(5, Math.min(95, Math.round((midX / canvasW) * 100))),
            footerCtaY: Math.max(2, Math.min(96, Math.round((midY / canvasH) * 100))),
          };
        }
        if (key === 'qr' || key === 'qrBadge') {
          return {
            ...prev,
            qrPosMode: 'custom',
            qrX: Math.max(2, Math.min(92, Math.round((newX / canvasW) * 100))),
            qrY: Math.max(2, Math.min(92, Math.round((newY / canvasH) * 100))),
          };
        }
        if (key === 'category') {
          return {
            ...prev,
            categoryPosMode: 'custom',
            categoryX: Math.max(0, Math.min(92, Math.round((newX / canvasW) * 100))),
            categoryY: Math.max(0, Math.min(95, Math.round((newY / canvasH) * 100))),
          };
        }
        if (key === 'date') {
          return {
            ...prev,
            datePosition: 'custom',
            dateX: Math.max(0, Math.min(92, Math.round((newX / canvasW) * 100))),
            dateY: Math.max(0, Math.min(95, Math.round((newY / canvasH) * 100))),
          };
        }
        if (key === 'credit') {
          return {
            ...prev,
            creditPosMode: 'custom',
            creditX: Math.max(0, Math.min(92, Math.round((newX / canvasW) * 100))),
            creditY: Math.max(2, Math.min(96, Math.round(((newY + boxH / 2) / canvasH) * 100))),
          };
        }
        if (key === 'headline') {
          return {
            ...prev,
            headlineOffsetX: Math.round(origHlX + (ptX - origPtX)),
            headlineOffsetY: Math.round(origHlY + (ptY - origPtY)),
          };
        }
        if (key === 'subhead') {
          return {
            ...prev,
            subheadOffsetX: Math.round(origSubX + (ptX - origPtX)),
            subheadOffsetY: Math.round(origSubY + (ptY - origPtY)),
          };
        }
        if (key === 'sponsor') {
          const spH = Number(prev.sponsorHeight) || 134;
          const pct = Math.max(2, Math.min(98, Math.round((newY / Math.max(1, canvasH - spH)) * 100)));
          return {
            ...prev,
            sponsorPos: 'floating',
            sponsorFloatingY: pct,
          };
        }
        return prev;
      });
    },
    []
  );

  const handleCanvasElementClick = useCallback(
    (clickedKey: string) => {
      if (clickedKey.startsWith('custom:')) {
        const id = clickedKey.slice(7);
        setSelectedMediaKey(null);
        setState((prev) => ({
          ...prev,
          activeCustomElementId: id,
          stageQuickBarOpen: true,
        }));
        return;
      }
      if (clickedKey === 'logo' || clickedKey === 'photo' || clickedKey === 'insetPhoto') {
        setSelectedMediaKey(clickedKey);
        setState((prev) => ({
          ...prev,
          activeCustomElementId: null,
          stageQuickBarOpen: true,
        }));
        return;
      }
      setSelectedMediaKey(null);
      const textKey: TextElementKey =
        clickedKey === 'qr' ? 'qrBadge' : (clickedKey as TextElementKey);
      selectActiveTextElement(textKey, true);
    },
    [selectActiveTextElement]
  );

  const handleNavigateView = useCallback(
    (view: AppView) => {
      if (view !== 'editor' && canvasRef.current) {
        try {
          updateSnapshotUrl(canvasRef.current.toDataURL('image/jpeg', 0.85));
        } catch {
          // ignore tainted canvas
        }
      }
      setActiveView(view);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [updateSnapshotUrl]
  );

  const handleQuickStartEditor = useCallback(
    (starterInput: string) => {
      const trimmed = starterInput.trim();
      if (trimmed) {
        setActiveWorkId(null);
        if (/^https?:\/\//i.test(trimmed) || /^www\./i.test(trimmed)) {
          const fullUrl = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
          let host = '';
          try {
            host = new URL(fullUrl).hostname.replace(/^www\./, '');
          } catch {
            host = '';
          }
          setState((prev) => ({
            ...prev,
            qrUrl: fullUrl,
            domainText: host || prev.domainText,
          }));
          showToast('লিংকটি QR ও ওয়েবসাইটে যুক্ত করে এডিটর খোলা হয়েছে।', 'info');
        } else {
          setState((prev) => ({
            ...prev,
            headline: trimmed,
          }));
          showToast('নতুন শিরোনাম দিয়ে এডিটর শুরু হয়েছে।', 'info');
        }
      }
      setActiveView('editor');
      window.scrollTo({ top: 0 });
    },
    [showToast]
  );

  const handleOpenTemplateInEditor = useCallback((templateId: string) => {
    setActiveCatalogPresetId(null);
    setState((prev) => ({
      ...prev,
      template: templateId,
      designVariant: null,
      customWidth: null,
      customHeight: null,
    }));
    setActiveView('editor');
    window.scrollTo({ top: 0 });
  }, []);

  const handleApplyCatalogPreset = useCallback(
    (preset: CatalogTemplatePreset, openEditor: boolean) => {
      setActiveCatalogPresetId(preset.id);
      setPreviewPreset(null);
      setState((prev) => {
        const applied = applyCatalogPresetToState(prev, preset);
        return {
          ...applied,
          // A template that carries a sponsor bar must show it even if the
          // sponsor element was deleted on a previous card.
          deletedElements: preset.showSponsor
            ? (applied.deletedElements || []).filter((k) => k !== 'sponsor')
            : applied.deletedElements,
          customWidth: null,
          customHeight: null,
        };
      });
      if (openEditor) {
        setActiveView('editor');
        window.scrollTo({ top: 0 });
      }
      showToast(`"${preset.nameBn}" টেমপ্লেটটি কার্ডে প্রয়োগ হয়েছে!`);
    },
    [showToast]
  );

  const handleApplyPreviewModal = useCallback(
    (preset: CatalogTemplatePreset, overrides: TemplatePreviewOverrides) => {
      const isHomeVirtual = preset.id.startsWith('home_preview_');
      setActiveCatalogPresetId(isHomeVirtual ? null : preset.id);
      setPreviewPreset(null);
      setState((prev) => {
        const applied = applyCatalogPresetToState(prev, preset);
        const cleanCategory = overrides.badgeText.replace(/^●\s*/, '').trim();
        const isColorChanged =
          overrides.bgColor.toUpperCase() !== preset.palette.bg.toUpperCase() ||
          overrides.textColor.toUpperCase() !== preset.palette.text.toUpperCase() ||
          overrides.accentColor.toUpperCase() !== preset.palette.accent.toUpperCase() ||
          overrides.highlightColor.toUpperCase() !== preset.palette.highlight.toUpperCase();
        return {
          ...applied,
          deletedElements: preset.showSponsor
            ? (applied.deletedElements || []).filter((k) => k !== 'sponsor')
            : applied.deletedElements,
          aspectRatio: overrides.aspectRatio,
          customWidth: overrides.width,
          customHeight: overrides.height,
          proCleanBgMode: isColorChanged ? true : applied.proCleanBgMode,
          bgColor: overrides.bgColor,
          textColor: overrides.textColor,
          accentColor: overrides.accentColor,
          highlightColor: overrides.highlightColor,
          breakingBadgeText: overrides.badgeText,
          category: cleanCategory || applied.category,
          footerCta: overrides.footerCta,
        };
      });
      setActiveView('editor');
      window.scrollTo({ top: 0 });
      showToast(`"${preset.nameBn}" আপনার কাস্টমাইজেশনসহ এডিটরে লোড হয়েছে!`);
    },
    [showToast]
  );

  const handleCreateNewCard = useCallback(() => {
    activeWorkIdRef.current = null;
    setActiveWorkId(null);
    setSelectedMediaKey(null);
    setState((prev) => ({
      ...createInitialStudioState(),
      customFonts: prev.customFonts,
      sponsors: prev.sponsors,
      savedPresets: prev.savedPresets,
      cardLang: prev.cardLang,
    }));
    setActiveView('editor');
    showToast('নতুন ফাকা প্রেস কার্ড তৈরি হয়েছে।', 'info');
  }, [showToast]);

  const handleEditSavedWork = useCallback(
    (workId: string) => {
      const found = savedWorks.find((w) => w.id === workId);
      if (!found) return;
      activeWorkIdRef.current = found.id;
      setActiveWorkId(found.id);
      setSelectedMediaKey(null);
      setState((prev) => mergeConfigIntoState(prev, found.config));
      const pUrl = typeof found.config?.photoUrl === 'string' ? found.config.photoUrl : '';
      if (pUrl) {
        setPhotoUrlInput(pUrl);
        loadPhotoByUrl(pUrl);
      }
      setActiveView('editor');
      showToast(`"${found.title}" এডিটরে লোড হয়েছে।`, 'info');
    },
    [savedWorks, loadPhotoByUrl, showToast]
  );

  const handleDuplicateSavedWork = useCallback(
    (workId: string) => {
      const found = savedWorks.find((w) => w.id === workId);
      if (!found) return;
      const copy: SavedWorkItem = {
        ...found,
        id: `work_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        title: `${found.title} (কপি)`,
        updatedAt: new Date().toISOString(),
      };
      setSavedWorks((prev) => persistSavedWorks([copy, ...prev]));
      showToast('কার্ডটি ডুপ্লিকেট করা হয়েছে।');
    },
    [savedWorks, showToast]
  );

  const handleRenameSavedWork = useCallback(
    (workId: string, nextTitle: string) => {
      setSavedWorks((prev) =>
        persistSavedWorks(
          prev.map((w) =>
            w.id === workId ? { ...w, title: nextTitle, updatedAt: new Date().toISOString() } : w
          )
        )
      );
      showToast('কার্ডের নাম আপডেট হয়েছে।');
    },
    [showToast]
  );

  const handleDeleteSavedWork = useCallback(
    (workId: string) => {
      setSavedWorks((prev) => persistSavedWorks(prev.filter((w) => w.id !== workId)));
      setActiveWorkId((cur) => (cur === workId ? null : cur));
      showToast('কার্ডটি "আমার কাজ" থেকে মুছে ফেলা হয়েছে।', 'info');
    },
    [showToast]
  );

  const handleUndo = useCallback(() => {
    const prevSnap = historyPastRef.current.pop();
    if (!prevSnap) return;
    if (lastTrackedSnapshotRef.current) {
      historyFutureRef.current.push(lastTrackedSnapshotRef.current);
    }
    skipHistoryRef.current = true;
    try {
      const parsed = JSON.parse(prevSnap) as Record<string, unknown>;
      setState((prev) => mergeConfigIntoState(prev, parsed));
      syncHistoryFlags();
      showToast('আগের ধাপে ফিরে যাওয়া হয়েছে (Undo)', 'info');
    } catch {
      syncHistoryFlags();
    }
  }, [showToast, syncHistoryFlags]);

  const handleRedo = useCallback(() => {
    const nextSnap = historyFutureRef.current.pop();
    if (!nextSnap) return;
    if (lastTrackedSnapshotRef.current) {
      historyPastRef.current.push(lastTrackedSnapshotRef.current);
    }
    skipHistoryRef.current = true;
    try {
      const parsed = JSON.parse(nextSnap) as Record<string, unknown>;
      setState((prev) => mergeConfigIntoState(prev, parsed));
      syncHistoryFlags();
      showToast('পরবর্তী ধাপ পুনরায় প্রয়োগ হয়েছে (Redo)', 'info');
    } catch {
      syncHistoryFlags();
    }
  }, [showToast, syncHistoryFlags]);

  const handleSmartPaste = useCallback(async () => {
    try {
      if (navigator.clipboard && typeof navigator.clipboard.read === 'function') {
        const items = await navigator.clipboard.read();
        for (const item of items) {
          const imgType = item.types.find((t) => t.startsWith('image/'));
          if (imgType) {
            const blob = await item.getType(imgType);
            const ext = imgType.split('/')[1] || 'png';
            const file = new File([blob], `clipboard-${Date.now()}.${ext}`, { type: imgType });
            handleUploadPhotoFile(file);
            return;
          }
        }
        for (const item of items) {
          if (item.types.includes('text/plain')) {
            const blob = await item.getType('text/plain');
            const text = (await blob.text()).trim();
            if (text) {
              setState((prev) => ({ ...prev, headline: text, showHeadline: true }));
              showToast('ক্লিপবোর্ডের লেখা শিরোনামে পেস্ট হয়েছে!', 'info');
              return;
            }
          }
        }
      }
      if (navigator.clipboard && typeof navigator.clipboard.readText === 'function') {
        const text = (await navigator.clipboard.readText()).trim();
        if (text) {
          setState((prev) => ({ ...prev, headline: text, showHeadline: true }));
          showToast('ক্লিপবোর্ডের লেখা শিরোনামে পেস্ট হয়েছে!', 'info');
          return;
        }
      }
      showToast('ক্লিপবোর্ডে কোনো ছবি বা লেখা পাওয়া যায়নি।', 'info');
    } catch {
      showToast('ব্রাউজারে পেস্ট অনুমতি দিন অথবা সরাসরি Ctrl+V চাপুন।', 'info');
    }
  }, [handleUploadPhotoFile, showToast]);

  // Global keyboard shortcuts in Editor: Ctrl+Z / Ctrl+Y Undo/Redo + Ctrl+V Smart Paste
  useEffect(() => {
    if (activeView !== 'editor') return;

    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName;
      const isEditingField =
        tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target?.isContentEditable;

      if ((e.ctrlKey || e.metaKey) && !isEditingField) {
        const keyLower = e.key.toLowerCase();
        if (keyLower === 'z' && !e.shiftKey) {
          if (historyPastRef.current.length === 0) return;
          e.preventDefault();
          handleUndo();
        } else if (keyLower === 'y' || (keyLower === 'z' && e.shiftKey)) {
          if (historyFutureRef.current.length === 0) return;
          e.preventDefault();
          handleRedo();
        }
      }
    };

    const handlePaste = (e: ClipboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName;
      const isEditingField =
        tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target?.isContentEditable;

      const items = e.clipboardData?.items;
      if (items) {
        for (let i = 0; i < items.length; i += 1) {
          const item = items[i];
          if (item.type.startsWith('image/')) {
            const file = item.getAsFile();
            if (file) {
              e.preventDefault();
              handleUploadPhotoFile(file);
              return;
            }
          }
        }
      }

      if (!isEditingField) {
        const pastedText = e.clipboardData?.getData('text/plain')?.trim();
        if (pastedText) {
          e.preventDefault();
          setState((prev) => ({ ...prev, headline: pastedText, showHeadline: true }));
          showToast('ক্লিপবোর্ডের লেখা শিরোনামে পেস্ট হয়েছে!', 'info');
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('paste', handlePaste);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('paste', handlePaste);
    };
  }, [activeView, handleUndo, handleRedo, handleUploadPhotoFile, showToast]);

  const toastBorderClass =
    toast?.kind === 'error'
      ? 'border-red-500/70'
      : toast?.kind === 'info'
        ? 'border-[#0E8A8D]/60'
        : 'border-[#34B37A]/70';

  return (
    <div className="bg-desk text-inkLight min-h-screen antialiased selection:bg-[#0E8A8D]/25 selection:text-inkLight">
      <HeaderBar
        activeView={activeView}
        themeMode={themeMode}
        cardLang={state.cardLang}
        savedWorksCount={savedWorks.length}
        saveStatus={saveStatus}
        onNavigateView={handleNavigateView}
        onToggleTheme={toggleThemeMode}
        onSetCardLanguage={setCardLanguage}
        onSaveWorkspace={saveCurrentWorkspace}
        onDownloadHD={() => setExportModalOpen(true)}
      />

      {activeView === 'home' && (
        <HomeView
          state={state}
          savedWorks={savedWorks}
          snapshotUrl={snapshotUrl}
          onQuickStartEditor={handleQuickStartEditor}
          onOpenTemplateInEditor={handleOpenTemplateInEditor}
          onPreviewTemplate={(preset) => setPreviewPreset(preset)}
          onOpenSavedWork={handleEditSavedWork}
          onNavigateView={handleNavigateView}
        />
      )}

      {activeView === 'templates' && (
        <TemplateGalleryView
          activeCatalogPresetId={activeCatalogPresetId}
          activeTemplateId={state.template}
          onPreviewTemplate={(preset) => setPreviewPreset(preset)}
          onSelectCatalogTemplate={(preset) => handleApplyCatalogPreset(preset, true)}
        />
      )}

      {activeView === 'myworks' && (
        <MyWorksView
          savedWorks={savedWorks}
          activeWorkId={activeWorkId}
          onCreateNewCard={handleCreateNewCard}
          onEditWork={handleEditSavedWork}
          onDuplicateWork={handleDuplicateSavedWork}
          onRenameWork={handleRenameSavedWork}
          onDeleteWork={handleDeleteSavedWork}
        />
      )}

      {activeView === 'learn' && (
        <LearnView
          onOpenEditor={() => handleNavigateView('editor')}
          onOpenTemplates={() => handleNavigateView('templates')}
        />
      )}

      {activeView === 'editor' && (
        <div className="flex flex-col min-[760px]:flex-row min-[760px]:h-[calc(100vh-4rem)] min-[760px]:overflow-hidden">
        {/* LEFT SIDEBAR WORKSTATION */}
        <aside className="w-full min-[760px]:w-[390px] lg:w-[460px] xl:w-[530px] 2xl:w-[575px] shrink-0 bg-desk border-b min-[760px]:border-b-0 min-[760px]:border-r border-hairline min-[760px]:overflow-y-auto p-3.5 sm:p-4 space-y-4">
          {/* Quick Sample Story Bar */}
          <div className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-2xl bg-panel border border-hairline">
            <div className="flex items-center gap-2 text-xs sm:text-[13px] text-inkMuted bn-text">
              <svg
                className="w-4 h-4 text-[#00B8FF] shrink-0"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" />
              </svg>
              <span>নতুন স্যাম্পল স্টোরি দিয়ে টেস্ট করুন</span>
            </div>
            <button
              type="button"
              onClick={loadSampleStory}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-elevated hover:bg-hairline/70 border border-hairline text-xs sm:text-[13px] font-semibold text-inkLight transition cursor-pointer shrink-0 bn-text"
            >
              <svg
                className="w-3.5 h-3.5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
              >
                <polyline points="23 4 23 10 17 10" />
                <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" />
              </svg>
              <span>স্যাম্পল</span>
            </button>
          </div>

          {/* 5 Workstation Tabs */}
          <nav className="grid grid-cols-5 gap-1.5 p-1.5 rounded-2xl bg-panel border border-hairline">
            {(
              [
                { id: 'content', label: 'কনটেন্ট' },
                { id: 'design', label: 'থিম ও ফন্ট' },
                { id: 'layout', label: 'লেআউট' },
                { id: 'sponsors', label: `স্পন্সর (${state.sponsors.length})` },
                { id: 'automation', label: 'সেভ ও AI' },
              ] as Array<{ id: TabId; label: string }>
            ).map((tab) => {
              const active = state.activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => updateState({ activeTab: tab.id })}
                  className={
                    active
                      ? 'flex flex-col items-center justify-center gap-1 py-2.5 px-1 rounded-xl text-xs font-bold bg-elevated text-inkLight border border-editorialTeal/60 transition cursor-pointer bn-text'
                      : 'flex flex-col items-center justify-center gap-1 py-2.5 px-1 rounded-xl text-xs font-medium text-inkMuted hover:text-inkLight transition cursor-pointer bn-text'
                  }
                >
                  {tab.id === 'content' && (
                    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                    </svg>
                  )}
                  {tab.id === 'design' && (
                    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <circle cx="13.5" cy="6.5" r=".5" />
                      <circle cx="17.5" cy="10.5" r=".5" />
                      <circle cx="8.5" cy="7.5" r=".5" />
                      <circle cx="6.5" cy="12.5" r=".5" />
                      <path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z" />
                    </svg>
                  )}
                  {tab.id === 'layout' && (
                    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <rect x="3" y="3" width="18" height="18" rx="2" />
                      <line x1="3" y1="9" x2="21" y2="9" />
                      <line x1="9" y1="21" x2="9" y2="9" />
                    </svg>
                  )}
                  {tab.id === 'sponsors' && (
                    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                    </svg>
                  )}
                  {tab.id === 'automation' && (
                    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <rect x="4" y="4" width="16" height="16" rx="2" />
                      <rect x="9" y="9" width="6" height="6" />
                      <line x1="9" y1="1" x2="9" y2="4" />
                      <line x1="15" y1="1" x2="15" y2="4" />
                      <line x1="9" y1="20" x2="9" y2="23" />
                      <line x1="15" y1="20" x2="15" y2="23" />
                    </svg>
                  )}
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>

          {state.activeTab === 'content' && (
            <TabContent
              state={state}
              photoUrlInput={photoUrlInput}
              onPhotoUrlInputChange={setPhotoUrlInput}
              onSelectActiveTextElement={selectActiveTextElement}
              onActiveElementVisibleChange={handleActiveElementVisibleChange}
              onActiveElementTextInput={handleActiveElementTextInput}
              onActiveElementFontChange={handleActiveElementFontChange}
              onStepTextElementSize={handleStepTextElementSize}
              onToggleTextElementBold={handleToggleTextElementBold}
              onToggleTextElementItalic={handleToggleTextElementItalic}
              onActiveElementColorChange={handleActiveElementColorChange}
              onResetActiveElementColor={handleResetActiveElementColor}
              onSetActiveElementShapeStyle={handleSetActiveElementShapeStyle}
              onActiveElementShapePropsChange={handleActiveElementShapePropsChange}
              onResetActiveElementShapeBg={handleResetActiveElementShapeBg}
              onActiveElementXYSlider={handleActiveElementXYSlider}
              onResetActiveElementPosition={handleResetActiveElementPosition}
              onResetCurrentElementCustomization={handleResetCurrentElementCustomization}
              onSyncWebsiteAcrossCard={handleSyncWebsiteAcrossCard}
              onUploadLogoFile={handleUploadLogoFile}
              onResetCustomLogo={handleResetCustomLogo}
              onUpdateState={updateState}
              onSetLogoPosition={(pos: LogoPos) => updateState({ logoPos: pos })}
              onSetCustomElementXY={setCustomElementXY}
              onUploadPhotoFile={handleUploadPhotoFile}
              onLoadPhotoFromUrl={() => loadPhotoByUrl(photoUrlInput)}
              onClearNewsPhoto={handleClearNewsPhoto}
              onUploadInsetPhotoFile={handleUploadInsetPhotoFile}
              onClearInsetPhoto={handleClearInsetPhoto}
              onResetPhotoAdjustments={() =>
                updateState({
                  photoZoom: 100,
                  photoPanX: 0,
                  photoPanY: 0,
                  photoBrightness: 100,
                  photoContrast: 100,
                })
              }
              onSetCategoryPreset={(cat) => updateState({ category: cat, showCategory: true })}
              onClearHeadline={() => updateState({ headline: '' })}
              onUpdateFooterCtaShowBox={(checked) =>
                setState((prev) => ({
                  ...prev,
                  footerCtaShowBox: checked,
                  textStyles: {
                    ...prev.textStyles,
                    footerCta: {
                      ...getTextElementStyle(prev, 'footerCta'),
                      shapeStyle: checked ? prev.footerCtaBoxStyle || 'subtle' : 'none',
                    },
                  },
                }))
              }
              onSwitchTab={(tab) => updateState({ activeTab: tab })}
              onDeleteTemplateElement={deleteTemplateElement}
              onRestoreTemplateElement={restoreTemplateElement}
              onRestoreAllDeletedElements={restoreAllDeletedElements}
              onAddCustomElement={addCustomElement}
              onUpdateCustomElement={updateCustomElement}
              onDeleteCustomElement={deleteCustomElement}
              onDuplicateCustomElement={duplicateCustomElement}
              onMoveCustomElementOrder={moveCustomElementOrder}
              onSelectCustomElement={(id) =>
                setState((prev) => ({
                  ...prev,
                  activeCustomElementId: id,
                  stageQuickBarOpen: id ? true : prev.stageQuickBarOpen,
                }))
              }
            />
          )}

          {state.activeTab === 'design' && (
            <TabDesign
              state={state}
              activeCatalogPresetId={activeCatalogPresetId}
              onUpdateState={updateState}
              onApplyCatalogPreset={(preset) => handleApplyCatalogPreset(preset, false)}
              onSelectPalette={handleSelectPalette}
              onApplyCustomLayoutBox={handleApplyCustomLayoutBox}
              onSwitchTab={(tab) => updateState({ activeTab: tab })}
              onDesignFontTargetChange={handleDesignFontTargetChange}
              onSelectFont={handleSelectFont}
              onAddCustomGoogleFont={handleAddCustomGoogleFont}
              onUploadLocalFont={handleUploadLocalFont}
              onTypographySizeChange={handleTypographySizeChange}
              onStepSelectedDesignFontSize={handleStepSelectedDesignFontSize}
              onToggleDesignTargetBold={handleToggleDesignTargetBold}
              onToggleDesignTargetItalic={handleToggleDesignTargetItalic}
            />
          )}

          {state.activeTab === 'layout' && (
            <TabLayout
              state={state}
              onSetDragMode={handleSetDragMode}
              onActivateCustomBuilder={() => {
                updateState({ template: 'custom_builder', designVariant: null });
                showToast('কাস্টম বিল্ডার মোড চালু হয়েছে।');
              }}
              onResetAllCustomPositions={handleResetAllCustomPositions}
              onApplyCustomLayoutBox={handleApplyCustomLayoutBox}
              onApplySavedPreset={handleApplySavedPreset}
              onDeleteSavedPreset={handleDeleteSavedPreset}
              onSaveCustomLayoutPreset={handleSaveCustomLayoutPreset}
              onSetCustomPhotoLayout={(layout: CustomPhotoLayout) =>
                updateState({ template: 'custom_builder', designVariant: null, customPhotoLayout: layout })
              }
              onUpdateCustomBuilderField={(patch) =>
                updateState({ template: 'custom_builder', designVariant: null, ...patch })
              }
              onSetLogoPosition={(pos: LogoPos) => updateState({ logoPos: pos })}
              onSetElementPosMode={(el, mode: PosMode) => {
                if (el === 'domain') updateState({ domainPosMode: mode });
                else if (el === 'footerCta') updateState({ footerCtaPosMode: mode });
                else updateState({ qrPosMode: mode });
              }}
              onSetCustomElementXY={setCustomElementXY}
              onUpdateState={updateState}
              onUpdateDomainStyle={(patch) =>
                setState((prev) => {
                  const nextSize = patch.domainFontSize ?? prev.domainFontSize;
                  const nextShowBox = patch.domainShowBox ?? prev.domainShowBox;
                  return {
                    ...prev,
                    ...patch,
                    textStyles: {
                      ...prev.textStyles,
                      domain: {
                        ...getTextElementStyle(prev, 'domain'),
                        size: nextSize,
                        shapeStyle: nextShowBox ? 'subtle' : 'none',
                      },
                    },
                  };
                })
              }
              onUpdateCtaStyle={(patch) =>
                setState((prev) => {
                  const nextSize = patch.footerCtaFontSize ?? prev.footerCtaFontSize;
                  const nextBoxStyle: CtaBoxStyle =
                    patch.footerCtaBoxStyle ?? prev.footerCtaBoxStyle;
                  const nextShowBox = patch.footerCtaShowBox ?? prev.footerCtaShowBox;
                  return {
                    ...prev,
                    ...patch,
                    textStyles: {
                      ...prev.textStyles,
                      footerCta: {
                        ...getTextElementStyle(prev, 'footerCta'),
                        size: nextSize,
                        shapeStyle: nextShowBox ? nextBoxStyle : 'none',
                      },
                    },
                  };
                })
              }
            />
          )}

          {state.activeTab === 'sponsors' && (
            <TabSponsors
              state={state}
              onUpdateState={updateState}
              onNextRotatedSponsor={handleNextRotatedSponsor}
              onSelectSponsor={handleSelectSponsor}
              onDeleteSponsor={handleDeleteSponsor}
              onSaveSponsor={handleSaveSponsor}
              onNotify={showToast}
            />
          )}

          {state.activeTab === 'automation' && (
            <TabAutomation
              state={state}
              onSaveNamedPreset={handleSaveNamedPreset}
              onApplySavedPreset={handleApplySavedPreset}
              onDeleteSavedPreset={handleDeleteSavedPreset}
              onCopyMasterConfig={handleCopyMasterConfig}
              onDownloadMasterConfig={handleDownloadMasterConfig}
              onApplyAiStoryJson={handleApplyAiStoryJson}
            />
          )}
        </aside>

        {/* RIGHT LIVE PREVIEW STAGE */}
        <PreviewStage
          state={state}
          canvasRef={canvasRef}
          interactiveBoxesRef={interactiveBoxesRef}
          hoveredBoxKey={hoveredBoxKey}
          activeDragKey={activeDragKey}
          selectedMediaKey={selectedMediaKey}
          snapshotUrl={snapshotUrl}
          canUndo={historyAvailability.canUndo}
          canRedo={historyAvailability.canRedo}
          onUndo={handleUndo}
          onRedo={handleRedo}
          onSmartPaste={handleSmartPaste}
          onOpenExportModal={() => setExportModalOpen(true)}
          onSetPreviewMode={(mode: PreviewMode) => updateState({ previewMode: mode })}
          onSetAspectRatio={(ratio: AspectRatio) =>
            updateState({ aspectRatio: ratio, customWidth: null, customHeight: null })
          }
          onSetTextEditMode={handleSetTextEditMode}
          onSetDragMode={handleSetDragMode}
          onSetHoveredBoxKey={setHoveredBoxKey}
          onSetActiveDragKey={setActiveDragKey}
          onCanvasElementClick={handleCanvasElementClick}
          onCanvasDragMove={handleCanvasDragMove}
          onActiveElementVisibleChange={handleActiveElementVisibleChange}
          onToggleTextElementBold={handleToggleTextElementBold}
          onToggleTextElementItalic={handleToggleTextElementItalic}
          onStepTextElementSize={handleStepTextElementSize}
          onActiveElementColorChange={handleActiveElementColorChange}
          onCloseStageQuickEditor={() => {
            setSelectedMediaKey(null);
            setState((prev) => ({
              ...prev,
              stageQuickBarOpen: false,
              textEditMode: false,
              activeCustomElementId: null,
            }));
          }}
          onActiveElementTextInput={handleActiveElementTextInput}
          onActiveElementFontChange={handleActiveElementFontChange}
          onSetActiveElementShapeStyle={handleSetActiveElementShapeStyle}
          onDeleteTemplateElement={deleteTemplateElement}
          onRestoreTemplateElement={restoreTemplateElement}
          onUpdateCustomElement={updateCustomElement}
          onDeleteCustomElement={deleteCustomElement}
          onUploadPhotoFile={handleUploadPhotoFile}
          onUploadInsetPhotoFile={handleUploadInsetPhotoFile}
          onUploadLogoFile={handleUploadLogoFile}
          onUpdateState={updateState}
          onAddCustomElement={addCustomElement}
        />
        </div>
      )}

      {/* Interactive Template Preview & Quick Customization Modal */}
      <TemplatePreviewModal
        preset={previewPreset}
        baseState={state}
        onClose={() => setPreviewPreset(null)}
        onApplyAndEdit={handleApplyPreviewModal}
      />

      {/* High-Precision 1K / 2K / 4K Export Modal */}
      <ExportModal
        isOpen={exportModalOpen}
        state={state}
        onClose={() => setExportModalOpen(false)}
        onNotify={showToast}
      />

      {/* Toast Notification */}
      {toast && (
        <div
          className={`fixed bottom-4 right-4 z-50 max-w-sm px-4 py-3 rounded-xl bg-elevated border ${toastBorderClass} shadow-2xl text-xs sm:text-[13px] font-medium text-inkLight bn-text`}
        >
          {toast.msg}
        </div>
      )}
    </div>
  );
}
