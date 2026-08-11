export type StoneType = 0 | 1 | 2; // 0: Empty, 1: Black, 2: White

export const STONE_EMPTY: StoneType = 0;
export const STONE_BLACK: StoneType = 1;
export const STONE_WHITE: StoneType = 2;

export type GameMode = 'AI' | '2P' | 'PRACTICE';

export type AIDifficulty = 'EASY' | 'MEDIUM' | 'HARD';

export type RuleSet = 'RENJU' | 'FREESTYLE'; // Renju has forbidden moves for Black

export type ForbiddenType = 'DOUBLE_THREE' | 'DOUBLE_FOUR' | 'OVERLINE' | null;

export interface ForbiddenPoint {
  x: number;
  y: number;
  type: ForbiddenType;
  reason: string;
}

export interface Move {
  x: number;
  y: number;
  color: StoneType;
  moveNumber: number;
}

export interface WinResult {
  winner: StoneType;
  line: [number, number][]; // Coordinates of the winning 5+ stones
}

export interface GameStats {
  pvpBlackWins: number;
  pvpWhiteWins: number;
  aiWins: number; // User won against AI
  aiLosses: number; // User lost to AI
  totalGames: number;
}

export type BoardSize = 15 | 19;
