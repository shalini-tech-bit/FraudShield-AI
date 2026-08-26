import React from 'react';
import { RiskLevel, CaseStatus, ChainOfCustodyStatus, IndicatorType } from '../../types';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'critical' | 'high' | 'medium' | 'low' | 'info' | 'cyan' | 'neutral' | 'outline';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = 'neutral',
  size = 'md',
  className = ''
}) => {
  const baseClasses = 'inline-flex items-center font-mono font-medium rounded tracking-wide uppercase transition-colors';
  
  const sizeClasses = {
    sm: 'px-1.5 py-0.5 text-[10px]',
    md: 'px-2.5 py-1 text-xs',
    lg: 'px-3 py-1.5 text-sm'
  };

  const variantClasses = {
    critical: 'bg-red-500/10 text-red-400 border border-red-500/30',
    high: 'bg-orange-500/10 text-orange-400 border border-orange-500/30',
    medium: 'bg-amber-500/10 text-amber-400 border border-amber-500/30',
    low: 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30',
    info: 'bg-sky-500/10 text-sky-400 border border-sky-500/30',
    cyan: 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/30 shadow-[0_0_8px_rgba(6,182,212,0.15)]',
    neutral: 'bg-slate-800 text-slate-300 border border-slate-700',
    outline: 'bg-transparent text-slate-400 border border-slate-700'
  };

  return (
    <span className={`${baseClasses} ${sizeClasses[size]} ${variantClasses[variant]} ${className}`}>
      {children}
    </span>
  );
};

export const RiskBadge: React.FC<{ level: RiskLevel; size?: 'sm' | 'md' | 'lg' }> = ({ level, size = 'md' }) => {
  const variantMap: Record<RiskLevel, 'critical' | 'high' | 'medium' | 'low'> = {
    CRITICAL: 'critical',
    HIGH: 'high',
    MEDIUM: 'medium',
    LOW: 'low'
  };

  return (
    <Badge variant={variantMap[level]} size={size}>
      ● {level} RISK
    </Badge>
  );
};

export const StatusBadge: React.FC<{ status: CaseStatus | ChainOfCustodyStatus | string; size?: 'sm' | 'md' }> = ({ status, size = 'md' }) => {
  let variant: 'critical' | 'high' | 'medium' | 'low' | 'cyan' | 'neutral' = 'neutral';
  
  if (status === 'FLAGGED' || status === 'CRITICAL') variant = 'critical';
  else if (status === 'UNDER_REVIEW' || status === 'UNDER_VERIFICATION') variant = 'medium';
  else if (status === 'OPEN' || status === 'SEALED & VERIFIED') variant = 'cyan';
  else if (status === 'CLOSED' || status === 'ARCHIVED') variant = 'neutral';

  return (
    <Badge variant={variant} size={size}>
      {status}
    </Badge>
  );
};

export const IndicatorTypeBadge: React.FC<{ type: IndicatorType }> = ({ type }) => {
  const colors: Record<IndicatorType, string> = {
    URL: 'text-cyan-400 bg-cyan-950/50 border-cyan-800/50',
    PHONE: 'text-sky-400 bg-sky-950/50 border-sky-800/50',
    EMAIL: 'text-purple-400 bg-purple-950/50 border-purple-800/50',
    UPI: 'text-amber-400 bg-amber-950/50 border-amber-800/50',
    KEYWORD: 'text-rose-400 bg-rose-950/50 border-rose-800/50',
    IP: 'text-indigo-400 bg-indigo-950/50 border-indigo-800/50'
  };

  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded text-[11px] font-mono border ${colors[type]}`}>
      [{type}]
    </span>
  );
};
