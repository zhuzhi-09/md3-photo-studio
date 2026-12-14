import React, { useMemo, useRef, useState } from 'react';
import { RotateCcw, Trash2 } from 'lucide-react';
import {
  createDefaultCurves,
  CurveChannelKey,
  CurvePoint,
  ToneCurvesState,
} from '../types/editor';
import { buildCurveLUT, isDefaultCurve } from '../utils/colorGrading';
import { HistogramData } from '../utils/imageEngine';
import { Md3Chip } from './Md3Controls';

interface ToneCurveEditorProps {
  curves: ToneCurvesState;
  histogram: HistogramData | null;
  onChange: (next: ToneCurvesState, commit?: boolean) => void;
}

const CHANNELS: Array<{ key: CurveChannelKey; label: string; color: string }> = [
  { key: 'rgb', label: 'RGB', color: '#E6E0E9' },
  { key: 'r', label: '红 R', color: '#FF5A5F' },
  { key: 'g', label: '绿 G', color: '#34C759' },
  { key: 'b', label: '蓝 B', color: '#32ADE6' },
];

const CURVE_PRESETS: Array<{ id: string; label: string; points: CurvePoint[] }> = [
  {
    id: 'linear',
    label: '线性',
    points: [
      { x: 0, y: 0 },
      { x: 1, y: 1 },
    ],
  },
  {
    id: 's_contrast',
    label: '经典 S',
    points: [
      { x: 0, y: 0 },
      { x: 0.25, y: 0.19 },
      { x: 0.75, y: 0.81 },
      { x: 1, y: 1 },
    ],
  },
  {
    id: 'film_fade',
    label: '胶片褪黑',
    points: [
      { x: 0, y: 0.13 },
      { x: 0.25, y: 0.27 },
      { x: 0.75, y: 0.79 },
      { x: 1, y: 0.96 },
    ],
  },
  {
    id: 'soft_hi',
    label: '高光柔和',
    points: [
      { x: 0, y: 0 },
      { x: 0.45, y: 0.48 },
      { x: 0.8, y: 0.77 },
      { x: 1, y: 0.89 },
    ],
  },
  {
    id: 'moody_dark',
    label: '暗调情绪',
    points: [
      { x: 0, y: 0 },
      { x: 0.3, y: 0.17 },
      { x: 0.7, y: 0.61 },
      { x: 1, y: 0.92 },
    ],
  },
  {
    id: 'invert',
    label: '反相',
    points: [
      { x: 0, y: 1 },
      { x: 1, y: 0 },
    ],
  },
];

const SVG_W = 240;
const SVG_H = 200;
const PAD = 12;

function toSvgX(nx: number): number {
  return PAD + nx * (SVG_W - PAD * 2);
}

function toSvgY(ny: number): number {
  return SVG_H - PAD - ny * (SVG_H - PAD * 2);
}

function fromClientToNorm(
  svg: SVGSVGElement,
  clientX: number,
  clientY: number
): { nx: number; ny: number } {
  const rect = svg.getBoundingClientRect();
  const vx = ((clientX - rect.left) / rect.width) * SVG_W;
  const vy = ((clientY - rect.top) / rect.height) * SVG_H;
  const nx = (vx - PAD) / (SVG_W - PAD * 2);
  const ny = (SVG_H - PAD - vy) / (SVG_H - PAD * 2);
  return {
    nx: Math.min(1, Math.max(0, nx)),
    ny: Math.min(1, Math.max(0, ny)),
  };
}

function buildSvgPolylinePath(points: CurvePoint[]): string {
  const lut = buildCurveLUT(points);
  const parts: string[] = [];
  for (let i = 0; i <= 64; i++) {
    const idx = Math.min(255, Math.round((i / 64) * 255));
    const nx = idx / 255;
    const ny = lut[idx] / 255;
    parts.push(`${i === 0 ? 'M' : 'L'} ${toSvgX(nx).toFixed(1)} ${toSvgY(ny).toFixed(1)}`);
  }
  return parts.join(' ');
}

export const ToneCurveEditor: React.FC<ToneCurveEditorProps> = ({
  curves,
  histogram,
  onChange,
}) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const [channel, setChannel] = useState<CurveChannelKey>('rgb');
  const [selectedPtIdx, setSelectedPtIdx] = useState<number | null>(null);
  const draggingIdxRef = useRef<number | null>(null);

  const activePoints = curves[channel];

  const histPath = useMemo(() => {
    if (!histogram) return '';
    const arr =
      channel === 'r'
        ? histogram.r
        : channel === 'g'
        ? histogram.g
        : channel === 'b'
        ? histogram.b
        : histogram.luma;
    const step = (SVG_W - PAD * 2) / (arr.length - 1);
    let d = `M ${PAD} ${SVG_H - PAD}`;
    arr.forEach((v, i) => {
      const x = PAD + i * step;
      const y = SVG_H - PAD - v * (SVG_H - PAD * 2) * 0.72;
      d += ` L ${x.toFixed(1)} ${y.toFixed(1)}`;
    });
    d += ` L ${SVG_W - PAD} ${SVG_H - PAD} Z`;
    return d;
  }, [histogram, channel]);

  const activeMeta = CHANNELS.find((c) => c.key === channel)!;

  const updateChannelPoints = (nextPts: CurvePoint[], commit = false) => {
    onChange({ ...curves, [channel]: nextPts }, commit);
  };

  const handleSvgPointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    const svg = svgRef.current;
    if (!svg) return;
    const { nx, ny } = fromClientToNorm(svg, e.clientX, e.clientY);

    // Hit-test existing control points
    let hitIdx = -1;
    let bestDist = Infinity;
    activePoints.forEach((pt, idx) => {
      const dx = (pt.x - nx) * (SVG_W - PAD * 2);
      const dy = (pt.y - ny) * (SVG_H - PAD * 2);
      const dist = Math.hypot(dx, dy);
      if (dist < 18 && dist < bestDist) {
        bestDist = dist;
        hitIdx = idx;
      }
    });

    if (hitIdx !== -1) {
      draggingIdxRef.current = hitIdx;
      setSelectedPtIdx(hitIdx);
      svg.setPointerCapture(e.pointerId);
      return;
    }

    // Insert new control point if fewer than 10 points
    if (activePoints.length < 10) {
      const clampedX = Math.min(0.97, Math.max(0.03, nx));
      const newPts = [...activePoints, { x: clampedX, y: ny }].sort((a, b) => a.x - b.x);
      const newIdx = newPts.findIndex((p) => p.x === clampedX && p.y === ny);
      draggingIdxRef.current = newIdx;
      setSelectedPtIdx(newIdx);
      updateChannelPoints(newPts, false);
      svg.setPointerCapture(e.pointerId);
    }
  };

  const handleSvgPointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const idx = draggingIdxRef.current;
    const svg = svgRef.current;
    if (idx === null || !svg) return;
    const { nx, ny } = fromClientToNorm(svg, e.clientX, e.clientY);

    const nextPts = activePoints.map((p) => ({ ...p }));
    const isFirst = idx === 0;
    const isLast = idx === nextPts.length - 1;

    if (isFirst) {
      nextPts[idx].x = Math.min(0.35, Math.max(0, nx < 0.05 ? 0 : nx));
    } else if (isLast) {
      nextPts[idx].x = Math.max(0.65, Math.min(1, nx > 0.95 ? 1 : nx));
    } else {
      const minX = nextPts[idx - 1].x + 0.03;
      const maxX = nextPts[idx + 1].x - 0.03;
      nextPts[idx].x = Math.min(maxX, Math.max(minX, nx));
    }
    nextPts[idx].y = Math.min(1, Math.max(0, ny));
    updateChannelPoints(nextPts, false);
  };

  const handleSvgPointerUp = () => {
    if (draggingIdxRef.current !== null) {
      draggingIdxRef.current = null;
      updateChannelPoints(activePoints, true);
    }
  };

  const deleteSelectedPoint = () => {
    if (
      selectedPtIdx === null ||
      selectedPtIdx <= 0 ||
      selectedPtIdx >= activePoints.length - 1
    ) {
      return;
    }
    const nextPts = activePoints.filter((_, i) => i !== selectedPtIdx);
    setSelectedPtIdx(null);
    updateChannelPoints(nextPts, true);
  };

  const selectedPt =
    selectedPtIdx !== null && activePoints[selectedPtIdx]
      ? activePoints[selectedPtIdx]
      : null;
  const canDeleteSelected =
    selectedPtIdx !== null &&
    selectedPtIdx > 0 &&
    selectedPtIdx < activePoints.length - 1;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      {/* Channel Selector */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 6 }}>
        {CHANNELS.map((c) => {
          const isSelected = c.key === channel;
          const modified = !isDefaultCurve(curves[c.key]);
          return (
            <button
              key={c.key}
              type="button"
              className={`md3-chip ${isSelected ? 'selected' : ''}`}
              style={{ justifyContent: 'center', padding: '0 6px' }}
              onClick={() => {
                setChannel(c.key);
                setSelectedPtIdx(null);
              }}
            >
              <span
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: '50%',
                  background: c.color,
                  border: '1px solid rgba(0,0,0,0.25)',
                }}
              />
              <span>{c.label}</span>
              {modified && <span className="adjust-subtab-dot" />}
            </button>
          );
        })}
      </div>

      {/* Interactive Curve Canvas */}
      <div className="curve-svg-box">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${SVG_W} ${SVG_H}`}
          style={{ width: '100%', height: '100%', display: 'block', cursor: 'crosshair' }}
          onPointerDown={handleSvgPointerDown}
          onPointerMove={handleSvgPointerMove}
          onPointerUp={handleSvgPointerUp}
          onPointerCancel={handleSvgPointerUp}
        >
          {/* Channel Histogram */}
          {histPath && (
            <path
              d={histPath}
              fill={
                channel === 'r'
                  ? 'rgba(255, 90, 95, 0.22)'
                  : channel === 'g'
                  ? 'rgba(52, 199, 89, 0.22)'
                  : channel === 'b'
                  ? 'rgba(50, 173, 230, 0.22)'
                  : 'rgba(180, 170, 200, 0.18)'
              }
            />
          )}

          {/* 4x4 Grid */}
          {[0.25, 0.5, 0.75].map((t) => (
            <React.Fragment key={t}>
              <line
                x1={toSvgX(t)}
                y1={PAD}
                x2={toSvgX(t)}
                y2={SVG_H - PAD}
                stroke="rgba(140,140,155,0.22)"
                strokeWidth="1"
              />
              <line
                x1={PAD}
                y1={toSvgY(t)}
                x2={SVG_W - PAD}
                y2={toSvgY(t)}
                stroke="rgba(140,140,155,0.22)"
                strokeWidth="1"
              />
            </React.Fragment>
          ))}

          {/* Outer border & Diagonal baseline */}
          <rect
            x={PAD}
            y={PAD}
            width={SVG_W - PAD * 2}
            height={SVG_H - PAD * 2}
            fill="none"
            stroke="rgba(140,140,155,0.35)"
            strokeWidth="1"
          />
          <line
            x1={toSvgX(0)}
            y1={toSvgY(0)}
            x2={toSvgX(1)}
            y2={toSvgY(1)}
            stroke="rgba(160,160,175,0.38)"
            strokeWidth="1"
            strokeDasharray="4 4"
          />

          {/* Inactive channels faintly */}
          {CHANNELS.filter((c) => c.key !== channel).map((c) => (
            <path
              key={c.key}
              d={buildSvgPolylinePath(curves[c.key])}
              fill="none"
              stroke={c.color}
              strokeOpacity="0.28"
              strokeWidth="1.5"
            />
          ))}

          {/* Active Curve */}
          <path
            d={buildSvgPolylinePath(activePoints)}
            fill="none"
            stroke={activeMeta.color}
            strokeWidth="2.4"
            strokeLinecap="round"
          />

          {/* Control Points */}
          {activePoints.map((pt, idx) => {
            const isSel = selectedPtIdx === idx;
            return (
              <g
                key={`${idx}-${pt.x.toFixed(3)}`}
                onDoubleClick={(e) => {
                  e.stopPropagation();
                  if (idx > 0 && idx < activePoints.length - 1) {
                    const nextPts = activePoints.filter((_, i) => i !== idx);
                    setSelectedPtIdx(null);
                    updateChannelPoints(nextPts, true);
                  }
                }}
              >
                <circle
                  cx={toSvgX(pt.x)}
                  cy={toSvgY(pt.y)}
                  r={isSel ? 7 : 5.5}
                  fill={isSel ? 'var(--md-sys-color-primary)' : activeMeta.color}
                  stroke="#141218"
                  strokeWidth="2"
                />
              </g>
            );
          })}
        </svg>
      </div>

      {/* Point Info & Actions */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6, fontSize: 11 }}>
        <span style={{ color: 'var(--md-sys-color-on-surface-variant)' }}>
          {selectedPt
            ? `节点: 输入 ${Math.round(selectedPt.x * 255)} → 输出 ${Math.round(selectedPt.y * 255)}`
            : '点击曲线添加锚点 · 双击锚点删除'}
        </span>
        <div style={{ display: 'flex', gap: 4 }}>
          {canDeleteSelected && (
            <button
              type="button"
              className="md3-btn md3-btn-tonal"
              style={{ height: 26, fontSize: 11, padding: '0 8px' }}
              onClick={deleteSelectedPoint}
            >
              <Trash2 size={12} />
              <span>删点</span>
            </button>
          )}
          <button
            type="button"
            className="md3-btn md3-btn-outlined"
            style={{ height: 26, fontSize: 11, padding: '0 8px' }}
            onClick={() => {
              setSelectedPtIdx(null);
              updateChannelPoints(
                [
                  { x: 0, y: 0 },
                  { x: 1, y: 1 },
                ],
                true
              );
            }}
          >
            重置通道
          </button>
          <button
            type="button"
            className="md3-btn md3-btn-text"
            style={{ height: 26, fontSize: 11, padding: '0 6px' }}
            onClick={() => {
              setSelectedPtIdx(null);
              onChange(createDefaultCurves(), true);
            }}
          >
            <RotateCcw size={12} />
            <span>全重置</span>
          </button>
        </div>
      </div>

      {/* Curve Presets */}
      <div className="chip-wrap">
        {CURVE_PRESETS.map((p) => (
          <Md3Chip
            key={p.id}
            label={p.label}
            onClick={() => {
              setSelectedPtIdx(null);
              updateChannelPoints(
                p.points.map((pt) => ({ ...pt })),
                true
              );
            }}
          />
        ))}
      </div>
    </div>
  );
};
