import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { HeaderBar } from './components/HeaderBar';
import { ControlPanel } from './components/ControlPanel';
import { WoodBoard } from './components/WoodBoard';
import { RulesModal } from './components/RulesModal';
import { StatsModal } from './components/StatsModal';
import {
  AIDifficulty,
  BoardSize,
  ForbiddenPoint,
  GameMode,
  GameStats,
  Move,
  RuleSet,
  StoneType,
  STONE_BLACK,
  STONE_WHITE,
  STONE_EMPTY,
  WinResult,
} from './types';
import { checkWin, createEmptyBoard, getAllForbiddenPoints } from './utils/omokRules';
import { getAIMove } from './utils/aiEngine';
import { soundEngine } from './utils/audio';

const STATS_STORAGE_KEY = 'omok_game_stats_v1';

export default function App() {
  const [boardSize, setBoardSize] = useState<BoardSize>(15);
  const [board, setBoard] = useState<StoneType[][]>(() => createEmptyBoard(15));
  const [currentTurn, setCurrentTurn] = useState<StoneType>(STONE_BLACK);
  const [gameMode, setGameMode] = useState<GameMode>('AI');
  const [ruleSet, setRuleSet] = useState<RuleSet>('RENJU');
  const [aiDifficulty, setAiDifficulty] = useState<AIDifficulty>('MEDIUM');
  const [userColor, setUserColor] = useState<StoneType>(STONE_BLACK);

  const [moveHistory, setMoveHistory] = useState<Move[]>([]);
  const [winResult, setWinResult] = useState<WinResult | null>(null);

  const [showMoveNumbers, setShowMoveNumbers] = useState<boolean>(false);
  const [showForbiddenGuide, setShowForbiddenGuide] = useState<boolean>(true);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [isAiThinking, setIsAiThinking] = useState<boolean>(false);

  const [isRulesOpen, setIsRulesOpen] = useState<boolean>(false);
  const [isStatsOpen, setIsStatsOpen] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<{ text: string; type: 'info' | 'error' | 'win' } | null>(null);

  // Load stats from localStorage
  const [stats, setStats] = useState<GameStats>(() => {
    try {
      const saved = localStorage.getItem(STATS_STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return {
      pvpBlackWins: 0,
      pvpWhiteWins: 0,
      aiWins: 0,
      aiLosses: 0,
      totalGames: 0,
    };
  });

  // Save stats when changed
  useEffect(() => {
    try {
      localStorage.setItem(STATS_STORAGE_KEY, JSON.stringify(stats));
    } catch {
      // ignore
    }
  }, [stats]);

  // Compute all forbidden points on board for Black under Renju
  const forbiddenPoints = useMemo<ForbiddenPoint[]>(() => {
    if (winResult || ruleSet !== 'RENJU' || currentTurn !== STONE_BLACK) return [];
    return getAllForbiddenPoints(board, ruleSet, boardSize);
  }, [board, ruleSet, boardSize, currentTurn, winResult]);

  const showToast = (text: string, type: 'info' | 'error' | 'win' = 'info') => {
    setToastMessage({ text, type });
    setTimeout(() => {
      setToastMessage((prev) => (prev?.text === text ? null : prev));
    }, 3000);
  };

  const handleReset = useCallback(() => {
    setBoard(createEmptyBoard(boardSize));
    setCurrentTurn(STONE_BLACK);
    setMoveHistory([]);
    setWinResult(null);
    setIsAiThinking(false);
  }, [boardSize]);

  // When board size changes, reset board
  useEffect(() => {
    handleReset();
  }, [boardSize, handleReset]);

  // Handle Stone Placement
  const makeMove = useCallback(
    (x: number, y: number) => {
      if (winResult || board[y][x] !== STONE_EMPTY) return;

      const newBoard = board.map((row) => [...row]);
      newBoard[y][x] = currentTurn;

      const moveNumber = moveHistory.length + 1;
      const newMove: Move = { x, y, color: currentTurn, moveNumber };
      const newHistory = [...moveHistory, newMove];

      setBoard(newBoard);
      setMoveHistory(newHistory);

      // Play audio
      soundEngine.playStoneSound(currentTurn);

      // Check Win
      const win = checkWin(newBoard, x, y, currentTurn, ruleSet, boardSize);
      if (win) {
        setWinResult(win);
        soundEngine.playWinSound();

        // Update stats
        if (gameMode === 'AI') {
          if (currentTurn === userColor) {
            setStats((s) => ({ ...s, aiWins: s.aiWins + 1, totalGames: s.totalGames + 1 }));
            showToast('🎉 축하합니다! AI를 상대로 승리하셨습니다!', 'win');
          } else {
            setStats((s) => ({ ...s, aiLosses: s.aiLosses + 1, totalGames: s.totalGames + 1 }));
            showToast('🤖 AI가 승리하였습니다. 다시 도전해보세요!', 'info');
          }
        } else if (gameMode === '2P') {
          if (currentTurn === STONE_BLACK) {
            setStats((s) => ({ ...s, pvpBlackWins: s.pvpBlackWins + 1, totalGames: s.totalGames + 1 }));
            showToast('⚫ 흑돌(Black) 승리!', 'win');
          } else {
            setStats((s) => ({ ...s, pvpWhiteWins: s.pvpWhiteWins + 1, totalGames: s.totalGames + 1 }));
            showToast('⚪ 백돌(White) 승리!', 'win');
          }
        } else {
          // PRACTICE mode: show the result but don't pollute PVP/AI stats
          showToast(currentTurn === STONE_BLACK ? '⚫ 흑돌(Black) 승리!' : '⚪ 백돌(White) 승리!', 'win');
        }
      } else {
        // Switch Turn
        setCurrentTurn(currentTurn === STONE_BLACK ? STONE_WHITE : STONE_BLACK);
      }
    },
    [board, currentTurn, moveHistory, winResult, ruleSet, boardSize, gameMode, userColor]
  );

  // Trigger AI Move
  useEffect(() => {
    if (
      gameMode === 'AI' &&
      !winResult &&
      currentTurn !== userColor
    ) {
      setIsAiThinking(true);
      const timer = setTimeout(() => {
        const aiMove = getAIMove(board, currentTurn, aiDifficulty, ruleSet, boardSize);
        makeMove(aiMove.x, aiMove.y);
        setIsAiThinking(false);
      }, 3000);

      return () => clearTimeout(timer);
    } else {
      setIsAiThinking(false);
    }
  }, [gameMode, winResult, currentTurn, userColor, board, aiDifficulty, ruleSet, boardSize, makeMove]);

  // Handle Forbidden Move click attempt
  const handleForbiddenAttempt = (forbidden: ForbiddenPoint) => {
    soundEngine.playForbiddenSound();
    showToast(`⛔ 착수 금수: ${forbidden.reason}`, 'error');
  };

  // Handle Undo (수 무르기)
  const handleUndo = () => {
    if (moveHistory.length === 0 || isAiThinking || winResult) return;

    let undoCount = 1;
    if (gameMode === 'AI') {
      // In AI mode, if it's user's turn, undo both AI's last move and User's last move
      if (currentTurn === userColor) {
        undoCount = Math.min(2, moveHistory.length);
      } else {
        undoCount = 1;
      }
    }

    const newHistory = moveHistory.slice(0, moveHistory.length - undoCount);
    const newBoard = createEmptyBoard(boardSize);

    newHistory.forEach((m) => {
      newBoard[m.y][m.x] = m.color;
    });

    const nextTurn = newHistory.length % 2 === 0 ? STONE_BLACK : STONE_WHITE;

    setBoard(newBoard);
    setMoveHistory(newHistory);
    setCurrentTurn(nextTurn);
    setWinResult(null);
  };

  const toggleSound = () => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    soundEngine.setSoundEnabled(next);
  };

  const lastMove = moveHistory.length > 0 ? moveHistory[moveHistory.length - 1] : null;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans selection:bg-slate-200">
      {/* Top Header Navigation */}
      <HeaderBar
        gameMode={gameMode}
        setGameMode={setGameMode}
        soundEnabled={soundEnabled}
        toggleSound={toggleSound}
        onOpenRules={() => setIsRulesOpen(true)}
        onOpenStats={() => setIsStatsOpen(true)}
        onResetGame={handleReset}
      />

      {/* Main Game Arena */}
      <main className="flex-1 max-w-6xl w-full mx-auto p-3 sm:p-4 flex flex-col items-center justify-start space-y-4">
        {/* Toast Alert Banner */}
        {toastMessage && (
          <div
            className={`w-full max-w-md text-center py-2.5 px-4 rounded-xl shadow-xs border text-xs sm:text-sm font-medium transition-all animate-bounce ${
              toastMessage.type === 'win'
                ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                : toastMessage.type === 'error'
                ? 'bg-red-50 text-red-800 border-red-200'
                : 'bg-slate-900 text-white border-slate-800'
            }`}
          >
            {toastMessage.text}
          </div>
        )}

        {/* Board Controls Panel */}
        <ControlPanel
          gameMode={gameMode}
          currentTurn={currentTurn}
          ruleSet={ruleSet}
          setRuleSet={setRuleSet}
          boardSize={boardSize}
          setBoardSize={setBoardSize}
          aiDifficulty={aiDifficulty}
          setAiDifficulty={setAiDifficulty}
          userColor={userColor}
          setUserColor={setUserColor}
          showMoveNumbers={showMoveNumbers}
          setShowMoveNumbers={setShowMoveNumbers}
          showForbiddenGuide={showForbiddenGuide}
          setShowForbiddenGuide={setShowForbiddenGuide}
          moveHistoryCount={moveHistory.length}
          isAiThinking={isAiThinking}
          winner={winResult ? winResult.winner : null}
          onUndo={handleUndo}
          onReset={handleReset}
        />

        {/* Authentic Wooden Go Board */}
        <WoodBoard
          board={board}
          boardSize={boardSize}
          currentTurn={currentTurn}
          ruleSet={ruleSet}
          lastMove={lastMove}
          winResult={winResult}
          moveHistory={moveHistory}
          forbiddenPoints={forbiddenPoints}
          showMoveNumbers={showMoveNumbers}
          showForbiddenGuide={showForbiddenGuide}
          isAiThinking={isAiThinking}
          onPlaceStone={makeMove}
          onForbiddenAttempt={handleForbiddenAttempt}
        />
      </main>

      {/* Footer */}
      <footer className="w-full text-center py-3.5 text-xs text-slate-400 border-t border-slate-200/60 bg-white">
        Gomoku / Omok • Clean Minimalist Edition
      </footer>

      {/* Modals */}
      <RulesModal isOpen={isRulesOpen} onClose={() => setIsRulesOpen(false)} />
      <StatsModal
        isOpen={isStatsOpen}
        onClose={() => setIsStatsOpen(false)}
        stats={stats}
        onResetStats={() =>
          setStats({ pvpBlackWins: 0, pvpWhiteWins: 0, aiWins: 0, aiLosses: 0, totalGames: 0 })
        }
        moveHistory={moveHistory}
      />
    </div>
  );
}
