import { BoardSize, ForbiddenType, ForbiddenPoint, RuleSet, StoneType, STONE_BLACK, STONE_WHITE, STONE_EMPTY, WinResult } from '../types';

// Direction vectors [dx, dy]
export const DIRECTIONS: [number, number][] = [
  [1, 0],  // Horizontal
  [0, 1],  // Vertical
  [1, 1],  // Diagonal down-right
  [1, -1], // Diagonal up-right
];

export function createEmptyBoard(size: BoardSize): StoneType[][] {
  return Array.from({ length: size }, () => Array(size).fill(STONE_EMPTY));
}

export function isValidCoord(x: number, y: number, size: BoardSize): boolean {
  return x >= 0 && x < size && y >= 0 && y < size;
}

// Check continuous line length passing through (x, y) in direction (dx, dy)
export function getLineSequence(
  board: StoneType[][],
  x: number,
  y: number,
  dx: number,
  dy: number,
  color: StoneType,
  size: BoardSize
): { count: number; line: [number, number][] } {
  const line: [number, number][] = [[x, y]];

  // Forward
  let step = 1;
  while (true) {
    const nx = x + dx * step;
    const ny = y + dy * step;
    if (isValidCoord(nx, ny, size) && board[ny][nx] === color) {
      line.push([nx, ny]);
      step++;
    } else {
      break;
    }
  }

  // Backward
  step = 1;
  while (true) {
    const nx = x - dx * step;
    const ny = y - dy * step;
    if (isValidCoord(nx, ny, size) && board[ny][nx] === color) {
      line.unshift([nx, ny]);
      step++;
    } else {
      break;
    }
  }

  return { count: line.length, line };
}

// Check if a move results in a win
export function checkWin(
  board: StoneType[][],
  x: number,
  y: number,
  color: StoneType,
  ruleSet: RuleSet,
  size: BoardSize
): WinResult | null {
  if (board[y][x] !== color) return null;

  for (const [dx, dy] of DIRECTIONS) {
    const { count, line } = getLineSequence(board, x, y, dx, dy, color, size);

    if (color === STONE_WHITE) {
      // White wins on 5 or more (including overline)
      if (count >= 5) {
        return { winner: STONE_WHITE, line };
      }
    } else if (color === STONE_BLACK) {
      if (ruleSet === 'RENJU') {
        // Renju: Black wins strictly on EXACTLY 5
        if (count === 5) {
          return { winner: STONE_BLACK, line };
        }
        // 6+ for Black is an overline (forbidden) - handled in forbidden check
      } else {
        // Freestyle: 5 or more wins
        if (count >= 5) {
          return { winner: STONE_BLACK, line };
        }
      }
    }
  }

  return null;
}

// Check overline (6+ connected stones for Black)
function isOverline(board: StoneType[][], x: number, y: number, size: BoardSize): boolean {
  for (const [dx, dy] of DIRECTIONS) {
    const { count } = getLineSequence(board, x, y, dx, dy, STONE_BLACK, size);
    if (count >= 6) {
      return true;
    }
  }
  return false;
}

// Helper to simulate placing a stone
function simulateMove<T>(
  board: StoneType[][],
  x: number,
  y: number,
  color: StoneType,
  fn: () => T
): T {
  const original = board[y][x];
  board[y][x] = color;
  const result = fn();
  board[y][x] = original;
  return result;
}

// Count distinct four patterns formed by placing Black stone at (x, y) in direction (dx, dy)
// A "Four" (사) is a 4-stone group that can become 5 with 1 additional move.
// Two windows are the same four if they share the same 4 black stones (e.g. an open four
// has two completion points but is still a single four) - distinct black-stone sets count
// as separate fours, which is required to catch double-fours formed within one direction
// (e.g. "_BBBB_BBB" placed at the middle gap creates two independent four-threats).
function countFoursInDirection(
  board: StoneType[][],
  x: number,
  y: number,
  dx: number,
  dy: number,
  size: BoardSize
): number {
  const fourSignatures = new Set<string>();

  // Search a local window of length 5 containing (x,y)
  for (let offset = -4; offset <= 0; offset++) {
    let blackCount = 0;
    let emptyCoords: [number, number][] = [];
    let blackCoords: [number, number][] = [];
    let isValidWindow = true;

    for (let i = 0; i < 5; i++) {
      const step = offset + i;
      const nx = x + dx * step;
      const ny = y + dy * step;

      if (!isValidCoord(nx, ny, size)) {
        isValidWindow = false;
        break;
      }

      const cell = board[ny][nx];
      if (cell === STONE_WHITE) {
        isValidWindow = false;
        break;
      } else if (cell === STONE_BLACK) {
        blackCount++;
        blackCoords.push([nx, ny]);
      } else {
        emptyCoords.push([nx, ny]);
      }
    }

    if (isValidWindow && blackCount === 4 && emptyCoords.length === 1) {
      // Check if placing at emptyCoord forms an exact 5 (winning line)
      const [ex, ey] = emptyCoords[0];
      const formsFive = simulateMove(board, ex, ey, STONE_BLACK, () => {
        const { count } = getLineSequence(board, ex, ey, dx, dy, STONE_BLACK, size);
        return count === 5;
      });

      if (formsFive) {
        const signature = blackCoords.map(([bx, by]) => `${bx},${by}`).join('|');
        fourSignatures.add(signature);
      }
    }
  }

  return fourSignatures.size;
}

// Check if placing Black at (x,y) creates an "Open Three" (열린 삼) in direction (dx,dy)
// An Open Three is a 3-stone pattern where placing ONE stone creates an unblocked Open Four (열린 사).
function isOpenThreeInDirection(
  board: StoneType[][],
  x: number,
  y: number,
  dx: number,
  dy: number,
  size: BoardSize
): boolean {
  // Try all empty cells nearby in this line direction to see if placing Black creates a valid Open Four
  for (let step = -4; step <= 4; step++) {
    if (step === 0) continue;
    const ex = x + dx * step;
    const ey = y + dy * step;

    if (isValidCoord(ex, ey, size) && board[ey][ex] === STONE_EMPTY) {
      // Simulate placing stone at (ex, ey)
      const isOpenFour = simulateMove(board, ex, ey, STONE_BLACK, () => {
        // Does this form an Open Four?
        // An Open Four is a 4-stone line open at both ends that can reach 5 from either end.
        return isOpenFourInDirection(board, ex, ey, dx, dy, size);
      });

      if (isOpenFour) {
        return true;
      }
    }
  }
  return false;
}

// Check if (x,y) is part of an Open Four in direction (dx,dy)
function isOpenFourInDirection(
  board: StoneType[][],
  x: number,
  y: number,
  dx: number,
  dy: number,
  size: BoardSize
): boolean {
  // Find continuous line sequence containing (x,y)
  const { count } = getLineSequence(board, x, y, dx, dy, STONE_BLACK, size);
  if (count !== 4) return false;

  // Find ends of the 4 continuous stones
  let minStep = 0;
  while (isValidCoord(x + dx * (minStep - 1), y + dy * (minStep - 1), size) &&
         board[y + dy * (minStep - 1)][x + dx * (minStep - 1)] === STONE_BLACK) {
    minStep--;
  }

  let maxStep = 0;
  while (isValidCoord(x + dx * (maxStep + 1), y + dy * (maxStep + 1), size) &&
         board[y + dy * (maxStep + 1)][x + dx * (maxStep + 1)] === STONE_BLACK) {
    maxStep++;
  }

  const leftX = x + dx * (minStep - 1);
  const leftY = y + dy * (minStep - 1);
  const rightX = x + dx * (maxStep + 1);
  const rightY = y + dy * (maxStep + 1);

  // Both ends must be empty and valid
  const leftOpen = isValidCoord(leftX, leftY, size) && board[leftY][leftX] === STONE_EMPTY;
  const rightOpen = isValidCoord(rightX, rightY, size) && board[rightY][rightX] === STONE_EMPTY;

  return leftOpen && rightOpen;
}

// Main Renju Forbidden Move Evaluator for Black
export function getForbiddenMove(
  board: StoneType[][],
  x: number,
  y: number,
  ruleSet: RuleSet,
  size: BoardSize
): ForbiddenPoint | null {
  if (ruleSet !== 'RENJU') return null;
  if (board[y][x] !== STONE_EMPTY) return null;

  // Temporarily place Black
  return simulateMove(board, x, y, STONE_BLACK, () => {
    // 1. Check if placing here creates an exact 5 in a row.
    // In Renju, forming an EXACT 5 OVERRIDES forbidden 3x3 or 4x4! (5 in a row is an instant win!)
    for (const [dx, dy] of DIRECTIONS) {
      const { count } = getLineSequence(board, x, y, dx, dy, STONE_BLACK, size);
      if (count === 5) {
        return null; // Not forbidden, it's a winning 5!
      }
    }

    // 2. Check Overline (6+)
    if (isOverline(board, x, y, size)) {
      return {
        x,
        y,
        type: 'OVERLINE',
        reason: '육목 금수 (6개 이상 연결 불가)',
      };
    }

    // 3. Count Fours across all 4 directions (a single direction can itself contain
    // two distinct fours, so we sum total fours rather than counting directions)
    let totalFours = 0;
    for (const [dx, dy] of DIRECTIONS) {
      totalFours += countFoursInDirection(board, x, y, dx, dy, size);
    }

    if (totalFours >= 2) {
      return {
        x,
        y,
        type: 'DOUBLE_FOUR',
        reason: '사사 금수 (동시 4-4 생성 불가)',
      };
    }

    // 4. Count Open Threes across all 4 directions
    let openThreeDirectionsCount = 0;
    for (const [dx, dy] of DIRECTIONS) {
      if (isOpenThreeInDirection(board, x, y, dx, dy, size)) {
        openThreeDirectionsCount++;
      }
    }

    if (openThreeDirectionsCount >= 2) {
      return {
        x,
        y,
        type: 'DOUBLE_THREE',
        reason: '삼삼 금수 (동시 열린 3-3 생성 불가)',
      };
    }

    return null;
  });
}

// Find all forbidden points on the board for Black
export function getAllForbiddenPoints(
  board: StoneType[][],
  ruleSet: RuleSet,
  size: BoardSize
): ForbiddenPoint[] {
  if (ruleSet !== 'RENJU') return [];

  const forbiddenList: ForbiddenPoint[] = [];
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      if (board[y][x] === STONE_EMPTY) {
        const forbidden = getForbiddenMove(board, x, y, ruleSet, size);
        if (forbidden) {
          forbiddenList.push(forbidden);
        }
      }
    }
  }
  return forbiddenList;
}
