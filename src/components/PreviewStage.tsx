import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ClipboardPaste,
  Download,
  Hand,
  Lock,
  Maximize2,
  Minus,
  Pencil,
  Plus,
  Redo2,
  Undo2,
  Unlock,
} from 'lucide-react';
import { TEMPLATE_ELEMENT_CATALOG, TEXT_ELEMENT_META } from '../constants/library';
import {
  getAllFonts,
  getElementTextValue,
  getElementVisibleState,
  getTextElementStyle,
  isElementActive,
  resolveActiveSponsor,
} from '../utils/canvasHelpers';
import { resolveCanvasDimensions } from '../utils/canvasRenderer';
import type {
  AspectRatio,
  CustomCanvasElement,
  CustomElementKind,
  InteractiveBox,
  PreviewMode,
  ShapeStyle,
  StudioState,
  TextElementKey,
} from '../types/studio';

interface PreviewStageProps {
  state: StudioState;
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
  interactiveBoxesRef: React.MutableRefObject<Record<string, InteractiveBox>>;
  hoveredBoxKey: string | null;
  activeDragKey: string | null;
  selectedMediaKey: 'photo' | 'insetPhoto' | 'logo' | null;
  snapshotUrl: string;
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
  onSmartPaste: () => void;
  onOpenExportModal?: () => void;
  onSetPreviewMode: (mode: PreviewMode) => void;
  onSetAspectRatio: (ratio: AspectRatio) => void;
  onSetTextEditMode: (enabled: boolean) => void;
  onSetDragMode: (enabled: boolean) => void;
  onSetHoveredBoxKey: (key: string | null) => void;
  onSetActiveDragKey: (key: string | null) => void;
  onCanvasElementClick: (clickedKey: string) => void;
  onCanvasDragMove: (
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
  ) => void;
  onActiveElementVisibleChange: (checked: boolean) => void;
  onToggleTextElementBold: () => void;
  onToggleTextElementItalic: () => void;
  onStepTextElementSize: (delta: number) => void;
  onActiveElementColorChange: (hex: string) => void;
  onCloseStageQuickEditor: () => void;
  onActiveElementTextInput: (val: string) => void;
  onActiveElementFontChange: (fontId: string) => void;
  onSetActiveElementShapeStyle: (shape: ShapeStyle) => void;
  onDeleteTemplateElement: (key: string) => void;
  onRestoreTemplateElement: (key: string) => void;
  onUpdateCustomElement: (id: string, patch: Partial<CustomCanvasElement>) => void;
  onDeleteCustomElement: (id: string) => void;
  onUploadPhotoFile: (file: File) => void;
  onUploadInsetPhotoFile: (file: File) => void;
  onUploadLogoFile: (file: File) => void;
  onUpdateState: (patch: Partial<StudioState>) => void;
  onAddCustomElement: (kind: CustomElementKind, preset?: Partial<CustomCanvasElement>) => void;
}

interface DragSession {
  key: string;
  startClientX: number;
  startClientY: number;
  moved: boolean;
  offsetX: number;
  offsetY: number;
  boxW: number;
  boxH: number;
  origHlX: number;
  origHlY: number;
  origSubX: number;
  origSubY: number;
  origElDx: number;
  origElDy: number;
  origPtX: number;
  origPtY: number;
}

const QUICK_SIZE_PRESETS: Array<{ label: string; w: number; h: number; ratio: AspectRatio }> = [
  { label: '1080×1080', w: 1080, h: 1080, ratio: '1:1' },
  { label: '1080×1350', w: 1080, h: 1350, ratio: '4:5' },
  { label: '1200×1200', w: 1200, h: 1200, ratio: '1:1' },
  { label: '1200×630', w: 1200, h: 630, ratio: '16:9' },
  { label: '1920×1080', w: 1920, h: 1080, ratio: '16:9' },
  { label: '1080×1920', w: 1080, h: 1920, ratio: '9:16' },
];

const HIT_TEST_ORDER = [
  'qrBadge',
  'qr',
  'footerCta',
  'domain',
  'socialHandle',
  'time',
  'credit',
  'breakingBadge',
  'category',
  'date',
  'subhead',
  'headline',
  'logo',
  'sponsor',
  'insetPhoto',
  'photo',
];

function clampPx(val: number, fallback: number): number {
  if (!Number.isFinite(val)) return fallback;
  return Math.max(400, Math.min(4000, Math.round(val)));
}

function inferAspectFromDimensions(w: number, h: number): AspectRatio {
  const r = w / h;
  if (Math.abs(r - 1) <= 0.1) return '1:1';
  if (r > 1.2) return '16:9';
  if (r < 0.68) return '9:16';
  return '4:5';
}

function findHitBox(
  boxes: Record<string, InteractiveBox>,
  pt: { x: number; y: number }
): { key: string; box: InteractiveBox } | null {
  const customKeys = Object.keys(boxes)
    .filter((k) => k.startsWith('custom:'))
    .reverse();
  for (const key of customKeys) {
    const b = boxes[key];
    if (b && pt.x >= b.x && pt.x <= b.x + b.w && pt.y >= b.y && pt.y <= b.y + b.h) {
      return { key, box: b };
    }
  }
  for (const key of HIT_TEST_ORDER) {
    const b = boxes[key];
    if (b && pt.x >= b.x && pt.x <= b.x + b.w && pt.y >= b.y && pt.y <= b.y + b.h) {
      return { key, box: b };
    }
  }
  return null;
}

export const PreviewStage: React.FC<PreviewStageProps> = ({
  state,
  canvasRef,
  interactiveBoxesRef,
  hoveredBoxKey,
  activeDragKey,
  selectedMediaKey,
  snapshotUrl,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  onSmartPaste,
  onOpenExportModal,
  onSetPreviewMode,
  onSetAspectRatio,
  onSetTextEditMode,
  onSetDragMode,
  onSetHoveredBoxKey,
  onSetActiveDragKey,
  onCanvasElementClick,
  onCanvasDragMove,
  onActiveElementVisibleChange,
  onToggleTextElementBold,
  onToggleTextElementItalic,
  onStepTextElementSize,
  onActiveElementColorChange,
  onCloseStageQuickEditor,
  onActiveElementTextInput,
  onActiveElementFontChange,
  onSetActiveElementShapeStyle,
  onDeleteTemplateElement,
  onRestoreTemplateElement,
  onUpdateCustomElement,
  onDeleteCustomElement,
  onUploadPhotoFile,
  onUploadInsetPhotoFile,
  onUploadLogoFile,
  onUpdateState,
  onAddCustomElement,
}) => {
  const { W: physW, H: physH } = resolveCanvasDimensions(state);
  const baseDisplayScale = Math.min(520 / physW, 560 / physH);
  const displayW = Math.round(physW * baseDisplayScale);
  const displayH = Math.round(physH * baseDisplayScale);

  const [zoom, setZoom] = useState<number>(1);
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [handMode, setHandMode] = useState<boolean>(false);
  const [isPanning, setIsPanning] = useState<boolean>(false);
  const [spacePressed, setSpacePressed] = useState<boolean>(false);

  const [editingZoom, setEditingZoom] = useState<boolean>(false);
  const [zoomDraft, setZoomDraft] = useState<string>('100');

  const [sizePopoverOpen, setSizePopoverOpen] = useState<boolean>(false);
  const [aspectLocked, setAspectLocked] = useState<boolean>(true);
  const [customWInput, setCustomWInput] = useState<string>(String(physW));
  const [customHInput, setCustomHInput] = useState<string>(String(physH));

  const artboardRef = useRef<HTMLDivElement | null>(null);
  const sizePopoverRef = useRef<HTMLDivElement | null>(null);
  const dragSessionRef = useRef<DragSession | null>(null);
  const artboardPanSessionRef = useRef<{
    startClientX: number;
    startClientY: number;
    origPanX: number;
    origPanY: number;
  } | null>(null);
  const spacePressedRef = useRef(false);
  const handModeRef = useRef(handMode);
  handModeRef.current = handMode;
  const zoomRef = useRef(zoom);
  zoomRef.current = zoom;
  const panRef = useRef(pan);
  panRef.current = pan;
  const stageInputRef = useRef<HTMLInputElement | null>(null);
  const stateRef = useRef(state);
  stateRef.current = state;

  const callbacksRef = useRef({
    onSetHoveredBoxKey,
    onSetActiveDragKey,
    onCanvasElementClick,
    onCanvasDragMove,
    onUpdateState,
  });
  callbacksRef.current = {
    onSetHoveredBoxKey,
    onSetActiveDragKey,
    onCanvasElementClick,
    onCanvasDragMove,
    onUpdateState,
  };

  useEffect(() => {
    setCustomWInput(String(physW));
    setCustomHInput(String(physH));
  }, [physW, physH]);

  useEffect(() => {
    if (!sizePopoverOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (sizePopoverRef.current && !sizePopoverRef.current.contains(e.target as Node)) {
        setSizePopoverOpen(false);
      }
    };
    window.addEventListener('mousedown', handleOutside);
    return () => window.removeEventListener('mousedown', handleOutside);
  }, [sizePopoverOpen]);

  const handleFitToViewport = useCallback(() => {
    const el = artboardRef.current;
    if (!el) {
      setZoom(1);
      setPan({ x: 0, y: 0 });
      return;
    }
    const rect = el.getBoundingClientRect();
    const availW = Math.max(240, rect.width - 72);
    const availH = Math.max(240, rect.height - 120);
    const fit = Math.max(0.35, Math.min(2.2, Math.min(availW / displayW, availH / displayH)));
    const snapped = Math.abs(fit - 1) < 0.06 ? 1 : Number(fit.toFixed(2));
    setZoom(snapped);
    setPan({ x: 0, y: 0 });
  }, [displayW, displayH]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        const tag = (e.target as HTMLElement | null)?.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
        spacePressedRef.current = true;
        setSpacePressed(true);
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        spacePressedRef.current = false;
        setSpacePressed(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, []);

  // Ctrl + Mouse Wheel smooth zoom toward cursor
  useEffect(() => {
    const el = artboardRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      if (!e.ctrlKey && !e.metaKey) return;
      e.preventDefault();
      const rect = el.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      const cursorX = e.clientX - centerX;
      const cursorY = e.clientY - centerY;

      const prevZoom = zoomRef.current;
      const factor = e.deltaY < 0 ? 1.1 : 0.9;
      const nextZoom = Math.max(0.25, Math.min(3.0, Number((prevZoom * factor).toFixed(3))));
      if (nextZoom === prevZoom) return;

      const ratio = nextZoom / prevZoom;
      const prevPan = panRef.current;
      setZoom(nextZoom);
      setPan({
        x: cursorX - (cursorX - prevPan.x) * ratio,
        y: cursorY - (cursorY - prevPan.y) * ratio,
      });
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [state.previewMode]);

  useEffect(() => {
    const getCanvasCoords = (clientX: number, clientY: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return null;
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return null;
      return {
        x: ((clientX - rect.left) / rect.width) * canvas.width,
        y: ((clientY - rect.top) / rect.height) * canvas.height,
        w: canvas.width,
        h: canvas.height,
      };
    };

    const handleMove = (clientX: number, clientY: number, preventDefault?: () => void) => {
      const artPan = artboardPanSessionRef.current;
      if (artPan) {
        if (preventDefault) preventDefault();
        setPan({
          x: artPan.origPanX + (clientX - artPan.startClientX),
          y: artPan.origPanY + (clientY - artPan.startClientY),
        });
        return;
      }

      const canvas = canvasRef.current;
      if (!canvas) return;
      const pt = getCanvasCoords(clientX, clientY);
      if (!pt) return;

      const sess = dragSessionRef.current;
      if (!sess) {
        if (handModeRef.current || spacePressedRef.current) {
          canvas.style.cursor = 'grab';
          return;
        }
        const hit = findHitBox(interactiveBoxesRef.current, pt);
        const nextHover = hit ? hit.key : null;
        canvas.style.cursor = hit ? 'grab' : 'default';
        callbacksRef.current.onSetHoveredBoxKey(nextHover);
        return;
      }

      if (preventDefault) preventDefault();
      const dist = Math.hypot(clientX - sess.startClientX, clientY - sess.startClientY);
      if (dist > 5) sess.moved = true;
      if (!sess.moved) return;

      const newX = pt.x - sess.offsetX;
      const newY = pt.y - sess.offsetY;
      callbacksRef.current.onCanvasDragMove(
        sess.key,
        newX,
        newY,
        sess.boxW,
        sess.boxH,
        pt.x,
        pt.y,
        sess.origPtX,
        sess.origPtY,
        sess.origHlX,
        sess.origHlY,
        sess.origSubX,
        sess.origSubY,
        sess.origElDx,
        sess.origElDy,
        pt.w,
        pt.h
      );
    };

    const handleUp = () => {
      if (artboardPanSessionRef.current) {
        artboardPanSessionRef.current = null;
        setIsPanning(false);
        return;
      }
      const sess = dragSessionRef.current;
      if (!sess) return;
      const wasClick = !sess.moved;
      const clickedKey = sess.key;
      dragSessionRef.current = null;
      callbacksRef.current.onSetActiveDragKey(null);
      if (canvasRef.current) canvasRef.current.style.cursor = 'grab';
      if (wasClick) {
        callbacksRef.current.onCanvasElementClick(clickedKey);
        if (clickedKey !== 'logo' && clickedKey !== 'photo' && clickedKey !== 'insetPhoto') {
          setTimeout(() => stageInputRef.current?.focus(), 0);
        }
      }
    };

    const onWindowMouseMove = (e: MouseEvent) => handleMove(e.clientX, e.clientY);
    const onWindowTouchMove = (e: TouchEvent) => {
      if ((dragSessionRef.current || artboardPanSessionRef.current) && e.touches?.[0]) {
        handleMove(e.touches[0].clientX, e.touches[0].clientY, () => e.preventDefault());
      }
    };

    window.addEventListener('mousemove', onWindowMouseMove);
    window.addEventListener('mouseup', handleUp);
    window.addEventListener('touchmove', onWindowTouchMove, { passive: false });
    window.addEventListener('touchend', handleUp);
    return () => {
      window.removeEventListener('mousemove', onWindowMouseMove);
      window.removeEventListener('mouseup', handleUp);
      window.removeEventListener('touchmove', onWindowTouchMove);
      window.removeEventListener('touchend', handleUp);
    };
  }, [canvasRef, interactiveBoxesRef]);

  const startArtboardPan = (clientX: number, clientY: number, preventDefault?: () => void) => {
    if (preventDefault) preventDefault();
    artboardPanSessionRef.current = {
      startClientX: clientX,
      startClientY: clientY,
      origPanX: panRef.current.x,
      origPanY: panRef.current.y,
    };
    setIsPanning(true);
  };

  const handleArtboardMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    // Right-click (2), Middle-click (1), Hand mode, or Space+Left-Drag pans the artboard
    if (e.button === 2 || e.button === 1 || (e.button === 0 && (handMode || spacePressedRef.current))) {
      startArtboardPan(e.clientX, e.clientY, () => e.preventDefault());
    }
  };

  const startPointerDown = (
    clientX: number,
    clientY: number,
    preventDefault?: () => void,
    button = 0
  ) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (button === 2 || button === 1 || handModeRef.current || spacePressedRef.current) {
      startArtboardPan(clientX, clientY, preventDefault);
      return;
    }
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const pt = {
      x: ((clientX - rect.left) / rect.width) * canvas.width,
      y: ((clientY - rect.top) / rect.height) * canvas.height,
    };
    const hit = findHitBox(interactiveBoxesRef.current, pt);
    if (!hit) return;
    if (preventDefault) preventDefault();

    const s = stateRef.current;
    const elOff = s.elementOffsets?.[hit.key];
    dragSessionRef.current = {
      key: hit.key,
      startClientX: clientX,
      startClientY: clientY,
      moved: false,
      offsetX: pt.x - hit.box.x,
      offsetY: pt.y - hit.box.y,
      boxW: hit.box.w,
      boxH: hit.box.h,
      origHlX: s.headlineOffsetX || 0,
      origHlY: s.headlineOffsetY || 0,
      origSubX: s.subheadOffsetX || 0,
      origSubY: s.subheadOffsetY || 0,
      origElDx: elOff?.dx || 0,
      origElDy: elOff?.dy || 0,
      origPtX: pt.x,
      origPtY: pt.y,
    };
    canvas.style.cursor = 'grabbing';
    onSetActiveDragKey(hit.key);
  };

  const applyCustomSize = (nextW: number, nextH: number, forcedRatio?: AspectRatio) => {
    const w = clampPx(nextW, physW);
    const h = clampPx(nextH, physH);
    const ratio = forcedRatio || inferAspectFromDimensions(w, h);
    onUpdateState({
      aspectRatio: ratio,
      customWidth: w,
      customHeight: h,
    });
  };

  const handleCustomWInputChange = (raw: string) => {
    setCustomWInput(raw);
    const parsed = Number(raw);
    if (!Number.isFinite(parsed) || parsed < 400 || parsed > 4000) return;
    const nextW = Math.round(parsed);
    if (aspectLocked && physW > 0) {
      const nextH = clampPx((nextW * physH) / physW, physH);
      setCustomHInput(String(nextH));
      applyCustomSize(nextW, nextH);
    } else {
      applyCustomSize(nextW, clampPx(Number(customHInput), physH));
    }
  };

  const handleCustomHInputChange = (raw: string) => {
    setCustomHInput(raw);
    const parsed = Number(raw);
    if (!Number.isFinite(parsed) || parsed < 400 || parsed > 4000) return;
    const nextH = Math.round(parsed);
    if (aspectLocked && physH > 0) {
      const nextW = clampPx((nextH * physW) / physH, physW);
      setCustomWInput(String(nextW));
      applyCustomSize(nextW, nextH);
    } else {
      applyCustomSize(clampPx(Number(customWInput), physW), nextH);
    }
  };

  const commitCustomSizeOnBlur = () => {
    const w = clampPx(Number(customWInput), physW);
    const h = clampPx(Number(customHInput), physH);
    setCustomWInput(String(w));
    setCustomHInput(String(h));
    applyCustomSize(w, h);
  };

  const commitZoomDraft = () => {
    const num = Number(zoomDraft);
    if (Number.isFinite(num) && num >= 25 && num <= 300) {
      setZoom(Number((num / 100).toFixed(2)));
    }
    setEditingZoom(false);
  };

  const elKey: TextElementKey = state.activeTextElement || 'headline';
  const activeMeta = TEXT_ELEMENT_META.find((m) => m.key === elKey) || TEXT_ELEMENT_META[0];
  const st = getTextElementStyle(state, elKey);
  const activeTextVal = getElementTextValue(state, elKey);
  const activeVisible = getElementVisibleState(state, elKey);
  const allFonts = getAllFonts(state);
  const activeSponsor = resolveActiveSponsor(state);
  const activeCustomEl = state.activeCustomElementId
    ? (state.customElements || []).find((el) => el.id === state.activeCustomElementId) || null
    : null;
  const deletedList = state.deletedElements || [];

  const cleanHl = (state.headline || '').replace(/\*/g, '');
  const cleanSub = (state.subhead || '').trim();
  const cleanUrl = state.qrUrl || `https://${state.domainText || 'elakalens.com'}`;
  const tags =
    state.cardLang === 'en'
      ? '#ElakaLens #LocalNews #Bangladesh'
      : '#এলাকালেন্স #সংবাদ #বাংলাদেশ';

  const zoomPct = Math.round(zoom * 100);
  const artboardCursorClass = isPanning
    ? 'cursor-grabbing'
    : handMode || spacePressed
      ? 'cursor-grab'
      : '';

  return (
    <main className="flex-1 dot-stage min-[760px]:overflow-hidden flex flex-col">
      {/* Compact Stage Header: Social Preview Switcher + Quick Ratio + Direct Text Edit */}
      <div className="sticky top-0 z-20 bg-panel/92 backdrop-blur border-b border-hairline px-3.5 py-2 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1 bg-desk p-1 rounded-xl border border-hairline">
          {(
            [
              { id: 'card', label: 'কার্ড' },
              { id: 'facebook', label: 'ফেসবুক' },
              { id: 'instagram', label: 'ইনস্টাগ্রাম' },
              { id: 'youtube', label: 'ইউটিউব' },
            ] as Array<{ id: PreviewMode; label: string }>
          ).map((pv) => (
            <button
              key={pv.id}
              type="button"
              onClick={() => onSetPreviewMode(pv.id)}
              className={
                state.previewMode === pv.id
                  ? 'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#16181D] text-[#F7F5F0] dark:bg-[#F1EFEA] dark:text-[#141619] cursor-pointer bn-text'
                  : 'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-inkMuted hover:text-inkLight cursor-pointer bn-text'
              }
            >
              {pv.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <div className="grid grid-cols-4 gap-1 bg-desk p-1 rounded-xl border border-hairline">
            {(['4:5', '1:1', '16:9', '9:16'] as AspectRatio[]).map((ratio) => (
              <button
                key={ratio}
                type="button"
                onClick={() => onSetAspectRatio(ratio)}
                className={
                  state.aspectRatio === ratio && !state.customWidth && !state.customHeight
                    ? 'px-2.5 py-1 rounded-lg text-xs font-semibold bg-[#16181D] text-[#F7F5F0] dark:bg-[#F1EFEA] dark:text-[#141619] cursor-pointer'
                    : 'px-2.5 py-1 rounded-lg text-xs font-medium text-inkMuted hover:text-inkLight cursor-pointer'
                }
              >
                {ratio}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => onSetTextEditMode(!state.textEditMode)}
            className={
              state.textEditMode
                ? 'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#10D96B] text-[#07160E] text-xs font-bold transition cursor-pointer bn-text whitespace-nowrap'
                : 'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-desk hover:bg-elevated border border-hairline text-xs font-semibold text-inkMuted hover:text-inkLight transition cursor-pointer bn-text whitespace-nowrap'
            }
          >
            <span>✎ লেখা এডিট</span>
          </button>

          {onOpenExportModal && (
            <button
              type="button"
              onClick={onOpenExportModal}
              title="1K / 2K / 4K এক্সপোর্ট প্যানেল খুলুন"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-desk hover:bg-elevated border border-hairline text-xs font-semibold text-inkLight transition cursor-pointer bn-text whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5 text-editorialTeal shrink-0" />
              <span>এক্সপোর্ট</span>
            </button>
          )}
        </div>
      </div>

      {/* Floating Quick-Edit Bar (when editing an element on the stage) */}
      {(state.textEditMode || state.stageQuickBarOpen) && (
        <div className="px-4 pt-3 flex justify-center shrink-0">
          <div className="w-full max-w-[680px] rounded-2xl bg-panel/95 border border-[#10D96B]/60 p-3.5 shadow-2xl space-y-2.5">
            {activeCustomEl ? (
              <>
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#00B8FF]" />
                    <span className="text-xs font-bold text-[#0E8A8D] dark:text-[#7DD3FC] bn-text">
                      কাস্টম এলিমেন্ট:{' '}
                      <span className="text-inkLight underline">{activeCustomEl.label}</span>
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateCustomElement(activeCustomEl.id, { bold: !activeCustomEl.bold })
                      }
                      className={
                        activeCustomEl.bold
                          ? 'w-7 h-7 rounded-lg border border-[#F1F0EC] bg-elevated text-xs font-black text-inkLight cursor-pointer'
                          : 'w-7 h-7 rounded-lg border border-hairline bg-desk text-xs font-bold text-inkMuted cursor-pointer'
                      }
                    >
                      B
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateCustomElement(activeCustomEl.id, { italic: !activeCustomEl.italic })
                      }
                      className={
                        activeCustomEl.italic
                          ? 'w-7 h-7 rounded-lg border border-[#F1F0EC] bg-elevated text-xs italic font-serif font-bold text-inkLight cursor-pointer'
                          : 'w-7 h-7 rounded-lg border border-hairline bg-desk text-xs italic font-serif font-bold text-inkMuted cursor-pointer'
                      }
                    >
                      I
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateCustomElement(activeCustomEl.id, {
                          fontSize: Math.max(12, (activeCustomEl.fontSize || 24) - 2),
                        })
                      }
                      className="px-2 h-7 rounded-lg border border-hairline bg-desk hover:bg-elevated text-xs font-bold text-inkLight cursor-pointer"
                    >
                      A-
                    </button>
                    <span className="text-xs font-mono font-semibold text-[#7DD3FC] min-w-[38px] text-center">
                      {activeCustomEl.fontSize}px
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateCustomElement(activeCustomEl.id, {
                          fontSize: Math.min(96, (activeCustomEl.fontSize || 24) + 2),
                        })
                      }
                      className="px-2 h-7 rounded-lg border border-hairline bg-desk hover:bg-elevated text-xs font-bold text-inkLight cursor-pointer"
                    >
                      A+
                    </button>
                    <input
                      type="color"
                      value={activeCustomEl.textColor || '#FFFFFF'}
                      onChange={(e) =>
                        onUpdateCustomElement(activeCustomEl.id, { textColor: e.target.value })
                      }
                      title="লেখার রঙ"
                      className="w-6 h-7 bg-transparent border-0 cursor-pointer"
                    />
                    <input
                      type="color"
                      value={activeCustomEl.bgColor || '#0C0E11'}
                      onChange={(e) =>
                        onUpdateCustomElement(activeCustomEl.id, { bgColor: e.target.value })
                      }
                      title="বক্সের রঙ"
                      className="w-6 h-7 bg-transparent border-0 cursor-pointer"
                    />
                    <button
                      type="button"
                      onClick={() => onDeleteCustomElement(activeCustomEl.id)}
                      className="px-2 h-7 rounded-lg bg-red-500/15 hover:bg-red-500/30 border border-red-500/40 text-[11px] font-semibold text-red-300 cursor-pointer bn-text"
                    >
                      🗑 মুছুন
                    </button>
                    <button
                      type="button"
                      onClick={onCloseStageQuickEditor}
                      className="px-2 h-7 rounded-lg bg-desk text-xs text-inkMuted hover:text-inkLight cursor-pointer"
                    >
                      ✕
                    </button>
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                  <input
                    ref={stageInputRef}
                    type="text"
                    value={activeCustomEl.text}
                    onChange={(e) =>
                      onUpdateCustomElement(activeCustomEl.id, { text: e.target.value })
                    }
                    placeholder={
                      activeCustomEl.kind === 'divider'
                        ? 'ডিভাইডার বার (লেখা ঐচ্ছিক)...'
                        : 'কাস্টম এলিমেন্টের লেখা লিখুন...'
                    }
                    className="sm:col-span-6 rounded-xl bg-desk border border-hairline px-3 py-2 text-xs sm:text-[13px] text-inkLight outline-none focus:border-[#00B8FF] bn-text"
                  />
                  <select
                    value={activeCustomEl.fontId}
                    onChange={(e) =>
                      onUpdateCustomElement(activeCustomEl.id, { fontId: e.target.value })
                    }
                    className="sm:col-span-3 rounded-xl bg-desk border border-hairline px-2 py-2 text-xs text-inkLight outline-none focus:border-[#00B8FF] bn-text"
                  >
                    {allFonts.map((f) => (
                      <option key={f.id} value={f.id}>
                        {f.label} ({f.lang.toUpperCase()})
                      </option>
                    ))}
                  </select>
                  <div className="sm:col-span-3 flex items-center gap-1.5 rounded-xl bg-desk border border-hairline px-2.5 py-1.5">
                    <span className="text-[10px] text-inkMuted bn-text shrink-0">বক্স:</span>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={activeCustomEl.bgOpacity}
                      onChange={(e) =>
                        onUpdateCustomElement(activeCustomEl.id, {
                          bgOpacity: Number(e.target.value),
                        })
                      }
                      className="w-full cursor-pointer"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                  <div className="sm:col-span-5 flex items-center gap-1.5 rounded-xl bg-desk border border-hairline px-2.5 py-1.5">
                    <span className="text-[10px] text-inkMuted bn-text shrink-0">ঘোরান:</span>
                    <input
                      type="range"
                      min={-180}
                      max={180}
                      value={activeCustomEl.rotation || 0}
                      onChange={(e) =>
                        onUpdateCustomElement(activeCustomEl.id, {
                          rotation: Number(e.target.value),
                        })
                      }
                      className="w-full cursor-pointer"
                    />
                    <span className="text-[10px] font-mono text-inkLight min-w-[32px] text-right">
                      {activeCustomEl.rotation || 0}°
                    </span>
                  </div>
                  <div className="sm:col-span-4 flex items-center gap-2 rounded-xl bg-desk border border-hairline px-2.5 py-1">
                    <span className="text-[10px] text-inkMuted bn-text shrink-0">২য় রঙ/বর্ডার:</span>
                    <input
                      type="color"
                      value={activeCustomEl.secondaryColor || activeCustomEl.bgColor || '#FACC15'}
                      onChange={(e) =>
                        onUpdateCustomElement(activeCustomEl.id, {
                          secondaryColor: e.target.value,
                        })
                      }
                      title="২য় / গ্রেডিয়েন্ট রঙ"
                      className="w-5 h-6 bg-transparent border-0 cursor-pointer"
                    />
                    <input
                      type="color"
                      value={activeCustomEl.borderColor || '#FFFFFF'}
                      onChange={(e) =>
                        onUpdateCustomElement(activeCustomEl.id, {
                          borderColor: e.target.value,
                        })
                      }
                      title="বর্ডার রঙ"
                      className="w-5 h-6 bg-transparent border-0 cursor-pointer"
                    />
                  </div>
                  <div className="sm:col-span-3 flex items-center justify-end gap-1">
                    {(['left', 'center', 'right'] as const).map((al) => (
                      <button
                        key={al}
                        type="button"
                        onClick={() => onUpdateCustomElement(activeCustomEl.id, { align: al })}
                        className={
                          activeCustomEl.align === al
                            ? 'px-2 h-7 rounded-lg border border-[#F1F0EC] bg-elevated text-[10.5px] font-bold text-inkLight cursor-pointer'
                            : 'px-2 h-7 rounded-lg border border-hairline bg-desk text-[10.5px] text-inkMuted cursor-pointer'
                        }
                      >
                        {al === 'left' ? 'বাম' : al === 'center' ? 'মাঝ' : 'ডান'}
                      </button>
                    ))}
                  </div>
                </div>
              </>
            ) : selectedMediaKey === 'photo' ||
              selectedMediaKey === 'insetPhoto' ||
              selectedMediaKey === 'logo' ? (
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#F2C94C]" />
                    <span className="text-xs font-bold text-amber-700 dark:text-[#FDE68A] bn-text">
                      নির্বাচিত:{' '}
                      <span className="text-inkLight underline">
                        {selectedMediaKey === 'photo'
                          ? 'মূল ছবি / ফ্রেম'
                          : selectedMediaKey === 'insetPhoto'
                            ? '২য় ইনসেট সার্কেল ছবি'
                            : 'ব্র্যান্ড লোগো'}
                      </span>
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <label className="px-2.5 h-7 inline-flex items-center rounded-lg bg-[#0B2A3A] hover:bg-[#0E364B] border border-[#00B8FF]/45 text-[11px] font-semibold text-[#7DD3FC] cursor-pointer bn-text">
                      <span>নতুন আপলোড</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) {
                            if (selectedMediaKey === 'photo') onUploadPhotoFile(f);
                            else if (selectedMediaKey === 'insetPhoto') onUploadInsetPhotoFile(f);
                            else onUploadLogoFile(f);
                          }
                          e.currentTarget.value = '';
                        }}
                        className="hidden"
                      />
                    </label>
                    <button
                      type="button"
                      onClick={() => onDeleteTemplateElement(selectedMediaKey)}
                      className="px-2.5 h-7 rounded-lg bg-red-500/15 hover:bg-red-500/30 border border-red-500/40 text-[11px] font-semibold text-red-300 cursor-pointer bn-text"
                    >
                      🗑 বাদ দিন
                    </button>
                    <button
                      type="button"
                      onClick={onCloseStageQuickEditor}
                      className="px-2 h-7 rounded-lg bg-desk text-xs text-inkMuted hover:text-inkLight cursor-pointer"
                    >
                      ✕
                    </button>
                  </div>
                </div>
                {selectedMediaKey === 'photo' && (
                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                    <div className="sm:col-span-5 flex items-center gap-1.5 rounded-xl bg-desk border border-hairline px-2.5 py-1.5">
                      <span className="text-[10.5px] text-inkMuted bn-text shrink-0">ফ্রেম সাইজ:</span>
                      <input
                        type="range"
                        min={40}
                        max={160}
                        value={state.photoFrameScale ?? 100}
                        onChange={(e) =>
                          onUpdateState({ photoFrameScale: Number(e.target.value) })
                        }
                        className="w-full cursor-pointer"
                      />
                      <span className="text-[10.5px] font-mono text-inkLight shrink-0">
                        {state.photoFrameScale ?? 100}%
                      </span>
                    </div>
                    <div className="sm:col-span-5 flex items-center gap-1.5 rounded-xl bg-desk border border-hairline px-2.5 py-1.5">
                      <span className="text-[10.5px] text-inkMuted bn-text shrink-0">রাউন্ড:</span>
                      <input
                        type="range"
                        min={0}
                        max={80}
                        value={state.photoFrameRadiusOverride ?? 0}
                        onChange={(e) =>
                          onUpdateState({ photoFrameRadiusOverride: Number(e.target.value) })
                        }
                        className="w-full cursor-pointer"
                      />
                      <span className="text-[10.5px] font-mono text-inkLight shrink-0">
                        {state.photoFrameRadiusOverride === null ? 'অটো' : `${state.photoFrameRadiusOverride}px`}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        const nextOff = { ...(state.elementOffsets || {}) };
                        delete nextOff.photo;
                        onUpdateState({
                          photoFrameScale: 100,
                          photoFrameRadiusOverride: null,
                          elementOffsets: nextOff,
                        });
                      }}
                      className="sm:col-span-2 h-7 rounded-lg bg-desk hover:bg-elevated border border-hairline text-[10.5px] text-[#8CE6B8] cursor-pointer bn-text"
                    >
                      ↺ রিসেট
                    </button>
                  </div>
                )}
                {selectedMediaKey === 'insetPhoto' && (
                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                    <div className="sm:col-span-9 flex items-center gap-2 rounded-xl bg-desk border border-hairline px-2.5 py-1.5">
                      <span className="text-[10.5px] text-inkMuted bn-text shrink-0">ইনসেট সাইজ:</span>
                      <input
                        type="range"
                        min={45}
                        max={180}
                        value={state.insetPhotoScale ?? 100}
                        onChange={(e) =>
                          onUpdateState({ insetPhotoScale: Number(e.target.value) })
                        }
                        className="w-full cursor-pointer"
                      />
                      <span className="text-[10.5px] font-mono text-inkLight shrink-0">
                        {state.insetPhotoScale ?? 100}%
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        const nextOff = { ...(state.elementOffsets || {}) };
                        delete nextOff.insetPhoto;
                        onUpdateState({
                          insetPhotoScale: 100,
                          elementOffsets: nextOff,
                        });
                      }}
                      className="sm:col-span-3 h-7 rounded-lg bg-desk hover:bg-elevated border border-hairline text-[10.5px] text-[#8CE6B8] cursor-pointer bn-text"
                    >
                      ↺ ইনসেট রিসেট
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <>
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#10D96B]" />
                    <span className="text-xs font-bold text-emerald-700 dark:text-[#8CE6B8] bn-text">
                      এডিট হচ্ছে:{' '}
                      <span className="text-inkLight underline">{activeMeta.label}</span>
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <label className="inline-flex items-center gap-1 px-2 h-7 rounded-lg bg-desk border border-hairline text-[11px] text-inkLight cursor-pointer bn-text">
                      <input
                        type="checkbox"
                        checked={activeVisible}
                        onChange={(e) => onActiveElementVisibleChange(e.target.checked)}
                        className="w-3 h-3 accent-[#34B37A] cursor-pointer"
                      />
                      <span>রাখুন</span>
                    </label>
                    <button
                      type="button"
                      onClick={onToggleTextElementBold}
                      className={
                        st.bold
                          ? 'w-7 h-7 rounded-lg border border-[#F1F0EC] bg-elevated text-xs font-black text-inkLight cursor-pointer'
                          : 'w-7 h-7 rounded-lg border border-hairline bg-desk text-xs font-bold text-inkMuted cursor-pointer'
                      }
                    >
                      B
                    </button>
                    <button
                      type="button"
                      onClick={onToggleTextElementItalic}
                      className={
                        st.italic
                          ? 'w-7 h-7 rounded-lg border border-[#F1F0EC] bg-elevated text-xs italic font-serif font-bold text-inkLight cursor-pointer'
                          : 'w-7 h-7 rounded-lg border border-hairline bg-desk text-xs italic font-serif font-bold text-inkMuted cursor-pointer'
                      }
                    >
                      I
                    </button>
                    <button
                      type="button"
                      onClick={() => onStepTextElementSize(-2)}
                      className="px-2 h-7 rounded-lg border border-hairline bg-desk hover:bg-elevated text-xs font-bold text-inkLight cursor-pointer"
                    >
                      A-
                    </button>
                    <span className="text-xs font-mono font-semibold text-[#7DD3FC] min-w-[38px] text-center">
                      {Number(st.size) || activeMeta.defaultSize}px
                    </span>
                    <button
                      type="button"
                      onClick={() => onStepTextElementSize(2)}
                      className="px-2 h-7 rounded-lg border border-hairline bg-desk hover:bg-elevated text-xs font-bold text-inkLight cursor-pointer"
                    >
                      A+
                    </button>
                    <input
                      type="color"
                      value={st.color && st.color !== 'auto' ? st.color : '#FFFFFF'}
                      onChange={(e) => onActiveElementColorChange(e.target.value)}
                      title="লেখার রঙ"
                      className="w-6 h-7 bg-transparent border-0 cursor-pointer"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        onDeleteTemplateElement(elKey === 'qrBadge' ? 'qr' : elKey)
                      }
                      title="এই অংশটি কার্ড থেকে বাদ দিন"
                      className="px-2 h-7 rounded-lg bg-red-500/15 hover:bg-red-500/30 border border-red-500/40 text-[11px] font-semibold text-red-300 cursor-pointer bn-text"
                    >
                      🗑 বাদ দিন
                    </button>
                    <button
                      type="button"
                      onClick={onCloseStageQuickEditor}
                      className="ml-0.5 px-2 h-7 rounded-lg bg-desk text-xs text-inkMuted hover:text-inkLight cursor-pointer"
                    >
                      ✕
                    </button>
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                  <input
                    ref={stageInputRef}
                    type="text"
                    value={activeTextVal}
                    onChange={(e) => onActiveElementTextInput(e.target.value)}
                    placeholder="এখানে লিখে সরাসরি পরিবর্তন করুন..."
                    className="sm:col-span-6 rounded-xl bg-desk border border-hairline px-3 py-2 text-xs sm:text-[13px] text-inkLight outline-none focus:border-[#10D96B] bn-text"
                  />
                  <select
                    value={st.fontId}
                    onChange={(e) => onActiveElementFontChange(e.target.value)}
                    className="sm:col-span-3 rounded-xl bg-desk border border-hairline px-2 py-2 text-xs text-inkLight outline-none focus:border-[#10D96B] bn-text"
                  >
                    {allFonts.map((f) => (
                      <option key={f.id} value={f.id}>
                        {f.label} ({f.lang.toUpperCase()})
                      </option>
                    ))}
                  </select>
                  <select
                    value={st.shapeStyle || 'auto'}
                    onChange={(e) => onSetActiveElementShapeStyle(e.target.value as ShapeStyle)}
                    className="sm:col-span-3 rounded-xl bg-desk border border-hairline px-2 py-2 text-xs text-inkLight outline-none focus:border-[#10D96B] bn-text"
                  >
                    <option value="auto">শেপ: অটো</option>
                    <option value="none">শেপ ছাড়া</option>
                    <option value="subtle">সফট বক্স</option>
                    <option value="solid">সলিড বক্স</option>
                    <option value="outline">আউটলাইন</option>
                    <option value="pill">পিল শেপ</option>
                  </select>
                </div>
              </>
            )}

            {/* Quick Add + Deleted Restore Row */}
            <div className="pt-2 border-t border-hairline/80 flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-[11px] font-semibold text-inkMuted bn-text">
                  + নতুন যোগ:
                </span>
                {(
                  [
                    { kind: 'text', label: '+ টেক্সট' },
                    { kind: 'badge', label: '+ ব্যাজ' },
                    { kind: 'box', label: '+ বক্স' },
                    { kind: 'circle', label: '+ বৃত্ত' },
                    { kind: 'arrow', label: '+ তীর' },
                    { kind: 'sticker', label: '+ স্টিকার 🔥' },
                    { kind: 'divider', label: '+ লাইন' },
                  ] as Array<{ kind: CustomElementKind; label: string }>
                ).map((item) => (
                  <button
                    key={item.kind}
                    type="button"
                    onClick={() => onAddCustomElement(item.kind)}
                    className="px-2 py-1 rounded-lg bg-desk hover:bg-elevated border border-[#00B8FF]/35 text-[11px] font-semibold text-[#7DD3FC] cursor-pointer bn-text"
                  >
                    {item.label}
                  </button>
                ))}
              </div>
              {deletedList.length > 0 && (
                <div className="flex items-center gap-1 flex-wrap">
                  <span className="text-[10.5px] text-amber-300 bn-text">বাদ দেওয়া:</span>
                  {deletedList
                    .filter((k) => !isElementActive(state, k))
                    .slice(0, 4)
                    .map((k) => {
                      const catItem = TEMPLATE_ELEMENT_CATALOG.find((c) => c.key === k);
                      return (
                        <button
                          key={k}
                          type="button"
                          onClick={() => onRestoreTemplateElement(k)}
                          className="px-2 py-0.5 rounded-md bg-amber-500/15 hover:bg-amber-500/30 border border-amber-400/40 text-[10.5px] text-amber-200 cursor-pointer bn-text"
                        >
                          ↺ {catItem?.label || k}
                        </button>
                      );
                    })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 1. INTERACTIVE PAN & ZOOM ARTBOARD WORKSPACE */}
      <div
        ref={artboardRef}
        onContextMenu={(e) => e.preventDefault()}
        onMouseDown={handleArtboardMouseDown}
        className={
          state.previewMode === 'card'
            ? `relative flex-1 min-h-[540px] overflow-hidden select-none flex flex-col items-center ${artboardCursorClass}`
            : 'hidden'
        }
      >
        {/* Floating Top Artboard Toolbar (centered above the artboard) */}
        <div
          onMouseDown={(e) => e.stopPropagation()}
          className="relative z-20 mt-3 mx-3 flex flex-wrap items-center justify-center gap-1 px-2.5 py-1.5 rounded-2xl bg-panel/95 backdrop-blur border border-hairline shadow-lg"
        >
          {/* Undo / Redo */}
          <button
            type="button"
            onClick={onUndo}
            disabled={!canUndo}
            title="পূর্বাবস্থা (Ctrl+Z)"
            aria-label="Undo"
            className="p-1.5 rounded-lg text-inkMuted hover:text-inkLight hover:bg-elevated disabled:opacity-35 disabled:pointer-events-none transition cursor-pointer"
          >
            <Undo2 className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={onRedo}
            disabled={!canRedo}
            title="পুনরায় (Ctrl+Y)"
            aria-label="Redo"
            className="p-1.5 rounded-lg text-inkMuted hover:text-inkLight hover:bg-elevated disabled:opacity-35 disabled:pointer-events-none transition cursor-pointer"
          >
            <Redo2 className="w-3.5 h-3.5" />
          </button>

          <span className="h-4 w-px bg-hairline mx-0.5" aria-hidden="true" />

          {/* Hand / Pan Artboard Toggle */}
          <button
            type="button"
            onClick={() => setHandMode((v) => !v)}
            title="সরান (আর্টবোর্ড মুভ করুন — ডান ক্লিক বা স্পেস+ড্র্যাগ দিয়েও কাজ করে)"
            className={
              handMode
                ? 'inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#16181D] text-[#F7F5F0] dark:bg-[#F1EFEA] dark:text-[#141619] text-xs font-bold transition cursor-pointer bn-text'
                : 'inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-inkMuted hover:text-inkLight hover:bg-elevated text-xs font-semibold transition cursor-pointer bn-text'
            }
          >
            <Hand className="w-3.5 h-3.5" />
            <span>সরান</span>
          </button>

          <span className="h-4 w-px bg-hairline mx-0.5" aria-hidden="true" />

          {/* Zoom Controls */}
          <div className="flex items-center gap-0.5">
            <button
              type="button"
              onClick={() =>
                setZoom((z) => Math.max(0.25, Number((z - 0.15).toFixed(2))))
              }
              title="জুম আউট"
              aria-label="Zoom out"
              className="p-1.5 rounded-lg text-inkMuted hover:text-inkLight hover:bg-elevated transition cursor-pointer"
            >
              <Minus className="w-3.5 h-3.5" />
            </button>

            {editingZoom ? (
              <input
                type="number"
                min={25}
                max={300}
                autoFocus
                value={zoomDraft}
                onChange={(e) => setZoomDraft(e.target.value)}
                onBlur={commitZoomDraft}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') commitZoomDraft();
                  if (e.key === 'Escape') setEditingZoom(false);
                }}
                className="w-12 rounded-md bg-desk border border-editorialTeal px-1 py-0.5 text-center text-xs font-mono tabular-nums text-inkLight outline-none"
              />
            ) : (
              <button
                type="button"
                onClick={() => {
                  setZoomDraft(String(zoomPct));
                  setEditingZoom(true);
                }}
                title="জুম % লিখুন"
                className="min-w-[46px] px-1.5 py-1 rounded-lg hover:bg-elevated text-xs font-mono tabular-nums font-semibold text-inkLight transition cursor-pointer"
              >
                {zoomPct}%
              </button>
            )}

            <button
              type="button"
              onClick={() =>
                setZoom((z) => Math.min(3.0, Number((z + 0.15).toFixed(2))))
              }
              title="জুম ইন"
              aria-label="Zoom in"
              className="p-1.5 rounded-lg text-inkMuted hover:text-inkLight hover:bg-elevated transition cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={handleFitToViewport}
              title="আর্টবোর্ডে ফিট করুন"
              className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-inkMuted hover:text-inkLight hover:bg-elevated text-xs font-semibold transition cursor-pointer bn-text"
            >
              <Maximize2 className="w-3 h-3" />
              <span>ফিট</span>
            </button>
          </div>

          <span className="h-4 w-px bg-hairline mx-0.5" aria-hidden="true" />

          {/* Customizable Pixel Size Popover */}
          <div className="relative" ref={sizePopoverRef}>
            <button
              type="button"
              onClick={() => setSizePopoverOpen((v) => !v)}
              title="কাস্টম পিক্সেল সাইজ পরিবর্তন করুন"
              className={
                sizePopoverOpen
                  ? 'px-2.5 py-1.5 rounded-lg bg-elevated border border-editorialTeal/70 text-xs font-mono tabular-nums font-semibold text-inkLight transition cursor-pointer'
                  : 'px-2.5 py-1.5 rounded-lg bg-desk hover:bg-elevated border border-hairline text-xs font-mono tabular-nums font-semibold text-inkLight transition cursor-pointer'
              }
            >
              {physW} × {physH} px
            </button>

            {sizePopoverOpen && (
              <div className="absolute left-1/2 -translate-x-1/2 top-full mt-2 w-72 rounded-2xl bg-panel border border-hairline shadow-2xl p-3.5 z-40 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-inkLight bn-text">
                    কাস্টম কার্ড সাইজ (px)
                  </span>
                  <button
                    type="button"
                    onClick={() => setAspectLocked((v) => !v)}
                    title={aspectLocked ? 'অনুপাত লক চালু' : 'অনুপাত লক বন্ধ'}
                    className={
                      aspectLocked
                        ? 'inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-elevated border border-editorialTeal/50 text-[11px] font-semibold text-editorialTeal cursor-pointer bn-text'
                        : 'inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-desk border border-hairline text-[11px] font-semibold text-inkMuted cursor-pointer bn-text'
                    }
                  >
                    {aspectLocked ? (
                      <Lock className="w-3 h-3" />
                    ) : (
                      <Unlock className="w-3 h-3" />
                    )}
                    <span>{aspectLocked ? 'লক' : 'ফ্রি'}</span>
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <label className="block space-y-1">
                    <span className="text-[11px] font-medium text-inkMuted bn-text">
                      প্রস্থ (W px)
                    </span>
                    <input
                      type="number"
                      min={400}
                      max={4000}
                      value={customWInput}
                      onChange={(e) => handleCustomWInputChange(e.target.value)}
                      onBlur={commitCustomSizeOnBlur}
                      className="w-full rounded-lg bg-desk border border-hairline px-2.5 py-1.5 text-xs font-mono tabular-nums text-inkLight outline-none focus:border-editorialTeal"
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="text-[11px] font-medium text-inkMuted bn-text">
                      উচ্চতা (H px)
                    </span>
                    <input
                      type="number"
                      min={400}
                      max={4000}
                      value={customHInput}
                      onChange={(e) => handleCustomHInputChange(e.target.value)}
                      onBlur={commitCustomSizeOnBlur}
                      className="w-full rounded-lg bg-desk border border-hairline px-2.5 py-1.5 text-xs font-mono tabular-nums text-inkLight outline-none focus:border-editorialTeal"
                    />
                  </label>
                </div>

                <div className="space-y-1.5">
                  <div className="text-[11px] font-medium text-inkMuted bn-text">
                    দ্রুত প্রিসেট:
                  </div>
                  <div className="grid grid-cols-3 gap-1.5">
                    {QUICK_SIZE_PRESETS.map((sp) => {
                      const active = physW === sp.w && physH === sp.h;
                      return (
                        <button
                          key={sp.label}
                          type="button"
                          onClick={() => {
                            setCustomWInput(String(sp.w));
                            setCustomHInput(String(sp.h));
                            applyCustomSize(sp.w, sp.h, sp.ratio);
                            setSizePopoverOpen(false);
                          }}
                          className={`px-2 py-1.5 rounded-lg border text-[10.5px] font-mono tabular-nums transition cursor-pointer ${
                            active
                              ? 'bg-[#16181D] text-[#F7F5F0] border-[#16181D] dark:bg-[#F1EFEA] dark:text-[#141619] dark:border-[#F1EFEA] font-bold'
                              : 'bg-desk hover:bg-elevated border-hairline text-inkMuted hover:text-inkLight'
                          }`}
                        >
                          {sp.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </div>

          <span className="h-4 w-px bg-hairline mx-0.5" aria-hidden="true" />

          {/* Pencil (Direct Edit / Drag Elements Mode) Toggle */}
          <button
            type="button"
            onClick={() => {
              const nextDrag = !state.dragMode;
              if (nextDrag) setHandMode(false);
              onSetDragMode(nextDrag);
            }}
            title="পেন্সিল / এলিমেন্ট ড্র্যাগ ও রিপজিশন মোড"
            className={
              state.dragMode && !handMode
                ? 'inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#0E8A8D] text-white text-xs font-bold transition cursor-pointer bn-text'
                : 'inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-inkMuted hover:text-inkLight hover:bg-elevated text-xs font-semibold transition cursor-pointer bn-text'
            }
          >
            <Pencil className="w-3.5 h-3.5" />
            <span>পেন্সিল</span>
          </button>

          {/* Smart Paste Button */}
          <button
            type="button"
            onClick={onSmartPaste}
            title="ক্লিপবোর্ড থেকে ছবি বা শিরোনাম পেস্ট করুন (Ctrl+V)"
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-inkMuted hover:text-inkLight hover:bg-elevated text-xs font-semibold transition cursor-pointer bn-text"
          >
            <ClipboardPaste className="w-3.5 h-3.5" />
            <span>পেস্ট</span>
          </button>
        </div>

        {/* Centered Transformable Artboard Viewport */}
        <div className="flex-1 w-full flex items-center justify-center p-4 sm:p-6 overflow-hidden">
          <div
            style={{
              transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${zoom})`,
              transformOrigin: 'center center',
            }}
            className="will-change-transform flex flex-col items-center gap-2.5"
          >
            <div
              style={{ width: displayW, height: displayH }}
              className="rounded-2xl overflow-hidden shadow-2xl border border-hairline bg-panel"
            >
              <canvas
                ref={canvasRef}
                width={physW}
                height={physH}
                onContextMenu={(e) => e.preventDefault()}
                onMouseDown={(e) =>
                  startPointerDown(e.clientX, e.clientY, () => e.preventDefault(), e.button)
                }
                onMouseLeave={() => {
                  if (hoveredBoxKey && !activeDragKey) onSetHoveredBoxKey(null);
                }}
                onTouchStart={(e) => {
                  if (e.touches?.[0]) {
                    startPointerDown(e.touches[0].clientX, e.touches[0].clientY, () =>
                      e.preventDefault()
                    );
                  }
                }}
                className="w-full h-full block"
              />
            </div>
          </div>
        </div>

        {/* Subtle Bottom Artboard Status Strip */}
        <div
          onMouseDown={(e) => e.stopPropagation()}
          className="w-full px-4 py-1.5 border-t border-hairline/70 bg-panel/70 flex items-center justify-between gap-3 text-[11px] text-inkMuted bn-text"
        >
          <span className="truncate">
            ডান-ক্লিক ড্র্যাগ বা <strong className="text-inkLight">সরান</strong> দিয়ে আর্টবোর্ড মুভ করুন ·{' '}
            <span className="font-mono">Ctrl + Scroll</span> জুম
          </span>
          <span className="shrink-0 truncate">
            {activeSponsor ? `স্পন্সর: ${activeSponsor.name}` : 'স্পন্সর বন্ধ (ক্লিন নিউজ কার্ড)'}
          </span>
        </div>
      </div>

      {/* SOCIAL PREVIEW STAGE (Facebook, Instagram, YouTube) */}
      {state.previewMode !== 'card' && (
        <div className="flex-1 overflow-y-auto flex flex-col items-center justify-start p-4 sm:p-6 lg:p-8 gap-4">
          {/* 2. FACEBOOK FEED PREVIEW */}
          {state.previewMode === 'facebook' && (
            <div className="w-full max-w-[540px] rounded-2xl bg-[#242526] border border-[#3A3B3C] shadow-2xl overflow-hidden text-[#E4E6EB]">
              <div className="p-3.5 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-full bg-[#09121B] border border-[#00B8FF]/50 flex items-center justify-center font-bold text-xs text-[#00B8FF]">
                    EL
                  </div>
                  <div>
                    <div className="text-sm font-bold flex items-center gap-1 bn-text">
                      এলাকালেন্স • ElakaLens <span className="text-[#1877F2]">✔</span>
                    </div>
                    <div className="text-xs text-[#B0B3B8] bn-text">এইমাত্র • পাবলিক</div>
                  </div>
                </div>
                <span className="text-[#B0B3B8] font-bold">•••</span>
              </div>
              <div className="px-3.5 pb-3 text-sm leading-snug bn-text">
                <div>{cleanHl}</div>
                {cleanSub && <div className="text-[#B0B3B8] text-xs mt-1">{cleanSub}</div>}
                <div className="text-[#60A5FA] text-xs mt-1.5">{tags}</div>
              </div>
              {snapshotUrl && (
                <img src={snapshotUrl} alt="Facebook Preview" className="w-full h-auto block bg-black" />
              )}
              <div className="px-3.5 py-2.5 border-b border-[#3A3B3C] flex justify-between text-xs text-[#B0B3B8] bn-text">
                <span>👍 ❤️ ২.৪ হাজার</span>
                <span>১১৮টি মন্তব্য • ৩৪০টি শেয়ার</span>
              </div>
              <div className="grid grid-cols-3 py-2 text-center text-xs font-semibold text-[#B0B3B8] border-b border-[#3A3B3C] bn-text">
                <span>লাইক</span>
                <span>মন্তব্য</span>
                <span>শেয়ার</span>
              </div>
              <div className="p-3.5 bg-[#1C1D1E] flex items-start gap-2.5">
                <div className="w-8 h-8 rounded-full bg-[#09121B] border border-[#00B8FF]/40 flex items-center justify-center text-xs font-bold text-[#00B8FF] shrink-0">
                  EL
                </div>
                <div className="bg-[#3A3B3C] rounded-2xl px-3.5 py-2 text-xs bn-text">
                  <div className="font-bold text-xs">
                    এলাকালেন্স <span className="text-[11px] text-[#60A5FA] ml-1">লেখক</span>
                  </div>
                  <div className="mt-0.5">বিস্তারিত পড়ুন আমাদের ওয়েবসাইটে 👇</div>
                  <div className="text-[#60A5FA] underline break-all font-mono text-xs mt-0.5">
                    {cleanUrl}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 3. INSTAGRAM FEED PREVIEW */}
          {state.previewMode === 'instagram' && (
            <div className="w-full max-w-[460px] rounded-2xl bg-[#000000] border border-[#262626] shadow-2xl overflow-hidden text-white">
              <div className="px-3.5 py-3 flex items-center justify-between border-b border-[#262626]">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-full p-[2px] bg-gradient-to-tr from-[#F58529] via-[#DD2A7B] to-[#8134AF]">
                    <div className="w-full h-full rounded-full bg-[#09121B] flex items-center justify-center text-xs font-bold text-[#00B8FF]">
                      EL
                    </div>
                  </div>
                  <div>
                    <div className="text-xs font-bold">elakalens_official</div>
                    <div className="text-[11px] text-gray-400">Dhaka, Bangladesh</div>
                  </div>
                </div>
                <span className="text-gray-400">•••</span>
              </div>
              {snapshotUrl && (
                <img src={snapshotUrl} alt="Instagram Preview" className="w-full h-auto block bg-black" />
              )}
              <div className="p-3.5 space-y-2">
                <div className="flex items-center justify-between text-lg">
                  <div className="flex gap-4">
                    <span>♡</span>
                    <span>💬</span>
                    <span>✈</span>
                  </div>
                  <span>🔖</span>
                </div>
                <div className="text-xs font-semibold">1,842 likes</div>
                <div className="text-xs leading-snug bn-text">
                  <span className="font-bold mr-1">elakalens_official</span>
                  <span>
                    {cleanHl} {tags}
                  </span>
                </div>
                <div className="text-[11px] text-gray-400 uppercase">JUST NOW</div>
              </div>
            </div>
          )}

          {/* 4. YOUTUBE COMMUNITY POST PREVIEW */}
          {state.previewMode === 'youtube' && (
            <div className="w-full max-w-[540px] rounded-2xl bg-[#0F0F0F] border border-[#272727] shadow-2xl overflow-hidden text-[#F1F1F1] p-4 space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-[#09121B] border border-[#00B8FF]/50 flex items-center justify-center font-bold text-xs text-[#00B8FF]">
                  EL
                </div>
                <div>
                  <div className="text-sm font-bold flex items-center gap-1.5 bn-text">
                    ElakaLens News <span className="text-xs text-[#AAAAAA] font-normal">• ২ মিনিট আগে</span>
                  </div>
                  <div className="text-xs text-[#AAAAAA]">YouTube Community Post</div>
                </div>
              </div>
              <div className="text-sm leading-relaxed bn-text">
                <div>{cleanHl}</div>
                {cleanSub && <div className="text-[#AAAAAA] text-xs mt-1">{cleanSub}</div>}
                <div className="text-[#3EA6FF] text-xs mt-1.5">
                  {state.footerCta || 'বিস্তারিত কমেন্টে'}: {cleanUrl}
                </div>
              </div>
              <div className="rounded-xl overflow-hidden border border-[#272727]">
                {snapshotUrl && (
                  <img
                    src={snapshotUrl}
                    alt="YouTube Community Preview"
                    className="w-full h-auto block bg-black"
                  />
                )}
              </div>
              <div className="flex items-center gap-5 text-xs text-[#AAAAAA] pt-1">
                <span>👍 ১.৫ হাজার</span>
                <span>👎</span>
                <span>💬 ৯২</span>
              </div>
            </div>
          )}
        </div>
      )}
    </main>
  );
};
