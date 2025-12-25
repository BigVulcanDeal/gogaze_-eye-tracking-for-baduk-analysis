
export type Player = 'black' | 'white' | null;

export interface GazePoint {
  x: number;
  y: number;
  timestamp: number;
}

export interface Fixation {
  x: number;
  y: number;
  duration: number;
  startTime: number;
  endTime: number;
}

export interface Saccade {
  from: GazePoint;
  to: GazePoint;
  duration: number;
}

export interface BoardState {
  grid: Player[][];
  size: number;
}

export interface ExperimentData {
  boardState: BoardState;
  gazeData: GazePoint[];
  fixations: Fixation[];
  timestamp: string;
}

export enum AppState {
  IDLE = 'IDLE',
  CALIBRATING = 'CALIBRATING',
  RECORDING = 'RECORDING',
  ANALYZING = 'ANALYZING'
}
