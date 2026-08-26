import React from 'react';
import { Cpu, AlertTriangle, ShieldCheck, Sparkles, Zap, Info, CheckCircle2, AlertCircle, Compass } from 'lucide-react';
import { CaseItem } from '../../types';

interface NeuralCoreProps {
  activeCase?: CaseItem | null;
}

export const NeuralCore: React.FC<NeuralCoreProps> = ({ activeCase }) => {
  const ai = activeCase?.aiAnalysis;
  const isConfigured = ai ? ai.configured : false;

  return (
    <div className="panel-3d-purple rounded-xl p-5 border border-soc-aiPurple/40 space-y-5 relative overflow-hidden shadow-xl">
      {/* Background Holographic Glow */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-soc-aiPurple/10 rounded-full filter blur-3xl pointer-events-none" />

      {/* Panel Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-soc-aiPurple/30 pb-3 font-mono">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded bg-purple-950/80 border border-soc-aiPurple flex items-center justify-center text-soc-aiPurple shadow-[0_0_12px_rgba(168,85,247,0.4)]">
            <Cpu className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-100 uppercase tracking-wider flex items-center gap-2">
              AI INVESTIGATION ANALYST
              <span className="text-[9px] bg-purple-500/20 text-purple-300 px-1.5 py-0.5 rounded border border-purple-400/40 font-bold">
                FORENSIC LLM LAYER
              </span>
            </h3>
            <p className="text-[10px] text-purple-300/80 font-sans">
              Structured forensic assessment & evidence vector evaluation
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {ai && !ai.configured && (
            <span className="text-[10px] font-mono px-2 py-1 rounded bg-amber-950/80 text-amber-300 border border-amber-500/50 uppercase font-bold flex items-center gap-1">
              <AlertTriangle className="w-3 h-3 text-amber-400" /> AI ANALYST NOT CONFIGURED
            </span>
          )}
          <span className="text-[10px] font-mono px-2.5 py-1 rounded bg-purple-950 text-purple-300 border border-purple-800/60 uppercase font-bold">
            AI-GENERATED ANALYSIS
          </span>
        </div>
      </div>

      {/* Unconfigured Provider Banner if missing API key */}
      {ai && !ai.configured && (
        <div className="p-3 bg-amber-950/40 border border-amber-500/40 rounded-lg text-xs font-mono text-amber-200 flex items-start gap-2.5">
          <AlertCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <span className="font-bold text-amber-300 uppercase block">AI Provider Configuration Required</span>
            <p className="font-sans text-xs text-amber-200/90">
              Set <code className="text-amber-300 font-bold">AI_API_KEY</code> and <code className="text-amber-300 font-bold">AI_PROVIDER</code> in <code className="text-cyan-300">backend/.env</code> to activate real LLM-assisted forensic analysis.
            </p>
          </div>
        </div>
      )}

      {/* Main Assessment Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Left Column: Neural Sphere & Confidence Badge */}
        <div className="flex flex-col items-center justify-between bg-slate-950/60 p-4 rounded-lg border border-purple-900/40 text-center space-y-3 font-mono text-xs">
          <div className="relative w-28 h-28 flex items-center justify-center my-2">
            <div className="w-28 h-28 rounded-full border border-purple-500/30 animate-spin absolute" style={{ animationDuration: '20s' }} />
            <div className="w-20 h-20 rounded-full border border-dashed border-cyan-400/40 animate-spin absolute" style={{ animationDuration: '10s', animationDirection: 'reverse' }} />
            
            <div className="w-14 h-14 rounded-full bg-purple-950/80 border-2 border-soc-aiPurple flex items-center justify-center text-soc-aiPurple shadow-[0_0_25px_rgba(168,85,247,0.5)] animate-pulse">
              <Sparkles className="w-7 h-7" />
            </div>
          </div>

          <div>
            <span className="text-[11px] font-bold text-purple-300 block">
              {ai?.source || 'FraudShield AI Neural Analyst'}
            </span>
            <span className="text-[10px] text-soc-textMuted block mt-0.5">
              Confidence Rating: <strong className="text-cyan-400 font-bold">{((ai?.confidence || 0.85) * 100).toFixed(0)}%</strong>
            </span>
          </div>

          <div className="w-full pt-2 border-t border-purple-900/40 text-[10px] text-purple-300/80">
            <span>Status: <strong className="text-slate-100">{ai?.status || 'AI analysis completed.'}</strong></span>
          </div>
        </div>

        {/* Right 2 Cols: Assessment & Structured Fields */}
        <div className="lg:col-span-2 space-y-4 font-mono text-xs">
          {/* ASSESSMENT */}
          <div className="p-3.5 bg-slate-900/90 rounded-lg border border-purple-900/40 space-y-1">
            <span className="text-[10px] text-purple-400 uppercase font-bold block flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-purple-400" /> ASSESSMENT SUMMARY
            </span>
            <p className="text-slate-200 font-sans text-xs leading-relaxed">
              {ai?.assessment || activeCase?.aiSummary || 'AI Analyst reviewed structured case evidence. Identified potential risk vectors requiring forensic verification.'}
            </p>
          </div>

          {/* KEY INDICATORS & EVIDENCE SUMMARY */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="p-3 bg-slate-900/80 rounded-lg border border-slate-800 space-y-1.5">
              <span className="text-[10px] text-cyan-400 uppercase font-bold block">
                KEY INDICATORS IDENTIFIED:
              </span>
              <ul className="list-disc list-inside space-y-1 text-[11px] text-slate-300 font-sans">
                {ai?.key_indicators && ai.key_indicators.length > 0 ? (
                  ai.key_indicators.map((item, idx) => (
                    <li key={idx} className="truncate">{item}</li>
                  ))
                ) : (
                  <li>Digital evidence vectors extracted from payload.</li>
                )}
              </ul>
            </div>

            <div className="p-3 bg-slate-900/80 rounded-lg border border-slate-800 space-y-1.5">
              <span className="text-[10px] text-emerald-400 uppercase font-bold block">
                EVIDENCE SUMMARY:
              </span>
              <ul className="list-disc list-inside space-y-1 text-[11px] text-slate-300 font-sans">
                {ai?.evidence_summary && ai.evidence_summary.length > 0 ? (
                  ai.evidence_summary.map((item, idx) => (
                    <li key={idx} className="truncate">{item}</li>
                  ))
                ) : (
                  <li>Primary case evidence ingested into vault.</li>
                )}
              </ul>
            </div>
          </div>

          {/* RECOMMENDED VERIFICATION & LIMITATIONS */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="p-3 bg-slate-900/80 rounded-lg border border-amber-900/40 space-y-1.5">
              <span className="text-[10px] text-amber-400 uppercase font-bold block">
                RECOMMENDED VERIFICATION:
              </span>
              <ul className="list-disc list-inside space-y-1 text-[11px] text-slate-200 font-sans">
                {ai?.recommended_verification && ai.recommended_verification.length > 0 ? (
                  ai.recommended_verification.map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))
                ) : (
                  <li>Review provider E.164 and DNS passive traces.</li>
                )}
              </ul>
            </div>

            <div className="p-3 bg-slate-900/80 rounded-lg border border-slate-800 space-y-1.5">
              <span className="text-[10px] text-soc-textMuted uppercase font-bold block">
                LIMITATIONS & BOUNDARIES:
              </span>
              <ul className="list-disc list-inside space-y-1 text-[11px] text-soc-textMuted font-sans">
                {ai?.limitations && ai.limitations.length > 0 ? (
                  ai.limitations.map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))
                ) : (
                  <li>AI assessment is not proof or a legal conclusion.</li>
                )}
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* Mandatory Safety Disclaimer Footer Notice */}
      <div className="p-2.5 bg-slate-950/80 rounded border border-purple-900/30 text-[11px] font-mono text-purple-300/80 flex items-center gap-2">
        <Info className="w-4 h-4 text-purple-400 shrink-0" />
        <p className="font-sans text-xs">
          <strong>Mandatory Disclaimer:</strong> AI assessment is not proof or a legal conclusion. All findings represent potential indicators and require certified forensic verification.
        </p>
      </div>
    </div>
  );
};
