import React, { useState } from 'react';
import { X, Trophy, Copy, Check, Trash2, Award, FileText } from 'lucide-react';
import { GameStats, Move } from '../types';

interface StatsModalProps {
  isOpen: boolean;
  onClose: () => void;
  stats: GameStats;
  onResetStats: () => void;
  moveHistory: Move[];
}

export const StatsModal: React.FC<StatsModalProps> = ({
  isOpen,
  onClose,
  stats,
  onResetStats,
  moveHistory,
}) => {
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  // Format move history into coordinate notation (e.g. 1. H8 (Black), 2. H9 (White)...)
  const getColLabel = (colIdx: number) => String.fromCharCode(65 + colIdx);

  const formattedHistory = moveHistory
    .map((m) => `${m.moveNumber}. ${m.color === 1 ? '흑' : '백'} (${getColLabel(m.x)}${m.y + 1})`)
    .join('\n');

  const handleCopyHistory = () => {
    if (moveHistory.length === 0) return;
    navigator.clipboard.writeText(formattedHistory);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const totalAiGames = stats.aiWins + stats.aiLosses;
  const aiWinRate = totalAiGames > 0 ? Math.round((stats.aiWins / totalAiGames) * 100) : 0;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 animate-fade-in">
      <div className="bg-white border border-slate-200 text-slate-900 rounded-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto shadow-lg p-5 sm:p-6 relative space-y-5">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-800 p-1.5 rounded-xl bg-slate-50 hover:bg-slate-100 transition-colors border border-slate-200/60"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Header */}
        <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
          <div className="p-2.5 rounded-xl bg-slate-900 text-white shadow-xs">
            <Trophy className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-slate-900">전적 및 기보 기록</h2>
            <p className="text-xs text-slate-500">게임 승패 통계 및 현재 판 기보</p>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 gap-3 text-center">
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 space-y-1">
            <span className="text-xs text-slate-400 font-medium">VS AI 승률</span>
            <div className="text-2xl font-semibold text-slate-900">{aiWinRate}%</div>
            <div className="text-[11px] text-slate-500">
              {stats.aiWins}승 {stats.aiLosses}패
            </div>
          </div>

          <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 space-y-1">
            <span className="text-xs text-slate-400 font-medium">2인 대전 흑/백 승수</span>
            <div className="text-2xl font-semibold text-slate-900">
              {stats.pvpBlackWins} : {stats.pvpWhiteWins}
            </div>
            <div className="text-[11px] text-slate-500">흑승 : 백승</div>
          </div>
        </div>

        {/* Win Rate Progress Bar */}
        <div className="space-y-1.5 bg-slate-50 p-3.5 rounded-xl border border-slate-100">
          <div className="flex justify-between text-xs text-slate-600 font-medium">
            <span>AI 대전 승률 달성도</span>
            <span className="text-slate-900 font-semibold">{aiWinRate}%</span>
          </div>
          <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
            <div
              className="h-full bg-slate-900 transition-all duration-500"
              style={{ width: `${aiWinRate}%` }}
            />
          </div>
        </div>

        {/* Current Game Move Log (기보) */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs font-medium text-slate-700">
            <span className="flex items-center gap-1.5">
              <FileText className="w-3.5 h-3.5 text-slate-500" /> 현재 판 기보 ({moveHistory.length}수)
            </span>
            {moveHistory.length > 0 && (
              <button
                onClick={handleCopyHistory}
                className="flex items-center gap-1 text-slate-900 hover:text-slate-600 font-medium transition-colors"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5 text-slate-500" />}
                <span>{copied ? '복사됨' : '기보 복사'}</span>
              </button>
            )}
          </div>

          <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 max-h-32 overflow-y-auto font-mono text-xs text-slate-600 whitespace-pre-wrap">
            {moveHistory.length > 0
              ? formattedHistory
              : '진행 중인 수가 없습니다. 돌을 놓으면 기보가 기록됩니다.'}
          </div>
        </div>

        {/* Bottom Actions */}
        <div className="flex items-center justify-between pt-2 border-t border-slate-100">
          <button
            onClick={onResetStats}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium text-red-600 hover:bg-red-50 border border-red-200 transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>전적 초기화</span>
          </button>

          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-medium text-xs shadow-2xs transition-all active:scale-95"
          >
            닫기
          </button>
        </div>
      </div>
    </div>
  );
};
