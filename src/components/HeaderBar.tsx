import React from 'react';
import { Volume2, VolumeX, BookOpen, Trophy, RefreshCw, Cpu, Users, PlayCircle } from 'lucide-react';
import { GameMode } from '../types';

interface HeaderBarProps {
  gameMode: GameMode;
  setGameMode: (mode: GameMode) => void;
  soundEnabled: boolean;
  toggleSound: () => void;
  onOpenRules: () => void;
  onOpenStats: () => void;
  onResetGame: () => void;
}

export const HeaderBar: React.FC<HeaderBarProps> = ({
  gameMode,
  setGameMode,
  soundEnabled,
  toggleSound,
  onOpenRules,
  onOpenStats,
  onResetGame,
}) => {
  return (
    <header id="header-bar" className="w-full bg-white/90 text-slate-900 border-b border-slate-200 shadow-xs backdrop-blur-md sticky top-0 z-20">
      <div className="max-w-6xl mx-auto px-3 sm:px-4 py-2.5 sm:py-3.5 flex flex-wrap items-center justify-between gap-2 sm:gap-3">
        {/* Logo & Title */}
        <div className="flex items-center space-x-2 sm:space-x-3">
          <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-slate-900 text-white flex items-center justify-center shadow-xs shrink-0">
            <div className="w-3 h-3 sm:w-3.5 sm:h-3.5 rounded-full bg-white shadow-inner flex items-center justify-center">
              <div className="w-1.5 h-1.5 rounded-full bg-slate-900" />
            </div>
          </div>
          <div>
            <h1 className="text-lg sm:text-xl font-light tracking-tight text-slate-900 flex items-center gap-2">
              OMOK <span className="text-[10px] uppercase font-mono font-semibold tracking-widest px-2 py-0.5 rounded bg-slate-100 text-slate-600 border border-slate-200">Gomoku</span>
            </h1>
            <p className="hidden sm:block text-xs text-slate-400 tracking-wider uppercase font-medium">The Art of Five in a Row</p>
          </div>
        </div>

        {/* Mode Selector Tabs */}
        <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200/80 text-sm font-medium order-3 sm:order-none w-full sm:w-auto">
          <button
            id="mode-btn-ai"
            onClick={() => {
              setGameMode('AI');
              onResetGame();
            }}
            title="AI 대전"
            className={`flex flex-1 sm:flex-none items-center justify-center gap-1.5 px-2 sm:px-3.5 py-1.5 rounded-lg transition-all ${
              gameMode === 'AI'
                ? 'bg-slate-900 text-white shadow-xs font-medium'
                : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'
            }`}
          >
            <Cpu className="w-4 h-4 shrink-0" />
            <span className="hidden sm:inline">AI 대전</span>
          </button>
          <button
            id="mode-btn-2p"
            onClick={() => {
              setGameMode('2P');
              onResetGame();
            }}
            title="2인 대전"
            className={`flex flex-1 sm:flex-none items-center justify-center gap-1.5 px-2 sm:px-3.5 py-1.5 rounded-lg transition-all ${
              gameMode === '2P'
                ? 'bg-slate-900 text-white shadow-xs font-medium'
                : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'
            }`}
          >
            <Users className="w-4 h-4 shrink-0" />
            <span className="hidden sm:inline">2인 대전</span>
          </button>
          <button
            id="mode-btn-practice"
            onClick={() => {
              setGameMode('PRACTICE');
              onResetGame();
            }}
            title="연습 / 기보"
            className={`flex flex-1 sm:flex-none items-center justify-center gap-1.5 px-2 sm:px-3.5 py-1.5 rounded-lg transition-all ${
              gameMode === 'PRACTICE'
                ? 'bg-slate-900 text-white shadow-xs font-medium'
                : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'
            }`}
          >
            <PlayCircle className="w-4 h-4 shrink-0" />
            <span className="hidden sm:inline">연습 / 기보</span>
          </button>
        </div>

        {/* Utilities: Sound, Rules, Stats */}
        <div className="flex items-center space-x-1.5 sm:space-x-2">
          <button
            id="sound-toggle-btn"
            onClick={toggleSound}
            title={soundEnabled ? '착수음 끄기' : '착수음 켜기'}
            className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200/70 text-slate-700 transition-colors border border-slate-200"
          >
            {soundEnabled ? <Volume2 className="w-4 h-4 text-emerald-600" /> : <VolumeX className="w-4 h-4 text-slate-400" />}
          </button>

          <button
            id="rules-modal-btn"
            onClick={onOpenRules}
            title="규칙"
            className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 text-xs font-medium rounded-xl bg-slate-100 hover:bg-slate-200/70 text-slate-700 border border-slate-200 transition-colors"
          >
            <BookOpen className="w-3.5 h-3.5 text-slate-600" />
            <span className="hidden sm:inline">규칙</span>
          </button>

          <button
            id="stats-modal-btn"
            onClick={onOpenStats}
            title="전적"
            className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 text-xs font-medium rounded-xl bg-slate-100 hover:bg-slate-200/70 text-slate-700 border border-slate-200 transition-colors"
          >
            <Trophy className="w-3.5 h-3.5 text-slate-600" />
            <span className="hidden sm:inline">전적</span>
          </button>
        </div>
      </div>
    </header>
  );
};
