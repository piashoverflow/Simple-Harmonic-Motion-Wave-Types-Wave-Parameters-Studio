import React from 'react';

interface ProgressiveSliderProps {
  id: string;
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  unit: string;
  decimals?: number;
  onChange: (value: number) => void;
  sublabel?: string;
}

export const ProgressiveSlider: React.FC<ProgressiveSliderProps> = ({
  id,
  label,
  value,
  min,
  max,
  step,
  unit,
  decimals = 2,
  onChange,
  sublabel,
}) => {
  const clamped = Math.min(max, Math.max(min, value));
  const percent = max > min ? ((clamped - min) / (max - min)) * 100 : 0;

  return (
    <div className="space-y-1.5">
      <div className="flex items-baseline justify-between gap-2">
        <label htmlFor={id} className="text-[13px] font-semibold text-slate-900 leading-tight">
          {label}
        </label>
        <span className="font-mono-num text-[13px] font-bold text-emerald-700 whitespace-nowrap shrink-0">
          {clamped.toFixed(decimals)}
          {unit ? <span className="text-[11px] font-medium text-slate-500 ml-1">{unit}</span> : null}
        </span>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={clamped}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="studio-slider"
        style={{
          background: `linear-gradient(to right, #059669 0%, #059669 ${percent}%, #d1fae5 ${percent}%, #d1fae5 100%)`,
        }}
      />
      <div className="flex items-center justify-between text-[11px] text-slate-500 font-mono-num">
        <span>
          {min} {unit}
        </span>
        {sublabel ? <span className="text-slate-600 font-sans truncate max-w-[140px]">{sublabel}</span> : null}
        <span>
          {max} {unit}
        </span>
      </div>
    </div>
  );
};
