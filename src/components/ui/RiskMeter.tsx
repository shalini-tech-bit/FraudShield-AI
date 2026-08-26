import React from 'react';
import { RiskBadge } from './Badge';
import { RiskLevel } from '../../types';

interface RiskMeterProps {
  score: number; // 0 - 100
  riskLevel: RiskLevel;
  showDetails?: boolean;
}

export const RiskMeter: React.FC<RiskMeterProps> = ({
  score,
  riskLevel,
  showDetails = true
}) => {
  // Determine color bar based on score
  const getScoreColor = (val: number) => {
    if (val >= 80) return 'from-red-600 via-red-500 to-orange-500 text-red-400';
    if (val >= 65) return 'from-orange-500 via-amber-500 to-yellow-500 text-orange-400';
    if (val >= 40) return 'from-amber-500 via-yellow-500 to-emerald-500 text-amber-400';
    return 'from-emerald-500 via-teal-500 to-cyan-500 text-emerald-400';
  };

  return (
    <div className="bg-soc-panelHeader p-4 rounded-lg border border-soc-border">
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs font-mono text-soc-textMuted uppercase tracking-wider">
          CYBER FRAUD RISK SCORE
        </span>
        <RiskBadge level={riskLevel} size="md" />
      </div>

      <div className="flex items-baseline gap-2 my-1">
        <span className="text-3xl font-bold font-mono text-slate-100">{score}</span>
        <span className="text-xs font-mono text-soc-textMuted">/ 100</span>
      </div>

      {/* Visual meter bar */}
      <div className="w-full h-3 bg-slate-900 rounded-full overflow-hidden p-0.5 border border-slate-800 my-2">
        <div
          className={`h-full rounded-full bg-gradient-to-r ${getScoreColor(score)} transition-all duration-700`}
          style={{ width: `${Math.max(5, Math.min(100, score))}%` }}
        />
      </div>

      {showDetails && (
        <div className="flex justify-between text-[10px] font-mono text-soc-textMuted pt-1">
          <span>0 (BENIGN)</span>
          <span>40 (MED)</span>
          <span>70 (HIGH)</span>
          <span>100 (CRITICAL)</span>
        </div>
      )}
    </div>
  );
};
