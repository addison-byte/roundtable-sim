import { runSingleTrial } from '@/lib/simulation';

self.onmessage = (e: MessageEvent<{ n: number; m: number }>) => {
  const { n, m } = e.data;
  const CHUNK = 500;
  let fixedCount = 0;
  let optimalCount = 0;

  for (let i = 0; i < m; i++) {
    const result = runSingleTrial(n);
    if (result.fixedSucceeds) fixedCount++;
    if (result.optimalExists) optimalCount++;

    if ((i + 1) % CHUNK === 0) {
      self.postMessage({ type: 'progress', fixedCount, optimalCount, completed: i + 1 });
    }
  }

  self.postMessage({ type: 'done', fixedCount, optimalCount });
};
