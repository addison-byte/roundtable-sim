'use client';

interface TallyDisplayProps {
  tally: number;
  failed: boolean;
  done: boolean;
  succeeded: boolean;
  animStep: number;
}

export default function TallyDisplay({ tally, failed, done, succeeded, animStep }: TallyDisplayProps) {
  if (animStep < 0) {
    return (
      <text
        x="50%"
        y="50%"
        textAnchor="middle"
        dominantBaseline="middle"
        fontSize={14}
        fill="#6b7280"
      >
        Press Play
      </text>
    );
  }

  const color = failed ? '#ef4444' : succeeded && done ? '#4ade80' : '#f9fafb';
  const label = failed ? 'FAILED' : done && succeeded ? 'SUCCESS' : `Tally`;
  const value = failed ? '✗' : done && succeeded ? '✓' : tally >= 0 ? `+${tally}` : `${tally}`;

  return (
    <g>
      <text
        x="50%"
        y="46%"
        textAnchor="middle"
        dominantBaseline="middle"
        fontSize={11}
        fill="#9ca3af"
        fontWeight="500"
      >
        {label}
      </text>
      <text
        x="50%"
        y="56%"
        textAnchor="middle"
        dominantBaseline="middle"
        fontSize={28}
        fill={color}
        fontWeight="700"
        style={{ transition: 'fill 200ms ease' }}
      >
        {value}
      </text>
    </g>
  );
}
