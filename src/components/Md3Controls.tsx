import React from 'react';
import { Check } from 'lucide-react';

interface Md3SliderProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  unit?: string;
  defaultValue?: number;
  trackBackground?: string;
  onChange: (val: number) => void;
  onCommit?: () => void;
}

export const Md3Slider: React.FC<Md3SliderProps> = ({
  label,
  value,
  min,
  max,
  step = 1,
  unit = '',
  defaultValue = 0,
  trackBackground,
  onChange,
  onCommit,
}) => {
  const isModified = Math.abs(value - defaultValue) > 0.001;
  const formatted = Number.isInteger(step) ? `${Math.round(value)}${unit}` : `${value.toFixed(1)}${unit}`;

  const span = max - min || 1;
  const pctVal = Math.min(100, Math.max(0, ((value - min) / span) * 100));
  const isBipolar = min < 0 && max > 0;
  const zeroPct = isBipolar ? ((0 - min) / span) * 100 : 0;
  const fillLeft = isBipolar ? Math.min(zeroPct, pctVal) : 0;
  const fillWidth = isBipolar ? Math.abs(pctVal - zeroPct) : pctVal;

  return (
    <div className="md3-slider-row">
      <div className="md3-slider-label-row">
        <span
          className="md3-slider-name"
          title="双击重置"
          onDoubleClick={() => {
            onChange(defaultValue);
            onCommit?.();
          }}
          style={{ cursor: 'pointer' }}
        >
          {label}
        </span>
        <button
          type="button"
          className={`md3-slider-val ${isModified ? 'modified' : ''}`}
          title={isModified ? '点击重置为默认值' : undefined}
          onClick={() => {
            if (!isModified) return;
            onChange(defaultValue);
            onCommit?.();
          }}
        >
          {formatted}
        </button>
      </div>

      <div className="md3-range-wrap">
        <div
          className="md3-range-track"
          style={trackBackground ? { background: trackBackground } : undefined}
        />
        {!trackBackground && (
          <div
            className="md3-range-fill"
            style={{ left: `${fillLeft}%`, width: `${fillWidth}%` }}
          />
        )}
        <input
          type="range"
          className="md3-range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => onChange(parseFloat(e.target.value))}
          onPointerUp={() => onCommit?.()}
        />
      </div>
    </div>
  );
};

export interface SegmentedOption<T extends string> {
  value: T;
  label: string;
  icon?: React.ReactNode;
}

export function Md3SegmentedButtons<T extends string>({
  options,
  value,
  onChange,
}: {
  options: SegmentedOption<T>[];
  value: T;
  onChange: (val: T) => void;
}) {
  return (
    <div className="md3-segmented">
      {options.map((opt) => {
        const selected = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            className={`md3-segmented-btn ${selected ? 'selected' : ''}`}
            onClick={() => onChange(opt.value)}
          >
            {selected && <Check size={13} />}
            {!selected && opt.icon}
            <span>{opt.label}</span>
          </button>
        );
      })}
    </div>
  );
}

export const Md3Chip: React.FC<{
  label: string;
  selected?: boolean;
  icon?: React.ReactNode;
  onClick: () => void;
}> = ({ label, selected, icon, onClick }) => (
  <button
    type="button"
    className={`md3-chip ${selected ? 'selected' : ''}`}
    onClick={onClick}
  >
    {icon}
    <span>{label}</span>
  </button>
);

export const Md3Switch: React.FC<{
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}> = ({ label, checked, onChange }) => (
  <label
    className="md3-switch-row"
    onClick={(e) => {
      e.preventDefault();
      onChange(!checked);
    }}
  >
    <span>{label}</span>
    <span className={`md3-switch ${checked ? 'on' : ''}`} role="switch" aria-checked={checked} />
  </label>
);

export const Md3Snackbar: React.FC<{ message: string | null }> = ({ message }) => {
  if (!message) return null;
  return <div className="md3-snackbar">{message}</div>;
};
