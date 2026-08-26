import React from 'react';
import { Search, Shield, User, Clock, ChevronRight, Bell, Cpu } from 'lucide-react';
import { useInvestigation } from '../../context/InvestigationContext';
import { RiskBadge, StatusBadge } from '../ui/Badge';

export const Header: React.FC = () => {
  const { activeCase, activeTab, fastApiConnected } = useInvestigation();

  const getPageTitle = () => {
    switch (activeTab) {
      case 'dashboard': return 'Cybercrime Investigation Command Center';
      case 'new-investigation': return 'START NEW INVESTIGATION';
      case 'cases': return 'Active Cybercrime Cases Directory';
      case 'case-details': return 'Forensic Investigation Analysis & Intelligence';
      case 'evidence': return 'Digital Evidence Locker & Chain of Custody';
      case 'location-intel': return 'Approximate Location Intelligence';
      case 'ai-analysis': return 'AI Threat Vector & Neural Core Matrix';
      case 'reports': return 'Forensic Intelligence Reports';
      case 'settings': return 'System Settings & FastAPI Integration';
      default: return 'FraudShield AI Intelligence Console';
    }
  };

  return (
    <header className="h-16 bg-soc-panel/90 border-b border-soc-border px-6 flex items-center justify-between shrink-0 relative z-10 backdrop-blur-md shadow-[0_4px_20px_rgba(0,0,0,0.6)]">
      {/* Left: Breadcrumbs & Module Title */}
      <div className="flex items-center gap-4">
        <div>
          <div className="flex items-center gap-2 text-[11px] text-soc-textMuted font-mono">
            <span className="text-soc-accent font-semibold tracking-wider">FRAUDSHIELD</span>
            <ChevronRight className="w-3 h-3 text-soc-textMuted" />
            <span className="text-slate-300 uppercase tracking-wide">{activeTab.replace('-', ' ')}</span>
          </div>
          <h2 className="text-sm md:text-base font-bold text-slate-100 tracking-wide font-sans flex items-center gap-2">
            {getPageTitle()}
          </h2>
        </div>

        {/* Current active case context banner */}
        {(activeTab === 'case-details' || activeTab === 'location-intel') && activeCase && (
          <div className="hidden lg:flex items-center gap-3 pl-4 border-l border-soc-border/80 ml-2">
            <div className="bg-soc-bg border border-soc-accent/40 px-2.5 py-1 rounded font-mono text-xs text-slate-200 shadow-[0_0_10px_rgba(0,240,255,0.1)]">
              <span className="text-soc-textMuted mr-1.5">CASE:</span>
              <span className="font-bold text-soc-accent">#{activeCase.id}</span>
            </div>

            <RiskBadge level={activeCase.riskLevel} size="sm" />
            <StatusBadge status={activeCase.status} size="sm" />
          </div>
        )}
      </div>

      {/* Right: Command Controls (Search, Backend status, Notifications, Profile) */}
      <div className="flex items-center gap-3.5">
        {/* Search Bar */}
        <div className="relative hidden md:block">
          <Search className="w-3.5 h-3.5 text-soc-textMuted absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search Case, Hash, IP, Domain, Phone..."
            className="w-72 bg-soc-bg border border-soc-border/80 rounded-md pl-9 pr-3 py-1.5 text-xs text-slate-200 placeholder:text-soc-textMuted focus:outline-none focus:border-soc-accent focus:ring-1 focus:ring-soc-accent font-mono transition-all"
          />
        </div>

        {/* System Connection Indicator */}
        <div className="hidden xl:flex items-center gap-2 text-[11px] font-mono text-soc-textMuted bg-soc-bg/80 px-3 py-1.5 rounded border border-soc-border">
          <Cpu className="w-3.5 h-3.5 text-soc-accent" />
          <span>FASTAPI BACKEND:</span>
          <span className={`font-bold ${fastApiConnected ? 'text-emerald-400' : 'text-amber-400'}`}>
            {fastApiConnected ? '● CONNECTED' : '● OFFLINE'}
          </span>
        </div>

        {/* Notification Bell */}
        <button
          onClick={() => alert('SOC Notifications: 2 High Risk indicators parsed.')}
          className="p-2 rounded-md bg-soc-bg border border-soc-border hover:border-soc-accent/60 text-soc-textSecondary hover:text-cyan-300 transition-colors relative"
          title="System Notifications"
        >
          <Bell className="w-4 h-4" />
          <span className="w-2 h-2 rounded-full bg-soc-accent absolute top-1 right-1 animate-pulse" />
        </button>

        {/* User / Analyst Profile */}
        <div className="flex items-center gap-3 pl-3 border-l border-soc-border/80">
          <div className="text-right hidden sm:block font-mono">
            <p className="text-xs font-semibold text-slate-200">Investigator FS-09</p>
            <p className="text-[10px] text-soc-textMuted">Forensic Analyst</p>
          </div>

          <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-slate-800 to-black border border-soc-border flex items-center justify-center text-soc-accent shadow-[inset_0_1px_1px_rgba(255,255,255,0.1)]">
            <User className="w-4 h-4" />
          </div>
        </div>
      </div>
    </header>
  );
};
