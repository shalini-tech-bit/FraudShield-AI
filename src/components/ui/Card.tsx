import React from 'react';

interface CardProps {
  children: React.ReactNode;
  title?: React.ReactNode;
  subtitle?: string;
  headerAction?: React.ReactNode;
  className?: string;
  headerClassName?: string;
  bodyClassName?: string;
  glow?: boolean;
}

export const Card: React.FC<CardProps> = ({
  children,
  title,
  subtitle,
  headerAction,
  className = '',
  headerClassName = '',
  bodyClassName = 'p-5',
  glow = false
}) => {
  return (
    <div
      className={`bg-soc-panel border border-soc-border rounded-lg shadow-lg relative overflow-hidden transition-all ${
        glow ? 'border-soc-accent/40 shadow-[0_0_15px_rgba(6,182,212,0.08)]' : ''
      } ${className}`}
    >
      {/* Top accent hair line */}
      <div className="h-[2px] w-full bg-gradient-to-r from-transparent via-soc-accent/30 to-transparent" />

      {(title || subtitle || headerAction) && (
        <div
          className={`px-5 py-4 border-b border-soc-border flex items-center justify-between bg-soc-panelHeader/60 ${headerClassName}`}
        >
          <div>
            {typeof title === 'string' ? (
              <h3 className="font-semibold text-slate-100 text-sm tracking-wide flex items-center gap-2">
                {title}
              </h3>
            ) : (
              title
            )}
            {subtitle && (
              <p className="text-xs text-soc-textMuted mt-0.5 font-mono">{subtitle}</p>
            )}
          </div>
          {headerAction && <div>{headerAction}</div>}
        </div>
      )}

      <div className={bodyClassName}>{children}</div>
    </div>
  );
};
