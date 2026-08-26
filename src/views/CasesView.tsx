import React, { useState } from 'react';
import { FolderOpen, Search, Filter, Eye, ShieldAlert, ArrowRight } from 'lucide-react';
import { useInvestigation } from '../context/InvestigationContext';
import { Card } from '../components/ui/Card';
import { RiskBadge, StatusBadge, IndicatorTypeBadge } from '../components/ui/Badge';

export const CasesView: React.FC = () => {
  const { cases, navigateToCase } = useInvestigation();
  const [searchTerm, setSearchTerm] = useState('');
  const [riskFilter, setRiskFilter] = useState<string>('ALL');

  const filteredCases = cases.filter((c) => {
    const matchesSearch =
      c.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.aiSummary.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesRisk = riskFilter === 'ALL' || c.riskLevel === riskFilter;

    return matchesSearch && matchesRisk;
  });

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* 3D Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-soc-border pb-4">
        <div>
          <h2 className="text-xl font-bold text-slate-100 flex items-center gap-2 font-sans tracking-tight">
            <FolderOpen className="w-5 h-5 text-soc-accent" />
            ACTIVE CYBERCRIME CASES DIRECTORY
          </h2>
          <p className="text-xs text-soc-textSecondary mt-1 font-mono">
            Browse and inspect recorded cyber fraud investigation files.
          </p>
        </div>
      </div>

      {/* Search & Risk Filter Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-soc-panel p-4 rounded-xl border border-soc-border shadow-lg">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-soc-textMuted absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search Case ID, Keywords..."
            className="w-full bg-soc-bg border border-soc-border rounded-md pl-9 pr-3 py-2 text-xs font-mono text-slate-200 placeholder:text-soc-textMuted focus:outline-none focus:border-soc-accent"
          />
        </div>

        <div className="flex items-center gap-2 text-xs font-mono w-full sm:w-auto">
          <Filter className="w-3.5 h-3.5 text-soc-textMuted shrink-0" />
          {['ALL', 'CRITICAL', 'HIGH', 'MEDIUM', 'LOW'].map((lvl) => (
            <button
              key={lvl}
              onClick={() => setRiskFilter(lvl)}
              className={`px-3 py-1 rounded border transition-colors text-[11px] ${
                riskFilter === lvl
                  ? 'bg-cyan-950 text-cyan-300 border-soc-accent font-bold shadow-[0_0_10px_rgba(0,240,255,0.2)]'
                  : 'bg-soc-bg text-soc-textMuted border-soc-border hover:text-slate-200'
              }`}
            >
              {lvl}
            </button>
          ))}
        </div>
      </div>

      {/* Cases Directory Table */}
      <Card title={`Active Investigations (${filteredCases.length})`} className="panel-3d">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead>
              <tr className="border-b border-soc-border text-soc-textMuted uppercase text-[10px] tracking-wider">
                <th className="py-3.5 px-3">CASE ID</th>
                <th className="py-3.5 px-3">TITLE & SUMMARY</th>
                <th className="py-3.5 px-3">VECTOR</th>
                <th className="py-3.5 px-3">RISK SCORE</th>
                <th className="py-3.5 px-3">STATUS</th>
                <th className="py-3.5 px-3">CREATED</th>
                <th className="py-3.5 px-3 text-right">INSPECT</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-soc-border/50">
              {filteredCases.map((c) => (
                <tr
                  key={c.id}
                  onClick={() => navigateToCase(c.id)}
                  className="hover:bg-soc-panelHover transition-colors cursor-pointer group"
                >
                  <td className="py-3.5 px-3 font-bold text-soc-accent">
                    #{c.id}
                  </td>
                  <td className="py-3.5 px-3 font-sans font-medium text-slate-200 max-w-[280px]">
                    <div>
                      <span className="font-bold">{c.title}</span>
                      <span className="text-[11px] font-sans text-soc-textMuted block truncate">
                        {c.aiSummary.substring(0, 75)}...
                      </span>
                    </div>
                  </td>
                  <td className="py-3.5 px-3">
                    <IndicatorTypeBadge type={c.sourceType === 'MESSAGE' ? 'KEYWORD' : c.sourceType === 'URL' ? 'URL' : c.sourceType === 'PHONE' ? 'PHONE' : c.sourceType === 'UPI' ? 'UPI' : 'KEYWORD'} />
                  </td>
                  <td className="py-3.5 px-3">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-200">{c.riskScore}/100</span>
                      <RiskBadge level={c.riskLevel} size="sm" />
                    </div>
                  </td>
                  <td className="py-3.5 px-3">
                    <StatusBadge status={c.status} size="sm" />
                  </td>
                  <td className="py-3.5 px-3 text-soc-textMuted text-[11px]">
                    {c.createdAt.split(' ')[0]}
                  </td>
                  <td className="py-3.5 px-3 text-right">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        navigateToCase(c.id);
                      }}
                      className="p-1.5 rounded bg-slate-800 group-hover:bg-soc-accent group-hover:text-slate-950 text-slate-300 transition-colors"
                    >
                      <Eye className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};
