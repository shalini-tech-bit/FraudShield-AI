import React from 'react';
import { Globe, Radio, Shield, Zap, Compass } from 'lucide-react';

export const HologramGlobe: React.FC<{ className?: string }> = ({ className = '' }) => {
  return (
    <div className={`relative h-[320px] w-full bg-soc-bg bg-soc-grid rounded-xl border border-soc-border overflow-hidden flex flex-col justify-between p-5 panel-3d ${className}`}>
      {/* Background Holographic Scanline Overlay */}
      <div className="absolute inset-0 hologram-scanline opacity-30 pointer-events-none" />

      {/* Top Overlay Badge */}
      <div className="relative z-10 flex items-center justify-between font-mono text-xs">
        <div className="flex items-center gap-2 bg-soc-panel/90 backdrop-blur px-3 py-1.5 rounded border border-soc-accent/40 shadow-sm">
          <Radio className="w-3.5 h-3.5 text-soc-accent animate-pulse" />
          <span className="text-slate-100 font-bold tracking-wider">CYBER THREAT INTELLIGENCE RADAR</span>
        </div>

        <div className="text-[10px] font-mono text-soc-textMuted bg-slate-900/80 px-2.5 py-1 rounded border border-slate-800">
          SPATIAL TOPOLOGY MATRIX
        </div>
      </div>

      {/* Center 3D Network Hologram Visual */}
      <div className="relative z-10 my-auto mx-auto flex items-center justify-center">
        {/* Outer Orbiting Rings */}
        <div className="w-[220px] h-[220px] rounded-full border border-soc-accent/20 animate-spin absolute" style={{ animationDuration: '25s' }} />
        <div className="w-[170px] h-[170px] rounded-full border border-dashed border-cyan-400/30 animate-spin absolute" style={{ animationDuration: '15s', animationDirection: 'reverse' }} />
        <div className="w-[120px] h-[120px] rounded-full border border-soc-aiPurple/30 absolute" />

        {/* Pulsing Core Sphere */}
        <div className="relative flex items-center justify-center">
          <div className="w-20 h-20 rounded-full bg-cyan-500/10 border border-soc-accent flex items-center justify-center text-soc-accent shadow-[0_0_30px_rgba(0,240,255,0.4)] animate-pulse">
            <Globe className="w-10 h-10 stroke-[1.5]" />
          </div>

          {/* Floating Node Signals */}
          <div className="absolute -top-6 -right-12 px-2 py-1 bg-soc-panel/90 border border-cyan-400/50 rounded text-[10px] font-mono text-cyan-300 shadow-md">
            Node: North-West Circle
          </div>
          <div className="absolute -bottom-6 -left-12 px-2 py-1 bg-soc-panel/90 border border-purple-400/50 rounded text-[10px] font-mono text-purple-300 shadow-md">
            Signal: E.164 Ingestion
          </div>
        </div>
      </div>

      {/* Footer Info Banner */}
      <div className="relative z-10 flex items-center justify-between font-mono text-[11px] text-soc-textMuted bg-soc-panel/80 p-2.5 rounded border border-soc-border">
        <span className="flex items-center gap-1.5">
          <Compass className="w-3.5 h-3.5 text-soc-accent" />
          <span>Global Telemetry Coordinates Active</span>
        </span>
        <span className="text-soc-accent font-semibold text-[10px] uppercase">
          CYBER FORENSICS CONSOLE
        </span>
      </div>
    </div>
  );
};
