'use client';

import type { Role } from '@/types';

interface SeatProps {
  cx: number;
  cy: number;
  r: number;
  role: Role | 'me';
  state: 'idle' | 'current' | 'visited' | 'start' | 'min';
  label?: string;
  showLabel: boolean;
}

const COLORS = {
  me: { idle: '#6366f1', visited: '#6366f1', current: '#4ade80', start: '#6366f1', min: '#6366f1' },
  supporter: { idle: '#166534', visited: '#4ade80', current: '#86efac', start: '#fbbf24', min: '#a855f7' },
  opponent: { idle: '#7f1d1d', visited: '#f87171', current: '#fca5a5', start: '#fbbf24', min: '#a855f7' },
};

export default function Seat({ cx, cy, r, role, state, label, showLabel }: SeatProps) {
  const fill = COLORS[role][state];
  const strokeColor = state === 'current' ? '#fff' : state === 'start' ? '#fbbf24' : 'transparent';
  const strokeWidth = state === 'current' ? 2.5 : state === 'start' ? 2 : 0;

  return (
    <g>
      {state === 'current' && (
        <circle
          cx={cx}
          cy={cy}
          r={r + 5}
          fill="none"
          stroke="#fff"
          strokeWidth={1.5}
          opacity={0.5}
        />
      )}
      <circle
        cx={cx}
        cy={cy}
        r={r}
        fill={fill}
        stroke={strokeColor}
        strokeWidth={strokeWidth}
        style={{ transition: 'fill 200ms ease' }}
      />
      {showLabel && label && (
        <text
          x={cx}
          y={cy + 1}
          textAnchor="middle"
          dominantBaseline="middle"
          fontSize={r * 0.85}
          fill="white"
          fontWeight="600"
          style={{ pointerEvents: 'none', userSelect: 'none' }}
        >
          {label}
        </text>
      )}
    </g>
  );
}
