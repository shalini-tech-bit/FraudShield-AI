import React from 'react';
import { RiskLevel } from '../../types';
import { RiskBadge } from './Badge';

interface RadialThreatMeterProps {
  score: number;
  riskLevel: RiskLevel;
}

export const RadialThreatMeter: React.FC<RadialThreatMeterProps> = ({ score, riskLevel }) => {
  const getGradient = (val: number) => {
    if (val >= 80) return 'stroke-red-500';
    if (val >= 65) return 'stroke-orange-500';
    if (val >= 40) return 'stroke-amber-500';
    return 'stroke-emerald-500';
  };

  const getScoreColor = (val: number) => {
    if (val >= 80) return 'text-red-400';
    if (val >= 65) return 'text-orange-400';
    if (val >= 40) return 'text-amber-400';
    return 'text-emerald-400';
  };

  const radius = 68;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (score / 100) * circumference;

  return (
    <div className="panel-3d rounded-xl p-5 border border-soc-border flex flex-col items-center justify-center text-center space-y-3 relative overflow-hidden shadow-xl">
      {/* Background Subtle Radial Glow */}
      <div className="absolute inset-0 bg-gradient-to-b from-cyan-500/5 via-transparent to-transparent pointer-events-none" />

      <div className="flex items-center justify-between w-full font-mono text-xs border-b border-soc-border/80 pb-2">
        <span className="text-soc-textMuted uppercase tracking-wider">CYBER THREAT SCORE</span>
        <RiskBadge level={riskLevel} size="sm" />
      </div>

      {/* 3D Radial Gauge Ring */}
      <div className="relative w-44 h-44 flex items-center justify-center my-2">
        <svg className="w-full h-full -rotate-90 transform" viewBox="0 0 160 160">
          {/* Background Track Circle */}
          <circle
            cx="80"
            cy="80"
            r={radius}
            className="stroke-slate-900"
            strokeWidth="12"
            fill="transparent"
          />
          {/* Animated Value Ring */}
          <circle
            cx="80"
            cy="80"
            r={radius}
            className={`${getGradient(score)} transition-all duration-1000 ease-out`}
            strokeWidth="12"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            fill="transparent"
          />
        </svg>

        {/* Inner Radial Score Counter */}
        <div className="absolute inset-0 flex flex-col items-center justify-center font-mono">
          <span className={`text-4xl font-extrabold tracking-tight ${getScoreColor(score)} drop-shadow-[0_0_12px_rgba(0,240,255,0.2)]`}>
            {score}
          </span>
          <span className="text-xs text-soc-textMuted font-bold mt-0.5">/ 100</span>
          <span className="text-[10px] text-slate-400 font-sans mt-1 uppercase font-semibold">
            {riskLevel} RISK
          </span>
        </div>
      </div>

      <div className="w-full flex justify-between text-[10px] font-mono text-soc-textMuted pt-1 border-t border-soc-border/60">
        <span>0 BENIGN</span>
        <span>40 MED</span>
        <span>70 HIGH</span>
        <span>100 CRITICAL</span>
      </div>
    </div>
  );
};
