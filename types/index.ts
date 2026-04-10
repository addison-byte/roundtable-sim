export type Role = 'supporter' | 'opponent';

export interface SeatData {
  id: number;
  role: Role;
}

export interface TrialResult {
  fixedSucceeds: boolean;
  optimalExists: boolean;
}

export type AnimState = 'idle' | 'running' | 'paused' | 'done';
export type McState = 'idle' | 'running' | 'done';
export type AnimMode = 'fixed' | 'optimal';

export interface HistoryEntry {
  id: number;
  n: number;
  mode: AnimMode;
  result: 'success' | 'failed';
  finalTally: number;
  startSeat: number;
}

export interface AppState {
  n: number;
  seats: SeatData[] | null;
  startIndex: number;
  minSeatIndex: number; // last seat where running tally from seat 0 hit its minimum
  // animStep: -1 = idle, 0..2N-1 = visiting that seat, 2N = returning to Me, >2N = done
  animStep: number;
  animTally: number;
  animFailed: boolean;
  animState: AnimState;
  animMode: AnimMode;
  mcState: McState;
  mcProgress: number;
  mcM: number;
  pFixed: number | null;
  pOptimal: number | null;
  mcTrialsCompleted: number;
  history: HistoryEntry[];
}

export type Action =
  | { type: 'SET_N'; n: number }
  | { type: 'NEW_SEATING'; seats: SeatData[]; fixedStart: number; optimalStart: number }
  | { type: 'ANIM_START'; mode: AnimMode }
  | { type: 'ANIM_STEP' }
  | { type: 'ANIM_PAUSE' }
  | { type: 'ANIM_RESUME' }
  | { type: 'ANIM_RESET' }
  | { type: 'MC_START'; m: number }
  | { type: 'SET_MC_M'; m: number }
  | { type: 'MC_PROGRESS'; fixedCount: number; optimalCount: number; completed: number }
  | { type: 'MC_DONE'; fixedCount: number; optimalCount: number };
