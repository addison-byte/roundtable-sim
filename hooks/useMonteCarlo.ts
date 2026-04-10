import { useRef, useCallback } from 'react';
import type { Action } from '@/types';
import { runSingleTrial } from '@/lib/simulation';

const CHUNK_SIZE = 500;

export function useMonteCarlo(dispatch: React.Dispatch<Action>) {
  const cancelRef = useRef(false);

  const run = useCallback(
    (n: number, m: number) => {
      cancelRef.current = false;
      dispatch({ type: 'MC_START', m });

      let fixedCount = 0;
      let optimalCount = 0;
      let completed = 0;

      function runChunk() {
        if (cancelRef.current) return;

        const end = Math.min(completed + CHUNK_SIZE, m);
        for (let i = completed; i < end; i++) {
          const result = runSingleTrial(n);
          if (result.fixedSucceeds) fixedCount++;
          if (result.optimalExists) optimalCount++;
        }
        completed = end;

        if (completed < m) {
          dispatch({ type: 'MC_PROGRESS', fixedCount, optimalCount, completed });
          setTimeout(runChunk, 0);
        } else {
          dispatch({ type: 'MC_DONE', fixedCount, optimalCount });
        }
      }

      setTimeout(runChunk, 0);
    },
    [dispatch]
  );

  const cancel = useCallback(() => {
    cancelRef.current = true;
  }, []);

  return { run, cancel };
}
