import React, { useState, useRef, useEffect } from 'react';
import { BoardSize, ForbiddenPoint, Move, RuleSet, StoneType, STONE_BLACK, STONE_WHITE, STONE_EMPTY, WinResult } from '../types';
import { isValidCoord } from '../utils/omokRules';

interface WoodBoardProps {
  board: StoneType[][];
  boardSize: BoardSize;
  currentTurn: StoneType;
  ruleSet: RuleSet;
  lastMove: Move | null;
  winResult: WinResult | null;
  moveHistory: Move[];
  forbiddenPoints: ForbiddenPoint[];
  showMoveNumbers: boolean;
  showForbiddenGuide: boolean;
  isAiThinking: boolean;
  onPlaceStone: (x: number, y: number) => void;
  onForbiddenAttempt: (point: ForbiddenPoint) => void;
}

export const WoodBoard: React.FC<WoodBoardProps> = ({
  board,
  boardSize,
  currentTurn,
  ruleSet,
  lastMove,
  winResult,
  moveHistory,
  forbiddenPoints,
  showMoveNumbers,
  showForbiddenGuide,
  isAiThinking,
  onPlaceStone,
  onForbiddenAttempt,
}) => {
  const [hoverCoord, setHoverCoord] = useState<{ x: number; y: number } | null>(null);
  const boardRef = useRef<HTMLDivElement>(null);

  // Get Star Points (화점) coordinates based on board size
  const getStarPoints = (): [number, number][] => {
    if (boardSize === 15) {
      return [
        [3, 3],
        [3, 11],
        [7, 7], // 천원 (Center)
        [11, 3],
        [11, 11],
      ];
    } else {
      return [
        [3, 3], [3, 9], [3, 15],
        [9, 3], [9, 9], [9, 15],
        [15, 3], [15, 9], [15, 15],
      ];
    }
  };

  const starPoints = getStarPoints();

  // Column labels: A ~ O or A ~ S (Skipping 'I' traditionally, but A~O/S standard)
  const getColLabel = (colIdx: number): string => {
    const charCode = 65 + colIdx; // A = 65
    return String.fromCharCode(charCode);
  };

  // Convert mouse/touch event coordinates to grid (x, y)
  const getGridCoordsFromEvent = (e: React.MouseEvent<HTMLDivElement> | React.TouchEvent<HTMLDivElement>) => {
    if (!boardRef.current) return null;

    const rect = boardRef.current.getBoundingClientRect();
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;

    const relX = clientX - rect.left;
    const relY = clientY - rect.top;

    // Board padding margin inside container (approx 5% padding)
    const padding = rect.width * 0.05;
    const innerWidth = rect.width - padding * 2;
    const cellSize = innerWidth / (boardSize - 1);

    const x = Math.round((relX - padding) / cellSize);
    const y = Math.round((relY - padding) / cellSize);

    if (isValidCoord(x, y, boardSize)) {
      return { x, y };
    }
    return null;
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (winResult || isAiThinking) {
      setHoverCoord(null);
      return;
    }
    const coords = getGridCoordsFromEvent(e);
    setHoverCoord(coords);
  };

  const handleMouseLeave = () => {
    setHoverCoord(null);
  };

  const handleClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (winResult || isAiThinking) return;

    const coords = getGridCoordsFromEvent(e);
    if (!coords) return;

    const { x, y } = coords;

    // Check if cell is occupied
    if (board[y][x] !== STONE_EMPTY) return;

    // Check if it is a forbidden move for Black under Renju
    if (currentTurn === STONE_BLACK && ruleSet === 'RENJU') {
      const forbidden = forbiddenPoints.find((p) => p.x === x && p.y === y);
      if (forbidden) {
        onForbiddenAttempt(forbidden);
        return;
      }
    }

    onPlaceStone(x, y);
  };

  // Map moveHistory to look up move numbers quickly
  const moveNumberMap = React.useMemo(() => {
    const map = new Map<string, number>();
    moveHistory.forEach((move) => {
      map.set(`${move.x},${move.y}`, move.moveNumber);
    });
    return map;
  }, [moveHistory]);

  // Check if a coord is in win line
  const isWinningStone = (x: number, y: number): boolean => {
    if (!winResult) return false;
    return winResult.line.some(([wx, wy]) => wx === x && wy === y);
  };

  // Check if current hover coord is a forbidden point
  const currentHoverForbidden = React.useMemo(() => {
    if (!hoverCoord || currentTurn !== STONE_BLACK || ruleSet !== 'RENJU') return null;
    return forbiddenPoints.find((p) => p.x === hoverCoord.x && p.y === hoverCoord.y) || null;
  }, [hoverCoord, currentTurn, ruleSet, forbiddenPoints]);

  return (
    <div id="wood-board-wrapper" className="w-full flex flex-col items-center justify-center select-none py-2 px-1">
      {/* Wooden Board Container */}
      <div className="relative p-3 md:p-6 rounded-2xl shadow-xs bg-white border border-slate-200 max-w-2xl w-full aspect-square flex flex-col justify-between">
        {/* Board Surface Texture */}
        <div
          ref={boardRef}
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
          onClick={handleClick}
          className="relative w-full h-full rounded-xl cursor-pointer shadow-inner overflow-hidden border border-amber-900/40 touch-manipulation"
          style={{
            backgroundColor: '#e3a857',
            backgroundImage: `
              radial-gradient(circle at 50% 50%, rgba(255, 235, 185, 0.25), rgba(160, 95, 25, 0.35)),
              repeating-linear-gradient(45deg, rgba(0,0,0,0.02) 0px, rgba(0,0,0,0.02) 2px, transparent 2px, transparent 6px)
            `,
            boxShadow: 'inset 0 0 30px rgba(100, 50, 10, 0.4), inset 0 0 4px rgba(0,0,0,0.6)',
          }}
        >
          {/* Grid SVG Overlay */}
          <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 100 100" preserveAspectRatio="none">
            {/* Draw Grid Lines */}
            {Array.from({ length: boardSize }).map((_, idx) => {
              // Calculate percentage positions for margin padding (5% to 95%)
              const pos = 5 + (idx * 90) / (boardSize - 1);
              return (
                <React.Fragment key={`grid-lines-${idx}`}>
                  {/* Horizontal Line */}
                  <line
                    x1="5"
                    y1={pos}
                    x2="95"
                    y2={pos}
                    stroke="#42210b"
                    strokeWidth="0.4"
                    strokeLinecap="round"
                  />
                  {/* Vertical Line */}
                  <line
                    x1={pos}
                    y1="5"
                    x2={pos}
                    y2="95"
                    stroke="#42210b"
                    strokeWidth="0.4"
                    strokeLinecap="round"
                  />
                </React.Fragment>
              );
            })}

            {/* Draw Star Points (화점) */}
            {starPoints.map(([sx, sy], i) => {
              const cx = 5 + (sx * 90) / (boardSize - 1);
              const cy = 5 + (sy * 90) / (boardSize - 1);
              return (
                <circle
                  key={`star-point-${i}`}
                  cx={cx}
                  cy={cy}
                  r="1.1"
                  fill="#361904"
                />
              );
            })}

            {/* Winning Line Glow Vector */}
            {winResult && winResult.line.length >= 2 && (
              <polyline
                points={winResult.line
                  .map(([wx, wy]) => {
                    const cx = 5 + (wx * 90) / (boardSize - 1);
                    const cy = 5 + (wy * 90) / (boardSize - 1);
                    return `${cx},${cy}`;
                  })
                  .join(' ')}
                fill="none"
                stroke="#fbbf24"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="animate-pulse opacity-90 drop-shadow-[0_0_8px_rgba(251,191,36,0.9)]"
              />
            )}
          </svg>

          {/* Grid Stones HTML Layer */}
          <div className="absolute inset-0 p-[5%] grid" style={{ gridTemplateColumns: `repeat(${boardSize}, 1fr)`, gridTemplateRows: `repeat(${boardSize}, 1fr)` }}>
            {Array.from({ length: boardSize }).map((_, y) =>
              Array.from({ length: boardSize }).map((_, x) => {
                const stone = board[y][x];
                const isLast = lastMove && lastMove.x === x && lastMove.y === y;
                const isWinner = isWinningStone(x, y);
                const isHover = hoverCoord && hoverCoord.x === x && hoverCoord.y === y;
                const moveNum = moveNumberMap.get(`${x},${y}`);
                const isForbidden =
                  currentTurn === STONE_BLACK &&
                  ruleSet === 'RENJU' &&
                  showForbiddenGuide &&
                  stone === STONE_EMPTY &&
                  forbiddenPoints.some((p) => p.x === x && p.y === y);

                return (
                  <div
                    key={`cell-${x}-${y}`}
                    className="relative w-full h-full flex items-center justify-center"
                  >
                    {/* Placed Stone */}
                    {stone !== STONE_EMPTY && (
                      <div
                        className={`relative w-[92%] h-[92%] rounded-full transition-transform duration-150 flex items-center justify-center shadow-lg transform scale-100 ${
                          stone === STONE_BLACK
                            ? 'bg-radial from-stone-700 via-stone-900 to-black text-stone-200 border border-stone-800'
                            : 'bg-radial from-white via-slate-100 to-slate-300 text-stone-800 border border-slate-300'
                        } ${isWinner ? 'ring-4 ring-amber-400 ring-offset-2 ring-offset-amber-900 z-10 animate-bounce' : ''}`}
                        style={{
                          boxShadow:
                            stone === STONE_BLACK
                              ? '3px 5px 8px rgba(0,0,0,0.6), inset -2px -2px 4px rgba(0,0,0,0.8), inset 2px 2px 4px rgba(255,255,255,0.2)'
                              : '3px 5px 8px rgba(0,0,0,0.4), inset -2px -2px 4px rgba(180,180,180,0.5), inset 2px 2px 4px rgba(255,255,255,0.9)',
                        }}
                      >
                        {/* 3D Gloss Highlight */}
                        <div
                          className={`absolute top-[12%] left-[18%] w-[35%] h-[30%] rounded-full pointer-events-none blur-[0.5px] ${
                            stone === STONE_BLACK ? 'bg-white/20' : 'bg-white/70'
                          }`}
                        />

                        {/* Move Number Overlay */}
                        {showMoveNumbers && moveNum !== undefined && (
                          <span
                            className={`text-[10px] sm:text-xs font-bold font-mono z-10 ${
                              stone === STONE_BLACK ? 'text-amber-300/90' : 'text-stone-900/90'
                            }`}
                          >
                            {moveNum}
                          </span>
                        )}

                        {/* Last Move Indicator Ring */}
                        {isLast && (
                          <div className="absolute inset-0 rounded-full border-2 border-red-500 animate-ping opacity-80" />
                        )}
                        {isLast && !showMoveNumbers && (
                          <div className="w-2 h-2 rounded-full bg-red-500 z-10 shadow-sm" />
                        )}
                      </div>
                    )}

                    {/* Hover Ghost Stone Preview */}
                    {stone === STONE_EMPTY && isHover && !isAiThinking && !winResult && (
                      <div
                        className={`w-[85%] h-[85%] rounded-full opacity-60 flex items-center justify-center border-2 border-dashed ${
                          currentHoverForbidden
                            ? 'bg-red-500/30 border-red-600'
                            : currentTurn === STONE_BLACK
                            ? 'bg-black/40 border-stone-800'
                            : 'bg-white/60 border-slate-400'
                        }`}
                      >
                        {currentHoverForbidden && (
                          <span className="text-[9px] font-extrabold text-red-900 bg-red-200/90 px-1 rounded shadow">
                            금수
                          </span>
                        )}
                      </div>
                    )}

                    {/* Forbidden Move Indicator on Board (금수 가이드 표시) */}
                    {stone === STONE_EMPTY && isForbidden && !isHover && (
                      <div className="w-3 h-3 rounded-full bg-red-600/30 border border-red-600 flex items-center justify-center pointer-events-none">
                        <span className="text-[8px] font-bold text-red-800 leading-none">×</span>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Board Edge Labels (A ~ O / 1 ~ 15) */}
        <div className="w-full flex justify-between px-[5%] pt-1.5 text-[9px] sm:text-xs font-mono font-medium text-slate-400">
          {Array.from({ length: boardSize }).map((_, idx) => (
            <span key={`col-label-${idx}`} className="flex-1 text-center">
              {getColLabel(idx)}
            </span>
          ))}
        </div>
      </div>

      {/* Hover Forbidden Tooltip Bar */}
      {currentHoverForbidden && (
        <div className="mt-2.5 max-w-full bg-red-50 text-red-700 text-xs px-3.5 py-1.5 rounded-xl border border-red-200 shadow-2xs flex flex-wrap items-center justify-center gap-1 sm:gap-2 text-center animate-fade-in">
          <span className="font-semibold text-red-600">⚠️ {currentHoverForbidden.reason}</span>
          <span className="text-red-500/80">(흑은 렌주 룰 금수 자리에 둘 수 없습니다)</span>
        </div>
      )}
    </div>
  );
};
