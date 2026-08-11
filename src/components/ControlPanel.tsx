import React from 'react';
import { RotateCcw, RefreshCw, Eye, AlertOctagon, Cpu, ShieldAlert, Sparkles, Hash } from 'lucide-react';
import { AIDifficulty, BoardSize, GameMode, RuleSet, StoneType, STONE_BLACK, STONE_WHITE } from '../types';

interface ControlPanelProps {
  gameMode: GameMode;
  currentTurn: StoneType;
  ruleSet: RuleSet;
  setRuleSet: (rule: RuleSet) => void;
  boardSize: BoardSize;
  setBoardSize: (size: BoardSize) => void;
  aiDifficulty: AIDifficulty;
  setAiDifficulty: (diff: AIDifficulty) => void;
  userColor: StoneType;
  setUserColor: (color: StoneType) => void;
  showMoveNumbers: boolean;
  setShowMoveNumbers: (show: boolean) => void;
  showForbiddenGuide: boolean;
  setShowForbiddenGuide: (show: boolean) => void;
  moveHistoryCount: number;
  isAiThinking: boolean;
  winner: StoneType | null;
  onUndo: () => void;
  onReset: () => void;
}

export const ControlPanel: React.FC<ControlPanelProps> = ({
  gameMode,
  currentTurn,
  ruleSet,
  setRuleSet,
  boardSize,
  setBoardSize,
  aiDifficulty,
  setAiDifficulty,
  userColor,
  setUserColor,
  showMoveNumbers,
  setShowMoveNumbers,
  showForbiddenGuide,
  setShowForbiddenGuide,
  moveHistoryCount,
  isAiThinking,
  winner,
  onUndo,
  onReset,
}) => {
  return (
    <div id="control-panel" className="w-full max-w-4xl mx-auto bg-white text-slate-900 p-3.5 sm:p-5 rounded-2xl border border-slate-200 shadow-xs space-y-3.5 sm:space-y-4">
      {/* Top Banner: Turn & Status */}
      <div className="flex flex-wrap items-center justify-between gap-3 sm:gap-4 bg-slate-50 p-3 sm:p-4 rounded-xl border border-slate-100">
        <div className="flex items-center space-x-3.5">
          {/* Turn Indicator Stone */}
          <div className="relative">
            <div
              className={`w-10 h-10 rounded-full shadow-sm flex items-center justify-center border transition-all ${
                currentTurn === STONE_BLACK
                  ? 'bg-black border-slate-800'
                  : 'bg-white border-slate-300'
              }`}
            >
              <div
                className={`w-2.5 h-2.5 rounded-full ${
                  currentTurn === STONE_BLACK ? 'bg-slate-600' : 'bg-slate-200'
                }`}
              />
            </div>
            {isAiThinking && (
              <span className="absolute -top-1 -right-1 flex h-3.5 w-3.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-slate-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-slate-900"></span>
              </span>
            )}
          </div>

          <div>
            <div className="text-xs text-slate-400 font-medium tracking-wide uppercase">현재 차례</div>
            <div className="text-base font-semibold text-slate-900 flex items-center gap-2">
              {winner ? (
                <span className="text-emerald-600 font-bold flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4" />
                  {winner === STONE_BLACK ? 'Black Wins!' : 'White Wins!'}
                </span>
              ) : isAiThinking ? (
                <span className="text-slate-600 animate-pulse flex items-center gap-1.5">
                  <Cpu className="w-4 h-4 text-slate-800 animate-spin" />
                  AI 생각 중 (3초)...
                </span>
              ) : (
                <span>
                  {currentTurn === STONE_BLACK ? 'Black (흑돌)' : 'White (백돌)'}
                  {gameMode === 'AI' && (
                    <span className="ml-2 text-xs font-normal text-slate-500">
                      ({currentTurn === userColor ? '사용자' : 'AI'})
                    </span>
                  )}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Move Count & Quick Actions */}
        <div className="flex items-center space-x-2">
          <div className="text-xs px-3 py-1.5 rounded-lg bg-white text-slate-600 border border-slate-200 font-mono shadow-2xs">
            수: <span className="font-bold text-slate-900">{moveHistoryCount}</span>
          </div>

          <button
            id="undo-btn"
            onClick={onUndo}
            disabled={moveHistoryCount === 0 || isAiThinking || !!winner}
            className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-xl border border-slate-200 text-slate-700 bg-white hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-all active:scale-95 shadow-2xs"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Undo</span>
          </button>

          <button
            id="reset-btn"
            onClick={onReset}
            className="flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-xl bg-slate-900 hover:bg-slate-800 text-white transition-all active:scale-95 shadow-2xs"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Reset Match</span>
          </button>
        </div>
      </div>

      {/* Settings Options Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
        {/* Rule Selector */}
        <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 sm:gap-0">
          <div className="flex items-center gap-1.5 font-medium text-slate-600">
            <ShieldAlert className="w-4 h-4 text-slate-700" />
            <span>경기 규칙</span>
          </div>
          <div className="flex bg-white p-0.5 rounded-lg border border-slate-200 shadow-2xs self-start sm:self-auto">
            <button
              id="rule-btn-renju"
              onClick={() => setRuleSet('RENJU')}
              className={`px-2.5 py-1 rounded-md transition-all font-medium ${
                ruleSet === 'RENJU'
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
              title="렌주 룰: 흑에게 3x3, 4x4, 육목 이상 금수 적용"
            >
              렌주 룰
            </button>
            <button
              id="rule-btn-freestyle"
              onClick={() => setRuleSet('FREESTYLE')}
              className={`px-2.5 py-1 rounded-md transition-all font-medium ${
                ruleSet === 'FREESTYLE'
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
              title="자유 오목: 금수 없이 5개 이상이면 승리"
            >
              자유 오목
            </button>
          </div>
        </div>

        {/* Board Size Selector */}
        <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 sm:gap-0">
          <div className="flex items-center gap-1.5 font-medium text-slate-600">
            <span className="font-bold text-slate-700 text-sm">#</span>
            <span>바둑판 크기</span>
          </div>
          <div className="flex bg-white p-0.5 rounded-lg border border-slate-200 shadow-2xs self-start sm:self-auto">
            <button
              id="board-size-15"
              onClick={() => setBoardSize(15)}
              className={`px-3 py-1 rounded-md transition-all font-medium ${
                boardSize === 15
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              15x15
            </button>
            <button
              id="board-size-19"
              onClick={() => setBoardSize(19)}
              className={`px-3 py-1 rounded-md transition-all font-medium ${
                boardSize === 19
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              19x19
            </button>
          </div>
        </div>

        {/* AI Options (Only when mode === AI) */}
        {gameMode === 'AI' ? (
          <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 sm:gap-0">
            <div className="flex items-center gap-1.5 font-medium text-slate-600">
              <Cpu className="w-4 h-4 text-slate-700" />
              <span>AI 난이도</span>
            </div>
            <div className="flex bg-white p-0.5 rounded-lg border border-slate-200 shadow-2xs self-start sm:self-auto">
              <button
                id="ai-diff-easy"
                onClick={() => setAiDifficulty('EASY')}
                className={`px-2 py-1 rounded-md transition-all font-medium ${
                  aiDifficulty === 'EASY'
                    ? 'bg-slate-900 text-white shadow-xs'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                쉬움
              </button>
              <button
                id="ai-diff-medium"
                onClick={() => setAiDifficulty('MEDIUM')}
                className={`px-2 py-1 rounded-md transition-all font-medium ${
                  aiDifficulty === 'MEDIUM'
                    ? 'bg-slate-900 text-white shadow-xs'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                보통
              </button>
              <button
                id="ai-diff-hard"
                onClick={() => setAiDifficulty('HARD')}
                className={`px-2 py-1 rounded-md transition-all font-medium ${
                  aiDifficulty === 'HARD'
                    ? 'bg-slate-900 text-white shadow-xs'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                어려움
              </button>
            </div>
          </div>
        ) : (
          /* Visual Toggles for 2P or Practice */
          <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100 flex items-center justify-between">
            <div className="flex items-center gap-1.5 font-medium text-slate-600">
              <Eye className="w-4 h-4 text-slate-700" />
              <span>화면 표시</span>
            </div>
            <div className="flex items-center space-x-2">
              <label className="flex items-center gap-1 cursor-pointer text-slate-600 hover:text-slate-900">
                <input
                  id="toggle-move-numbers"
                  type="checkbox"
                  checked={showMoveNumbers}
                  onChange={(e) => setShowMoveNumbers(e.target.checked)}
                  className="rounded accent-slate-900"
                />
                <span>수 순서</span>
              </label>
            </div>
          </div>
        )}
      </div>

      {/* Sub-row for AI Color & Display Toggles */}
      <div className="flex flex-wrap items-center justify-between gap-3 text-xs pt-1.5 border-t border-slate-100 text-slate-600">
        {gameMode === 'AI' && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-slate-500 font-medium">사용자 선후공:</span>
            <button
              id="user-color-black"
              onClick={() => {
                setUserColor(STONE_BLACK);
                onReset();
              }}
              className={`px-2.5 py-1 rounded-md font-medium border transition-all ${
                userColor === STONE_BLACK
                  ? 'bg-slate-900 text-white border-slate-900 shadow-2xs'
                  : 'bg-white text-slate-600 border-slate-200'
              }`}
            >
              Black (선공)
            </button>
            <button
              id="user-color-white"
              onClick={() => {
                setUserColor(STONE_WHITE);
                onReset();
              }}
              className={`px-2.5 py-1 rounded-md font-medium border transition-all ${
                userColor === STONE_WHITE
                  ? 'bg-slate-900 text-white border-slate-900 shadow-2xs'
                  : 'bg-white text-slate-600 border-slate-200'
              }`}
            >
              White (후공)
            </button>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-3 sm:ml-auto">
          <label className="flex items-center gap-1.5 cursor-pointer hover:text-slate-900">
            <input
              id="toggle-move-numbers-sub"
              type="checkbox"
              checked={showMoveNumbers}
              onChange={(e) => setShowMoveNumbers(e.target.checked)}
              className="rounded accent-slate-900 w-3.5 h-3.5"
            />
            <span className="flex items-center gap-1">
              <Hash className="w-3 h-3 text-slate-500" /> 돌 번호 표시
            </span>
          </label>

          {ruleSet === 'RENJU' && (
            <label className="flex items-center gap-1.5 cursor-pointer hover:text-slate-900">
              <input
                id="toggle-forbidden-guide"
                type="checkbox"
                checked={showForbiddenGuide}
                onChange={(e) => setShowForbiddenGuide(e.target.checked)}
                className="rounded accent-red-600 w-3.5 h-3.5"
              />
              <span className="flex items-center gap-1 text-slate-600">
                <AlertOctagon className="w-3 h-3 text-red-500" /> 금수 가이드 표시
              </span>
            </label>
          )}
        </div>
      </div>
    </div>
  );
};
