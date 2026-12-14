import {
  CurvePoint,
  HslColorKey,
  HslState,
  ToneCurvesState,
} from '../types/editor';

export interface HslColorMeta {
  key: HslColorKey;
  label: string;
  swatch: string;
  centerHue: number;
  leftSpan: number;
  rightSpan: number;
}

export const HSL_CHANNELS: HslColorMeta[] = [
  { key: 'red', label: '红', swatch: '#EF4444', centerHue: 0, leftSpan: 40, rightSpan: 30 },
  { key: 'orange', label: '橙', swatch: '#F97316', centerHue: 30, leftSpan: 30, rightSpan: 30 },
  { key: 'yellow', label: '黄', swatch: '#EAB308', centerHue: 60, leftSpan: 30, rightSpan: 60 },
  { key: 'green', label: '绿', swatch: '#22C55E', centerHue: 120, leftSpan: 60, rightSpan: 60 },
  { key: 'aqua', label: '青', swatch: '#06B6D4', centerHue: 180, leftSpan: 60, rightSpan: 60 },
  { key: 'blue', label: '蓝', swatch: '#3B82F6', centerHue: 240, leftSpan: 60, rightSpan: 40 },
  { key: 'purple', label: '紫', swatch: '#8B5CF6', centerHue: 280, leftSpan: 40, rightSpan: 40 },
  { key: 'magenta', label: '品红', swatch: '#EC4899', centerHue: 320, leftSpan: 40, rightSpan: 40 },
];

export function isDefaultCurve(points: CurvePoint[]): boolean {
  if (points.length !== 2) return false;
  return (
    Math.abs(points[0].x) < 0.002 &&
    Math.abs(points[0].y) < 0.002 &&
    Math.abs(points[1].x - 1) < 0.002 &&
    Math.abs(points[1].y - 1) < 0.002
  );
}

export function isCurvesIdentity(curves: ToneCurvesState): boolean {
  return (
    isDefaultCurve(curves.rgb) &&
    isDefaultCurve(curves.r) &&
    isDefaultCurve(curves.g) &&
    isDefaultCurve(curves.b)
  );
}

export function isHslIdentity(hsl: HslState): boolean {
  for (const ch of HSL_CHANNELS) {
    const v = hsl[ch.key];
    if (v.h !== 0 || v.s !== 0 || v.l !== 0) return false;
  }
  return true;
}

/**
 * Fritsch-Carlson Monotone Cubic Hermite Spline -> 256-entry LUT (0..255).
 * Smooth, never overshoots [0, 1], and respects arbitrary control point counts.
 */
export function buildCurveLUT(rawPoints: CurvePoint[]): Uint8Array {
  const lut = new Uint8Array(256);
  const pts = [...rawPoints]
    .map((p) => ({
      x: Math.min(1, Math.max(0, p.x)),
      y: Math.min(1, Math.max(0, p.y)),
    }))
    .sort((a, b) => a.x - b.x);

  if (pts.length === 0) {
    for (let i = 0; i < 256; i++) lut[i] = i;
    return lut;
  }
  if (pts.length === 1) {
    const val = Math.round(pts[0].y * 255);
    lut.fill(val);
    return lut;
  }

  const n = pts.length;
  const dx = new Array<number>(n - 1);
  const dy = new Array<number>(n - 1);
  const slopes = new Array<number>(n - 1);

  for (let i = 0; i < n - 1; i++) {
    dx[i] = Math.max(1e-5, pts[i + 1].x - pts[i].x);
    dy[i] = pts[i + 1].y - pts[i].y;
    slopes[i] = dy[i] / dx[i];
  }

  const tangents = new Array<number>(n);
  tangents[0] = slopes[0];
  tangents[n - 1] = slopes[n - 2];

  for (let i = 1; i < n - 1; i++) {
    if (slopes[i - 1] * slopes[i] <= 0) {
      tangents[i] = 0;
    } else {
      const m = (slopes[i - 1] + slopes[i]) * 0.5;
      tangents[i] = m;
    }
  }

  // Fritsch-Carlson overshoot prevention
  for (let i = 0; i < n - 1; i++) {
    if (Math.abs(slopes[i]) < 1e-6) {
      tangents[i] = 0;
      tangents[i + 1] = 0;
    } else {
      const a = tangents[i] / slopes[i];
      const b = tangents[i + 1] / slopes[i];
      const sq = a * a + b * b;
      if (sq > 9) {
        const tau = 3 / Math.sqrt(sq);
        tangents[i] = tau * a * slopes[i];
        tangents[i + 1] = tau * b * slopes[i];
      }
    }
  }

  let seg = 0;
  for (let i = 0; i < 256; i++) {
    const x = i / 255;
    if (x <= pts[0].x) {
      lut[i] = Math.round(Math.min(1, Math.max(0, pts[0].y)) * 255);
      continue;
    }
    if (x >= pts[n - 1].x) {
      lut[i] = Math.round(Math.min(1, Math.max(0, pts[n - 1].y)) * 255);
      continue;
    }
    while (seg < n - 2 && x > pts[seg + 1].x) {
      seg++;
    }
    const h = dx[seg];
    const t = (x - pts[seg].x) / h;
    const t2 = t * t;
    const t3 = t2 * t;
    const h00 = 2 * t3 - 3 * t2 + 1;
    const h10 = t3 - 2 * t2 + t;
    const h01 = -2 * t3 + 3 * t2;
    const h11 = t3 - t2;

    const y =
      h00 * pts[seg].y +
      h10 * h * tangents[seg] +
      h01 * pts[seg + 1].y +
      h11 * h * tangents[seg + 1];

    lut[i] = Math.round(Math.min(1, Math.max(0, y)) * 255);
  }

  return lut;
}

/**
 * Convert hue (0..360) to normalized [0..1] pure vivid RGB for Split Toning
 */
export function hslToUnitRgb(hueDeg: number): [number, number, number] {
  const h = (((hueDeg % 360) + 360) % 360) / 60;
  const x = 1 - Math.abs((h % 2) - 1);
  if (h < 1) return [1, x, 0];
  if (h < 2) return [x, 1, 0];
  if (h < 3) return [0, 1, x];
  if (h < 4) return [0, x, 1];
  if (h < 5) return [x, 0, 1];
  return [1, 0, x];
}

function hueToChannel(p: number, q: number, t: number): number {
  let tt = t;
  if (tt < 0) tt += 1;
  if (tt > 1) tt -= 1;
  if (tt < 1 / 6) return p + (q - p) * 6 * tt;
  if (tt < 1 / 2) return q;
  if (tt < 2 / 3) return p + (q - p) * (2 / 3 - tt) * 6;
  return p;
}

/**
 * Apply 8-channel selective HSL with smooth overlapping cosine-squared falloff.
 * Input & output RGB are in [0..255].
 */
export function applyHslSelective(
  r: number,
  g: number,
  b: number,
  hsl: HslState
): [number, number, number] {
  const rn = Math.min(1, Math.max(0, r / 255));
  const gn = Math.min(1, Math.max(0, g / 255));
  const bn = Math.min(1, Math.max(0, b / 255));

  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) * 0.5;
  const d = max - min;

  if (d < 0.002) {
    return [r, g, b];
  }

  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let hNorm = 0;
  if (max === rn) {
    hNorm = (gn - bn) / d + (gn < bn ? 6 : 0);
  } else if (max === gn) {
    hNorm = (bn - rn) / d + 2;
  } else {
    hNorm = (rn - gn) / d + 4;
  }
  const hDeg = hNorm * 60;

  let totalDh = 0;
  let totalDs = 0;
  let totalDl = 0;

  for (let i = 0; i < HSL_CHANNELS.length; i++) {
    const meta = HSL_CHANNELS[i];
    const adj = hsl[meta.key];
    if (adj.h === 0 && adj.s === 0 && adj.l === 0) continue;

    // Signed shortest circular distance hDeg - centerHue in [-180, 180]
    let diff = hDeg - meta.centerHue;
    if (diff > 180) diff -= 360;
    if (diff < -180) diff += 360;

    const span = diff >= 0 ? meta.rightSpan : meta.leftSpan;
    const ad = Math.abs(diff);
    if (ad < span) {
      const cosW = Math.cos((ad / span) * (Math.PI * 0.5));
      const w = cosW * cosW;
      totalDh += (adj.h / 100) * 32 * w;
      totalDs += (adj.s / 100) * w;
      totalDl += (adj.l / 100) * w;
    }
  }

  if (totalDh === 0 && totalDs === 0 && totalDl === 0) {
    return [r, g, b];
  }

  let newH = ((hDeg + totalDh) % 360 + 360) % 360;
  newH /= 360;

  const newS =
    totalDs >= 0
      ? Math.min(1, s + (1 - s) * totalDs * 0.75)
      : Math.max(0, s * (1 + totalDs));

  const newL =
    totalDl >= 0
      ? Math.min(1, l + (1 - l) * totalDl * 0.55)
      : Math.max(0, l * (1 + totalDl * 0.65));

  if (newS <= 0.0001) {
    const v = newL * 255;
    return [v, v, v];
  }

  const q = newL < 0.5 ? newL * (1 + newS) : newL + newS - newL * newS;
  const p = 2 * newL - q;
  return [
    hueToChannel(p, q, newH + 1 / 3) * 255,
    hueToChannel(p, q, newH) * 255,
    hueToChannel(p, q, newH - 1 / 3) * 255,
  ];
}
