import type { SeatData, TrialResult } from '@/types';

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function generateSeating(n: number): SeatData[] {
  const seats: SeatData[] = [
    ...Array.from({ length: n }, (_, i) => ({ id: i, role: 'supporter' as const })),
    ...Array.from({ length: n }, (_, i) => ({ id: n + i, role: 'opponent' as const })),
  ];
  return shuffle(seats);
}

// Traverse all 2N seats starting at startIndex (0-based, wrapping).
// Returns true if running tally never goes strictly below 0.
export function checkTraversal(seats: SeatData[], startIndex: number): boolean {
  const total = seats.length;
  let tally = 0;
  for (let i = 0; i < total; i++) {
    const seat = seats[(startIndex + i) % total];
    tally += seat.role === 'supporter' ? 1 : -1;
    if (tally < 0) return false;
  }
  return true;
}

export function checkFixed(seats: SeatData[]): boolean {
  return checkTraversal(seats, 0);
}

export function checkOptimal(seats: SeatData[]): boolean {
  for (let i = 0; i < seats.length; i++) {
    if (checkTraversal(seats, i)) return true;
  }
  return false;
}

// Returns the first valid starting index, or -1 if none exists.
export function findOptimalStart(seats: SeatData[]): number {
  for (let i = 0; i < seats.length; i++) {
    if (checkTraversal(seats, i)) return i;
  }
  return -1;
}

// Cycle Lemma approach: finds the guaranteed winning start in O(N).
// Computes running tally from seat 0; the valid start is the seat
// AFTER the last position where the running tally reached its minimum.
export function findGuaranteedStart(seats: SeatData[]): { start: number; minSeatIndex: number } {
  const total = seats.length;
  let tally = 0;
  let minTally = Infinity;
  let lastMinIndex = -1;

  for (let i = 0; i < total; i++) {
    tally += seats[i].role === 'supporter' ? 1 : -1;
    if (tally <= minTally) {
      minTally = tally;
      lastMinIndex = i;
    }
  }

  // The seat right after the last minimum is the guaranteed start
  const guaranteedStart = (lastMinIndex + 1) % total;
  return { start: guaranteedStart, minSeatIndex: lastMinIndex };
}

export function runSingleTrial(n: number): TrialResult {
  const seats = generateSeating(n);
  return {
    fixedSucceeds: checkFixed(seats),
    optimalExists: checkOptimal(seats),
  };
}
