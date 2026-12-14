import React, { useEffect, useRef, useState } from 'react';
import {
  ImagePlus,
  LayoutGrid,
  Maximize,
  Sparkles,
  SplitSquareHorizontal,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  AnnotateTool,
  AnnotationItem,
  BrushStroke,
  createDefaultAdjustments,
  CropState,
  EditorState,
  ShapeAnnotation,
  WorkspaceTab,
} from '../types/editor';
import {
  NormalizedContentRect,
  renderEditorPipelineWithMeta,
} from '../utils/imageEngine';
import { ParsedExifData } from '../utils/exifParser';
import { AnnotateToolStyle } from './panels/AnnotatePanel';
import { uid } from '../utils/fileHelpers';

interface EditorCanvasProps {
  imageEl: HTMLImageElement | null;
  imageName: string;
  exif?: ParsedExifData | null;
  editorState: EditorState;
  activeTab: WorkspaceTab;
  cropPreviewActive: boolean;
  isComparingHold: boolean;
  annotateTool: AnnotateTool;
  annotateStyle: AnnotateToolStyle;
  selectedAnnId: string | null;
  onSelectAnn: (id: string | null) => void;
  onUpdateCrop: (patch: Partial<CropState>, commit?: boolean) => void;
  onAddAnnotation: (item: AnnotationItem) => void;
  onUpdateAnnotation: (id: string, patch: Partial<AnnotationItem>, commit?: boolean) => void;
  onImportSingle: () => void;
  onOpenCollageEmpty: () => void;
  onLoadSamples: () => void;
}

type DragHandle =
  | 'move'
  | 'nw'
  | 'n'
  | 'ne'
  | 'e'
  | 'se'
  | 's'
  | 'sw'
  | 'w';

export const EditorCanvas: React.FC<EditorCanvasProps> = ({
  imageEl,
  imageName,
  exif,
  editorState,
  activeTab,
  cropPreviewActive,
  isComparingHold,
  annotateTool,
  annotateStyle,
  selectedAnnId,
  onSelectAnn,
  onUpdateCrop,
  onAddAnnotation,
  onUpdateAnnotation,
  onImportSingle,
  onOpenCollageEmpty,
  onLoadSamples,
}) => {
  const viewportRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const origCanvasRef = useRef<HTMLCanvasElement>(null);
  const contentRectRef = useRef<NormalizedContentRect>({ x: 0, y: 0, w: 1, h: 1 });
  const splitDragActiveRef = useRef(false);

  const [viewportSize, setViewportSize] = useState({ w: 800, h: 600 });
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [splitCompare, setSplitCompare] = useState(false);
  const [splitPos, setSplitPos] = useState(0.5);
  const [canvasDim, setCanvasDim] = useState({ w: 0, h: 0 });
  const [contentRect, setContentRect] = useState<NormalizedContentRect>({ x: 0, y: 0, w: 1, h: 1 });

  // Draft brush/shape while pointer is dragging
  const [draftAnn, setDraftAnn] = useState<AnnotationItem | null>(null);
  const draftAnnRef = useRef<AnnotationItem | null>(null);

  const dragAnnRef = useRef<{
    mode: 'draw' | 'moveItem' | 'panViewport';
    itemId?: string;
    startNx: number;
    startNy: number;
    origX: number;
    origY: number;
    startClientX: number;
    startClientY: number;
    origPanX: number;
    origPanY: number;
  } | null>(null);

  const cropDragRef = useRef<{
    handle: DragHandle;
    startClientX: number;
    startClientY: number;
    startCrop: CropState;
    boxW: number;
    boxH: number;
  } | null>(null);

  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;
    const obs = new ResizeObserver((entries) => {
      for (const entry of entries) {
        setViewportSize({
          w: Math.max(120, entry.contentRect.width),
          h: Math.max(120, entry.contentRect.height),
        });
      }
    });
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  }, [imageEl]);

  const showCropBox = activeTab === 'crop' && !cropPreviewActive && !isComparingHold && !splitCompare;

  useEffect(() => {
    if (!imageEl || !canvasRef.current) return;

    const previewMax = draftAnn ? 900 : 1200;
    const previewState: EditorState = draftAnn
      ? { ...editorState, annotations: [...editorState.annotations, draftAnn] }
      : editorState;

    const { canvas: rendered, contentRect: nextRect } = renderEditorPipelineWithMeta(
      imageEl,
      previewState,
      {
        applyCrop: !showCropBox,
        maxDim: previewMax,
        applyResize: false,
      }
    );

    contentRectRef.current = nextRect;
    setContentRect(nextRect);

    const target = canvasRef.current;
    target.width = rendered.width;
    target.height = rendered.height;
    target.getContext('2d')!.drawImage(rendered, 0, 0);
    setCanvasDim({ w: rendered.width, h: rendered.height });

    if ((isComparingHold || splitCompare) && origCanvasRef.current) {
      const origState: EditorState = {
        ...editorState,
        adjustments: createDefaultAdjustments(),
        annotations: [],
        watermark: { ...editorState.watermark, enabled: false },
      };
      const orig = renderEditorPipelineWithMeta(imageEl, origState, {
        applyCrop: !showCropBox,
        maxDim: previewMax,
        applyResize: false,
      }).canvas;
      origCanvasRef.current.width = orig.width;
      origCanvasRef.current.height = orig.height;
      origCanvasRef.current.getContext('2d')!.drawImage(orig, 0, 0);
    }
  }, [imageEl, editorState, showCropBox, isComparingHold, splitCompare, draftAnn]);

  if (!imageEl) {
    return (
      <div ref={viewportRef} className="canvas-viewport">
        <div className="empty-stage-card">
          <div className="empty-icon-circle">
            <ImagePlus size={30} />
          </div>
          <div>
            <div style={{ fontSize: 18, fontWeight: 700 }}>开始创作你的作品</div>
            <div style={{ fontSize: 13, color: 'var(--md-sys-color-on-surface-variant)', marginTop: 6, lineHeight: 1.5 }}>
              支持拖拽图片到页面、Ctrl+V 粘贴截图，或在手机端从相册选择照片。所有处理均在本地浏览器完成，保护隐私。
            </div>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, justifyContent: 'center', width: '100%' }}>
            <button type="button" className="md3-btn md3-btn-filled" onClick={onImportSingle}>
              <ImagePlus size={16} />
              <span>上传照片修图</span>
            </button>
            <button type="button" className="md3-btn md3-btn-tonal" onClick={onOpenCollageEmpty}>
              <LayoutGrid size={16} />
              <span>多图拼图</span>
            </button>
          </div>

          <button type="button" className="md3-btn md3-btn-text" onClick={onLoadSamples}>
            <Sparkles size={15} />
            <span>加载内置 4 张高清示例图体验</span>
          </button>
        </div>
      </div>
    );
  }

  const availW = Math.max(80, viewportSize.w - 40);
  const availH = Math.max(80, viewportSize.h - 68);
  const baseW = canvasDim.w || imageEl.naturalWidth || 800;
  const baseH = canvasDim.h || imageEl.naturalHeight || 600;
  const fitScale = Math.min(availW / baseW, availH / baseH);
  const dispW = baseW * fitScale * zoom;
  const dispH = baseH * fitScale * zoom;

  const getNormalizedCoords = (clientX: number, clientY: number) => {
    const el = canvasRef.current;
    if (!el) return { nx: 0.5, ny: 0.5 };
    const rect = el.getBoundingClientRect();
    const rawX = (clientX - rect.left) / rect.width;
    const rawY = (clientY - rect.top) / rect.height;
    const cr = contentRectRef.current;
    return {
      nx: Math.min(1, Math.max(0, (rawX - cr.x) / (cr.w || 1))),
      ny: Math.min(1, Math.max(0, (rawY - cr.y) / (cr.h || 1))),
    };
  };

  // Crop handle drag logic with strict anchor-preserving aspect ratio clamping
  const startCropDrag = (handle: DragHandle, e: React.PointerEvent) => {
    e.stopPropagation();
    e.preventDefault();
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    cropDragRef.current = {
      handle,
      startClientX: e.clientX,
      startClientY: e.clientY,
      startCrop: { ...editorState.crop },
      boxW: dispW,
      boxH: dispH,
    };
  };

  const moveCropDrag = (e: React.PointerEvent) => {
    const d = cropDragRef.current;
    if (!d) return;
    const dx = (e.clientX - d.startClientX) / d.boxW;
    const dy = (e.clientY - d.startClientY) / d.boxH;
    const s = d.startCrop;
    const minSize = 0.08;

    if (d.handle === 'move') {
      const x = Math.min(1 - s.width, Math.max(0, s.x + dx));
      const y = Math.min(1 - s.height, Math.max(0, s.y + dy));
      onUpdateCrop({ x, y });
      return;
    }

    if (!s.aspectRatio) {
      let left = s.x;
      let right = s.x + s.width;
      let top = s.y;
      let bottom = s.y + s.height;

      if (d.handle.includes('w')) left = Math.min(right - minSize, Math.max(0, s.x + dx));
      if (d.handle.includes('e')) right = Math.max(left + minSize, Math.min(1, s.x + s.width + dx));
      if (d.handle.includes('n')) top = Math.min(bottom - minSize, Math.max(0, s.y + dy));
      if (d.handle.includes('s')) bottom = Math.max(top + minSize, Math.min(1, s.y + s.height + dy));

      onUpdateCrop({
        x: left,
        y: top,
        width: right - left,
        height: bottom - top,
      });
      return;
    }

    // Locked aspect ratio in normalized space: normRatio = width / height
    const imgAspect = baseW / baseH;
    const normRatio = s.aspectRatio / imgAspect;
    const sRight = s.x + s.width;
    const sBottom = s.y + s.height;

    const anchorLeft = d.handle.includes('w') ? sRight : s.x;
    const anchorTop = d.handle.includes('n') ? sBottom : s.y;
    const growX = d.handle.includes('w') ? -1 : d.handle.includes('e') ? 1 : 0;
    const growY = d.handle.includes('n') ? -1 : d.handle.includes('s') ? 1 : 0;

    let reqW = s.width + (growX === 1 ? dx : growX === -1 ? -dx : 0);
    let reqH = s.height + (growY === 1 ? dy : growY === -1 ? -dy : 0);

    if (d.handle === 'n' || d.handle === 's') {
      reqW = reqH * normRatio;
    } else if (d.handle === 'e' || d.handle === 'w') {
      reqH = reqW / normRatio;
    } else {
      // Corner: pick larger delta dimension to drive the ratio cleanly
      if (Math.abs(dx) >= Math.abs(dy)) {
        reqH = reqW / normRatio;
      } else {
        reqW = reqH * normRatio;
      }
    }

    const maxWAvail =
      growX === -1 ? anchorLeft : growX === 1 ? 1 - anchorLeft : 1 - s.x;
    const maxHAvail =
      growY === -1 ? anchorTop : growY === 1 ? 1 - anchorTop : 1 - s.y;

    const maxWFromH = maxHAvail * normRatio;
    const maxAllowedW = Math.min(maxWAvail, maxWFromH);
    const minW = Math.max(minSize, minSize * normRatio);

    const finalW = Math.min(maxAllowedW, Math.max(Math.min(minW, maxAllowedW), reqW));
    const finalH = finalW / normRatio;

    let nextX = s.x;
    if (growX === -1) nextX = anchorLeft - finalW;
    else if (growX === 0) nextX = Math.min(1 - finalW, Math.max(0, s.x));

    let nextY = s.y;
    if (growY === -1) nextY = anchorTop - finalH;
    else if (growY === 0) nextY = Math.min(1 - finalH, Math.max(0, s.y));

    onUpdateCrop({
      x: Math.max(0, nextX),
      y: Math.max(0, nextY),
      width: finalW,
      height: finalH,
    });
  };

  const endCropDrag = () => {
    if (cropDragRef.current) {
      cropDragRef.current = null;
      onUpdateCrop({}, true);
    }
  };

  const handleStagePointerDown = (e: React.PointerEvent) => {
    if (showCropBox) return;
    if ((e.target as HTMLElement).closest('.canvas-floating-bar')) return;

    const { nx, ny } = getNormalizedCoords(e.clientX, e.clientY);

    if (activeTab === 'annotate') {
      if (annotateTool === 'select' || annotateTool === 'text' || annotateTool === 'sticker') {
        const hit = [...editorState.annotations].reverse().find((item) => {
          if (item.kind === 'text' || item.kind === 'sticker') {
            return Math.hypot(item.x - nx, item.y - ny) < 0.085;
          }
          return false;
        });
        if (hit && (hit.kind === 'text' || hit.kind === 'sticker')) {
          onSelectAnn(hit.id);
          dragAnnRef.current = {
            mode: 'moveItem',
            itemId: hit.id,
            startNx: nx,
            startNy: ny,
            origX: hit.x,
            origY: hit.y,
            startClientX: e.clientX,
            startClientY: e.clientY,
            origPanX: pan.x,
            origPanY: pan.y,
          };
          (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
          return;
        }
      }

      if (
        annotateTool === 'pen' ||
        annotateTool === 'highlighter' ||
        annotateTool === 'mosaic' ||
        annotateTool === 'blur'
      ) {
        const stroke: BrushStroke = {
          kind: 'brush',
          id: uid('br'),
          mode: annotateTool,
          points: [{ x: nx, y: ny }],
          size: annotateStyle.strokeSize,
          color: annotateStyle.color,
          opacity: annotateStyle.opacity,
        };
        draftAnnRef.current = stroke;
        setDraftAnn(stroke);
        dragAnnRef.current = {
          mode: 'draw',
          startNx: nx,
          startNy: ny,
          origX: nx,
          origY: ny,
          startClientX: e.clientX,
          startClientY: e.clientY,
          origPanX: pan.x,
          origPanY: pan.y,
        };
        (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
        return;
      }

      if (
        annotateTool === 'arrow' ||
        annotateTool === 'rect' ||
        annotateTool === 'ellipse' ||
        annotateTool === 'line' ||
        annotateTool === 'mosaicRect'
      ) {
        const shape: ShapeAnnotation = {
          kind: 'shape',
          id: uid('sh'),
          shape: annotateTool,
          x1: nx,
          y1: ny,
          x2: nx,
          y2: ny,
          color: annotateStyle.color,
          fillColor: 'transparent',
          strokeWidth: annotateStyle.strokeSize * 0.45,
          opacity: annotateStyle.opacity,
        };
        draftAnnRef.current = shape;
        setDraftAnn(shape);
        dragAnnRef.current = {
          mode: 'draw',
          startNx: nx,
          startNy: ny,
          origX: nx,
          origY: ny,
          startClientX: e.clientX,
          startClientY: e.clientY,
          origPanX: pan.x,
          origPanY: pan.y,
        };
        (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
        return;
      }
    }

    if (zoom > 1) {
      dragAnnRef.current = {
        mode: 'panViewport',
        startNx: nx,
        startNy: ny,
        origX: 0,
        origY: 0,
        startClientX: e.clientX,
        startClientY: e.clientY,
        origPanX: pan.x,
        origPanY: pan.y,
      };
      (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    }
  };

  const handleStagePointerMove = (e: React.PointerEvent) => {
    const d = dragAnnRef.current;
    if (!d) return;

    if (d.mode === 'panViewport') {
      setPan({
        x: d.origPanX + (e.clientX - d.startClientX),
        y: d.origPanY + (e.clientY - d.startClientY),
      });
      return;
    }

    const { nx, ny } = getNormalizedCoords(e.clientX, e.clientY);

    if (d.mode === 'moveItem' && d.itemId) {
      onUpdateAnnotation(d.itemId, {
        x: Math.min(1, Math.max(0, d.origX + (nx - d.startNx))),
        y: Math.min(1, Math.max(0, d.origY + (ny - d.startNy))),
      });
      return;
    }

    const curDraft = draftAnnRef.current;
    if (d.mode === 'draw' && curDraft) {
      if (curDraft.kind === 'brush') {
        const updated: BrushStroke = {
          ...curDraft,
          points: [...curDraft.points, { x: nx, y: ny }],
        };
        draftAnnRef.current = updated;
        setDraftAnn(updated);
      } else if (curDraft.kind === 'shape') {
        const updated: ShapeAnnotation = {
          ...curDraft,
          x2: nx,
          y2: ny,
        };
        draftAnnRef.current = updated;
        setDraftAnn(updated);
      }
    }
  };

  const handleStagePointerUp = () => {
    const d = dragAnnRef.current;
    if (!d) return;
    dragAnnRef.current = null;

    if (d.mode === 'moveItem' && d.itemId) {
      onUpdateAnnotation(d.itemId, {}, true);
    } else if (d.mode === 'draw' && draftAnnRef.current) {
      onAddAnnotation(draftAnnRef.current);
      draftAnnRef.current = null;
      setDraftAnn(null);
    }
  };

  const handleWheel = (e: React.WheelEvent) => {
    if (e.ctrlKey || Math.abs(e.deltaY) > 0) {
      const factor = e.deltaY < 0 ? 1.1 : 0.91;
      setZoom((z) => Math.min(4, Math.max(0.25, Number((z * factor).toFixed(2)))));
    }
  };

  const crop = editorState.crop;

  return (
    <div
      ref={viewportRef}
      className="canvas-viewport"
      onWheel={handleWheel}
      onPointerDown={handleStagePointerDown}
      onPointerMove={handleStagePointerMove}
      onPointerUp={handleStagePointerUp}
      onPointerCancel={handleStagePointerUp}
    >
      <div className="canvas-info-pill">
        <span style={{ fontWeight: 600, color: 'var(--md-sys-color-on-surface)' }}>
          {imageName}
        </span>
        <span>
          {imageEl.naturalWidth} × {imageEl.naturalHeight}
        </span>
        {exif && (exif.rawMake || exif.rawModel) && exif.device.displayName && (
          <span
            style={{
              padding: '1px 7px',
              borderRadius: '999px',
              background: 'var(--md-sys-color-secondary-container)',
              color: 'var(--md-sys-color-on-secondary-container)',
              fontWeight: 600,
              fontSize: 11,
            }}
          >
            {exif.device.displayName}
            {exif.device.coBrand ? ` · ${exif.device.coBrand}` : ''}
          </span>
        )}
        {isComparingHold && (
          <span style={{ color: 'var(--md-sys-color-primary)', fontWeight: 700 }}>原图对比中</span>
        )}
      </div>

      <div
        style={{
          position: 'relative',
          width: dispW,
          height: dispH,
          transform: `translate(${pan.x}px, ${pan.y}px)`,
          boxShadow: '0 10px 36px rgba(0, 0, 0, 0.35)',
          flexShrink: 0,
        }}
      >
        <canvas
          ref={canvasRef}
          style={{
            width: '100%',
            height: '100%',
            display: 'block',
          }}
        />

        {(isComparingHold || splitCompare) && (
          <canvas
            ref={origCanvasRef}
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              pointerEvents: 'none',
              clipPath: isComparingHold
                ? 'inset(0 0 0 0)'
                : `inset(0 ${Math.round((1 - splitPos) * 100)}% 0 0)`,
            }}
          />
        )}

        {splitCompare && !isComparingHold && (
          <div
            style={{
              position: 'absolute',
              top: 0,
              bottom: 0,
              left: `${splitPos * 100}%`,
              width: 32,
              transform: 'translateX(-50%)',
              cursor: 'ew-resize',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              zIndex: 12,
              touchAction: 'none',
            }}
            onPointerDown={(e) => {
              e.stopPropagation();
              splitDragActiveRef.current = true;
              (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
            }}
            onPointerMove={(e) => {
              if (!splitDragActiveRef.current) return;
              const rect = canvasRef.current?.getBoundingClientRect();
              if (!rect) return;
              setSplitPos(Math.min(0.98, Math.max(0.02, (e.clientX - rect.left) / rect.width)));
            }}
            onPointerUp={() => {
              splitDragActiveRef.current = false;
            }}
            onPointerCancel={() => {
              splitDragActiveRef.current = false;
            }}
          >
            <div style={{ width: 2, height: '100%', background: '#fff', boxShadow: '0 0 6px rgba(0,0,0,0.6)' }} />
            <div
              style={{
                position: 'absolute',
                width: 28,
                height: 28,
                borderRadius: '50%',
                background: 'var(--md-sys-color-primary)',
                color: 'var(--md-sys-color-on-primary)',
                display: 'grid',
                placeItems: 'center',
                fontSize: 11,
                fontWeight: 700,
                boxShadow: 'var(--md-elevation-2)',
              }}
            >
              ↔
            </div>
          </div>
        )}

        {activeTab === 'annotate' &&
          selectedAnnId &&
          editorState.annotations.map((ann) => {
            if (ann.id !== selectedAnnId || (ann.kind !== 'text' && ann.kind !== 'sticker')) return null;
            const leftPct = (contentRect.x + ann.x * contentRect.w) * 100;
            const topPct = (contentRect.y + ann.y * contentRect.h) * 100;
            return (
              <div
                key={ann.id}
                style={{
                  position: 'absolute',
                  left: `${leftPct}%`,
                  top: `${topPct}%`,
                  width: 34,
                  height: 34,
                  transform: 'translate(-50%, -50%)',
                  border: '2px dashed var(--md-sys-color-primary)',
                  borderRadius: '50%',
                  pointerEvents: 'none',
                }}
              />
            );
          })}

        {showCropBox && (
          <div
            className="crop-overlay-container"
            onPointerMove={moveCropDrag}
            onPointerUp={endCropDrag}
            onPointerCancel={endCropDrag}
          >
            <div
              className="crop-box"
              style={{
                left: `${crop.x * 100}%`,
                top: `${crop.y * 100}%`,
                width: `${crop.width * 100}%`,
                height: `${crop.height * 100}%`,
                borderRadius:
                  crop.shape === 'circle'
                    ? '50%'
                    : crop.shape === 'rounded'
                    ? `${crop.borderRadius}%`
                    : 0,
              }}
              onPointerDown={(e) => startCropDrag('move', e)}
            >
              {crop.gridOverlay === 'thirds' && (
                <>
                  <div style={{ position: 'absolute', left: '33.33%', top: 0, bottom: 0, width: 1, background: 'rgba(255,255,255,0.45)', pointerEvents: 'none' }} />
                  <div style={{ position: 'absolute', left: '66.66%', top: 0, bottom: 0, width: 1, background: 'rgba(255,255,255,0.45)', pointerEvents: 'none' }} />
                  <div style={{ position: 'absolute', top: '33.33%', left: 0, right: 0, height: 1, background: 'rgba(255,255,255,0.45)', pointerEvents: 'none' }} />
                  <div style={{ position: 'absolute', top: '66.66%', left: 0, right: 0, height: 1, background: 'rgba(255,255,255,0.45)', pointerEvents: 'none' }} />
                </>
              )}
              {crop.gridOverlay === 'golden' && (
                <>
                  <div style={{ position: 'absolute', left: '38.2%', top: 0, bottom: 0, width: 1, background: 'rgba(255,215,120,0.55)', pointerEvents: 'none' }} />
                  <div style={{ position: 'absolute', left: '61.8%', top: 0, bottom: 0, width: 1, background: 'rgba(255,215,120,0.55)', pointerEvents: 'none' }} />
                  <div style={{ position: 'absolute', top: '38.2%', left: 0, right: 0, height: 1, background: 'rgba(255,215,120,0.55)', pointerEvents: 'none' }} />
                  <div style={{ position: 'absolute', top: '61.8%', left: 0, right: 0, height: 1, background: 'rgba(255,215,120,0.55)', pointerEvents: 'none' }} />
                </>
              )}
              {crop.gridOverlay === 'diagonal' && (
                <svg viewBox="0 0 100 100" preserveAspectRatio="none" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}>
                  <line x1="0" y1="0" x2="100" y2="100" stroke="rgba(255,255,255,0.45)" strokeWidth="0.6" />
                  <line x1="100" y1="0" x2="0" y2="100" stroke="rgba(255,255,255,0.45)" strokeWidth="0.6" />
                </svg>
              )}

              <div className="crop-handle" style={{ left: '0%', top: '0%', cursor: 'nwse-resize' }} onPointerDown={(e) => startCropDrag('nw', e)} />
              <div className="crop-handle edge-h" style={{ left: '50%', top: '0%', cursor: 'ns-resize' }} onPointerDown={(e) => startCropDrag('n', e)} />
              <div className="crop-handle" style={{ left: '100%', top: '0%', cursor: 'nesw-resize' }} onPointerDown={(e) => startCropDrag('ne', e)} />
              <div className="crop-handle edge-v" style={{ left: '100%', top: '50%', cursor: 'ew-resize' }} onPointerDown={(e) => startCropDrag('e', e)} />
              <div className="crop-handle" style={{ left: '100%', top: '100%', cursor: 'nwse-resize' }} onPointerDown={(e) => startCropDrag('se', e)} />
              <div className="crop-handle edge-h" style={{ left: '50%', top: '100%', cursor: 'ns-resize' }} onPointerDown={(e) => startCropDrag('s', e)} />
              <div className="crop-handle" style={{ left: '0%', top: '100%', cursor: 'nesw-resize' }} onPointerDown={(e) => startCropDrag('sw', e)} />
              <div className="crop-handle edge-v" style={{ left: '0%', top: '50%', cursor: 'ew-resize' }} onPointerDown={(e) => startCropDrag('w', e)} />
            </div>
          </div>
        )}
      </div>

      <div className="canvas-floating-bar">
        <button
          type="button"
          className="md3-icon-btn"
          style={{ width: 32, height: 32, minWidth: 32 }}
          onClick={() => setZoom((z) => Math.max(0.25, Number((z - 0.2).toFixed(2))))}
          title="缩小"
        >
          <ZoomOut size={15} />
        </button>
        <span style={{ fontSize: 12, fontWeight: 600, minWidth: 44, textAlign: 'center' }}>
          {Math.round(zoom * 100)}%
        </span>
        <button
          type="button"
          className="md3-icon-btn"
          style={{ width: 32, height: 32, minWidth: 32 }}
          onClick={() => setZoom((z) => Math.min(4, Number((z + 0.2).toFixed(2))))}
          title="放大"
        >
          <ZoomIn size={15} />
        </button>
        <button
          type="button"
          className="md3-icon-btn"
          style={{ width: 32, height: 32, minWidth: 32 }}
          onClick={() => {
            setZoom(1);
            setPan({ x: 0, y: 0 });
          }}
          title="适应屏幕"
        >
          <Maximize size={15} />
        </button>
        <button
          type="button"
          className={`md3-icon-btn ${splitCompare ? 'active' : ''}`}
          style={{ width: 32, height: 32, minWidth: 32 }}
          onClick={() => setSplitCompare((s) => !s)}
          title="分屏对比原图"
        >
          <SplitSquareHorizontal size={15} />
        </button>
      </div>
    </div>
  );
};
