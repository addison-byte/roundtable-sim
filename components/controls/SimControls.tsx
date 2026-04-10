'use client';

import type { AnimState, AnimMode, McState } from '@/types';

interface SimControlsProps {
  animState: AnimState;
  animMode: AnimMode;
  mcState: McState;
  mcM: number;
  onNewSeating: () => void;
  onPlay: (mode: AnimMode) => void;
  onPause: () => void;
  onResume: () => void;
  onReset: () => void;
  onRunMonteCarlo: () => void;
  onMChange: (m: number) => void;
}

const M_OPTIONS = [1000, 10000, 100000];

export default function SimControls({
  animState,
  animMode,
  mcState,
  mcM,
  onNewSeating,
  onPlay,
  onPause,
  onResume,
  onReset,
  onRunMonteCarlo,
  onMChange,
}: SimControlsProps) {
  const isAnimActive = animState === 'running' || animState === 'paused';
  const isIdle = animState === 'idle' || animState === 'done';

  return (
    <div className="flex flex-col gap-4">
      {/* Seating */}
      <div className="flex gap-2">
        <button
          onClick={onNewSeating}
          className="px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded text-sm font-medium transition-colors"
        >
          New Random Seating
        </button>
      </div>

      {/* Animation controls */}
      <div className="flex flex-col gap-2">
        <p className="text-xs text-gray-400 uppercase tracking-wider">Animate Traversal</p>
        <div className="flex gap-2 flex-wrap">
          {isIdle && (
            <>
              <button
                onClick={() => onPlay('fixed')}
                className="px-3 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded text-sm font-medium transition-colors"
              >
                ▶ Fixed Start
              </button>
              <button
                onClick={() => onPlay('optimal')}
                className="px-3 py-2 bg-emerald-700 hover:bg-emerald-600 text-white rounded text-sm font-medium transition-colors"
              >
                ▶ Optimal Start
              </button>
            </>
          )}
          {animState === 'running' && (
            <button
              onClick={onPause}
              className="px-3 py-2 bg-yellow-600 hover:bg-yellow-500 text-white rounded text-sm font-medium transition-colors"
            >
              ⏸ Pause
            </button>
          )}
          {animState === 'paused' && (
            <button
              onClick={onResume}
              className="px-3 py-2 bg-yellow-600 hover:bg-yellow-500 text-white rounded text-sm font-medium transition-colors"
            >
              ▶ Resume
            </button>
          )}
          {(isAnimActive || animState === 'done') && (
            <button
              onClick={onReset}
              className="px-3 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded text-sm font-medium transition-colors"
            >
              ↺ Reset
            </button>
          )}
        </div>

        {isAnimActive && (
          <p className="text-xs text-gray-500">
            Mode: <span className={animMode === 'fixed' ? 'text-indigo-400' : 'text-emerald-400'}>
              {animMode === 'fixed' ? 'Fixed start (seat 0)' : 'Optimal start'}
            </span>
          </p>
        )}
      </div>

      {/* Monte Carlo */}
      <div className="flex flex-col gap-2">
        <p className="text-xs text-gray-400 uppercase tracking-wider">Monte Carlo</p>
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs text-gray-500">Trials:</span>
          {M_OPTIONS.map(m => (
            <button
              key={m}
              onClick={() => onMChange(m)}
              disabled={mcState === 'running'}
              className={`px-2 py-1 rounded text-xs transition-colors ${
                mcM === m
                  ? 'bg-indigo-700 text-white'
                  : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
              } disabled:opacity-50`}
            >
              {m.toLocaleString()}
            </button>
          ))}
        </div>
        <button
          onClick={onRunMonteCarlo}
          disabled={mcState === 'running'}
          className="px-4 py-2 bg-violet-700 hover:bg-violet-600 disabled:opacity-50 text-white rounded text-sm font-medium transition-colors w-fit"
        >
          {mcState === 'running' ? 'Running…' : 'Run Simulation'}
        </button>
      </div>
    </div>
  );
}
