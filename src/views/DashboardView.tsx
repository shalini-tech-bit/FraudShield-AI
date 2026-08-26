import React from 'react';
import {
  FolderOpen,
  ShieldAlert,
  Clock,
  FileCheck2,
  PlusCircle,
  ArrowRight,
  Activity,
  Eye,
  Zap,
  Phone,
  Globe,
  MessageSquare,
  Mail,
  CreditCard,
  FileCode,
  FileText,
  ChevronRight,
  Shield
} from 'lucide-react';
import { useInvestigation } from '../context/InvestigationContext';
import { MetricCard } from '../components/ui/MetricCard';
import { Card } from '../components/ui/Card';
import { RiskBadge, StatusBadge, IndicatorTypeBadge } from '../components/ui/Badge';
import { InvestigationTabType } from '../types';

export const DashboardView: React.FC = () => {
  const { cases, reports, evidenceList, setActiveTab, navigateToCase } = useInvestigation();

  const totalCases = cases.length;
  const highRiskCases = cases.filter(c => c.riskLevel === 'CRITICAL' || c.riskLevel === 'HIGH').length;
  const evidenceCount = evidenceList.length;
  const reportsCount = reports.length;

  const quickInvestigateTypes: { type: InvestigationTabType; label: string; desc: string; icon: React.ElementType; color: string }[] = [
    { type: 'PHONE', label: 'PHONE INTELLIGENCE', desc: 'E.164 ITU validation & carrier lookup', icon: Phone, color: 'text-sky-400 border-sky-500/40 bg-sky-950/40' },
    { type: 'URL', label: 'PHISHING URL', desc: 'Domain WHOIS & threat extraction', icon: Globe, color: 'text-cyan-400 border-cyan-500/40 bg-cyan-950/40' },
    { type: 'MESSAGE', label: 'SMS / MESSAGE', desc: 'Social engineering trigger analysis', icon: MessageSquare, color: 'text-purple-400 border-purple-500/40 bg-purple-950/40' },
    { type: 'EMAIL', label: 'PHISHING EMAIL', desc: 'Header & credential lure parser', icon: Mail, color: 'text-indigo-400 border-indigo-500/40 bg-indigo-950/40' },
    { type: 'UPI', label: 'UPI VPA HANDLE', desc: 'Peer-to-peer mule account trace', icon: CreditCard, color: 'text-amber-400 border-amber-500/40 bg-amber-950/40' },
    { type: 'FILE', label: 'EVIDENCE FILE', desc: 'SHA-256 hash & artifact vault', icon: FileCode, color: 'text-emerald-400 border-emerald-500/40 bg-emerald-950/40' },
  ];

  const handleQuickSelect = (type: InvestigationTabType) => {
    setActiveTab('new-investigation');
  };

  const workflowSteps = [
    'SUBMIT EVIDENCE',
    'EXTRACT INDICATORS',
    'ANALYZE INTELLIGENCE',
    'CORRELATE EVIDENCE',
    'AI ASSESSMENT',
    'RISK ASSESSMENT',
    'INVESTIGATION REPORT'
  ];

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* 3D Header Command Banner */}
      <div className="panel-3d-cyan rounded-xl p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-5 shadow-2xl relative overflow-hidden">
        <div className="flex items-center gap-4 relative z-10">
          <div className="w-12 h-12 rounded-lg bg-cyan-950/80 border border-soc-accent flex items-center justify-center text-soc-accent shadow-[0_0_20px_rgba(0,240,255,0.4)] shrink-0">
            <Shield className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl md:text-2xl font-extrabold text-slate-100 tracking-tight font-sans">
              Cybercrime Investigation Center
            </h1>
            <p className="text-xs font-mono text-soc-textSecondary mt-1">
              Analyze suspicious digital evidence and build structured investigative intelligence.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <button
            onClick={() => setActiveTab('cases')}
            className="px-4 py-2.5 rounded-lg border border-soc-border hover:border-soc-accent text-slate-200 hover:text-soc-accent text-xs font-mono transition-colors"
          >
            OPEN CASE
          </button>

          <button
            onClick={() => setActiveTab('new-investigation')}
            className="flex items-center gap-2 bg-soc-accent hover:bg-soc-accentHover text-slate-950 font-bold px-5 py-2.5 rounded-lg text-xs font-mono tracking-wider uppercase transition-all shadow-[0_0_20px_rgba(0,240,255,0.3)] cursor-pointer"
          >
            <PlusCircle className="w-4 h-4 fill-slate-950" />
            + START NEW INVESTIGATION
          </button>
        </div>
      </div>

      {/* Investigative Workflow Stepper Banner */}
      <div className="panel-3d rounded-xl p-4 border border-soc-border">
        <span className="text-[10px] font-mono text-soc-textMuted uppercase tracking-wider block mb-2 font-bold">
          INVESTIGATIVE PROCESS FLOW:
        </span>
        <div className="flex flex-wrap items-center gap-1.5 font-mono text-[11px]">
          {workflowSteps.map((step, idx) => (
            <React.Fragment key={idx}>
              <span className="px-2.5 py-1 rounded bg-soc-panelHeader border border-soc-border text-slate-200 font-semibold shadow-sm">
                {idx + 1}. {step}
              </span>
              {idx < workflowSteps.length - 1 && (
                <ChevronRight className="w-3.5 h-3.5 text-soc-accent shrink-0" />
              )}
            </React.Fragment>
          ))}
        </div>
      </div>

      {/* Useful Metrics Grid Only */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title="ACTIVE CASES"
          value={totalCases}
          subtext="Active investigation records"
          icon={FolderOpen}
          accentColor="cyan"
          onClick={() => setActiveTab('cases')}
        />
        <MetricCard
          title="HIGH RISK CASES"
          value={highRiskCases}
          subtext="Critical & High threat level"
          icon={ShieldAlert}
          accentColor="red"
          onClick={() => setActiveTab('cases')}
        />
        <MetricCard
          title="EVIDENCE ITEMS"
          value={evidenceCount}
          subtext="Verified digital artifacts"
          icon={FileCheck2}
          accentColor="emerald"
          onClick={() => setActiveTab('evidence')}
        />
        <MetricCard
          title="REPORTS"
          value={reportsCount}
          subtext="Generated intelligence briefs"
          icon={FileText}
          accentColor="amber"
          onClick={() => setActiveTab('reports')}
        />
      </div>

      {/* WHAT DO YOU WANT TO INVESTIGATE Section */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold font-mono text-slate-100 uppercase tracking-wider flex items-center gap-2">
            <Zap className="w-4 h-4 text-soc-accent" />
            WHAT DO YOU WANT TO INVESTIGATE?
          </h3>
          <span className="text-xs font-mono text-soc-textMuted">Select evidence vector to initiate intake</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {quickInvestigateTypes.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.type}
                onClick={() => handleQuickSelect(item.type)}
                className={`p-4 rounded-xl border transition-all text-left flex flex-col justify-between hover:scale-[1.02] cursor-pointer panel-3d ${item.color}`}
              >
                <Icon className="w-6 h-6 mb-3" />
                <div>
                  <span className="font-bold font-mono text-xs block text-slate-100">{item.label}</span>
                  <span className="text-[10px] font-sans text-soc-textMuted block mt-0.5 line-clamp-2">{item.desc}</span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Grid: Recent Investigations & Simple Activity Timeline */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Recent Investigations Table */}
        <div className="lg:col-span-2">
          <Card
            title={
              <div className="flex items-center justify-between w-full">
                <span className="flex items-center gap-2">
                  <FolderOpen className="w-4 h-4 text-soc-accent" />
                  Recent Cybercrime Investigations
                </span>
                <button
                  onClick={() => setActiveTab('cases')}
                  className="text-xs text-soc-accent hover:text-cyan-300 font-mono flex items-center gap-1"
                >
                  View All ({totalCases}) <ArrowRight className="w-3 h-3" />
                </button>
              </div>
            }
            className="panel-3d"
          >
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs font-mono">
                <thead>
                  <tr className="border-b border-soc-border text-soc-textMuted uppercase text-[10px] tracking-wider">
                    <th className="py-3 px-3">CASE ID</th>
                    <th className="py-3 px-3">INVESTIGATION TYPE</th>
                    <th className="py-3 px-3">RISK</th>
                    <th className="py-3 px-3">STATUS</th>
                    <th className="py-3 px-3">LAST UPDATED</th>
                    <th className="py-3 px-3 text-right">ACTION</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-soc-border/50">
                  {cases.slice(0, 5).map((item) => (
                    <tr
                      key={item.id}
                      className="hover:bg-soc-panelHover transition-colors group cursor-pointer"
                      onClick={() => navigateToCase(item.id)}
                    >
                      <td className="py-3 px-3 font-bold text-soc-accent">
                        #{item.id}
                      </td>
                      <td className="py-3 px-3">
                        <IndicatorTypeBadge type={item.sourceType === 'MESSAGE' ? 'KEYWORD' : item.sourceType === 'URL' ? 'URL' : item.sourceType === 'PHONE' ? 'PHONE' : item.sourceType === 'UPI' ? 'UPI' : 'KEYWORD'} />
                      </td>
                      <td className="py-3 px-3">
                        <div className="flex items-center gap-2">
                          <span className={`font-bold ${item.riskScore >= 80 ? 'text-red-400' : item.riskScore >= 65 ? 'text-orange-400' : 'text-amber-400'}`}>
                            {item.riskScore}
                          </span>
                          <RiskBadge level={item.riskLevel} size="sm" />
                        </div>
                      </td>
                      <td className="py-3 px-3">
                        <StatusBadge status={item.status} size="sm" />
                      </td>
                      <td className="py-3 px-3 text-soc-textMuted text-[11px]">
                        {item.updatedAt.split(' ')[0]}
                      </td>
                      <td className="py-3 px-3 text-right">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            navigateToCase(item.id);
                          }}
                          className="p-1.5 rounded bg-slate-800 group-hover:bg-soc-accent group-hover:text-slate-950 text-slate-300 transition-colors"
                          title="Inspect Case"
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

        {/* Right Col: Simple Forensic Activity Timeline */}
        <div>
          <Card title="Investigation Activity" subtitle="Forensic milestone activity log" className="panel-3d">
            <div className="space-y-4 pt-1 font-mono text-xs">
              <div className="flex items-start gap-3">
                <div className="w-2.5 h-2.5 rounded-full bg-cyan-400 mt-1 shrink-0 shadow-[0_0_8px_rgba(0,240,255,0.8)]" />
                <div>
                  <p className="text-slate-100 font-bold">Evidence submitted</p>
                  <p className="text-[11px] text-soc-textMuted font-sans">Raw SMS PDU header ingested</p>
                  <span className="text-[10px] text-soc-textMuted">14:22:10 UTC</span>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-2.5 h-2.5 rounded-full bg-sky-400 mt-1 shrink-0 shadow-[0_0_8px_rgba(56,189,248,0.8)]" />
                <div>
                  <p className="text-slate-100 font-bold">Phone intelligence completed</p>
                  <p className="text-[11px] text-soc-textMuted font-sans">E.164 ITU validation & carrier trace</p>
                  <span className="text-[10px] text-soc-textMuted">14:22:15 UTC</span>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-2.5 h-2.5 rounded-full bg-amber-400 mt-1 shrink-0 shadow-[0_0_8px_rgba(245,158,11,0.8)]" />
                <div>
                  <p className="text-slate-100 font-bold">URL extracted</p>
                  <p className="text-[11px] text-soc-textMuted font-sans">Phishing URL sbi-kyc-verify.help flagged</p>
                  <span className="text-[10px] text-soc-textMuted">14:22:15 UTC</span>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-2.5 h-2.5 rounded-full bg-purple-400 mt-1 shrink-0 shadow-[0_0_8px_rgba(168,85,247,0.8)]" />
                <div>
                  <p className="text-slate-100 font-bold">AI assessment completed</p>
                  <p className="text-[11px] text-soc-textMuted font-sans">Threat score evaluated at 89/100 (CRITICAL)</p>
                  <span className="text-[10px] font-mono text-soc-textMuted">14:25:30 UTC</span>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 mt-1 shrink-0 shadow-[0_0_8px_rgba(16,185,129,0.8)]" />
                <div>
                  <p className="text-slate-100 font-bold">Report generated</p>
                  <p className="text-[11px] text-soc-textMuted font-sans">Full forensic brief RPT-2026-042 generated</p>
                  <span className="text-[10px] font-mono text-soc-textMuted">14:30:00 UTC</span>
                </div>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};
