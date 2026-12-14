import React from 'react';
import {
  Check,
  FlipHorizontal2,
  FlipVertical2,
  Grid3x3,
  RotateCcw,
  RotateCw,
  Scissors,
  Square,
  Circle,
  RectangleHorizontal,
} from 'lucide-react';
import {
  CropShape,
  CropState,
  DEFAULT_CROP,
  DEFAULT_TRANSFORM,
  GridOverlayType,
  TransformState,
} from '../../types/editor';
import { Md3Chip, Md3SegmentedButtons, Md3Slider, Md3Switch } from '../Md3Controls';

interface CropTransformPanelProps {
  crop: CropState;
  transform: TransformState;
  sourceWidth: number;
  sourceHeight: number;
  cropPreviewActive: boolean;
  onToggleCropPreview: () => void;
  onUpdateCrop: (patch: Partial<CropState>, commit?: boolean) => void;
  onUpdateTransform: (patch: Partial<TransformState>, commit?: boolean) => void;
  onResetAll: () => void;
}

const ASPECT_PRESETS: Array<{ id: string; label: string; ratio: number | null }> = [
  { id: 'free', label: '自由', ratio: null },
  { id: '1:1', label: '1:1', ratio: 1 },
  { id: '4:3', label: '4:3', ratio: 4 / 3 },
  { id: '3:4', label: '3:4', ratio: 3 / 4 },
  { id: '16:9', label: '16:9', ratio: 16 / 9 },
  { id: '9:16', label: '9:16', ratio: 9 / 16 },
  { id: '3:2', label: '3:2', ratio: 3 / 2 },
  { id: '2:3', label: '2:3', ratio: 2 / 3 },
];

export const CropTransformPanel: React.FC<CropTransformPanelProps> = ({
  crop,
  transform,
  sourceWidth,
  sourceHeight,
  cropPreviewActive,
  onToggleCropPreview,
  onUpdateCrop,
  onUpdateTransform,
  onResetAll,
}) => {
  const effW = transform.rotate90 === 90 || transform.rotate90 === 270 ? sourceHeight : sourceWidth;
  const effH = transform.rotate90 === 90 || transform.rotate90 === 270 ? sourceWidth : sourceHeight;
  const cropPxW = Math.round(crop.width * effW);
  const cropPxH = Math.round(crop.height * effH);

  const applyAspectPreset = (presetId: string, ratio: number | null) => {
    if (!ratio || !effW || !effH) {
      onUpdateCrop({ aspectPreset: presetId, aspectRatio: null }, true);
      return;
    }
    const imgRatio = effW / effH;
    // Compute largest centered crop rect with target ratio (in normalized 0..1 coordinates)
    // In pixel space: (nw * effW) / (nh * effH) = ratio => nw / nh = ratio / imgRatio
    const normRatio = ratio / imgRatio;
    let nw = 1;
    let nh = 1;
    if (normRatio > 1) {
      nw = 1;
      nh = 1 / normRatio;
    } else {
      nh = 1;
      nw = normRatio;
    }
    onUpdateCrop(
      {
        aspectPreset: presetId,
        aspectRatio: ratio,
        width: nw,
        height: nh,
        x: (1 - nw) / 2,
        y: (1 - nh) / 2,
      },
      true
    );
  };

  return (
    <>
      <div className="md3-section">
        <div className="md3-section-header">
          <span className="md3-section-title">
            <RotateCw size={14} /> 旋转与翻转
          </span>
          <span style={{ fontSize: 11, color: 'var(--md-sys-color-on-surface-variant)' }}>
            {cropPxW} × {cropPxH} px
          </span>
        </div>

        <div className="chip-wrap">
          <Md3Chip
            label="-90°"
            icon={<RotateCcw size={13} />}
            onClick={() =>
              onUpdateTransform(
                { rotate90: (((transform.rotate90 - 90) + 360) % 360) as 0 | 90 | 180 | 270 },
                true
              )
            }
          />
          <Md3Chip
            label="+90°"
            icon={<RotateCw size={13} />}
            onClick={() =>
              onUpdateTransform(
                { rotate90: ((transform.rotate90 + 90) % 360) as 0 | 90 | 180 | 270 },
                true
              )
            }
          />
          <Md3Chip
            label="水平镜像"
            selected={transform.flipH}
            icon={<FlipHorizontal2 size={13} />}
            onClick={() => onUpdateTransform({ flipH: !transform.flipH }, true)}
          />
          <Md3Chip
            label="垂直镜像"
            selected={transform.flipV}
            icon={<FlipVertical2 size={13} />}
            onClick={() => onUpdateTransform({ flipV: !transform.flipV }, true)}
          />
        </div>

        <Md3Slider
          label="自由拉直 / 旋转角度"
          value={transform.straighten}
          min={-45}
          max={45}
          step={0.5}
          unit="°"
          defaultValue={0}
          onChange={(v) => onUpdateTransform({ straighten: v })}
          onCommit={() => onUpdateTransform({}, true)}
        />

        <Md3Switch
          label="旋转时自动缩放填充黑边"
          checked={transform.autoScaleStraighten}
          onChange={(v) => onUpdateTransform({ autoScaleStraighten: v }, true)}
        />

        <Md3Slider
          label="水平透视 / 倾斜"
          value={transform.skewX}
          min={-25}
          max={25}
          step={1}
          unit="°"
          defaultValue={0}
          onChange={(v) => onUpdateTransform({ skewX: v })}
          onCommit={() => onUpdateTransform({}, true)}
        />
        <Md3Slider
          label="垂直透视 / 倾斜"
          value={transform.skewY}
          min={-25}
          max={25}
          step={1}
          unit="°"
          defaultValue={0}
          onChange={(v) => onUpdateTransform({ skewY: v })}
          onCommit={() => onUpdateTransform({}, true)}
        />
      </div>

      <div className="md3-section">
        <div className="md3-section-header">
          <span className="md3-section-title">
            <Scissors size={14} /> 裁切比例与形状
          </span>
          <button
            type="button"
            className={`md3-btn ${cropPreviewActive ? 'md3-btn-tonal' : 'md3-btn-filled'}`}
            style={{ height: 28, fontSize: 12, padding: '0 10px' }}
            onClick={onToggleCropPreview}
          >
            <Check size={13} />
            <span>{cropPreviewActive ? '继续调整裁切框' : '预览裁切效果'}</span>
          </button>
        </div>

        <div className="chip-wrap">
          {ASPECT_PRESETS.map((p) => (
            <Md3Chip
              key={p.id}
              label={p.label}
              selected={crop.aspectPreset === p.id}
              onClick={() => applyAspectPreset(p.id, p.ratio)}
            />
          ))}
        </div>

        <Md3SegmentedButtons<CropShape>
          value={crop.shape}
          onChange={(shape) =>
            onUpdateCrop(
              {
                shape,
                borderRadius: shape === 'rounded' && crop.borderRadius === 0 ? 18 : crop.borderRadius,
              },
              true
            )
          }
          options={[
            { value: 'rect', label: '直角矩形', icon: <Square size={13} /> },
            { value: 'rounded', label: '圆角裁切', icon: <RectangleHorizontal size={13} /> },
            { value: 'circle', label: '圆形头像', icon: <Circle size={13} /> },
          ]}
        />

        {crop.shape === 'rounded' && (
          <Md3Slider
            label="圆角弧度"
            value={crop.borderRadius}
            min={0}
            max={50}
            unit="%"
            defaultValue={18}
            onChange={(v) => onUpdateCrop({ borderRadius: v })}
            onCommit={() => onUpdateCrop({}, true)}
          />
        )}

        <div className="md3-section-header" style={{ marginTop: 4 }}>
          <span style={{ fontSize: 12, color: 'var(--md-sys-color-on-surface-variant)', display: 'flex', alignItems: 'center', gap: 4 }}>
            <Grid3x3 size={13} /> 构图参考线
          </span>
        </div>
        <Md3SegmentedButtons<GridOverlayType>
          value={crop.gridOverlay}
          onChange={(gridOverlay) => onUpdateCrop({ gridOverlay })}
          options={[
            { value: 'thirds', label: '三分线' },
            { value: 'golden', label: '黄金分割' },
            { value: 'diagonal', label: '对角线' },
            { value: 'none', label: '隐藏' },
          ]}
        />
      </div>

      <div style={{ display: 'flex', gap: 8 }}>
        <button
          type="button"
          className="md3-btn md3-btn-outlined"
          style={{ flex: 1 }}
          onClick={() => onUpdateCrop({ ...DEFAULT_CROP }, true)}
        >
          重置裁切框
        </button>
        <button
          type="button"
          className="md3-btn md3-btn-outlined"
          style={{ flex: 1 }}
          onClick={() => {
            onUpdateTransform({ ...DEFAULT_TRANSFORM }, false);
            onResetAll();
          }}
        >
          全部重置
        </button>
      </div>
    </>
  );
};
