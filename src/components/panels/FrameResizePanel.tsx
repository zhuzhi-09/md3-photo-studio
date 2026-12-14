import React, { useEffect, useState } from 'react';
import {
  Camera,
  CheckCircle2,
  Cpu,
  Database,
  Frame,
  Link2,
  Link2Off,
  Maximize2,
  Search,
  Sparkles,
} from 'lucide-react';
import { FrameState, FrameType, ResizeState } from '../../types/editor';
import { ParsedExifData } from '../../utils/exifParser';
import {
  DEVICE_DATASET,
  resolveDeviceFromExif,
  searchDeviceDataset,
} from '../../data/deviceDataset';
import { Md3Chip, Md3Slider, Md3Switch } from '../Md3Controls';

interface FrameResizePanelProps {
  frame: FrameState;
  resize: ResizeState;
  exif: ParsedExifData | null;
  croppedWidth: number;
  croppedHeight: number;
  onUpdateFrame: (patch: Partial<FrameState>, commit?: boolean) => void;
  onUpdateResize: (patch: Partial<ResizeState>) => void;
}

const FRAME_OPTIONS: Array<{ id: FrameType; label: string }> = [
  { id: 'none', label: '无画框' },
  { id: 'solid', label: '画廊留白' },
  { id: 'polaroid', label: '拍立得' },
  { id: 'camera', label: '相机参数条' },
  { id: 'blurPad', label: '模糊背景框' },
];

const FRAME_COLORS = ['#FFFFFF', '#F7F2FA', '#141218', '#000000', '#F5E9DA', '#DCE6E1'];

const SOCIAL_PRESETS = [
  { label: '1080p', w: 1920, h: 1080 },
  { label: '小红书 3:4', w: 1242, h: 1660 },
  { label: '头像 1:1', w: 1024, h: 1024 },
  { label: '手机壁纸', w: 1290, h: 2796 },
];

export const FrameResizePanel: React.FC<FrameResizePanelProps> = ({
  frame,
  resize,
  exif,
  croppedWidth,
  croppedHeight,
  onUpdateFrame,
  onUpdateResize,
}) => {
  const aspect = croppedWidth > 0 && croppedHeight > 0 ? croppedWidth / croppedHeight : 1;

  const [draftW, setDraftW] = useState(String(resize.width || croppedWidth));
  const [draftH, setDraftH] = useState(String(resize.height || croppedHeight));
  const [lookupQuery, setLookupQuery] = useState('');

  useEffect(() => {
    setDraftW(String(resize.width || croppedWidth));
    setDraftH(String(resize.height || croppedHeight));
  }, [resize.width, resize.height, croppedWidth, croppedHeight]);

  const commitWidth = (raw: string) => {
    const parsed = parseInt(raw, 10);
    if (Number.isNaN(parsed)) {
      setDraftW(String(resize.width || croppedWidth));
      return;
    }
    const w = Math.max(16, Math.min(8192, parsed));
    if (resize.lockAspect) {
      const h = Math.max(16, Math.round(w / aspect));
      onUpdateResize({ width: w, height: h });
    } else {
      onUpdateResize({ width: w });
    }
  };

  const commitHeight = (raw: string) => {
    const parsed = parseInt(raw, 10);
    if (Number.isNaN(parsed)) {
      setDraftH(String(resize.height || croppedHeight));
      return;
    }
    const h = Math.max(16, Math.min(8192, parsed));
    if (resize.lockAspect) {
      const w = Math.max(16, Math.round(h * aspect));
      onUpdateResize({ height: h, width: w });
    } else {
      onUpdateResize({ height: h });
    }
  };

  const applyExifToFrame = (ex: ParsedExifData) => {
    onUpdateFrame(
      {
        type: 'camera',
        cameraModel: ex.device.displayName,
        cameraCoBrand: ex.device.coBrand || '',
        cameraMeta: ex.formattedParams || frame.cameraMeta,
        cameraDate: ex.dateTimeText || '',
      },
      true
    );
  };

  const directResolved = lookupQuery.trim() ? resolveDeviceFromExif('', lookupQuery.trim()) : null;
  const datasetMatches = searchDeviceDataset(lookupQuery);

  return (
    <>
      {/* EXIF Inspector & Device Dataset Section */}
      <div className="md3-section">
        <div className="md3-section-header">
          <span className="md3-section-title">
            <Cpu size={14} /> 真实 EXIF 解析与机型识别
          </span>
          {exif && (
            <span
              style={{
                fontSize: 10,
                fontWeight: 700,
                padding: '2px 8px',
                borderRadius: '999px',
                background: exif.isSimulated
                  ? 'var(--md-sys-color-tertiary-container)'
                  : 'var(--md-sys-color-primary-container)',
                color: exif.isSimulated
                  ? 'var(--md-sys-color-on-tertiary-container)'
                  : 'var(--md-sys-color-on-primary-container)',
              }}
            >
              {exif.isSimulated ? '示例模拟 EXIF' : '真实二进制 EXIF'}
            </span>
          )}
        </div>

        {exif ? (
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: 8,
              padding: '10px 12px',
              borderRadius: 'var(--md-shape-md)',
              background: 'var(--md-sys-color-surface-container-low)',
              border: '1px solid var(--md-sys-color-outline-variant)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6, flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <strong style={{ fontSize: 14 }}>{exif.device.displayName}</strong>
                {exif.device.coBrand && (
                  <span
                    style={{
                      fontSize: 10,
                      fontWeight: 800,
                      padding: '1px 6px',
                      borderRadius: 4,
                      background: '#D92D20',
                      color: '#fff',
                    }}
                  >
                    {exif.device.coBrand}
                  </span>
                )}
              </div>
              {exif.device.matchedFromDataset && (
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3, fontSize: 11, color: 'var(--md-sys-color-primary)', fontWeight: 600 }}>
                  <CheckCircle2 size={12} /> 数据集已转换
                </span>
              )}
            </div>

            {(exif.rawMake || exif.rawModel) && (
              <div style={{ fontSize: 11, color: 'var(--md-sys-color-on-surface-variant)' }}>
                原始 EXIF 型号代码：<code style={{ fontWeight: 600 }}>{[exif.rawMake, exif.rawModel].filter(Boolean).join(' / ')}</code>
              </div>
            )}

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4px 10px', fontSize: 11, color: 'var(--md-sys-color-on-surface-variant)' }}>
              {exif.formattedParams && (
                <div style={{ gridColumn: '1 / -1', color: 'var(--md-sys-color-on-surface)', fontWeight: 600 }}>
                  拍摄参数：{exif.formattedParams}
                </div>
              )}
              {exif.lensModel && <div style={{ gridColumn: '1 / -1' }}>镜头：{exif.lensModel}</div>}
              {exif.dateTimeText && <div>时间：{exif.dateTimeText}</div>}
              {exif.gps && <div>位置：{exif.gps.text}</div>}
            </div>

            <button
              type="button"
              className="md3-btn md3-btn-tonal"
              style={{ height: 32, fontSize: 12 }}
              onClick={() => applyExifToFrame(exif)}
            >
              <Sparkles size={13} />
              <span>一键应用到「相机参数条」画框</span>
            </button>
          </div>
        ) : (
          <div style={{ fontSize: 12, color: 'var(--md-sys-color-on-surface-variant)', lineHeight: 1.45 }}>
            当前图片未检测到 EXIF 信息（微信/截图导出图通常会清除原图元数据），可在下方查询内置数据集或手动填入机型参数。
          </div>
        )}

        <details style={{ fontSize: 12 }}>
          <summary
            style={{
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              color: 'var(--md-sys-color-primary)',
              fontWeight: 600,
              padding: '2px 0',
            }}
          >
            <Database size={13} />
            <span>内置 EXIF 机型数据集转换与查询 ({DEVICE_DATASET.length} 款)</span>
          </summary>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 8 }}>
            <div style={{ position: 'relative' }}>
              <Search
                size={14}
                style={{
                  position: 'absolute',
                  left: 10,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: 'var(--md-sys-color-on-surface-variant)',
                }}
              />
              <input
                type="text"
                className="md3-input"
                style={{ paddingLeft: 30 }}
                placeholder="输入代码如 24031PN0DC / ILCE-7M4 / SM-S9280"
                value={lookupQuery}
                onChange={(e) => setLookupQuery(e.target.value)}
              />
            </div>

            {directResolved && (
              <div
                style={{
                  padding: '6px 10px',
                  borderRadius: 'var(--md-shape-sm)',
                  background: 'var(--md-sys-color-secondary-container)',
                  color: 'var(--md-sys-color-on-secondary-container)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 6,
                }}
              >
                <span style={{ fontSize: 12 }}>
                  转换结果：<strong>{directResolved.displayName}</strong>
                  {directResolved.coBrand ? ` [${directResolved.coBrand}]` : ''}
                </span>
                <button
                  type="button"
                  className="md3-btn md3-btn-filled"
                  style={{ height: 24, fontSize: 11, padding: '0 8px' }}
                  onClick={() =>
                    onUpdateFrame(
                      {
                        type: 'camera',
                        cameraModel: directResolved.displayName,
                        cameraCoBrand: directResolved.coBrand || '',
                      },
                      true
                    )
                  }
                >
                  使用
                </button>
              </div>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: 4, maxHeight: 165, overflowY: 'auto' }}>
              {datasetMatches.map((entry) => (
                <button
                  key={`${entry.brand}-${entry.displayName}`}
                  type="button"
                  onClick={() =>
                    onUpdateFrame(
                      {
                        type: 'camera',
                        cameraModel: entry.displayName,
                        cameraCoBrand: entry.coBrand || '',
                      },
                      true
                    )
                  }
                  style={{
                    border: '1px solid var(--md-sys-color-outline-variant)',
                    background: 'var(--md-sys-color-surface-container-low)',
                    borderRadius: 'var(--md-shape-sm)',
                    padding: '6px 10px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 8,
                    cursor: 'pointer',
                    textAlign: 'left',
                  }}
                >
                  <span style={{ fontWeight: 600, fontSize: 12 }}>
                    {entry.displayName}
                    {entry.coBrand ? ` · ${entry.coBrand}` : ''}
                  </span>
                  <span style={{ fontSize: 10, color: 'var(--md-sys-color-on-surface-variant)' }}>
                    {entry.codes[0]}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </details>
      </div>

      {/* Frame Section */}
      <div className="md3-section">
        <div className="md3-section-header">
          <span className="md3-section-title">
            <Frame size={14} /> 艺术画框与水印边框
          </span>
        </div>

        <div className="chip-wrap">
          {FRAME_OPTIONS.map((f) => (
            <Md3Chip
              key={f.id}
              label={f.label}
              selected={frame.type === f.id}
              onClick={() => onUpdateFrame({ type: f.id }, true)}
            />
          ))}
        </div>

        {frame.type !== 'none' && (
          <>
            <Md3Slider
              label="边框留白宽度"
              value={frame.padding}
              min={1}
              max={20}
              unit="%"
              defaultValue={6}
              onChange={(v) => onUpdateFrame({ padding: v })}
              onCommit={() => onUpdateFrame({}, true)}
            />
            <Md3Slider
              label="内图圆角"
              value={frame.radius}
              min={0}
              max={12}
              unit="%"
              defaultValue={0}
              onChange={(v) => onUpdateFrame({ radius: v })}
              onCommit={() => onUpdateFrame({}, true)}
            />
          </>
        )}

        {(frame.type === 'solid' || frame.type === 'polaroid' || frame.type === 'camera') && (
          <div className="color-swatch-row">
            {FRAME_COLORS.map((c) => (
              <button
                key={c}
                type="button"
                className={`color-swatch ${frame.color === c ? 'active' : ''}`}
                style={{ background: c }}
                onClick={() => onUpdateFrame({ color: c }, true)}
              />
            ))}
            <input
              type="color"
              value={frame.color}
              onChange={(e) => onUpdateFrame({ color: e.target.value }, true)}
              style={{ width: 28, height: 26, border: 'none', background: 'transparent' }}
            />
          </div>
        )}

        {frame.type === 'polaroid' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <input
              type="text"
              className="md3-input"
              placeholder="主标题"
              value={frame.captionTitle}
              onChange={(e) => onUpdateFrame({ captionTitle: e.target.value })}
            />
            <input
              type="text"
              className="md3-input"
              placeholder="副标题 / 日期"
              value={frame.captionSub}
              onChange={(e) => onUpdateFrame({ captionSub: e.target.value })}
            />
          </div>
        )}

        {frame.type === 'camera' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: 'var(--md-sys-color-on-surface-variant)' }}>
              <Camera size={13} /> <span>底部 EXIF 铭牌文字</span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 8 }}>
              <input
                type="text"
                className="md3-input"
                placeholder="机型名称"
                value={frame.cameraModel}
                onChange={(e) => onUpdateFrame({ cameraModel: e.target.value })}
              />
              <input
                type="text"
                className="md3-input"
                placeholder="联名 (如 LEICA)"
                value={frame.cameraCoBrand}
                onChange={(e) => onUpdateFrame({ cameraCoBrand: e.target.value })}
              />
            </div>
            <input
              type="text"
              className="md3-input"
              placeholder="拍摄参数 (28mm f/1.7 1/500s ISO100)"
              value={frame.cameraMeta}
              onChange={(e) => onUpdateFrame({ cameraMeta: e.target.value })}
            />
            <input
              type="text"
              className="md3-input"
              placeholder="拍摄日期时间 (可选)"
              value={frame.cameraDate}
              onChange={(e) => onUpdateFrame({ cameraDate: e.target.value })}
            />
          </div>
        )}

        {frame.type === 'blurPad' && (
          <div className="chip-wrap">
            {[
              { label: '1:1 方图', val: 1 },
              { label: '3:4 竖版', val: 3 / 4 },
              { label: '4:3 横版', val: 4 / 3 },
              { label: '9:16 手机', val: 9 / 16 },
              { label: '16:9 宽屏', val: 16 / 9 },
            ].map((r) => (
              <Md3Chip
                key={r.label}
                label={r.label}
                selected={(frame.targetAspect ?? 1) === r.val}
                onClick={() => onUpdateFrame({ targetAspect: r.val }, true)}
              />
            ))}
          </div>
        )}
      </div>

      {/* Resize Section */}
      <div className="md3-section">
        <div className="md3-section-header">
          <span className="md3-section-title">
            <Maximize2 size={14} /> 导出尺寸调整 (Resize)
          </span>
          <Md3Switch
            label=""
            checked={resize.enabled}
            onChange={(enabled) =>
              onUpdateResize({
                enabled,
                width: croppedWidth || resize.width,
                height: croppedHeight || resize.height,
              })
            }
          />
        </div>

        <div style={{ fontSize: 12, color: 'var(--md-sys-color-on-surface-variant)' }}>
          当前裁切后原尺寸：{croppedWidth} × {croppedHeight} px
        </div>

        {resize.enabled && (
          <>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <input
                type="number"
                className="md3-input"
                value={draftW}
                onChange={(e) => {
                  const val = e.target.value;
                  setDraftW(val);
                  const num = parseInt(val, 10);
                  if (!Number.isNaN(num) && num >= 16 && num <= 8192) {
                    if (resize.lockAspect) {
                      onUpdateResize({ width: num, height: Math.max(16, Math.round(num / aspect)) });
                    } else {
                      onUpdateResize({ width: num });
                    }
                  }
                }}
                onBlur={() => commitWidth(draftW)}
                aria-label="目标宽度"
              />
              <button
                type="button"
                className={`md3-icon-btn ${resize.lockAspect ? 'active' : ''}`}
                onClick={() => onUpdateResize({ lockAspect: !resize.lockAspect })}
                title="锁定宽高比"
              >
                {resize.lockAspect ? <Link2 size={16} /> : <Link2Off size={16} />}
              </button>
              <input
                type="number"
                className="md3-input"
                value={draftH}
                onChange={(e) => {
                  const val = e.target.value;
                  setDraftH(val);
                  const num = parseInt(val, 10);
                  if (!Number.isNaN(num) && num >= 16 && num <= 8192) {
                    if (resize.lockAspect) {
                      onUpdateResize({ height: num, width: Math.max(16, Math.round(num * aspect)) });
                    } else {
                      onUpdateResize({ height: num });
                    }
                  }
                }}
                onBlur={() => commitHeight(draftH)}
                aria-label="目标高度"
              />
            </div>

            <div className="chip-wrap">
              {[0.5, 0.75, 1, 1.5, 2].map((mul) => (
                <Md3Chip
                  key={mul}
                  label={`${mul * 100}%`}
                  onClick={() =>
                    onUpdateResize({
                      width: Math.round(croppedWidth * mul),
                      height: Math.round(croppedHeight * mul),
                    })
                  }
                />
              ))}
            </div>

            <div className="chip-wrap">
              {SOCIAL_PRESETS.map((sp) => (
                <Md3Chip
                  key={sp.label}
                  label={`${sp.label} (${sp.w}×${sp.h})`}
                  onClick={() =>
                    onUpdateResize({
                      lockAspect: false,
                      width: sp.w,
                      height: sp.h,
                    })
                  }
                />
              ))}
            </div>
          </>
        )}
      </div>
    </>
  );
};
