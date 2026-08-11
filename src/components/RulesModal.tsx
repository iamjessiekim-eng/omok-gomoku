import React from 'react';
import { X, BookOpen, AlertOctagon, CheckCircle2, ShieldAlert, Sparkles } from 'lucide-react';

interface RulesModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const RulesModal: React.FC<RulesModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 animate-fade-in">
      <div className="bg-white border border-slate-200 text-slate-900 rounded-2xl max-w-2xl w-full max-h-[85vh] overflow-y-auto shadow-lg p-5 sm:p-6 relative space-y-5">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-800 p-1.5 rounded-xl bg-slate-50 hover:bg-slate-100 transition-colors border border-slate-200/60"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Title */}
        <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
          <div className="p-2.5 rounded-xl bg-slate-900 text-white shadow-xs">
            <BookOpen className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-slate-900">오목 경기 규칙 가이드</h2>
            <p className="text-xs text-slate-500">자유 오목과 정통 렌주 룰(금수) 상세 설명</p>
          </div>
        </div>

        {/* Rule Sections */}
        <div className="space-y-4 text-sm text-slate-700 leading-relaxed">
          {/* Section 1: Basic Victory */}
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 space-y-2">
            <h3 className="font-semibold text-slate-900 flex items-center gap-2 text-sm">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              1. 기본 승리 조건
            </h3>
            <p className="text-xs text-slate-600">
              자신의 돌(흑돌 또는 백돌)을 가로, 세로, 대각선 방향으로 <strong className="text-slate-900 font-medium">연속 5개</strong> 먼저 연결하는 사람이 승리합니다.
            </p>
          </div>

          {/* Section 2: Renju Rule & Forbidden Moves */}
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 space-y-3">
            <h3 className="font-semibold text-slate-900 flex items-center gap-2 text-sm">
              <AlertOctagon className="w-4 h-4 text-red-500" />
              2. 렌주 룰 (Renju Rule) 과 흑의 금수(禁手)
            </h3>
            <p className="text-slate-600 text-xs">
              선공인 <strong className="text-slate-900">흑돌</strong>이 유리한 점을 균형 있게 맞추기 위한 공식 규정입니다.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-2 pt-1">
              <div className="bg-white p-3 rounded-xl border border-slate-200/80 shadow-2xs space-y-1">
                <span className="text-xs font-semibold text-red-600 block">① 삼삼 (3x3 금수)</span>
                <p className="text-xs text-slate-500">
                  흑이 한 수를 놓아 열린 3이 동시에 2개 이상 만들어지는 자리는 착수 불가.
                </p>
              </div>

              <div className="bg-white p-3 rounded-xl border border-slate-200/80 shadow-2xs space-y-1">
                <span className="text-xs font-semibold text-red-600 block">② 사사 (4x4 금수)</span>
                <p className="text-xs text-slate-500">
                  흑이 한 수를 놓아 4 또는 열린 4가 동시에 2개 이상 만들어지는 자리는 착수 불가.
                </p>
              </div>

              <div className="bg-white p-3 rounded-xl border border-slate-200/80 shadow-2xs space-y-1">
                <span className="text-xs font-semibold text-red-600 block">③ 장목 (육목 이상 금수)</span>
                <p className="text-xs text-slate-500">
                  흑이 6개 이상 연속으로 돌을 놓는 것은 금수입니다. (정확히 5개만 승리)
                </p>
              </div>
            </div>

            <div className="bg-white p-3 rounded-xl border border-slate-200 text-xs text-slate-700 flex items-center gap-2 shadow-2xs">
              <ShieldAlert className="w-4 h-4 text-slate-800 shrink-0" />
              <span>
                <strong>백돌(후공)의 특권:</strong> 백돌은 금수가 존재하지 않습니다! 삼삼, 사사, 장목도 모두 허용되며 5개 이상 연결시 바로 승리합니다.
              </span>
            </div>
          </div>

          {/* Section 3: Freestyle Rule */}
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 space-y-2">
            <h3 className="font-semibold text-slate-900 flex items-center gap-2 text-sm">
              <Sparkles className="w-4 h-4 text-slate-800" />
              3. 자유 오목 모드
            </h3>
            <p className="text-xs text-slate-600">
              금수 규칙 없이 흑돌과 백돌 모두 자유롭게 돌을 놓을 수 있는 캐주얼 모드입니다. 5개 이상(육목 포함) 연속 연결시 승리합니다.
            </p>
          </div>

          {/* Section 4: Winning Tips */}
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 space-y-2">
            <h3 className="font-semibold text-slate-900 text-sm">💡 오목 승리 팁</h3>
            <ul className="list-disc list-inside space-y-1 text-xs text-slate-600">
              <li><strong className="text-slate-900">열린 3 만들기:</strong> 양쪽 끝이 막히지 않은 3을 만들면 상대방의 방어를 유도하여 주도권을 쥡니다.</li>
              <li><strong className="text-slate-900">열린 4 공격:</strong> 열린 4를 완성하면 어느 쪽을 막아도 5가 되므로 승리합니다.</li>
              <li><strong className="text-slate-900">4x3 포크:</strong> 4와 3이 동시에 생기는 자리를 공략하세요!</li>
            </ul>
          </div>
        </div>

        {/* Bottom Close Button */}
        <div className="pt-2 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-medium text-xs shadow-2xs transition-all active:scale-95"
          >
            확인
          </button>
        </div>
      </div>
    </div>
  );
};
