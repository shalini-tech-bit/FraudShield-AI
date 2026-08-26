import React from 'react';
import { Cpu, Terminal, Shield, Zap, Sliders, Database, Layers } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { NeuralCore } from '../components/ui/NeuralCore';
import { useInvestigation } from '../context/InvestigationContext';

export const AIAnalysisView: React.FC = () => {
  const { activeCase, fastApiConnected } = useInvestigation();

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* 3D Header */}
      <div className="border-b border-soc-border pb-4">
        <h2 className="text-xl font-bold text-slate-100 flex items-center gap-2 font-sans tracking-tight">
          <Cpu className="w-5 h-5 text-soc-aiPurple" />
          AI THREAT VECTOR MATRIX & NEURAL CORE ARCHITECTURE
        </h2>
        <p className="text-xs text-soc-textSecondary mt-1 font-mono">
          LLM forensic signatures, threat extraction heuristics, and confidence evaluation matrix.
        </p>
      </div>

      {/* Featured AI Analyst Panel */}
      <NeuralCore activeCase={activeCase} />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Model Spec Card */}
        <Card title="Active Neural Model" subtitle="AI Inference Core Spec" className="panel-3d">
          <div className="space-y-3 font-mono text-xs">
            <div className="p-3 bg-soc-panelHeader rounded border border-soc-border space-y-1">
              <span className="text-[10px] text-soc-textMuted block">MODEL SIGNATURE:</span>
              <span className="font-bold text-purple-400 text-sm">FraudShield-Llama3-Forensic-v1.2</span>
            </div>

            <div className="space-y-2 text-slate-300">
              <div className="flex justify-between py-1 border-b border-soc-border">
                <span className="text-soc-textMuted">Vector Dimension:</span>
                <span>4096 Float32</span>
              </div>
              <div className="flex justify-between py-1 border-b border-soc-border">
                <span className="text-soc-textMuted">Domain Extraction:</span>
                <span className="text-emerald-400">REGEX + LLM Parser</span>
              </div>
              <div className="flex justify-between py-1 border-b border-soc-border">
                <span className="text-soc-textMuted">UPI VPA Detection:</span>
                <span className="text-emerald-400 font-bold">Enabled</span>
              </div>
              <div className="flex justify-between py-1 border-b border-soc-border">
                <span className="text-soc-textMuted">FastAPI Connectivity:</span>
                <span className={fastApiConnected ? 'text-emerald-400 font-bold' : 'text-amber-400 font-bold'}>
                  {fastApiConnected ? 'FASTAPI ONLINE' : 'MOCK ENGINE'}
                </span>
              </div>
            </div>
          </div>
        </Card>

        {/* Feature Heuristic Weights */}
        <div className="md:col-span-2">
          <Card title="Heuristic Feature Weights" subtitle="Risk Score (0-100) Multiplier Model" className="panel-3d">
            <div className="space-y-4 font-mono text-xs">
              <div>
                <div className="flex justify-between mb-1">
                  <span className="text-red-400 font-bold">OFFSHORE PHISHING URL LANDING (+25)</span>
                  <span className="text-soc-textMuted">Weight: 0.85</span>
                </div>
                <div className="h-2.5 bg-slate-900 rounded-full overflow-hidden p-0.5 border border-slate-800">
                  <div className="h-full bg-red-500 rounded-full" style={{ width: '85%' }} />
                </div>
              </div>

              <div>
                <div className="flex justify-between mb-1">
                  <span className="text-orange-400 font-bold">FRAUDULENT UPI VPA HANDLE MATCH (+25)</span>
                  <span className="text-soc-textMuted">Weight: 0.80</span>
                </div>
                <div className="h-2.5 bg-slate-900 rounded-full overflow-hidden p-0.5 border border-slate-800">
                  <div className="h-full bg-orange-500 rounded-full" style={{ width: '80%' }} />
                </div>
              </div>

              <div>
                <div className="flex justify-between mb-1">
                  <span className="text-amber-400 font-bold">SIM BOX / VOIP SENDER TELEMETRY (+18)</span>
                  <span className="text-soc-textMuted">Weight: 0.65</span>
                </div>
                <div className="h-2.5 bg-slate-900 rounded-full overflow-hidden p-0.5 border border-slate-800">
                  <div className="h-full bg-amber-500 rounded-full" style={{ width: '65%' }} />
                </div>
              </div>

              <div>
                <div className="flex justify-between mb-1">
                  <span className="text-rose-400 font-bold">HIGH PRESSURE SOCIAL ENGINEERING TRIGGER (+10)</span>
                  <span className="text-soc-textMuted">Weight: 0.50</span>
                </div>
                <div className="h-2.5 bg-slate-900 rounded-full overflow-hidden p-0.5 border border-slate-800">
                  <div className="h-full bg-rose-500 rounded-full" style={{ width: '50%' }} />
                </div>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};
