'use client';

import { useMemo } from 'react';
import type { SeatData } from '@/types';
import { seatPosition, mePosition, seatRadius, tableRadius } from '@/lib/geometry';
import Seat from './Seat';
import TallyDisplay from './TallyDisplay';

const SVG_SIZE = 400;
const CX = SVG_SIZE / 2;
const CY = SVG_SIZE / 2;

interface RoundTableProps {
  seats: SeatData[] | null;
  n: number;
  animStep: number;
  animTally: number;
  animFailed: boolean;
  animState: string;
  startIndex: number;
  minSeatIndex: number; // seat where running tally (from 0) hit its min — the "proof pivot"
}

export default function RoundTable({
  seats,
  n,
  animStep,
  animTally,
  animFailed,
  animState,
  startIndex,
  minSeatIndex,
}: RoundTableProps) {
  const total = n * 2;
  const tRadius = tableRadius(SVG_SIZE);
  const sr = seatRadius(n);
  const showLabel = n <= 20;

  const seatPositions = useMemo(() => {
    return Array.from({ length: total }, (_, i) =>
      seatPosition(i, total, CX, CY, tRadius)
    );
  }, [total, tRadius]);

  const mePos = useMemo(() => mePosition(CX, CY, tRadius), [tRadius]);

  const done = animState === 'done';
  const succeeded = done && !animFailed;

  type SeatState = 'idle' | 'current' | 'visited' | 'start' | 'min';

  // animStep >= total means we've processed all seats and are back at Me
  const atMe = animStep >= total && !animFailed;
  const lastSeatPos = seats && animStep >= total
    ? seatPositions[(startIndex + total - 1) % total]
    : null;

  return (
    <svg
      width={SVG_SIZE}
      height={SVG_SIZE}
      viewBox={`0 0 ${SVG_SIZE} ${SVG_SIZE}`}
      className="w-full max-w-md mx-auto"
    >
      {/* Table surface */}
      <circle
        cx={CX}
        cy={CY}
        r={tRadius * 0.55}
        fill="#1f2937"
        stroke="#374151"
        strokeWidth={1}
      />

      {/* Traversal path lines between visited seats */}
      {seats && animStep >= 1 &&
        Array.from({ length: Math.min(animStep, total) }, (_, i) => {
          const fromIdx = (startIndex + i - 1 + total) % total;
          const toIdx = (startIndex + i) % total;
          const from = seatPositions[fromIdx];
          const to = seatPositions[toIdx];
          return (
            <line
              key={`path-${i}`}
              x1={from.x}
              y1={from.y}
              x2={to.x}
              y2={to.y}
              stroke="#4b5563"
              strokeWidth={1.5}
              strokeDasharray="3 3"
            />
          );
        })
      }

      {/* Closing line: last seat → Me (when returning or done successfully) */}
      {lastSeatPos && (
        <line
          x1={lastSeatPos.x}
          y1={lastSeatPos.y}
          x2={mePos.x}
          y2={mePos.y}
          stroke={succeeded ? '#4ade80' : '#4b5563'}
          strokeWidth={1.5}
          strokeDasharray="3 3"
        />
      )}

      {/* Seats */}
      {seats
        ? seats.map((seat, i) => {
            const pos = seatPositions[i];
            let state: SeatState = 'idle';

            if (animStep < 0) {
              if (i === startIndex) state = 'start';
              else if (i === minSeatIndex) state = 'min';
              else state = 'idle';
            } else if (animStep >= total) {
              // All seats visited
              state = 'visited';
            } else {
              const stepOfThisSeat = ((i - startIndex) % total + total) % total;
              if (stepOfThisSeat === animStep) state = 'current';
              else if (stepOfThisSeat < animStep) state = 'visited';
              else state = 'idle';
            }

            return (
              <Seat
                key={seat.id}
                cx={pos.x}
                cy={pos.y}
                r={sr}
                role={seat.role}
                state={state}
                label={seat.role === 'supporter' ? '+1' : '-1'}
                showLabel={showLabel}
              />
            );
          })
        : Array.from({ length: total }, (_, i) => {
            const pos = seatPositions[i];
            return (
              <circle
                key={i}
                cx={pos.x}
                cy={pos.y}
                r={sr}
                fill="#374151"
                stroke="#4b5563"
                strokeWidth={1}
              />
            );
          })}

      {/* Me seat — never changes state, not part of the tally */}
      <Seat
        cx={mePos.x}
        cy={mePos.y}
        r={sr + 2}
        role="me"
        state="idle"
        label="Me"
        showLabel={true}
      />

      {/* Tally */}
      <TallyDisplay
        tally={animTally}
        failed={animFailed}
        done={done}
        succeeded={succeeded}
        animStep={animStep}
      />

      {/* Legend */}
      <g transform={`translate(10, ${SVG_SIZE - 76})`}>
        <circle cx={8} cy={8} r={6} fill="#166534" />
        <text x={18} y={12} fontSize={10} fill="#9ca3af">Supporter</text>
        <circle cx={8} cy={26} r={6} fill="#7f1d1d" />
        <text x={18} y={30} fontSize={10} fill="#9ca3af">Opponent</text>
        <circle cx={8} cy={44} r={6} fill="#fbbf24" />
        <text x={18} y={48} fontSize={10} fill="#9ca3af">Winning start</text>
        <circle cx={8} cy={62} r={6} fill="#a855f7" />
        <text x={18} y={66} fontSize={10} fill="#9ca3af">Running min</text>
      </g>
    </svg>
  );
}
