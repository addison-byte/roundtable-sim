import { useEffect } from 'react';
import type { AnimState, Action } from '@/types';

export function useAnimation(
  animState: AnimState,
  animStep: number,
  dispatch: React.Dispatch<Action>,
  speedMs: number
) {
  useEffect(() => {
    if (animState !== 'running') return;
    const t = setTimeout(() => {
      dispatch({ type: 'ANIM_STEP' });
    }, speedMs);
    return () => clearTimeout(t);
  }, [animState, animStep, dispatch, speedMs]);
}
