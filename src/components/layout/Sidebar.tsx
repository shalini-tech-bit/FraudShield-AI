import React from 'react';
import {
  LayoutDashboard,
  PlusCircle,
  FolderOpen,
  FileCheck2,
  MapPin,
  Cpu,
  FileText,
  Settings,
  Shield,
  Server,
  Activity,
  Zap,
  Layers
} from 'lucide-react';
import { useInvestigation, NavTab } from '../../context/InvestigationContext';

interface NavItem {
  id: NavTab;
  label: string;
  icon: React.ElementType;
  badge?: string | number;
}

export const Sidebar: React.FC = () => {
  const { activeTab, setActiveTab, fastApiConnected, cases, evidenceList } = useInvestigation();

  const highRiskCount = cases.filter(c => c.riskLevel === 'CRITICAL' || c.riskLevel === 'HIGH').length;

  const navItems: NavItem[] = [
    { id: 'dashboard', label: 'OVERVIEW', icon: LayoutDashboard },
    { id: 'new-investigation', label: 'INVESTIGATE', icon: PlusCircle },
    { id: 'cases', label: 'CASES', icon: FolderOpen, badge: cases.length },
    { id: 'evidence', label: 'EVIDENCE', icon: FileCheck2, badge: evidenceList.length },
    { id: 'location-intel', label: 'INTELLIGENCE', icon: MapPin },
    { id: 'ai-analysis', label: 'AI ANALYST', icon: Cpu },
    { id: 'reports', label: 'REPORTS', icon: FileText },
    { id: 'settings', label: 'SETTINGS', icon: Settings },
  ];

  return (
    <aside className="w-64 bg-soc-bgAlt border-r border-soc-border flex flex-col h-screen select-none shrink-0 relative z-20 shadow-[10px_0_30px_rgba(0,0,0,0.5)]">
      {/* Top Metallic Bevel Hairline */}
      <div className="h-[2px] w-full bg-gradient-to-r from-soc-accent/60 via-soc-aiPurple/40 to-transparent" />

      {/* Brand Header */}
      <div className="p-5 border-b border-soc-border/80 flex items-center gap-3.5 bg-soc-panelHeader/40">
        <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-cyan-950 via-slate-900 to-black border border-soc-accent/60 flex items-center justify-center text-soc-accent shadow-[0_0_15px_rgba(0,240,255,0.3),inset_0_1px_1px_rgba(255,255,255,0.2)]">
          <Shield className="w-5 h-5 stroke-[2.2]" />
        </div>
        <div>
          <div className="flex items-center gap-1.5">
            <h1 className="font-bold text-slate-100 tracking-wider text-sm font-mono flex items-center gap-1">
              FRAUD<span className="text-soc-accent font-extrabold">SHIELD</span>
            </h1>
            <span className="text-[9px] font-mono font-bold bg-cyan-500/20 text-cyan-300 px-1.5 py-0.5 rounded border border-cyan-400/40 shadow-[0_0_8px_rgba(0,240,255,0.2)]">
              AI
            </span>
          </div>
          <p className="text-[9px] font-mono text-soc-textMuted uppercase tracking-widest mt-0.5">
            CYBERCRIME INTELLIGENCE
          </p>
        </div>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 px-3 py-4 space-y-1.5 overflow-y-auto">
        <div className="px-3 pb-2 text-[9px] font-mono text-soc-textMuted uppercase tracking-wider flex items-center gap-1.5">
          <Layers className="w-3 h-3 text-soc-accent/70" />
          <span>COMMAND MODULES</span>
        </div>

        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id || (activeTab === 'case-details' && item.id === 'cases');

          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg text-xs font-mono tracking-wider transition-all duration-200 group relative ${
                isActive
                  ? 'bg-gradient-to-r from-cyan-950/80 to-slate-900 text-cyan-300 border-l-2 border-l-soc-accent border-y border-r border-soc-accent/40 shadow-[0_4px_20px_rgba(0,240,255,0.15),inset_0_1px_1px_rgba(255,255,255,0.1)]'
                  : 'text-soc-textSecondary hover:text-slate-100 hover:bg-soc-panel/80 border border-transparent'
              }`}
            >
              <div className="flex items-center gap-3">
                <Icon
                  className={`w-4 h-4 transition-colors ${
                    isActive ? 'text-soc-accent drop-shadow-[0_0_8px_rgba(0,240,255,0.6)]' : 'text-soc-textMuted group-hover:text-slate-200'
                  }`}
                />
                <span>{item.label}</span>
              </div>

              {item.badge !== undefined && (
                <span
                  className={`text-[9px] font-mono px-2 py-0.5 rounded border ${
                    isActive
                      ? 'bg-cyan-500/20 text-cyan-300 border-cyan-400/50'
                      : 'bg-slate-900 text-slate-400 border-slate-800'
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* System & Backend Integration Widget */}
      <div className="p-3 border-t border-soc-border bg-soc-bg/80">
        <div className="p-3 rounded-lg border border-soc-border/80 bg-soc-panel/60 space-y-2 shadow-inner">
          <div className="flex items-center justify-between text-[11px] font-mono">
            <span className="text-soc-textMuted flex items-center gap-1.5">
              <Server className="w-3.5 h-3.5 text-soc-accent" />
              FastAPI Engine
            </span>
            <span className="flex h-2 w-2 relative">
              <span
                className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
                  fastApiConnected ? 'bg-emerald-400' : 'bg-amber-400'
                }`}
              />
              <span
                className={`relative inline-flex rounded-full h-2 w-2 ${
                  fastApiConnected ? 'bg-emerald-500' : 'bg-amber-500'
                }`}
              />
            </span>
          </div>

          <div className="text-[10px] font-mono text-soc-textSecondary flex justify-between">
            <span>FastAPI Server:</span>
            <span className={fastApiConnected ? 'text-emerald-400 font-bold' : 'text-amber-400 font-bold'}>
              {fastApiConnected ? '● CONNECTED' : '● OFFLINE'}
            </span>
          </div>

          {highRiskCount > 0 && (
            <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between text-[10px] font-mono text-red-400">
              <span className="flex items-center gap-1">
                <Activity className="w-3 h-3 text-red-400" />
                Critical Threats:
              </span>
              <span className="font-bold">{highRiskCount}</span>
            </div>
          )}
        </div>

        <div className="mt-2.5 text-center text-[9px] font-mono text-soc-textMuted">
          FraudShield AI v1.0 • Cyber Forensics Console
        </div>
      </div>
    </aside>
  );
};
