'use client';

import { useReducer, useCallback, useEffect } from 'react';
import type { AppState, Action, AnimMode, HistoryEntry } from '@/types';
import { generateSeating, findGuaranteedStart } from '@/lib/simulation';
import { useAnimation } from '@/hooks/useAnimation';
import { useMonteCarlo } from '@/hooks/useMonteCarlo';
import NInput from '@/components/controls/NInput';
import SimControls from '@/components/controls/SimControls';
import RoundTable from '@/components/visualization/RoundTable';
import MonteCarloPanel from '@/components/stats/MonteCarloPanel';
import HistoryTable from '@/components/stats/HistoryTable';

const DEFAULT_N = 6;
const ANIM_SPEED_MS = 350;

const initialState: AppState = {
  n: DEFAULT_N,
  seats: null,
  startIndex: 0,
  minSeatIndex: -1,
  animStep: -1,
  animTally: 0,
  animFailed: false,
  animState: 'idle',
  animMode: 'fixed',
  mcState: 'idle',
  mcProgress: 0,
  mcM: 10000,
  pFixed: null,
  pOptimal: null,
  mcTrialsCompleted: 0,
  history: [],
};

function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'SET_N':
      return {
        ...initialState,
        n: action.n,
        history: state.history,
        mcM: state.mcM,
        pFixed: null,
        pOptimal: null,
      };

    case 'NEW_SEATING': {
      const { start: guaranteedStart, minSeatIndex } = findGuaranteedStart(action.seats);
      return {
        ...state,
        seats: action.seats,
        startIndex: guaranteedStart,
        minSeatIndex,
        animStep: -1,
        animTally: 0,
        animFailed: false,
        animState: 'idle',
        animMode: 'optimal',
      };
    }

    case 'ANIM_START': {
      if (!state.seats) return state;
      const start = action.mode === 'fixed' ? 0 : state.startIndex; // startIndex already set to guaranteed start
      return {
        ...state,
        animMode: action.mode,
        startIndex: start,
        animStep: 0,
        animTally: 0,
        animFailed: false,
        animState: 'running',
      };
    }

    case 'ANIM_STEP': {
      if (!state.seats || state.animState !== 'running') return state;
      const total = state.n * 2;
      const currentStep = state.animStep;

      // Step 2N = the "return to Me" step — record history and finish
      if (currentStep >= total) {
        const entry: HistoryEntry = {
          id: Date.now(),
          n: state.n,
          mode: state.animMode,
          result: 'success',
          finalTally: state.animTally,
          startSeat: state.startIndex,
        };
        return {
          ...state,
          animStep: currentStep + 1,
          animState: 'done',
          history: [entry, ...state.history].slice(0, 50),
        };
      }

      const seatIdx = (state.startIndex + currentStep) % total;
      const seat = state.seats[seatIdx];
      const delta = seat.role === 'supporter' ? 1 : -1;
      const newTally = state.animTally + delta;
      const failed = newTally < 0;
      const nextStep = currentStep + 1;

      if (failed) {
        const entry: HistoryEntry = {
          id: Date.now(),
          n: state.n,
          mode: state.animMode,
          result: 'failed',
          finalTally: newTally,
          startSeat: state.startIndex,
        };
        return {
          ...state,
          animTally: newTally,
          animFailed: true,
          animStep: nextStep,
          animState: 'done',
          history: [entry, ...state.history].slice(0, 50),
        };
      }

      // Keep running — if nextStep === total, the next ANIM_STEP will do the Me-return
      return {
        ...state,
        animTally: newTally,
        animFailed: false,
        animStep: nextStep,
        animState: 'running',
      };
    }

    case 'ANIM_PAUSE':
      return { ...state, animState: 'paused' };

    case 'ANIM_RESUME':
      return { ...state, animState: 'running' };

    case 'ANIM_RESET': {
      const start = state.animMode === 'fixed' ? 0 : state.startIndex;
      return {
        ...state,
        animStep: -1,
        animTally: 0,
        animFailed: false,
        animState: 'idle',
        startIndex: start,
      };
    }

    case 'SET_MC_M':
      return { ...state, mcM: action.m };

    case 'MC_START':
      return { ...state, mcState: 'running', mcM: action.m, mcProgress: 0, mcTrialsCompleted: 0 };

    case 'MC_PROGRESS':
      return {
        ...state,
        mcProgress: action.completed / state.mcM,
        mcTrialsCompleted: action.completed,
        pFixed: action.fixedCount / action.completed,
        pOptimal: action.optimalCount / action.completed,
      };

    case 'MC_DONE':
      return {
        ...state,
        mcState: 'done',
        mcProgress: 1,
        mcTrialsCompleted: state.mcM,
        pFixed: action.fixedCount / state.mcM,
        pOptimal: action.optimalCount / state.mcM,
      };

    default:
      return state;
  }
}

export default function Home() {
  const [state, dispatch] = useReducer(reducer, initialState);
  const { run: runMC } = useMonteCarlo(dispatch);

  useAnimation(state.animState, state.animStep, dispatch, ANIM_SPEED_MS);

  const freshSeating = useCallback((n: number) => {
    const seats = generateSeating(n);
    dispatch({ type: 'NEW_SEATING', seats, fixedStart: 0, optimalStart: 0 });
  }, []);

  // Auto-generate initial seating on mount
  useEffect(() => { freshSeating(DEFAULT_N); }, []); // eslint-disable-line

  const handleNewSeating = useCallback(() => freshSeating(state.n), [freshSeating, state.n]);

  const handleSetN = useCallback((n: number) => {
    dispatch({ type: 'SET_N', n });
    freshSeating(n);
  }, [dispatch, freshSeating]);

  const handlePlay = useCallback((mode: AnimMode) => {
    dispatch({ type: 'ANIM_START', mode });
  }, []);

  const handleRunMC = useCallback(() => {
    // Generate fresh seating, then animate optimal start while MC runs
    const seats = generateSeating(state.n);
    dispatch({ type: 'NEW_SEATING', seats, fixedStart: 0, optimalStart: 0 });
    dispatch({ type: 'ANIM_START', mode: 'optimal' });
    runMC(state.n, state.mcM);
  }, [runMC, state.n, state.mcM]);

  return (
    <main className="min-h-screen bg-gray-950 text-white">
      <div className="max-w-2xl mx-auto px-4 py-8 flex flex-col gap-8">
        <div>
          <h1 className="text-2xl font-bold text-white">Roundtable Simulation</h1>
          <p className="text-sm text-gray-400 mt-1">
            N supporters and N opponents seated randomly. Can you complete a lap without your tally going negative?
          </p>
        </div>

        <div className="bg-gray-900 rounded-xl p-4 border border-gray-800">
          <NInput
            value={state.n}
            onChange={handleSetN}
            disabled={state.animState === 'running'}
          />
        </div>

        <div className="bg-gray-900 rounded-xl p-4 border border-gray-800">
          <RoundTable
            seats={state.seats}
            n={state.n}
            animStep={state.animStep}
            animTally={state.animTally}
            animFailed={state.animFailed}
            animState={state.animState}
            startIndex={state.startIndex}
            minSeatIndex={state.minSeatIndex}
          />
        </div>

        <div className="bg-gray-900 rounded-xl p-4 border border-gray-800">
          <SimControls
            animState={state.animState}
            animMode={state.animMode}
            mcState={state.mcState}
            mcM={state.mcM}
            onNewSeating={handleNewSeating}
            onPlay={handlePlay}
            onPause={() => dispatch({ type: 'ANIM_PAUSE' })}
            onResume={() => dispatch({ type: 'ANIM_RESUME' })}
            onReset={() => dispatch({ type: 'ANIM_RESET' })}
            onRunMonteCarlo={handleRunMC}
            onMChange={(m) => dispatch({ type: 'SET_MC_M', m })}
          />
        </div>

        <div className="bg-gray-900 rounded-xl p-4 border border-gray-800">
          <h2 className="text-sm font-semibold text-gray-300 mb-3 uppercase tracking-wider">Simulation Results</h2>
          <MonteCarloPanel
            status={state.mcState}
            progress={state.mcProgress}
            pFixed={state.pFixed}
            pOptimal={state.pOptimal}
            totalTrials={state.mcM}
            trialsCompleted={state.mcTrialsCompleted}
          />
        </div>

        {state.history.length > 0 && (
          <div className="bg-gray-900 rounded-xl p-4 border border-gray-800">
            <h2 className="text-sm font-semibold text-gray-300 mb-3 uppercase tracking-wider">Run History</h2>
            <HistoryTable history={state.history} />
          </div>
        )}

        {/* Proof insight */}
        <div className="bg-gray-900 rounded-xl p-5 border border-purple-900/50">
          <h2 className="text-sm font-semibold text-purple-300 mb-3 uppercase tracking-wider">Proof Strategy — How to Always Win</h2>
          <div className="space-y-3 text-sm text-gray-300">
            <p>
              <span className="text-purple-400 font-semibold">Theorem (Cycle Lemma):</span> For <em>any</em> circular arrangement
              of N supporters and N opponents, there always exists at least one starting position from which
              your running tally never goes negative. P(optimal) = <span className="text-emerald-400 font-bold">100%</span> — always.
            </p>
            <p>
              <span className="text-yellow-400 font-semibold">The winning strategy:</span> Compute the running tally clockwise
              from any reference seat. Find the <span className="text-purple-400">last seat where the tally reached its minimum</span>.
              Start from the <span className="text-yellow-400">very next seat</span> — you are guaranteed to never go negative.
            </p>
            <p className="text-gray-500 text-xs">
              <span className="text-gray-400">Why it works:</span> Starting right after the minimum means every subsequent
              partial sum (including the wrap-around) is ≥ 0. The total sum is 0, so the tally returns to 0 at the end —
              never dipping below because the minimum has already been "used up" before your start.
            </p>
            <p className="text-gray-500 text-xs">
              <span className="text-gray-400">P(fixed start) ≈</span> 1/(N+1) — for N=6 that is ≈14.3%.
              Only 1 in N+1 random starting positions is guaranteed to work.
              But the right choice <em>always</em> exists.
            </p>
          </div>
        </div>

        <div className="text-xs text-gray-600 space-y-1">
          <p><span className="text-gray-400">Fixed start:</span> always begin from seat 0 (clockwise of you), traverse all {state.n * 2} seats.</p>
          <p><span className="text-gray-400">Optimal start:</span> uses the Cycle Lemma strategy — guaranteed to succeed.</p>
          <p><span className="text-gray-400">Success condition:</span> running tally (supporter = +1, opponent = −1) never drops below 0.</p>
        </div>
      </div>
    </main>
  );
}
