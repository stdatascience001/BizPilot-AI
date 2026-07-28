/**
 * FearGreedGauge
 * Renders a semi-circular arc gauge for the Fear & Greed Index (0–100).
 * Colours transition from deep red (extreme fear) → yellow (neutral) → vivid green (extreme greed).
 */

import React from 'react';

interface Props {
  value: number;             // 0–100
  classification?: string;   // e.g. "Extreme Greed"
  size?: number;             // diameter in px (default 120)
  showLabel?: boolean;       // whether to show text label below gauge
  showValue?: boolean;       // whether to show numeric value in center
}

const SEGMENTS = [
  { label: 'Extreme Fear', color: '#ef4444', max: 25 },
  { label: 'Fear',         color: '#f97316', max: 45 },
  { label: 'Neutral',      color: '#eab308', max: 55 },
  { label: 'Greed',        color: '#84cc16', max: 75 },
  { label: 'Extreme Greed',color: '#22c55e', max: 100 },
];

function getColor(value: number): string {
  for (const seg of SEGMENTS) {
    if (value <= seg.max) return seg.color;
  }
  return '#22c55e';
}

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

function arcPath(cx: number, cy: number, r: number, startAngle: number, endAngle: number): string {
  const start = polarToCartesian(cx, cy, r, endAngle);
  const end   = polarToCartesian(cx, cy, r, startAngle);
  const large = endAngle - startAngle > 180 ? 1 : 0;
  return `M ${start.x} ${start.y} A ${r} ${r} 0 ${large} 0 ${end.x} ${end.y}`;
}

export const FearGreedGauge: React.FC<Props> = ({ 
  value, 
  classification, 
  size = 120,
  showLabel = true,
  showValue = true,
}) => {
  const clampedValue = Math.min(100, Math.max(0, value));
  const color        = getColor(clampedValue);

  // Arc spans –135° to +135° (270° total) for the half-dial feel
  const START_ANGLE  = -135;
  const TOTAL_SWEEP  = 270;
  const cx           = size / 2;
  const cy           = size / 2;
  const r            = size * 0.38;
  const strokeWidth  = size * 0.09;

  // Convert value 0–100 to angle
  const valueAngle   = START_ANGLE + (clampedValue / 100) * TOTAL_SWEEP;
  const trackEnd     = START_ANGLE + TOTAL_SWEEP;

  const trackPath    = arcPath(cx, cy, r, START_ANGLE, trackEnd);
  const fillPath     = arcPath(cx, cy, r, START_ANGLE, valueAngle);

  // Needle tip
  const needleAngleDeg = valueAngle;
  const needleRad      = ((needleAngleDeg - 90) * Math.PI) / 180;
  const needleLength   = r * 0.72;
  const nx             = cx + needleLength * Math.cos(needleRad);
  const ny             = cy + needleLength * Math.sin(needleRad);

  return (
    <div className="flex flex-col items-center justify-center w-full">
      <svg
        width={size}
        height={showValue ? size * 0.72 : size * 0.65}
        viewBox={`0 0 ${size} ${showValue ? size * 0.72 : size * 0.65}`}
        style={{ overflow: 'visible', display: 'block' }}
      >
        {/* Track */}
        <path
          d={trackPath}
          fill="none"
          stroke="var(--border-color)"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          opacity={0.35}
        />

        {/* Filled arc */}
        <path
          d={fillPath}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          style={{ filter: `drop-shadow(0 0 4px ${color}80)` }}
        />

        {/* Needle */}
        <line
          x1={cx}
          y1={cy}
          x2={nx}
          y2={ny}
          stroke={color}
          strokeWidth={strokeWidth * 0.22}
          strokeLinecap="round"
        />
        {/* Pivot dot */}
        <circle cx={cx} cy={cy} r={strokeWidth * 0.35} fill={color} />

        {/* Value text */}
        {showValue && (
          <text
            x={cx}
            y={cy + r * 0.55}
            textAnchor="middle"
            fontSize={size * 0.2}
            fontWeight="700"
            fill="var(--text-color)"
          >
            {clampedValue}
          </text>
        )}
      </svg>

      {/* Classification label */}
      {showLabel && classification && (
        <span
          className="text-[11px] font-semibold tracking-wide uppercase mt-1"
          style={{ color }}
        >
          {classification}
        </span>
      )}
    </div>
  );
};
