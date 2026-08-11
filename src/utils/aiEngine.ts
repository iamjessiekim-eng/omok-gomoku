import { AIDifficulty, BoardSize, RuleSet, StoneType, STONE_BLACK, STONE_WHITE, STONE_EMPTY } from '../types';
import { DIRECTIONS, getForbiddenMove, getLineSequence, isValidCoord } from './omokRules';

interface PointScore {
  x: number;
  y: number;
  score: number;
}

// Evaluate strategic value of a cell for a color
function evaluatePoint(
  board: StoneType[][],
  x: number,
  y: number,
  color: StoneType,
  ruleSet: RuleSet,
  size: BoardSize
): number {
  const opponent = color === STONE_BLACK ? STONE_WHITE : STONE_BLACK;
  let score = 0;

  // Center proximity bonus (controlling the center is critical in Omok)
  const center = (size - 1) / 2;
  const distFromCenter = Math.abs(x - center) + Math.abs(y - center);
  score += Math.max(0, (size - distFromCenter));

  // Evaluate line patterns in all 4 directions
  for (const [dx, dy] of DIRECTIONS) {
    // Check 5-window around (x, y)
    for (let offset = -4; offset <= 0; offset++) {
      let myStones = 0;
      let oppStones = 0;
      let emptyCount = 0;

      for (let i = 0; i < 5; i++) {
        const nx = x + dx * (offset + i);
        const ny = y + dy * (offset + i);

        if (!isValidCoord(nx, ny, size)) {
          oppStones++; // Out of bounds counts as blocked
          continue;
        }

        const cell = board[ny][nx];
        if (cell === color) {
          myStones++;
        } else if (cell === opponent) {
          oppStones++;
        } else {
          emptyCount++;
        }
      }

      // Pattern scoring
      if (oppStones === 0) {
        if (myStones === 4) score += 100000;  // Immediate win or 5-in-a-row setup
        else if (myStones === 3) score += 5000; // Open 4 setup
        else if (myStones === 2) score += 300;  // Open 3 setup
        else if (myStones === 1) score += 30;
      }
    }
  }

  return score;
}

export function getAIMove(
  board: StoneType[][],
  aiColor: StoneType,
  difficulty: AIDifficulty,
  ruleSet: RuleSet,
  size: BoardSize
): { x: number; y: number } {
  const emptyPoints: { x: number; y: number }[] = [];
  const opponent = aiColor === STONE_BLACK ? STONE_WHITE : STONE_BLACK;

  // Collect candidate empty points (only ones adjacent to existing stones or near center)
  let hasStones = false;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      if (board[y][x] !== STONE_EMPTY) {
        hasStones = true;
      }
    }
  }

  // If board is empty, place near center
  if (!hasStones) {
    const center = Math.floor(size / 2);
    return { x: center, y: center };
  }

  // Find empty points with nearby stones (radius 2)
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      if (board[y][x] === STONE_EMPTY) {
        // Is if Black and Renju, check if forbidden
        if (aiColor === STONE_BLACK && getForbiddenMove(board, x, y, ruleSet, size)) {
          continue; // AI Black avoids forbidden moves
        }

        let isNear = false;
        for (let dy = -2; dy <= 2; dy++) {
          for (let dx = -2; dx <= 2; dx++) {
            const nx = x + dx;
            const ny = y + dy;
            if (isValidCoord(nx, ny, size) && board[ny][nx] !== STONE_EMPTY) {
              isNear = true;
              break;
            }
          }
          if (isNear) break;
        }

        if (isNear) {
          emptyPoints.push({ x, y });
        }
      }
    }
  }

  if (emptyPoints.length === 0) {
    // Fallback: pick center
    const center = Math.floor(size / 2);
    return { x: center, y: center };
  }

  // Evaluate candidate moves
  const scoredPoints: PointScore[] = emptyPoints.map(({ x, y }) => {
    // Attack score (how good for AI)
    const attackScore = evaluatePoint(board, x, y, aiColor, ruleSet, size);
    // Defense score (how critical to block opponent)
    const defenseScore = evaluatePoint(board, x, y, opponent, ruleSet, size);

    let totalScore = 0;

    // Check for immediate win for AI
    board[y][x] = aiColor;
    let isWinForAI = false;
    for (const [dx, dy] of DIRECTIONS) {
      const { count } = getLineSequence(board, x, y, dx, dy, aiColor, size);
      if (aiColor === STONE_BLACK) {
        if (ruleSet === 'RENJU' ? count === 5 : count >= 5) isWinForAI = true;
      } else {
        if (count >= 5) isWinForAI = true;
      }
    }
    board[y][x] = STONE_EMPTY;

    if (isWinForAI) {
      return { x, y, score: 10000000 }; // Winning move takes top priority!
    }

    // Check if blocking opponent's immediate win
    board[y][x] = opponent;
    let isOpponentWin = false;
    for (const [dx, dy] of DIRECTIONS) {
      const { count } = getLineSequence(board, x, y, dx, dy, opponent, size);
      if (opponent === STONE_BLACK) {
        if (ruleSet === 'RENJU' ? count === 5 : count >= 5) isOpponentWin = true;
      } else {
        if (count >= 5) isOpponentWin = true;
      }
    }
    board[y][x] = STONE_EMPTY;

    if (isOpponentWin) {
      return { x, y, score: 5000000 }; // Blocking opponent win takes second priority!
    }

    if (difficulty === 'EASY') {
      // Easy: mostly defense/attack with high randomness
      totalScore = attackScore + defenseScore + Math.random() * 2000;
    } else if (difficulty === 'MEDIUM') {
      // Medium: balanced attack and defense
      totalScore = attackScore * 1.1 + defenseScore * 1.0 + Math.random() * 200;
    } else {
      // Hard: Aggressive threat prioritization + double-four / double-three combo awareness
      totalScore = attackScore * 1.3 + defenseScore * 1.25;

      // Add bonus for forcing moves (creating open 3s or 4s)
      board[y][x] = aiColor;
      for (const [dx, dy] of DIRECTIONS) {
        const { count } = getLineSequence(board, x, y, dx, dy, aiColor, size);
        if (count === 4) totalScore += 80000;
        else if (count === 3) totalScore += 15000;
      }
      board[y][x] = STONE_EMPTY;
    }

    return { x, y, score: totalScore };
  });

  // Sort candidate points by score descending
  scoredPoints.sort((a, b) => b.score - a.score);

  if (difficulty === 'EASY' && scoredPoints.length > 3) {
    // Pick from top 3 randomly
    const pickIndex = Math.floor(Math.random() * Math.min(3, scoredPoints.length));
    return { x: scoredPoints[pickIndex].x, y: scoredPoints[pickIndex].y };
  }

  return { x: scoredPoints[0].x, y: scoredPoints[0].y };
}
