import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import {
  AdjustmentsState,
  AnnotateTool,
  AnnotationItem,
  CollageImageItem,
  CollageState,
  createDefaultAdjustments,
  createInitialCollageState,
  createInitialEditorState,
  createInitialSlicerState,
  CropState,
  EditorState,
  FrameState,
  ResizeState,
  SlicerState,
  ThemeMode,
  ThemeSeed,
  TransformState,
  UiStyle,
  WatermarkState,
  WorkspaceTab,
} from './types/editor';
import {
  canvasToBlob,
  downloadBlob,
  fileToLoadedImage,
  formatFileSize,
  loadImageElement,
  uid,
} from './utils/fileHelpers';
import { createSampleImages } from './utils/sampleImages';
import { computeHistogram, HistogramData, renderEditorPipeline } from './utils/imageEngine';
import { ParsedExifData } from './utils/exifParser';
import { COLLAGE_LAYOUTS, exportSlicerTiles, renderCollageCanvas } from './utils/collageEngine';
import { createZipFromBlobs } from './utils/zipWriter';
import { TopAppBar } from './components/TopAppBar';
import { BottomNavigationBar, NAV_ITEMS, NavigationRail } from './components/Navigation';
import { EditorCanvas } from './components/EditorCanvas';
import { CollageWorkspace } from './components/CollageWorkspace';
import { SlicerWorkspace } from './components/SlicerWorkspace';
import { CropTransformPanel } from './components/panels/CropTransformPanel';
import { AdjustFilterPanel } from './components/panels/AdjustFilterPanel';
import { AnnotatePanel, AnnotateToolStyle } from './components/panels/AnnotatePanel';
import { FrameResizePanel } from './components/panels/FrameResizePanel';
import { SlicerPanel } from './components/panels/SlicerPanel';
import { CollagePanel } from './components/panels/CollagePanel';
import { ExportDialog, ExportFormat } from './components/ExportDialog';
import { Md3Snackbar } from './components/Md3Controls';

function cloneEditorState(s: EditorState): EditorState {
  return JSON.parse(JSON.stringify(s));
}

export function App() {
  // Theme state
  const [themeMode, setThemeMode] = useState<ThemeMode>(
    () => (localStorage.getItem('lumina-theme-mode') as ThemeMode) || 'dark'
  );
  const [themeSeed, setThemeSeed] = useState<ThemeSeed>(
    () => (localStorage.getItem('lumina-theme-seed') as ThemeSeed) || 'violet'
  );
  const [uiStyle, setUiStyle] = useState<UiStyle>(
    () => (localStorage.getItem('lumina-ui-style') as UiStyle) || 'glass'
  );

  useEffect(() => {
    document.documentElement.setAttribute('data-mode', themeMode);
    document.documentElement.setAttribute('data-seed', themeSeed);
    document.documentElement.setAttribute('data-style', uiStyle);
    localStorage.setItem('lumina-theme-mode', themeMode);
    localStorage.setItem('lumina-theme-seed', themeSeed);
    localStorage.setItem('lumina-ui-style', uiStyle);
  }, [themeMode, themeSeed, uiStyle]);

  // Workspace navigation & mobile sheet state
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('crop');
  const [sheetCollapsed, setSheetCollapsed] = useState(false);
  const [sheetHeightPx, setSheetHeightPx] = useState<number | null>(null);
  const [isDraggingSheet, setIsDraggingSheet] = useState(false);
  const inspectorRef = useRef<HTMLElement>(null);
  const lastExpandedHeightRef = useRef<number | null>(null);
  const sheetDragRef = useRef<{
    startY: number;
    startHeight: number;
    moved: boolean;
    lastHeight: number;
  } | null>(null);

  // Single photo state + pure atomic undo/redo stack (StrictMode-safe)
  const [singleImageEl, setSingleImageEl] = useState<HTMLImageElement | null>(null);
  const [singleImageName, setSingleImageName] = useState('未命名图片');
  const [singleImageExif, setSingleImageExif] = useState<ParsedExifData | null>(null);
  const [previewThumbSrc, setPreviewThumbSrc] = useState<string | null>(null);
  const [editorHistory, setEditorHistory] = useState<{
    past: EditorState[];
    committed: EditorState;
    present: EditorState;
    future: EditorState[];
  }>(() => {
    const init = createInitialEditorState();
    return {
      past: [],
      committed: init,
      present: init,
      future: [],
    };
  });
  const editorState = editorHistory.present;

  const [cropPreviewActive, setCropPreviewActive] = useState(false);
  const [isComparingHold, setIsComparingHold] = useState(false);
  const [histogram, setHistogram] = useState<HistogramData | null>(null);

  // Annotation active tool & style
  const [annotateTool, setAnnotateTool] = useState<AnnotateTool>('pen');
  const [annotateStyle, setAnnotateStyle] = useState<AnnotateToolStyle>({
    color: '#FF3B30',
    strokeSize: 0.025,
    opacity: 1,
    fillColor: 'transparent',
  });
  const [selectedAnnId, setSelectedAnnId] = useState<string | null>(null);

  // Slicer state (independent from Collage)
  const [slicer, setSlicer] = useState<SlicerState>(() => createInitialSlicerState());
  const [customSlicerImg, setCustomSlicerImg] = useState<{ el: HTMLImageElement; name: string } | null>(null);

  // Collage state
  const [collage, setCollage] = useState<CollageState>(() => createInitialCollageState());
  const [collageImageMap, setCollageImageMap] = useState<Record<string, HTMLImageElement>>({});
  const [selectedCollageIdx, setSelectedCollageIdx] = useState<number | null>(null);
  const [swapSourceIdx, setSwapSourceIdx] = useState<number | null>(null);

  // Export modal & snackbar
  const [exportOpen, setExportOpen] = useState(false);
  const [slicerBusy, setSlicerBusy] = useState(false);
  const [snackMsg, setSnackMsg] = useState<string | null>(null);
  const snackTimerRef = useRef<number | null>(null);

  const singleInputRef = useRef<HTMLInputElement>(null);
  const multiInputRef = useRef<HTMLInputElement>(null);
  const slicerInputRef = useRef<HTMLInputElement>(null);

  const notify = useCallback((msg: string) => {
    setSnackMsg(msg);
    if (snackTimerRef.current) window.clearTimeout(snackTimerRef.current);
    snackTimerRef.current = window.setTimeout(() => setSnackMsg(null), 2600);
  }, []);

  const resetHistory = useCallback((initial: EditorState) => {
    const snap = cloneEditorState(initial);
    setEditorHistory({
      past: [],
      committed: snap,
      present: snap,
      future: [],
    });
  }, []);

  const applyEditorChange = useCallback(
    (updater: (prev: EditorState) => EditorState, commit = false) => {
      setEditorHistory((h) => {
        const next = updater(h.present);
        if (!commit) {
          return { ...h, present: next };
        }
        const nextCommitted = cloneEditorState(next);
        return {
          past: [...h.past, cloneEditorState(h.committed)].slice(-30),
          committed: nextCommitted,
          present: nextCommitted,
          future: [],
        };
      });
    },
    []
  );

  const handleUndo = useCallback(() => {
    setEditorHistory((h) => {
      if (h.past.length === 0) return h;
      const previous = cloneEditorState(h.past[h.past.length - 1]);
      return {
        past: h.past.slice(0, -1),
        committed: previous,
        present: previous,
        future: [cloneEditorState(h.present), ...h.future].slice(0, 30),
      };
    });
  }, []);

  const handleRedo = useCallback(() => {
    setEditorHistory((h) => {
      if (h.future.length === 0) return h;
      const next = cloneEditorState(h.future[0]);
      return {
        past: [...h.past, cloneEditorState(h.present)].slice(-30),
        committed: next,
        present: next,
        future: h.future.slice(1),
      };
    });
  }, []);

  // Load single image into editor
  const loadSinglePhoto = useCallback(
    async (src: string, name: string, w: number, h: number, exif: ParsedExifData | null = null) => {
      const el = await loadImageElement(src);
      setSingleImageEl(el);
      setSingleImageName(name);
      setSingleImageExif(exif);
      setPreviewThumbSrc(src);
      const init = createInitialEditorState(w, h);
      if (exif) {
        init.frame = {
          ...init.frame,
          cameraModel: exif.device.displayName,
          cameraCoBrand: exif.device.coBrand || '',
          cameraMeta: exif.formattedParams || init.frame.cameraMeta,
          cameraDate: exif.dateTimeText || '',
          captionSub: exif.dateTimeText
            ? `${exif.dateTimeText} · ${exif.device.displayName}`
            : exif.device.displayName,
        };
      }
      resetHistory(init);
      setCropPreviewActive(false);
      setSelectedAnnId(null);
    },
    [resetHistory]
  );

  // Add images to collage
  const addImagesToCollage = useCallback(
    async (metas: Array<{ src: string; width: number; height: number; name: string }>) => {
      const loadedEntries: Array<{ item: CollageImageItem; el: HTMLImageElement }> = [];
      for (let i = 0; i < metas.length; i++) {
        const m = metas[i];
        const el = await loadImageElement(m.src);
        const item: CollageImageItem = {
          id: uid('col'),
          src: m.src,
          name: m.name,
          naturalWidth: m.width,
          naturalHeight: m.height,
          panX: 0,
          panY: 0,
          zoom: 1,
          rotate90: 0,
          flipH: false,
          flipV: false,
          freeX: 0.25 + ((i % 3) * 0.22),
          freeY: 0.28 + (Math.floor(i / 3) * 0.28),
          freeW: 0.42,
          freeH: 0.42 * (m.height / (m.width || 1)),
          freeRotate: ((i % 2 === 0 ? -1 : 1) * (4 + i * 3)) % 18,
          zIndex: i + 1,
          filter: 'none',
        };
        loadedEntries.push({ item, el });
      }

      setCollageImageMap((prev) => {
        const next = { ...prev };
        loadedEntries.forEach((e) => {
          next[e.item.id] = e.el;
        });
        return next;
      });

      setCollage((prev) => {
        const nextImages = [...prev.images, ...loadedEntries.map((e) => e.item)];
        const count = Math.max(1, Math.min(9, nextImages.length));
        const matchLayout = COLLAGE_LAYOUTS.find((l) => l.count === count);
        return {
          ...prev,
          images: nextImages,
          layoutId: matchLayout ? matchLayout.id : prev.layoutId,
        };
      });
    },
    []
  );

  // Handle sample images
  const handleLoadSamples = useCallback(async () => {
    try {
      const samples = await createSampleImages();
      if (!singleImageEl) {
        await loadSinglePhoto(
          samples[0].src,
          samples[0].name,
          samples[0].width,
          samples[0].height,
          samples[0].exif ?? null
        );
      }
      if (collage.images.length === 0) {
        await addImagesToCollage(samples);
      } else if (activeTab === 'collage') {
        await addImagesToCollage(samples);
      } else {
        await loadSinglePhoto(
          samples[0].src,
          samples[0].name,
          samples[0].width,
          samples[0].height,
          samples[0].exif ?? null
        );
      }
      notify('已加载 4 张高清示例图');
    } catch {
      notify('加载示例图失败');
    }
  }, [singleImageEl, collage.images.length, activeTab, loadSinglePhoto, addImagesToCollage, notify]);

  // File input change
  const handleFilesSelected = async (
    files: FileList | null,
    target: 'single' | 'multi' | 'slicer' | 'auto'
  ) => {
    if (!files || files.length === 0) return;
    try {
      const imgFiles = Array.from(files).filter(
        (f) => f.type.startsWith('image/') || /\.(jpe?g|png|webp|heic|heif|tiff?)$/i.test(f.name)
      );
      if (imgFiles.length === 0) {
        notify('请选择图片文件');
        return;
      }
      const loaded = await Promise.all(imgFiles.map(fileToLoadedImage));
      if (target === 'multi' || (target === 'auto' && (activeTab === 'collage' || loaded.length > 1))) {
        await addImagesToCollage(loaded);
        if (activeTab !== 'collage') setActiveTab('collage');
        notify(`已添加 ${loaded.length} 张图片到拼图`);
      } else if (target === 'slicer' || (target === 'auto' && activeTab === 'slicer')) {
        const first = loaded[0];
        const el = await loadImageElement(first.src);
        if (!singleImageEl) {
          await loadSinglePhoto(first.src, first.name, first.width, first.height, first.exif ?? null);
          setCustomSlicerImg(null);
        } else {
          setCustomSlicerImg({ el, name: first.name });
        }
        notify(`已载入切图图片：${first.name}`);
      } else {
        const first = loaded[0];
        await loadSinglePhoto(first.src, first.name, first.width, first.height, first.exif ?? null);
        setCustomSlicerImg(null);
        if (activeTab === 'collage') setActiveTab('crop');
        if (first.exif && first.exif.rawModel) {
          notify(`已载入并识别 EXIF：${first.exif.rawModel} → ${first.exif.device.displayName}`);
        } else {
          notify(`已载入：${first.name}`);
        }
      }
    } catch {
      notify('读取图片失败，请检查文件格式');
    }
  };

  // Global Drag & Drop + Paste + Keyboard Shortcuts
  useEffect(() => {
    const onDragOver = (e: DragEvent) => {
      e.preventDefault();
    };
    const onDrop = (e: DragEvent) => {
      e.preventDefault();
      if (e.dataTransfer?.files?.length) {
        handleFilesSelected(e.dataTransfer.files, 'auto');
      }
    };
    const onPaste = (e: ClipboardEvent) => {
      const items = e.clipboardData?.items;
      if (!items) return;
      const files: File[] = [];
      for (let i = 0; i < items.length; i++) {
        if (items[i].type.startsWith('image/')) {
          const f = items[i].getAsFile();
          if (f) files.push(f);
        }
      }
      if (files.length > 0) {
        const dt = new DataTransfer();
        files.forEach((f) => dt.items.add(f));
        handleFilesSelected(dt.files, 'auto');
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.tagName === 'INPUT') return;
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) handleRedo();
        else handleUndo();
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') {
        e.preventDefault();
        handleRedo();
      }
    };

    window.addEventListener('dragover', onDragOver);
    window.addEventListener('drop', onDrop);
    window.addEventListener('paste', onPaste);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('dragover', onDragOver);
      window.removeEventListener('drop', onDrop);
      window.removeEventListener('paste', onPaste);
      window.removeEventListener('keydown', onKeyDown);
    };
  });

  // Update Histogram when Adjust tab is open
  useEffect(() => {
    if (activeTab !== 'adjust' || !singleImageEl) return;
    const timer = setTimeout(() => {
      const c = renderEditorPipeline(singleImageEl, editorState, {
        applyCrop: true,
        maxDim: 320,
      });
      setHistogram(computeHistogram(c));
    }, 80);
    return () => clearTimeout(timer);
  }, [activeTab, singleImageEl, editorState]);

  // Compute current cropped dims
  const getCroppedDimensions = () => {
    if (!singleImageEl) return { w: 0, h: 0 };
    const swap = editorState.transform.rotate90 === 90 || editorState.transform.rotate90 === 270;
    const bw = swap ? singleImageEl.naturalHeight : singleImageEl.naturalWidth;
    const bh = swap ? singleImageEl.naturalWidth : singleImageEl.naturalHeight;
    return {
      w: Math.max(1, Math.round(editorState.crop.width * bw)),
      h: Math.max(1, Math.round(editorState.crop.height * bh)),
    };
  };
  const croppedDims = getCroppedDimensions();

  // Send single edited photo into collage
  const handleSendEditorToCollage = async () => {
    if (!singleImageEl) return;
    const c = renderEditorPipeline(singleImageEl, editorState, {
      applyCrop: true,
      applyResize: false,
    });
    const blob = await canvasToBlob(c, 'image/png', 1);
    const src = URL.createObjectURL(blob);
    await addImagesToCollage([{ src, width: c.width, height: c.height, name: `精修-${singleImageName}` }]);
    setActiveTab('collage');
    notify('已将当前精修图添加到拼图');
  };

  // Active Slicer image source (memoized so edited result only renders when on slicer tab)
  const slicerSource = useMemo<{
    el: HTMLImageElement | HTMLCanvasElement | null;
    name: string;
  }>(() => {
    if (customSlicerImg) {
      return { el: customSlicerImg.el, name: customSlicerImg.name };
    }
    if (!singleImageEl) {
      return { el: null, name: '未选择图片' };
    }
    if (activeTab === 'slicer' && slicer.useEditedResult) {
      const editedCanvas = renderEditorPipeline(singleImageEl, editorState, {
        applyCrop: true,
        applyResize: true,
      });
      return { el: editedCanvas, name: `${singleImageName} (精修)` };
    }
    return { el: singleImageEl, name: singleImageName };
  }, [customSlicerImg, singleImageEl, singleImageName, activeTab, slicer.useEditedResult, editorState]);

  // Download slicer tiles individually
  const handleDownloadSlices = async () => {
    const srcEl = slicerSource.el;
    if (!srcEl) return;
    setSlicerBusy(true);
    try {
      const tiles = await exportSlicerTiles(srcEl, slicer);
      for (let i = 0; i < tiles.length; i++) {
        setTimeout(() => {
          downloadBlob(tiles[i].blob, tiles[i].filename);
        }, i * 180);
      }
      notify(`正在依次下载 ${tiles.length} 张宫格切片`);
    } finally {
      setSlicerBusy(false);
    }
  };

  // Download slicer tiles packed in a single ZIP archive
  const handleDownloadSlicesZip = async (
    formatOverride?: ExportFormat,
    qualityOverride?: number,
    baseNameOverride?: string
  ) => {
    const srcEl = slicerSource.el;
    if (!srcEl) {
      notify('请先加载或上传一张图片');
      return;
    }
    setSlicerBusy(true);
    try {
      const tiles = await exportSlicerTiles(srcEl, slicer, formatOverride, qualityOverride);
      const zipBlob = await createZipFromBlobs(
        tiles.map((t) => ({ name: t.filename, blob: t.blob }))
      );
      const cleanBase =
        baseNameOverride ||
        slicerSource.name.replace(/\s*\(精修\)$/, '').replace(/\.[^.]+$/, '') ||
        'lumina-slices';
      downloadBlob(zipBlob, `${cleanBase}_${slicer.rows}x${slicer.cols}.zip`);
      notify(`已打包导出 ${tiles.length} 张切片到 ZIP (${formatFileSize(zipBlob.size)})`);
    } catch (e) {
      notify(e instanceof Error ? e.message : 'ZIP 打包导出失败');
    } finally {
      setSlicerBusy(false);
    }
  };

  // Export canvas builder
  const buildExportCanvas = useCallback(
    (scale: number): HTMLCanvasElement | null => {
      if (activeTab === 'collage') {
        if (collage.images.length === 0) return null;
        return renderCollageCanvas(collage, collageImageMap, {
          maxDim: Math.round(collage.outputSize * scale),
          selectedIndex: null,
        }).canvas;
      }
      const sourceForExport =
        activeTab === 'slicer' && customSlicerImg ? customSlicerImg.el : singleImageEl;
      if (!sourceForExport) return null;

      let base: HTMLCanvasElement;
      if (activeTab === 'slicer' && (customSlicerImg || !slicer.useEditedResult)) {
        base = document.createElement('canvas');
        base.width = sourceForExport.naturalWidth || sourceForExport.width;
        base.height = sourceForExport.naturalHeight || sourceForExport.height;
        base.getContext('2d')!.drawImage(sourceForExport, 0, 0);
      } else {
        base = renderEditorPipeline(sourceForExport, editorState, {
          applyCrop: true,
          applyResize: true,
        });
      }

      if (scale === 1) return base;
      const scaled = document.createElement('canvas');
      scaled.width = Math.max(1, Math.round(base.width * scale));
      scaled.height = Math.max(1, Math.round(base.height * scale));
      const ctx = scaled.getContext('2d')!;
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(base, 0, 0, scaled.width, scaled.height);
      return scaled;
    },
    [activeTab, collage, collageImageMap, singleImageEl, customSlicerImg, slicer.useEditedResult, editorState]
  );

  const activeNavMeta = NAV_ITEMS.find((n) => n.id === activeTab);

  return (
    <div className="app-shell">
      {/* Hidden File Inputs */}
      <input
        ref={singleInputRef}
        type="file"
        accept="image/*"
        style={{ display: 'none' }}
        onChange={(e) => {
          handleFilesSelected(e.target.files, 'single');
          e.target.value = '';
        }}
      />
      <input
        ref={multiInputRef}
        type="file"
        accept="image/*"
        multiple
        style={{ display: 'none' }}
        onChange={(e) => {
          handleFilesSelected(e.target.files, 'multi');
          e.target.value = '';
        }}
      />
      <input
        ref={slicerInputRef}
        type="file"
        accept="image/*"
        style={{ display: 'none' }}
        onChange={(e) => {
          handleFilesSelected(e.target.files, 'slicer');
          e.target.value = '';
        }}
      />

      <TopAppBar
        activeTab={activeTab}
        hasSingleImage={Boolean(singleImageEl)}
        canUndo={editorHistory.past.length > 0}
        canRedo={editorHistory.future.length > 0}
        isComparing={isComparingHold}
        themeMode={themeMode}
        themeSeed={themeSeed}
        uiStyle={uiStyle}
        onUndo={handleUndo}
        onRedo={handleRedo}
        onCompareStart={() => setIsComparingHold(true)}
        onCompareEnd={() => setIsComparingHold(false)}
        onToggleThemeMode={() => setThemeMode((m) => (m === 'dark' ? 'light' : 'dark'))}
        onSelectSeed={setThemeSeed}
        onSelectStyle={setUiStyle}
        onImportClick={() => {
          if (activeTab === 'collage') multiInputRef.current?.click();
          else if (activeTab === 'slicer') slicerInputRef.current?.click();
          else singleInputRef.current?.click();
        }}
        onLoadSamples={handleLoadSamples}
        onOpenExport={() => setExportOpen(true)}
      />

      <div className="workspace-body">
        <NavigationRail
          activeTab={activeTab}
          onChange={(t) => {
            setActiveTab(t);
            setSheetCollapsed(false);
          }}
        />

        <main className="canvas-stage">
          {activeTab === 'collage' ? (
            <CollageWorkspace
              collage={collage}
              imageMap={collageImageMap}
              selectedIndex={selectedCollageIdx}
              swapSourceIndex={swapSourceIdx}
              onSelectIndex={setSelectedCollageIdx}
              onCompleteSwap={(targetIdx) => {
                if (swapSourceIdx === null) return;
                setCollage((prev) => {
                  const arr = [...prev.images];
                  const tmp = arr[swapSourceIdx];
                  arr[swapSourceIdx] = arr[targetIdx];
                  arr[targetIdx] = tmp;
                  return { ...prev, images: arr };
                });
                setSelectedCollageIdx(targetIdx);
                setSwapSourceIdx(null);
                notify('已交换图片位置');
              }}
              onUpdateImageAt={(idx, patch) =>
                setCollage((prev) => ({
                  ...prev,
                  images: prev.images.map((item, i) => (i === idx ? { ...item, ...patch } : item)),
                }))
              }
              onAddFilesClick={() => multiInputRef.current?.click()}
              onLoadSamples={handleLoadSamples}
            />
          ) : activeTab === 'slicer' ? (
            <SlicerWorkspace
              sourceEl={slicerSource.el}
              sourceName={slicerSource.name}
              slicer={slicer}
              onUpdateSplits={(axis, nextSplits) =>
                setSlicer((prev) => ({
                  ...prev,
                  ...(axis === 'row' ? { rowSplits: nextSplits } : { colSplits: nextSplits }),
                }))
              }
              onRemoveSplit={(axis, splitIdx) =>
                setSlicer((prev) => {
                  if (axis === 'row') {
                    if (prev.rows <= 1) return prev;
                    return {
                      ...prev,
                      rows: prev.rows - 1,
                      rowSplits: prev.rowSplits.filter((_, i) => i !== splitIdx),
                    };
                  } else {
                    if (prev.cols <= 1) return prev;
                    return {
                      ...prev,
                      cols: prev.cols - 1,
                      colSplits: prev.colSplits.filter((_, i) => i !== splitIdx),
                    };
                  }
                })
              }
              onImportClick={() => slicerInputRef.current?.click()}
              onLoadSamples={handleLoadSamples}
            />
          ) : (
            <EditorCanvas
              imageEl={singleImageEl}
              imageName={singleImageName}
              exif={singleImageExif}
              editorState={editorState}
              activeTab={activeTab}
              cropPreviewActive={cropPreviewActive}
              isComparingHold={isComparingHold}
              annotateTool={annotateTool}
              annotateStyle={annotateStyle}
              selectedAnnId={selectedAnnId}
              onSelectAnn={setSelectedAnnId}
              onUpdateCrop={(patch: Partial<CropState>, commit?: boolean) =>
                applyEditorChange((prev) => ({ ...prev, crop: { ...prev.crop, ...patch } }), commit)
              }
              onAddAnnotation={(item: AnnotationItem) => {
                applyEditorChange(
                  (prev) => ({ ...prev, annotations: [...prev.annotations, item] }),
                  true
                );
                if (item.kind === 'text' || item.kind === 'sticker') {
                  setSelectedAnnId(item.id);
                }
              }}
              onUpdateAnnotation={(id, patch, commit) =>
                applyEditorChange(
                  (prev) => ({
                    ...prev,
                    annotations: prev.annotations.map((a) =>
                      a.id === id ? ({ ...a, ...patch } as AnnotationItem) : a
                    ),
                  }),
                  commit
                )
              }
              onImportSingle={() => singleInputRef.current?.click()}
              onOpenCollageEmpty={() => setActiveTab('collage')}
              onLoadSamples={handleLoadSamples}
            />
          )}
        </main>

        {/* Adaptive Inspector Panel (Desktop Right Rail / Mobile Bottom Sheet) */}
        <aside
          ref={inspectorRef}
          className={`inspector-panel ${sheetCollapsed ? 'collapsed' : ''} ${
            isDraggingSheet ? 'dragging' : ''
          }`}
          style={
            sheetHeightPx !== null && !sheetCollapsed
              ? ({ '--mobile-sheet-height': `${sheetHeightPx}px` } as React.CSSProperties)
              : undefined
          }
        >
          <div
            className="inspector-header"
            onPointerDown={(e) => {
              const panel = inspectorRef.current;
              if (!panel) return;
              const startHeight = panel.getBoundingClientRect().height;
              sheetDragRef.current = {
                startY: e.clientY,
                startHeight,
                moved: false,
                lastHeight: startHeight,
              };
              setIsDraggingSheet(true);
              (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
            }}
            onPointerMove={(e) => {
              const d = sheetDragRef.current;
              if (!d) return;
              const deltaY = d.startY - e.clientY;
              if (Math.abs(deltaY) > 4) {
                d.moved = true;
              }
              if (!d.moved) return;
              const maxH = Math.round(window.innerHeight * 0.78);
              const nextH = Math.min(maxH, Math.max(44, Math.round(d.startHeight + deltaY)));
              d.lastHeight = nextH;
              setSheetHeightPx(nextH);
              setSheetCollapsed(nextH <= 54);
              if (nextH > 80) {
                lastExpandedHeightRef.current = nextH;
              }
            }}
            onPointerUp={() => {
              const d = sheetDragRef.current;
              if (!d) return;
              sheetDragRef.current = null;
              setIsDraggingSheet(false);
              if (!d.moved) {
                setSheetCollapsed((prev) => {
                  const nextCollapsed = !prev;
                  if (!nextCollapsed && lastExpandedHeightRef.current) {
                    setSheetHeightPx(lastExpandedHeightRef.current);
                  }
                  return nextCollapsed;
                });
              } else if (d.lastHeight <= 64) {
                setSheetCollapsed(true);
                setSheetHeightPx(lastExpandedHeightRef.current);
              }
            }}
            onPointerCancel={() => {
              sheetDragRef.current = null;
              setIsDraggingSheet(false);
            }}
          >
            <span style={{ fontSize: 13, fontWeight: 700 }}>{activeNavMeta?.label}</span>
            <div className="inspector-handle" />
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 12, color: 'var(--md-sys-color-primary)' }}>
              {sheetCollapsed ? (
                <>
                  <span>展开</span>
                  <ChevronUp size={16} />
                </>
              ) : (
                <>
                  <span>收起</span>
                  <ChevronDown size={16} />
                </>
              )}
            </span>
          </div>

          <div className="inspector-scroll">
            {activeTab === 'crop' && (
              <CropTransformPanel
                crop={editorState.crop}
                transform={editorState.transform}
                sourceWidth={singleImageEl?.naturalWidth || 1200}
                sourceHeight={singleImageEl?.naturalHeight || 900}
                cropPreviewActive={cropPreviewActive}
                onToggleCropPreview={() => setCropPreviewActive((p) => !p)}
                onUpdateCrop={(patch, commit) =>
                  applyEditorChange((prev) => ({ ...prev, crop: { ...prev.crop, ...patch } }), commit)
                }
                onUpdateTransform={(patch: Partial<TransformState>, commit) =>
                  applyEditorChange((prev) => {
                    const nextTransform = { ...prev.transform, ...patch };
                    let nextCrop = prev.crop;
                    if (
                      patch.rotate90 !== undefined &&
                      prev.crop.aspectRatio &&
                      singleImageEl
                    ) {
                      const swap = nextTransform.rotate90 === 90 || nextTransform.rotate90 === 270;
                      const ew = swap ? singleImageEl.naturalHeight : singleImageEl.naturalWidth;
                      const eh = swap ? singleImageEl.naturalWidth : singleImageEl.naturalHeight;
                      const normRatio = prev.crop.aspectRatio / (ew / eh);
                      const nw = normRatio > 1 ? 1 : normRatio;
                      const nh = normRatio > 1 ? 1 / normRatio : 1;
                      nextCrop = {
                        ...prev.crop,
                        width: nw,
                        height: nh,
                        x: (1 - nw) / 2,
                        y: (1 - nh) / 2,
                      };
                    }
                    return { ...prev, transform: nextTransform, crop: nextCrop };
                  }, commit)
                }
                onResetAll={() => {
                  if (!singleImageEl) return;
                  const reset = createInitialEditorState(
                    singleImageEl.naturalWidth,
                    singleImageEl.naturalHeight
                  );
                  applyEditorChange(() => reset, true);
                  setCropPreviewActive(false);
                  setSelectedAnnId(null);
                  notify('已重置全部编辑');
                }}
              />
            )}

            {activeTab === 'adjust' && (
              <AdjustFilterPanel
                adjustments={editorState.adjustments}
                histogram={histogram}
                previewThumbSrc={previewThumbSrc}
                onUpdate={(patch: Partial<AdjustmentsState>, commit) =>
                  applyEditorChange(
                    (prev) => ({ ...prev, adjustments: { ...prev.adjustments, ...patch } }),
                    commit
                  )
                }
                onAutoEnhance={() => {
                  applyEditorChange(
                    (prev) => ({
                      ...prev,
                      adjustments: {
                        ...prev.adjustments,
                        contrast: 14,
                        highlights: -12,
                        shadows: 14,
                        vibrance: 18,
                        sharpen: 18,
                      },
                    }),
                    true
                  );
                  notify('已应用智能一键增强');
                }}
                onReset={() => {
                  applyEditorChange((prev) => ({ ...prev, adjustments: createDefaultAdjustments() }), true);
                  notify('已重置调色与滤镜');
                }}
              />
            )}

            {activeTab === 'annotate' && (
              <AnnotatePanel
                tool={annotateTool}
                toolStyle={annotateStyle}
                annotations={editorState.annotations}
                selectedId={selectedAnnId}
                watermark={editorState.watermark}
                onChangeTool={setAnnotateTool}
                onChangeStyle={(patch) => setAnnotateStyle((s) => ({ ...s, ...patch }))}
                onAddText={(text) => {
                  const id = uid('txt');
                  applyEditorChange(
                    (prev) => ({
                      ...prev,
                      annotations: [
                        ...prev.annotations,
                        {
                          kind: 'text',
                          id,
                          text,
                          x: 0.5,
                          y: 0.5,
                          fontSize: 0.068,
                          color: '#FFFFFF',
                          strokeColor: '#141218',
                          strokeWidth: 2,
                          bgColor: 'rgba(20,18,24,0.65)',
                          bold: true,
                          italic: false,
                          rotation: 0,
                          opacity: 1,
                        },
                      ],
                    }),
                    true
                  );
                  setSelectedAnnId(id);
                  setAnnotateTool('select');
                }}
                onAddSticker={(emoji) => {
                  const id = uid('stk');
                  applyEditorChange(
                    (prev) => ({
                      ...prev,
                      annotations: [
                        ...prev.annotations,
                        { kind: 'sticker', id, emoji, x: 0.5, y: 0.5, size: 0.14, rotation: 0 },
                      ],
                    }),
                    true
                  );
                  setSelectedAnnId(id);
                  setAnnotateTool('select');
                }}
                onUpdateAnnotation={(id, patch, commit) =>
                  applyEditorChange(
                    (prev) => ({
                      ...prev,
                      annotations: prev.annotations.map((a) =>
                        a.id === id ? ({ ...a, ...patch } as AnnotationItem) : a
                      ),
                    }),
                    commit
                  )
                }
                onSelectAnnotation={(id) => {
                  setSelectedAnnId(id);
                  setAnnotateTool('select');
                }}
                onDeleteAnnotation={(id) => {
                  applyEditorChange(
                    (prev) => ({
                      ...prev,
                      annotations: prev.annotations.filter((a) => a.id !== id),
                    }),
                    true
                  );
                  if (selectedAnnId === id) setSelectedAnnId(null);
                }}
                onClearAnnotations={() => {
                  applyEditorChange((prev) => ({ ...prev, annotations: [] }), true);
                  setSelectedAnnId(null);
                }}
                onUpdateWatermark={(patch: Partial<WatermarkState>, commit) =>
                  applyEditorChange(
                    (prev) => ({ ...prev, watermark: { ...prev.watermark, ...patch } }),
                    commit
                  )
                }
              />
            )}

            {activeTab === 'frame' && (
              <FrameResizePanel
                frame={editorState.frame}
                resize={editorState.resize}
                exif={singleImageExif}
                croppedWidth={croppedDims.w}
                croppedHeight={croppedDims.h}
                onUpdateFrame={(patch: Partial<FrameState>, commit) =>
                  applyEditorChange((prev) => ({ ...prev, frame: { ...prev.frame, ...patch } }), commit)
                }
                onUpdateResize={(patch: Partial<ResizeState>) =>
                  applyEditorChange((prev) => ({ ...prev, resize: { ...prev.resize, ...patch } }), false)
                }
              />
            )}

            {activeTab === 'slicer' && (
              <SlicerPanel
                slicer={slicer}
                hasSingleImage={Boolean(singleImageEl)}
                hasCustomSlicerImage={Boolean(customSlicerImg)}
                hasActiveSource={Boolean(slicerSource.el)}
                slicerBusy={slicerBusy}
                onUpdateSlicer={(patch) => setSlicer((prev) => ({ ...prev, ...patch }))}
                onImportForSlicer={() => slicerInputRef.current?.click()}
                onUseEditorPhoto={() => setCustomSlicerImg(null)}
                onLoadSamples={handleLoadSamples}
                onDownloadSlicesZip={() => handleDownloadSlicesZip()}
                onDownloadSlices={handleDownloadSlices}
              />
            )}

            {activeTab === 'collage' && (
              <CollagePanel
                collage={collage}
                selectedIndex={selectedCollageIdx}
                swapSourceIndex={swapSourceIdx}
                hasSingleEditorImage={Boolean(singleImageEl)}
                onUpdateCollage={(patch) => setCollage((prev) => ({ ...prev, ...patch }))}
                onUpdateImageAt={(idx, patch) =>
                  setCollage((prev) => ({
                    ...prev,
                    images: prev.images.map((item, i) => (i === idx ? { ...item, ...patch } : item)),
                  }))
                }
                onRemoveImageAt={(idx) => {
                  setCollage((prev) => ({
                    ...prev,
                    images: prev.images.filter((_, i) => i !== idx),
                  }));
                  setSelectedCollageIdx(null);
                  setSwapSourceIdx(null);
                }}
                onSelectIndex={setSelectedCollageIdx}
                onStartSwap={(idx) => setSwapSourceIdx((cur) => (cur === idx ? null : idx))}
                onAddFilesClick={() => multiInputRef.current?.click()}
                onImportCurrentEditorImage={handleSendEditorToCollage}
                onLoadSamples={handleLoadSamples}
              />
            )}
          </div>
        </aside>
      </div>

      <BottomNavigationBar
        activeTab={activeTab}
        onChange={(t) => {
          setActiveTab(t);
          setSheetCollapsed(false);
          if (lastExpandedHeightRef.current) {
            setSheetHeightPx(lastExpandedHeightRef.current);
          }
        }}
      />

      <ExportDialog
        open={exportOpen}
        isCollage={activeTab === 'collage'}
        isSlicerMode={activeTab === 'slicer'}
        sliceCount={slicer.rows * slicer.cols}
        preferPng={
          activeTab === 'collage'
            ? collage.bgType === 'transparent'
            : activeTab === 'slicer'
            ? true
            : editorState.crop.shape !== 'rect'
        }
        defaultFilename={
          activeTab === 'collage'
            ? `lumina-collage-${collage.mode}`
            : activeTab === 'slicer'
            ? `lumina-slices-${slicer.rows}x${slicer.cols}`
            : `lumina-${singleImageName.replace(/\.[^.]+$/, '')}`
        }
        buildCanvas={buildExportCanvas}
        onDownloadSlicesZip={handleDownloadSlicesZip}
        onSendToCollage={singleImageEl ? handleSendEditorToCollage : undefined}
        onNotify={notify}
        onClose={() => setExportOpen(false)}
      />

      <Md3Snackbar message={snackMsg} />
    </div>
  );
}

export default App;
