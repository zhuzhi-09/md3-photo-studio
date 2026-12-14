export type WorkspaceTab = 'crop' | 'adjust' | 'annotate' | 'frame' | 'slicer' | 'collage';

export type ThemeMode = 'light' | 'dark';
export type ThemeSeed = 'violet' | 'teal' | 'terracotta' | 'blue' | 'rose';
export type UiStyle = 'glass' | 'md3';

export type CropShape = 'rect' | 'rounded' | 'circle';
export type GridOverlayType = 'thirds' | 'golden' | 'diagonal' | 'none';

export interface CropState {
  x: number; // 0..1 normalized
  y: number; // 0..1 normalized
  width: number; // 0..1 normalized
  height: number; // 0..1 normalized
  aspectRatio: number | null;
  aspectPreset: string;
  shape: CropShape;
  borderRadius: number; // 0..50 (%)
  gridOverlay: GridOverlayType;
}

export interface TransformState {
  rotate90: 0 | 90 | 180 | 270;
  straighten: number; // -45..45 degrees
  autoScaleStraighten: boolean;
  flipH: boolean;
  flipV: boolean;
  skewX: number; // -30..30 degrees
  skewY: number; // -30..30 degrees
}

export type HslColorKey =
  | 'red'
  | 'orange'
  | 'yellow'
  | 'green'
  | 'aqua'
  | 'blue'
  | 'purple'
  | 'magenta';

export interface HslChannelAdjustment {
  h: number; // -100..100
  s: number; // -100..100
  l: number; // -100..100
}

export type HslState = Record<HslColorKey, HslChannelAdjustment>;

export type CurveChannelKey = 'rgb' | 'r' | 'g' | 'b';

export interface CurvePoint {
  x: number; // 0..1
  y: number; // 0..1
}

export type ToneCurvesState = Record<CurveChannelKey, CurvePoint[]>;

export interface SplitToningState {
  highlightHue: number; // 0..360
  highlightSat: number; // 0..100
  shadowHue: number; // 0..360
  shadowSat: number; // 0..100
  balance: number; // -100..100
}

export interface AdjustmentsState {
  filterPreset: string;
  filterIntensity: number; // 0..100
  brightness: number; // -100..100
  contrast: number; // -100..100
  saturation: number; // -100..100
  vibrance: number; // -100..100
  exposure: number; // -100..100
  highlights: number; // -100..100
  shadows: number; // -100..100
  whites: number; // -100..100
  blacks: number; // -100..100
  warmth: number; // -100..100
  tint: number; // -100..100 (green <-> magenta)
  hue: number; // -180..180
  dehaze: number; // -100..100
  fade: number; // 0..100
  vignette: number; // 0..100
  blur: number; // 0..20
  sharpen: number; // 0..100
  grain: number; // 0..100
  hsl: HslState;
  curves: ToneCurvesState;
  splitToning: SplitToningState;
}

export type AnnotateTool =
  | 'select'
  | 'text'
  | 'pen'
  | 'highlighter'
  | 'mosaic'
  | 'blur'
  | 'arrow'
  | 'rect'
  | 'ellipse'
  | 'line'
  | 'mosaicRect'
  | 'sticker';

export interface TextAnnotation {
  kind: 'text';
  id: string;
  text: string;
  x: number; // normalized 0..1
  y: number; // normalized 0..1
  fontSize: number; // relative to min(w,h), e.g. 0.06
  color: string;
  strokeColor: string;
  strokeWidth: number;
  bgColor: string;
  bold: boolean;
  italic: boolean;
  rotation: number;
  opacity: number;
}

export interface BrushStroke {
  kind: 'brush';
  id: string;
  mode: 'pen' | 'highlighter' | 'mosaic' | 'blur';
  points: Array<{ x: number; y: number }>;
  size: number; // relative 0.005..0.12
  color: string;
  opacity: number;
}

export interface ShapeAnnotation {
  kind: 'shape';
  id: string;
  shape: 'arrow' | 'rect' | 'ellipse' | 'line' | 'mosaicRect';
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  color: string;
  fillColor: string;
  strokeWidth: number; // relative
  opacity: number;
}

export interface StickerAnnotation {
  kind: 'sticker';
  id: string;
  emoji: string;
  x: number;
  y: number;
  size: number; // relative
  rotation: number;
}

export type AnnotationItem =
  | TextAnnotation
  | BrushStroke
  | ShapeAnnotation
  | StickerAnnotation;

export interface WatermarkState {
  enabled: boolean;
  mode: 'tiled' | 'corner';
  text: string;
  color: string;
  opacity: number; // 0.05..1
  fontSize: number; // 12..48 (relative scale)
  angle: number; // -60..60
  spacing: number; // 1..4
}

export type FrameType = 'none' | 'solid' | 'polaroid' | 'camera' | 'blurPad';

export interface FrameState {
  type: FrameType;
  color: string;
  padding: number; // 0..20 (%)
  radius: number; // 0..12 (%)
  targetAspect: number | null;
  captionTitle: string;
  captionSub: string;
  cameraModel: string;
  cameraCoBrand: string;
  cameraMeta: string;
  cameraDate: string;
}

export interface ResizeState {
  enabled: boolean;
  width: number;
  height: number;
  lockAspect: boolean;
}

export interface EditorState {
  crop: CropState;
  transform: TransformState;
  adjustments: AdjustmentsState;
  annotations: AnnotationItem[];
  watermark: WatermarkState;
  frame: FrameState;
  resize: ResizeState;
}

export type CollageMode = 'grid' | 'stitch' | 'freestyle';

export interface CollageImageItem {
  id: string;
  src: string;
  name: string;
  naturalWidth: number;
  naturalHeight: number;
  panX: number; // -1..1
  panY: number; // -1..1
  zoom: number; // 1..3
  rotate90: 0 | 90 | 180 | 270;
  flipH: boolean;
  flipV: boolean;
  freeX: number; // 0..1
  freeY: number; // 0..1
  freeW: number; // 0.1..0.9
  freeH: number; // 0.1..0.9
  freeRotate: number; // -45..45
  zIndex: number;
  filter: string;
}

export interface CollageState {
  mode: CollageMode;
  images: CollageImageItem[];
  layoutId: string;
  aspectRatio: string;
  outputSize: number;
  stitchDirection: 'vertical' | 'horizontal';
  stitchAlign: 'fit' | 'original';
  padding: number; // 0..80 px at 1600 base
  gap: number; // 0..60 px at 1600 base
  radius: number; // 0..60 px at 1600 base
  shadow: number; // 0..40
  bgType: 'color' | 'gradient' | 'transparent';
  bgColor: string;
  bgGradient: string;
  showPolaroidFrame: boolean;
  polaroidCaption: string;
}

export interface SlicerState {
  rows: number;
  cols: number;
  rowSplits: number[];
  colSplits: number[];
  format: 'image/png' | 'image/jpeg' | 'image/webp';
  quality: number;
  useEditedResult: boolean;
}

export const DEFAULT_CROP: CropState = {
  x: 0,
  y: 0,
  width: 1,
  height: 1,
  aspectRatio: null,
  aspectPreset: 'free',
  shape: 'rect',
  borderRadius: 0,
  gridOverlay: 'thirds',
};

export const DEFAULT_TRANSFORM: TransformState = {
  rotate90: 0,
  straighten: 0,
  autoScaleStraighten: true,
  flipH: false,
  flipV: false,
  skewX: 0,
  skewY: 0,
};

export const createDefaultHsl = (): HslState => ({
  red: { h: 0, s: 0, l: 0 },
  orange: { h: 0, s: 0, l: 0 },
  yellow: { h: 0, s: 0, l: 0 },
  green: { h: 0, s: 0, l: 0 },
  aqua: { h: 0, s: 0, l: 0 },
  blue: { h: 0, s: 0, l: 0 },
  purple: { h: 0, s: 0, l: 0 },
  magenta: { h: 0, s: 0, l: 0 },
});

export const createDefaultCurves = (): ToneCurvesState => ({
  rgb: [
    { x: 0, y: 0 },
    { x: 1, y: 1 },
  ],
  r: [
    { x: 0, y: 0 },
    { x: 1, y: 1 },
  ],
  g: [
    { x: 0, y: 0 },
    { x: 1, y: 1 },
  ],
  b: [
    { x: 0, y: 0 },
    { x: 1, y: 1 },
  ],
});

export const createDefaultSplitToning = (): SplitToningState => ({
  highlightHue: 40,
  highlightSat: 0,
  shadowHue: 220,
  shadowSat: 0,
  balance: 0,
});

export const createDefaultAdjustments = (): AdjustmentsState => ({
  filterPreset: 'none',
  filterIntensity: 100,
  brightness: 0,
  contrast: 0,
  saturation: 0,
  vibrance: 0,
  exposure: 0,
  highlights: 0,
  shadows: 0,
  whites: 0,
  blacks: 0,
  warmth: 0,
  tint: 0,
  hue: 0,
  dehaze: 0,
  fade: 0,
  vignette: 0,
  blur: 0,
  sharpen: 0,
  grain: 0,
  hsl: createDefaultHsl(),
  curves: createDefaultCurves(),
  splitToning: createDefaultSplitToning(),
});

export const DEFAULT_ADJUSTMENTS: AdjustmentsState = createDefaultAdjustments();

export const DEFAULT_WATERMARK: WatermarkState = {
  enabled: false,
  mode: 'tiled',
  text: '© 流光工坊 Lumina',
  color: '#ffffff',
  opacity: 0.28,
  fontSize: 22,
  angle: -28,
  spacing: 2,
};

export const DEFAULT_FRAME: FrameState = {
  type: 'none',
  color: '#ffffff',
  padding: 6,
  radius: 0,
  targetAspect: null,
  captionTitle: 'LUMINA STUDIO',
  captionSub: '2026 · Captured in Light',
  cameraModel: 'LEICA Q3',
  cameraCoBrand: 'LEICA',
  cameraMeta: '28mm  f/1.7  1/500s  ISO 100',
  cameraDate: '',
};

export const createInitialEditorState = (width = 1200, height = 900): EditorState => ({
  crop: { ...DEFAULT_CROP },
  transform: { ...DEFAULT_TRANSFORM },
  adjustments: createDefaultAdjustments(),
  annotations: [],
  watermark: { ...DEFAULT_WATERMARK },
  frame: { ...DEFAULT_FRAME },
  resize: {
    enabled: false,
    width,
    height,
    lockAspect: true,
  },
});

export function createEvenSplits(count: number): number[] {
  const n = Math.max(1, Math.round(count));
  return Array.from({ length: n - 1 }, (_, i) => (i + 1) / n);
}

export function insertSplitInLargestGap(splits: number[]): number[] {
  const sorted = [...splits].sort((a, b) => a - b);
  const bounds = [0, ...sorted, 1];
  let maxGap = -1;
  let mid = 0.5;
  for (let i = 0; i < bounds.length - 1; i++) {
    const gap = bounds[i + 1] - bounds[i];
    if (gap > maxGap) {
      maxGap = gap;
      mid = (bounds[i] + bounds[i + 1]) / 2;
    }
  }
  return [...sorted, mid].sort((a, b) => a - b);
}

export function removeLastSplit(splits: number[]): number[] {
  return splits.slice(0, -1);
}

export const createInitialCollageState = (): CollageState => ({
  mode: 'grid',
  images: [],
  layoutId: '4-grid',
  aspectRatio: '1:1',
  outputSize: 1800,
  stitchDirection: 'vertical',
  stitchAlign: 'fit',
  padding: 28,
  gap: 18,
  radius: 20,
  shadow: 12,
  bgType: 'color',
  bgColor: '#FFFFFF',
  bgGradient: 'linear-gradient(135deg, #6750A4 0%, #EADDFF 100%)',
  showPolaroidFrame: false,
  polaroidCaption: '美好瞬间 · 2026',
});

export const createInitialSlicerState = (): SlicerState => ({
  rows: 3,
  cols: 3,
  rowSplits: createEvenSplits(3),
  colSplits: createEvenSplits(3),
  format: 'image/png',
  quality: 92,
  useEditedResult: true,
});
