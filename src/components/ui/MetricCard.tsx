import React from 'react';

interface MetricCardProps {
  title: string;
  value: string | number;
  subtext?: string;
  icon: React.ElementType;
  trend?: {
    value: string;
    isPositive?: boolean;
  };
  accentColor?: 'cyan' | 'red' | 'amber' | 'emerald';
  onClick?: () => void;
}

export const MetricCard: React.FC<MetricCardProps> = ({
  title,
  value,
  subtext,
  icon: Icon,
  trend,
  accentColor = 'cyan',
  onClick
}) => {
  const accentStyles = {
    cyan: 'text-cyan-400 bg-cyan-950/40 border-cyan-800/40',
    red: 'text-red-400 bg-red-950/40 border-red-800/40',
    amber: 'text-amber-400 bg-amber-950/40 border-amber-800/40',
    emerald: 'text-emerald-400 bg-emerald-950/40 border-emerald-800/40'
  };

  return (
    <div 
      onClick={onClick}
      className={`bg-soc-panel border border-soc-border hover:border-soc-borderLight rounded-lg p-5 transition-all relative overflow-hidden group ${onClick ? 'cursor-pointer hover:bg-soc-panelHover' : ''}`}
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-medium text-soc-textMuted uppercase tracking-wider">{title}</p>
          <h3 className="text-2xl font-bold text-slate-100 mt-2 font-mono tracking-tight">{value}</h3>
          
          {subtext && (
            <p className="text-xs text-soc-textSecondary mt-1 flex items-center gap-1 font-mono">
              {subtext}
            </p>
          )}

          {trend && (
            <p className={`text-xs mt-2 font-mono flex items-center gap-1 ${trend.isPositive ? 'text-emerald-400' : 'text-slate-400'}`}>
              <span>{trend.value}</span>
            </p>
          )}
        </div>

        <div className={`p-3 rounded-lg border ${accentStyles[accentColor]} transition-transform group-hover:scale-105`}>
          <Icon className="w-5 h-5" />
        </div>
      </div>

      <div className="mt-3 h-[2px] w-full bg-slate-800/60 rounded-full overflow-hidden">
        <div className={`h-full bg-current ${accentStyles[accentColor].split(' ')[0]}`} style={{ width: '65%' }} />
      </div>
    </div>
  );
};
