'use client';

import type { McState } from '@/types';

interface MonteCarloProps {
  status: McState;
  progress: number;
  pFixed: number | null;
  pOptimal: number | null;
  totalTrials: number;
  trialsCompleted: number;
}

function ProbCard({ label, prob, color }: { label: string; prob: number | null; color: string }) {
  return (
    <div className={`flex-1 rounded-lg p-4 bg-gray-800 border border-gray-700`}>
      <p className="text-xs text-gray-400 mb-1">{label}</p>
      <p className={`text-3xl font-bold ${color}`}>
        {prob === null ? '—' : `${(prob * 100).toFixed(1)}%`}
      </p>
      {prob !== null && (
        <p className="text-xs text-gray-500 mt-1">
          {prob === 0 ? 'Never succeeded' : prob === 1 ? 'Always succeeded' : `≈ 1 in ${(1 / prob).toFixed(1)}`}
        </p>
      )}
    </div>
  );
}

export default function MonteCarloPanel({
  status,
  progress,
  pFixed,
  pOptimal,
  totalTrials,
  trialsCompleted,
}: MonteCarloProps) {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex gap-3">
        <ProbCard
          label="P(fixed start succeeds)"
          prob={pFixed}
          color="text-indigo-400"
        />
        <ProbCard
          label="P(optimal start exists)"
          prob={pOptimal}
          color="text-emerald-400"
        />
      </div>

      {status === 'running' && (
        <div className="flex flex-col gap-1">
          <div className="flex justify-between text-xs text-gray-500">
            <span>Running {totalTrials.toLocaleString()} trials…</span>
            <span>{trialsCompleted.toLocaleString()} / {totalTrials.toLocaleString()}</span>
          </div>
          <div className="w-full bg-gray-700 rounded-full h-1.5">
            <div
              className="bg-violet-500 h-1.5 rounded-full transition-all duration-300"
              style={{ width: `${progress * 100}%` }}
            />
          </div>
        </div>
      )}

      {status === 'done' && (
        <p className="text-xs text-gray-500">
          Completed {totalTrials.toLocaleString()} trials
          {pOptimal !== null && pFixed !== null && pOptimal > pFixed && (
            <span className="text-emerald-500">
              {' '}— optimal start is {((pOptimal - pFixed) * 100).toFixed(1)}pp better than fixed
            </span>
          )}
        </p>
      )}

      {status === 'idle' && pFixed === null && (
        <p className="text-xs text-gray-600">Run a simulation to see probabilities</p>
      )}
    </div>
  );
}
