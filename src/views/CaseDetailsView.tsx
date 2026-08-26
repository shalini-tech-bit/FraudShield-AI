import React, { useState } from 'react';
import {
  Shield,
  Globe,
  Phone,
  Mail,
  CreditCard,
  Key,
  Clock,
  FileText,
  MapPin,
  ChevronRight,
  Download,
  CheckCircle2,
  AlertTriangle,
  Info,
  Plus,
  MessageSquare
} from 'lucide-react';
import { useInvestigation } from '../context/InvestigationContext';
import { Card } from '../components/ui/Card';
import { RadialThreatMeter } from '../components/ui/RadialThreatMeter';
import { EvidenceGraph } from '../components/ui/EvidenceGraph';
import { NeuralCore } from '../components/ui/NeuralCore';
import { ChainOfCustodyStepper } from '../components/ui/ChainOfCustodyStepper';
import { RiskBadge, StatusBadge, IndicatorTypeBadge } from '../components/ui/Badge';

export const CaseDetailsView: React.FC = () => {
  const { activeCase, setActiveTab, generateNewReport } = useInvestigation();
  const [analystNotesList, setAnalystNotesList] = useState<string[]>([]);
  const [newNoteInput, setNewNoteInput] = useState('');

  if (!activeCase) {
    return (
      <div className="text-center py-12 font-mono text-soc-textMuted space-y-4">
        <p>No active case selected.</p>
        <button
          onClick={() => setActiveTab('cases')}
          className="text-soc-accent underline hover:text-cyan-300 text-xs"
        >
          Return to Cases Directory
        </button>
      </div>
    );
  }

  const urls = activeCase.indicators.filter((i) => i.type === 'URL');
  const phones = activeCase.indicators.filter((i) => i.type === 'PHONE');
  const emails = activeCase.indicators.filter((i) => i.type === 'EMAIL');
  const upis = activeCase.indicators.filter((i) => i.type === 'UPI');
  const keywords = activeCase.indicators.filter((i) => i.type === 'KEYWORD');

  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNoteInput.trim()) return;
    setAnalystNotesList([...analystNotesList, newNoteInput.trim()]);
    setNewNoteInput('');
  };

  const handleGenerateReportClick = async () => {
    await generateNewReport(activeCase.id);
    setActiveTab('reports');
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header Case Command Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-soc-border pb-4">
        <div>
          <div className="flex items-center gap-3">
            <span className="font-mono text-xs text-soc-textMuted uppercase tracking-wider">CASE FILE:</span>
            <h1 className="text-2xl font-bold font-mono text-soc-accent tracking-tight flex items-center gap-2">
              #{activeCase.id}
            </h1>
            <RiskBadge level={activeCase.riskLevel} size="md" />
            <StatusBadge status={activeCase.status} size="md" />
          </div>

          <p className="text-sm font-semibold text-slate-100 mt-1 font-sans">
            {activeCase.title}
          </p>

          <div className="flex flex-wrap items-center gap-4 text-xs font-mono text-soc-textMuted mt-1.5">
            <span>Timestamp: {activeCase.createdAt}</span>
            <span>•</span>
            <span>Source: {activeCase.sourceType} Payload Ingest</span>
            <span>•</span>
            <span>Investigator: FS-SOC-09</span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveTab('location-intel')}
            className="flex items-center gap-1.5 px-3 py-2 rounded-md bg-soc-panel border border-soc-border hover:border-soc-accent text-slate-200 hover:text-soc-accent text-xs font-mono transition-colors"
          >
            <MapPin className="w-3.5 h-3.5" />
            <span>Location Intel</span>
          </button>

          <button
            onClick={handleGenerateReportClick}
            className="flex items-center gap-1.5 px-4 py-2 rounded-md bg-soc-accent hover:bg-soc-accentHover text-slate-950 font-bold text-xs font-mono transition-all shadow-[0_0_15px_rgba(0,240,255,0.3)]"
          >
            <FileText className="w-3.5 h-3.5 fill-slate-950" />
            <span>GENERATE REPORT</span>
          </button>
        </div>
      </div>

      {/* Main Grid 1: 3D Radial Threat Score Gauge & AI Analyst Neural Core */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div>
          <RadialThreatMeter score={activeCase.riskScore} riskLevel={activeCase.riskLevel} />
        </div>

        <div className="lg:col-span-2">
          <NeuralCore activeCase={activeCase} />
        </div>
      </div>

      {/* Signature Feature: 3D Interactive Evidence Relationship Graph */}
      <div>
        <EvidenceGraph activeCase={activeCase} />
      </div>

      {/* "WHAT WE FOUND" Compact Intelligence Module Grid */}
      <div className="space-y-4">
        <h3 className="text-base font-semibold text-slate-100 flex items-center justify-between">
          <span className="flex items-center gap-2">
            <Shield className="w-4 h-4 text-soc-accent" />
            WHAT WE FOUND (Intelligence Modules)
          </span>
          <span className="text-xs font-mono text-soc-textMuted font-normal">
            Verified & Detected Intelligence Indicators
          </span>
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {/* PHONE INTELLIGENCE MODULE */}
          <div className="panel-3d rounded-xl p-4 border border-soc-border space-y-2">
            <div className="flex items-center justify-between font-mono text-xs border-b border-soc-border/60 pb-2">
              <span className="flex items-center gap-1.5 text-sky-400 font-bold">
                <Phone className="w-3.5 h-3.5" /> PHONE INTELLIGENCE
              </span>
              <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${activeCase.phoneIntel ? 'bg-cyan-500/20 text-cyan-300 border-cyan-400/40' : phones.length > 0 ? 'bg-emerald-500/20 text-emerald-300 border-emerald-400/40' : 'bg-slate-800 text-slate-400 border-slate-700'}`}>
                {activeCase.phoneIntel ? 'VERIFIED' : phones.length > 0 ? 'DETECTED' : 'UNAVAILABLE'}
              </span>
            </div>
            {activeCase.phoneIntel ? (
              <div className="font-mono text-xs space-y-1 text-slate-200">
                <p className="font-bold text-sky-300">{activeCase.phoneIntel.international_format}</p>
                <p className="text-[11px] text-soc-textMuted">Carrier: {activeCase.phoneIntel.carrier}</p>
                <p className="text-[11px] text-soc-textMuted">Type: {activeCase.phoneIntel.line_type}</p>
              </div>
            ) : phones.length > 0 ? (
              <p className="font-mono text-xs text-sky-300 font-bold">{phones[0].value}</p>
            ) : (
              <p className="text-xs font-mono text-soc-textMuted">No phone intelligence available.</p>
            )}
          </div>

          {/* URL DETECTED MODULE */}
          <div className="panel-3d rounded-xl p-4 border border-soc-border space-y-2">
            <div className="flex items-center justify-between font-mono text-xs border-b border-soc-border/60 pb-2">
              <span className="flex items-center gap-1.5 text-cyan-400 font-bold">
                <Globe className="w-3.5 h-3.5" /> URL DETECTED
              </span>
              <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${urls.length > 0 ? 'bg-red-500/20 text-red-300 border-red-400/40' : 'bg-slate-800 text-slate-400 border-slate-700'}`}>
                {urls.length > 0 ? 'DETECTED' : 'UNAVAILABLE'}
              </span>
            </div>
            {urls.length > 0 ? (
              <div className="font-mono text-xs space-y-1">
                <p className="font-bold text-cyan-300 break-all">{urls[0].value}</p>
                <p className="text-[10px] text-red-400">{urls[0].details || 'Phishing Domain'}</p>
              </div>
            ) : (
              <p className="text-xs font-mono text-soc-textMuted">No URLs extracted.</p>
            )}
          </div>

          {/* UPI ID DETECTED MODULE */}
          <div className="panel-3d rounded-xl p-4 border border-soc-border space-y-2">
            <div className="flex items-center justify-between font-mono text-xs border-b border-soc-border/60 pb-2">
              <span className="flex items-center gap-1.5 text-amber-400 font-bold">
                <CreditCard className="w-3.5 h-3.5" /> UPI ID DETECTED
              </span>
              <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${upis.length > 0 ? 'bg-amber-500/20 text-amber-300 border-amber-400/40' : 'bg-slate-800 text-slate-400 border-slate-700'}`}>
                {upis.length > 0 ? 'DETECTED' : 'UNAVAILABLE'}
              </span>
            </div>
            {upis.length > 0 ? (
              <div className="font-mono text-xs space-y-1">
                <p className="font-bold text-amber-300">{upis[0].value}</p>
                <p className="text-[10px] text-amber-400">{upis[0].details || 'Peer-to-Peer Mule VPA'}</p>
              </div>
            ) : (
              <p className="text-xs font-mono text-soc-textMuted">No UPI IDs extracted.</p>
            )}
          </div>

          {/* LOCATION INTEL MODULE */}
          <div className="panel-3d rounded-xl p-4 border border-soc-border space-y-2">
            <div className="flex items-center justify-between font-mono text-xs border-b border-soc-border/60 pb-2">
              <span className="flex items-center gap-1.5 text-emerald-400 font-bold">
                <MapPin className="w-3.5 h-3.5" /> LOCATION INTEL
              </span>
              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-400/40">
                APPROXIMATE
              </span>
            </div>
            <div className="font-mono text-xs space-y-1 text-slate-200">
              <p className="font-bold text-slate-100">{activeCase.locationIntel.city}, {activeCase.locationIntel.country}</p>
              <p className="text-[10px] text-soc-textMuted">Confidence: {activeCase.locationIntel.confidenceScore}%</p>
            </div>
          </div>

          {/* EMAIL ADDRESS MODULE */}
          <div className="panel-3d rounded-xl p-4 border border-soc-border space-y-2">
            <div className="flex items-center justify-between font-mono text-xs border-b border-soc-border/60 pb-2">
              <span className="flex items-center gap-1.5 text-purple-400 font-bold">
                <Mail className="w-3.5 h-3.5" /> EMAIL ADDRESS
              </span>
              <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${emails.length > 0 ? 'bg-purple-500/20 text-purple-300 border-purple-400/40' : 'bg-slate-800 text-slate-400 border-slate-700'}`}>
                {emails.length > 0 ? 'DETECTED' : 'UNAVAILABLE'}
              </span>
            </div>
            {emails.length > 0 ? (
              <p className="font-mono text-xs text-purple-300 font-bold">{emails[0].value}</p>
            ) : (
              <p className="text-xs font-mono text-soc-textMuted">No email addresses extracted.</p>
            )}
          </div>

          {/* GATEWAY IP ADDRESS MODULE */}
          <div className="panel-3d rounded-xl p-4 border border-soc-border space-y-2">
            <div className="flex items-center justify-between font-mono text-xs border-b border-soc-border/60 pb-2">
              <span className="flex items-center gap-1.5 text-sky-400 font-bold">
                <Shield className="w-3.5 h-3.5" /> GATEWAY IP ADDRESS
              </span>
              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-cyan-500/20 text-cyan-300 border border-cyan-400/40">
                DETECTED
              </span>
            </div>
            <p className="font-mono text-xs text-cyan-300 font-bold">{activeCase.locationIntel.associatedIP || '103.224.18.92'}</p>
          </div>
        </div>
      </div>

      {/* URL Intelligence Module Section */}
      {activeCase.urlIntel && (
        <div className="space-y-4">
          <h3 className="text-base font-semibold text-slate-100 flex items-center justify-between">
            <span className="flex items-center gap-2 text-cyan-400 font-sans">
              <Globe className="w-4 h-4" /> URL INTELLIGENCE ANALYSIS
            </span>
            <span className="text-xs font-mono text-soc-textMuted font-normal">
              Source: {activeCase.urlIntel.source}
            </span>
          </h3>

          <Card
            title={
              <div className="flex items-center justify-between w-full">
                <span className="flex items-center gap-2 font-mono text-sm">
                  <span className="text-soc-textMuted">TARGET URL:</span>
                  <span className="text-cyan-300 font-bold text-base truncate max-w-md">{activeCase.urlIntel.url}</span>
                </span>
                <div className="flex items-center gap-2">
                  <span className={`px-2 py-0.5 rounded text-[11px] font-mono font-bold border ${activeCase.urlIntel.valid ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30' : 'bg-red-500/10 text-red-400 border-red-500/30'}`}>
                    {activeCase.urlIntel.valid ? '✓ VALID URL SYNTAX' : '✕ INVALID URL'}
                  </span>
                  <span className={`px-2 py-0.5 rounded text-[11px] font-mono border ${activeCase.urlIntel.tls_available ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30' : 'bg-amber-500/10 text-amber-400 border-amber-500/30'}`}>
                    {activeCase.urlIntel.tls_available ? 'HTTPS ACTIVE' : 'UNENCRYPTED HTTP'}
                  </span>
                </div>
              </div>
            }
            className="panel-3d"
          >
            <div className="space-y-6">
              {/* Warnings Banner if any */}
              {activeCase.urlIntel.warnings.length > 0 && (
                <div className="p-3 bg-amber-950/40 border border-amber-500/30 rounded text-xs font-mono text-amber-200 space-y-1">
                  <span className="font-bold text-amber-400 block uppercase">⚠️ System / Provider Notes:</span>
                  <ul className="list-disc list-inside space-y-0.5 text-[11px]">
                    {activeCase.urlIntel.warnings.map((w, idx) => (
                      <li key={idx}>{w}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Grid 1: Technical Attributes */}
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3 font-mono text-xs">
                <div className="bg-soc-panelHeader p-3 rounded border border-soc-border space-y-1">
                  <span className="text-[10px] text-soc-textMuted block">SCHEME:</span>
                  <span className="font-bold uppercase text-cyan-300">{activeCase.urlIntel.scheme}</span>
                </div>

                <div className="bg-soc-panelHeader p-3 rounded border border-soc-border space-y-1">
                  <span className="text-[10px] text-soc-textMuted block">HOSTNAME:</span>
                  <span className="font-bold text-slate-100 truncate block">{activeCase.urlIntel.hostname}</span>
                </div>

                <div className="bg-soc-panelHeader p-3 rounded border border-soc-border space-y-1">
                  <span className="text-[10px] text-soc-textMuted block">DOMAIN / TLD:</span>
                  <span className="font-bold text-slate-100">{activeCase.urlIntel.domain} (.{activeCase.urlIntel.tld})</span>
                </div>

                <div className="bg-soc-panelHeader p-3 rounded border border-soc-border space-y-1">
                  <span className="text-[10px] text-soc-textMuted block">RESOLVED IP:</span>
                  <span className="font-bold text-cyan-400">{activeCase.urlIntel.resolved_ip}</span>
                </div>

                <div className="bg-soc-panelHeader p-3 rounded border border-soc-border space-y-1">
                  <span className="text-[10px] text-soc-textMuted block">TLS / HTTPS:</span>
                  <span className={activeCase.urlIntel.tls_available ? 'text-emerald-400 font-bold' : 'text-amber-400 font-bold'}>
                    {activeCase.urlIntel.tls_available ? 'Available' : 'Unavailable'}
                  </span>
                </div>

                <div className="bg-soc-panelHeader p-3 rounded border border-soc-border space-y-1">
                  <span className="text-[10px] text-soc-textMuted block">REDIRECTS:</span>
                  <span className="font-bold text-slate-200">{activeCase.urlIntel.redirect_count} Hops</span>
                </div>
              </div>

              {/* Grid 2: Potential Indicators & Threat Assessment */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Potential Indicators List */}
                <div className="bg-soc-panelHeader/80 p-4 rounded-lg border border-soc-border space-y-3 font-mono text-xs">
                  <div className="flex items-center justify-between border-b border-soc-border pb-2">
                    <span className="font-bold text-cyan-400 uppercase tracking-wider flex items-center gap-1.5">
                      <AlertTriangle className="w-3.5 h-3.5 text-amber-400" /> POTENTIAL INDICATORS
                    </span>
                    <span className="text-[10px] text-soc-textMuted">Rule-Based Signals</span>
                  </div>

                  <div className="space-y-2">
                    {activeCase.urlIntel.indicators.map((ind, idx) => (
                      <div key={idx} className="p-2.5 bg-slate-900/80 rounded border border-slate-800 flex items-start justify-between gap-2">
                        <div className="space-y-0.5">
                          <span className="font-bold text-slate-200 block">{ind.name}</span>
                          <p className="text-[11px] text-soc-textMuted font-sans">{ind.description}</p>
                        </div>
                        <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold shrink-0 border ${ind.status === 'VERIFIED' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30' : ind.status === 'WARNING' ? 'bg-amber-500/10 text-amber-400 border-amber-500/30' : ind.status === 'POTENTIAL_INDICATOR' ? 'bg-red-500/10 text-red-400 border-red-500/30' : 'bg-slate-800 text-slate-400 border-slate-700'}`}>
                          {ind.status === 'VERIFIED' ? '✓ VERIFIED' : ind.status === 'WARNING' ? '⚠ WARNING' : ind.status === 'POTENTIAL_INDICATOR' ? '⚠ POTENTIAL INDICATOR' : '? UNAVAILABLE'}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Threat Assessment & Reasons */}
                <div className="bg-soc-panelHeader/80 p-4 rounded-lg border border-soc-border space-y-3 font-mono text-xs">
                  <div className="flex items-center justify-between border-b border-soc-border pb-2">
                    <span className="font-bold text-rose-400 uppercase tracking-wider flex items-center gap-1.5">
                      <Shield className="w-3.5 h-3.5 text-rose-400" /> THREAT ASSESSMENT
                    </span>
                    <span className="text-[10px] text-soc-textMuted">Risk Score Engine</span>
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center justify-between p-3 bg-slate-950 rounded border border-slate-800">
                      <div>
                        <span className="text-[10px] text-soc-textMuted block">EVALUATED RISK SCORE:</span>
                        <span className="text-2xl font-bold font-mono text-cyan-300">{activeCase.urlIntel.risk_score} / 100</span>
                      </div>
                      <RiskBadge level={activeCase.urlIntel.risk_level} size="md" />
                    </div>

                    <div>
                      <span className="text-[10px] text-soc-textMuted uppercase font-bold block mb-1.5">EVALUATION REASONS:</span>
                      <ul className="list-disc list-inside space-y-1 text-[11px] text-slate-300 font-sans">
                        {activeCase.urlIntel.reasons.map((reason, idx) => (
                          <li key={idx}>{reason}</li>
                        ))}
                      </ul>
                    </div>

                    <div className="pt-2 border-t border-slate-800 text-[10px] text-soc-textMuted">
                      <span>Threat Provider Status: </span>
                      <span className="text-slate-300">{activeCase.urlIntel.threat_reputation.status}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Disclaimer Notice */}
              <div className="p-3 bg-slate-900 rounded border border-slate-800 font-mono text-[11px] text-soc-textMuted flex items-start gap-2.5">
                <Info className="w-4 h-4 text-soc-accent shrink-0 mt-0.5" />
                <div className="space-y-0.5">
                  <span className="font-bold text-slate-200 block uppercase">Technical Indicator Disclaimer:</span>
                  <p className="font-sans text-xs text-soc-textSecondary">
                    Potential indicators reflect technical characteristics and risk patterns. They do not constitute absolute proof of criminal activity or malicious intent without formal forensic investigation.
                  </p>
                </div>
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* MESSAGE INTELLIGENCE & EXTRACTED IOCs SECTION */}
      {activeCase.messageIntel && (
        <div className="space-y-4">
          <h3 className="text-base font-semibold text-slate-100 flex items-center justify-between">
            <span className="flex items-center gap-2 text-purple-400 font-sans">
              <MessageSquare className="w-4 h-4" /> MESSAGE INTELLIGENCE & EXTRACTED IOCs
            </span>
            <span className="text-xs font-mono text-soc-textMuted font-normal">
              Source: {activeCase.messageIntel.source}
            </span>
          </h3>

          <Card
            title={
              <div className="flex items-center justify-between w-full">
                <span className="flex items-center gap-2 font-mono text-sm">
                  <span className="text-soc-textMuted">TEXT EVIDENCE:</span>
                  <span className="text-purple-300 font-bold text-xs truncate max-w-md">"{activeCase.messageIntel.message.substring(0, 75)}..."</span>
                </span>
                <span className="px-2 py-0.5 rounded text-[11px] font-mono font-bold bg-purple-500/10 text-purple-300 border border-purple-500/30">
                  DETERMINISTIC EXTRACTION ACTIVE
                </span>
              </div>
            }
            className="panel-3d"
          >
            <div className="space-y-6 font-mono text-xs">
              {/* Extracted IOCs Summary Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                {/* PHONES */}
                <div className="bg-soc-panelHeader p-3 rounded border border-soc-border space-y-1">
                  <span className="text-[10px] text-soc-textMuted block font-bold">PHONES ({activeCase.messageIntel.phones.length}):</span>
                  {activeCase.messageIntel.phones.length > 0 ? (
                    activeCase.messageIntel.phones.map((p, i) => (
                      <span key={i} className="text-sky-300 font-bold block truncate" title={p.context}>{p.value}</span>
                    ))
                  ) : <span className="text-soc-textMuted text-[11px]">None</span>}
                </div>

                {/* URLS */}
                <div className="bg-soc-panelHeader p-3 rounded border border-soc-border space-y-1">
                  <span className="text-[10px] text-soc-textMuted block font-bold">URLS ({activeCase.messageIntel.urls.length}):</span>
                  {activeCase.messageIntel.urls.length > 0 ? (
                    activeCase.messageIntel.urls.map((u, i) => (
                      <span key={i} className="text-cyan-300 font-bold block truncate" title={u.context}>{u.value}</span>
                    ))
                  ) : <span className="text-soc-textMuted text-[11px]">None</span>}
                </div>

                {/* DOMAINS */}
                <div className="bg-soc-panelHeader p-3 rounded border border-soc-border space-y-1">
                  <span className="text-[10px] text-soc-textMuted block font-bold">DOMAINS ({activeCase.messageIntel.domains.length}):</span>
                  {activeCase.messageIntel.domains.length > 0 ? (
                    activeCase.messageIntel.domains.map((d, i) => (
                      <span key={i} className="text-blue-300 font-bold block truncate">{d.value}</span>
                    ))
                  ) : <span className="text-soc-textMuted text-[11px]">None</span>}
                </div>

                {/* IP ADDRESSES */}
                <div className="bg-soc-panelHeader p-3 rounded border border-soc-border space-y-1">
                  <span className="text-[10px] text-soc-textMuted block font-bold">IP ADDRESSES ({activeCase.messageIntel.ips.length}):</span>
                  {activeCase.messageIntel.ips.length > 0 ? (
                    activeCase.messageIntel.ips.map((ip, i) => (
                      <span key={i} className="text-indigo-300 font-bold block truncate">{ip.value}</span>
                    ))
                  ) : <span className="text-soc-textMuted text-[11px]">None</span>}
                </div>

                {/* EMAILS */}
                <div className="bg-soc-panelHeader p-3 rounded border border-soc-border space-y-1">
                  <span className="text-[10px] text-soc-textMuted block font-bold">EMAILS ({activeCase.messageIntel.emails.length}):</span>
                  {activeCase.messageIntel.emails.length > 0 ? (
                    activeCase.messageIntel.emails.map((e, i) => (
                      <span key={i} className="text-rose-300 font-bold block truncate">{e.value}</span>
                    ))
                  ) : <span className="text-soc-textMuted text-[11px]">None</span>}
                </div>

                {/* UPI IDS */}
                <div className="bg-soc-panelHeader p-3 rounded border border-soc-border space-y-1">
                  <span className="text-[10px] text-soc-textMuted block font-bold">UPI VPAS ({activeCase.messageIntel.upi_ids.length}):</span>
                  {activeCase.messageIntel.upi_ids.length > 0 ? (
                    activeCase.messageIntel.upi_ids.map((upi, i) => (
                      <span key={i} className="text-amber-300 font-bold block truncate">{upi.value}</span>
                    ))
                  ) : <span className="text-soc-textMuted text-[11px]">None</span>}
                </div>
              </div>

              {/* Social Engineering & Threat Indicators List */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-soc-panelHeader/80 p-4 rounded-lg border border-soc-border space-y-3">
                  <div className="flex items-center justify-between border-b border-soc-border pb-2">
                    <span className="font-bold text-purple-400 uppercase tracking-wider flex items-center gap-1.5">
                      <AlertTriangle className="w-3.5 h-3.5 text-purple-400" /> SOCIAL ENGINEERING INDICATORS
                    </span>
                    <span className="text-[10px] text-soc-textMuted">Threat Language Triggers</span>
                  </div>

                  <div className="space-y-2">
                    {activeCase.messageIntel.social_engineering_indicators.concat(activeCase.messageIntel.risk_indicators).map((ind, idx) => (
                      <div key={idx} className="p-2.5 bg-slate-900/80 rounded border border-slate-800 flex items-start justify-between gap-2">
                        <div>
                          <span className="font-bold text-slate-200 block">{ind.name}</span>
                          <span className="text-[11px] text-soc-textMuted font-sans block mt-0.5">Matched trigger: <code className="text-amber-300 font-mono">"{ind.matched_text}"</code></span>
                        </div>
                        <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold shrink-0 border ${ind.severity === 'CRITICAL' || ind.severity === 'HIGH' ? 'bg-red-500/10 text-red-400 border-red-500/30' : 'bg-amber-500/10 text-amber-400 border-amber-500/30'}`}>
                          {ind.category}
                        </span>
                      </div>
                    ))}
                    {activeCase.messageIntel.social_engineering_indicators.length === 0 && activeCase.messageIntel.risk_indicators.length === 0 && (
                      <p className="text-soc-textMuted text-xs font-sans p-2">No social engineering threat language triggers detected in message body.</p>
                    )}
                  </div>
                </div>

                {/* Risk Assessment Breakdown */}
                <div className="bg-soc-panelHeader/80 p-4 rounded-lg border border-soc-border space-y-3">
                  <div className="flex items-center justify-between border-b border-soc-border pb-2">
                    <span className="font-bold text-rose-400 uppercase tracking-wider flex items-center gap-1.5">
                      <Shield className="w-3.5 h-3.5 text-rose-400" /> RISK ASSESSMENT
                    </span>
                    <span className="text-[10px] text-soc-textMuted">Explainable Rules</span>
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center justify-between p-3 bg-slate-950 rounded border border-slate-800">
                      <div>
                        <span className="text-[10px] text-soc-textMuted block">EVALUATED RISK SCORE:</span>
                        <span className="text-2xl font-bold font-mono text-purple-300">{activeCase.messageIntel.risk_score} / 100</span>
                      </div>
                      <RiskBadge level={activeCase.messageIntel.risk_level} size="md" />
                    </div>

                    <div>
                      <span className="text-[10px] text-soc-textMuted uppercase font-bold block mb-1.5">EVALUATION REASONS:</span>
                      <ul className="list-disc list-inside space-y-1 text-[11px] text-slate-300 font-sans">
                        {activeCase.messageIntel.reasons.map((reason, idx) => (
                          <li key={idx}>{reason}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              </div>

              {/* Disclaimer Notice */}
              <div className="p-3 bg-slate-900 rounded border border-slate-800 font-mono text-[11px] text-soc-textMuted flex items-start gap-2.5">
                <Info className="w-4 h-4 text-soc-accent shrink-0 mt-0.5" />
                <div className="space-y-0.5">
                  <span className="font-bold text-slate-200 block uppercase">Text IOC Extraction Disclaimer:</span>
                  <p className="font-sans text-xs text-soc-textSecondary">
                    Extracted indicators reflect technical characteristics and evidence extracted from text payload. They do not constitute absolute proof of criminal liability without formal investigation.
                  </p>
                </div>
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* Forensic Chain of Custody Pipeline Stepper */}
      <ChainOfCustodyStepper timeline={activeCase.recentTimeline} />

      {/* Case Notes Section */}
      <div className="panel-3d rounded-xl p-5 border border-soc-border space-y-4">
        <div className="flex items-center justify-between border-b border-soc-border pb-3 font-mono text-xs">
          <span className="font-bold text-slate-100 uppercase tracking-wider flex items-center gap-2">
            <MessageSquare className="w-4 h-4 text-soc-accent" />
            INVESTIGATOR CASE NOTES & SYSTEM LOG
          </span>
          <span className="text-[10px] text-soc-textMuted font-sans">
            Audit logs & analyst notes
          </span>
        </div>

        <div className="space-y-3 font-mono text-xs">
          {/* Default System & AI Assessment Notes */}
          <div className="p-3 bg-soc-panelHeader/80 rounded-lg border border-purple-900/40 space-y-1">
            <div className="flex justify-between items-center text-[10px]">
              <span className="text-purple-400 font-bold">AI ASSESSMENT</span>
              <span className="text-soc-textMuted">{activeCase.createdAt}</span>
            </div>
            <p className="text-slate-200 font-sans text-xs">{activeCase.aiSummary}</p>
          </div>

          <div className="p-3 bg-soc-panelHeader/80 rounded-lg border border-cyan-900/40 space-y-1">
            <div className="flex justify-between items-center text-[10px]">
              <span className="text-cyan-400 font-bold">SYSTEM EVENT</span>
              <span className="text-soc-textMuted">{activeCase.createdAt}</span>
            </div>
            <p className="text-slate-200 font-sans text-xs">Case created and verified via FraudShield Ingest Pipeline.</p>
          </div>

          {/* User Added Analyst Notes */}
          {analystNotesList.map((note, idx) => (
            <div key={idx} className="p-3 bg-soc-panelHeader/80 rounded-lg border border-soc-accent/40 space-y-1">
              <div className="flex justify-between items-center text-[10px]">
                <span className="text-soc-accent font-bold">ANALYST NOTE (FS-09)</span>
                <span className="text-soc-textMuted">Just now</span>
              </div>
              <p className="text-slate-200 font-sans text-xs">{note}</p>
            </div>
          ))}

          {/* Add Note Input Form */}
          <form onSubmit={handleAddNote} className="flex gap-2 pt-2">
            <input
              type="text"
              value={newNoteInput}
              onChange={(e) => setNewNoteInput(e.target.value)}
              placeholder="Add investigator note or ticket reference..."
              className="flex-1 bg-soc-bg border border-soc-border rounded-md px-3 py-2 text-xs font-mono text-slate-200 placeholder:text-soc-textMuted focus:outline-none focus:border-soc-accent"
            />
            <button
              type="submit"
              className="px-4 py-2 rounded-md bg-soc-accent hover:bg-soc-accentHover text-slate-950 font-bold text-xs font-mono flex items-center gap-1 transition-all"
            >
              <Plus className="w-3.5 h-3.5" /> Add Note
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
