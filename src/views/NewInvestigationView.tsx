import React, { useState } from 'react';
import {
  MessageSquare,
  Globe,
  Mail,
  Phone,
  CreditCard,
  FileCode,
  Zap,
  RotateCcw,
  Sparkles,
  Server,
  Shield,
  Lock,
  UploadCloud,
  CheckCircle2,
  ChevronRight
} from 'lucide-react';
import { useInvestigation } from '../context/InvestigationContext';
import { InvestigationTabType } from '../types';
import { SAMPLE_INPUT_PRESETS } from '../services/mockData';
import { FASTAPI_CONFIG } from '../services/apiConfig';
import { Card } from '../components/ui/Card';

export const NewInvestigationView: React.FC = () => {
  const { runAnalysis, isAnalyzing, fastApiConnected } = useInvestigation();

  const [activeInputType, setActiveInputType] = useState<InvestigationTabType>('PHONE');
  const [payloadText, setPayloadText] = useState<string>(SAMPLE_INPUT_PRESETS.PHONE);
  const [sourceChannel, setSourceChannel] = useState<string>('Telecom Gateway Ingest');
  const [targetEntity, setTargetEntity] = useState<string>('Retail Banking Customer');
  const [investigatorNotes, setInvestigatorNotes] = useState<string>('');

  const handleTabChange = (type: InvestigationTabType) => {
    setActiveInputType(type);
    if (type in SAMPLE_INPUT_PRESETS) {
      setPayloadText(SAMPLE_INPUT_PRESETS[type as keyof typeof SAMPLE_INPUT_PRESETS]);
    } else if (type === 'FILE') {
      setPayloadText('PAYLOAD_FILE_NAME: Suspicious_Banking_APK_Payload.apk\nFILE_SIZE: 14.8 MB\nSOURCE: Attachment Ingest Sensor');
    }
  };

  const handleClear = () => {
    setPayloadText('');
    setInvestigatorNotes('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!payloadText.trim()) return;

    await runAnalysis({
      type: activeInputType,
      payload: payloadText,
      sourceChannel,
      targetEntity,
      notes: investigatorNotes
    });
  };

  const inputTabs: { type: InvestigationTabType; label: string; icon: React.ElementType }[] = [
    { type: 'PHONE', label: 'PHONE', icon: Phone },
    { type: 'URL', label: 'URL', icon: Globe },
    { type: 'MESSAGE', label: 'MESSAGE', icon: MessageSquare },
    { type: 'EMAIL', label: 'EMAIL', icon: Mail },
    { type: 'UPI', label: 'UPI', icon: CreditCard },
    { type: 'FILE', label: 'FILE', icon: FileCode }
  ];

  const getCtaText = () => {
    if (isAnalyzing) {
      if (activeInputType === 'PHONE') return 'Analyzing phone intelligence...';
      if (activeInputType === 'URL') return 'Analyzing URL intelligence...';
      if (activeInputType === 'MESSAGE') return 'Extracting indicators...';
      return 'ANALYZING PAYLOAD...';
    }
    if (activeInputType === 'PHONE') return 'RUN PHONE ANALYSIS';
    if (activeInputType === 'URL') return 'ANALYZE URL';
    if (activeInputType === 'MESSAGE') return 'ANALYZE MESSAGE';
    return 'ANALYZE CASE';
  };

  const investigationSteps = [
    { num: '1', title: 'Select evidence type' },
    { num: '2', title: 'Enter/upload evidence' },
    { num: '3', title: 'Run analysis' },
    { num: '4', title: 'Review findings' }
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="border-b border-soc-border pb-4 flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-100 font-sans tracking-tight flex items-center gap-2">
            <Shield className="w-5 h-5 text-soc-accent" />
            START NEW INVESTIGATION
          </h2>
          <p className="text-xs text-soc-textSecondary mt-1 font-mono">
            Submit digital evidence and build an intelligence profile.
          </p>
        </div>

        <div className="hidden sm:flex items-center gap-2 bg-soc-panel px-3 py-1.5 rounded border border-soc-border font-mono text-xs text-soc-textMuted">
          <Server className="w-3.5 h-3.5 text-soc-accent" />
          <span>Endpoint: <code className="text-cyan-400">/api/v1/phone/analyze</code></span>
        </div>
      </div>

      {/* 4-Step Investigative UX Guide */}
      <div className="panel-3d rounded-xl p-4 border border-soc-border">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 font-mono text-xs">
          {investigationSteps.map((st, idx) => (
            <div key={st.num} className={`p-2.5 rounded border flex items-center gap-2 ${idx === 0 || idx === 1 ? 'bg-cyan-950/60 border-cyan-500/40 text-cyan-300' : 'bg-soc-panelHeader/60 border-soc-border text-soc-textMuted'}`}>
              <span className="w-5 h-5 rounded-full bg-cyan-500/20 border border-cyan-400/50 flex items-center justify-center font-bold text-[11px]">
                {st.num}
              </span>
              <span className="font-semibold text-[11px]">{st.title}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Main Evidence Workspace Panel */}
      <Card glow className="panel-3d">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Step 1: Select Evidence Type */}
          <div>
            <label className="block text-xs font-mono text-soc-textMuted uppercase mb-2 font-bold flex items-center gap-1.5">
              <span>Step 1: Select Evidence Type Vector</span>
            </label>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2.5">
              {inputTabs.map((tab) => {
                const Icon = tab.icon;
                const isSelected = activeInputType === tab.type;

                return (
                  <button
                    key={tab.type}
                    type="button"
                    onClick={() => handleTabChange(tab.type)}
                    className={`flex flex-col items-center justify-center p-3.5 rounded-lg border text-xs font-mono transition-all duration-200 cursor-pointer ${
                      isSelected
                        ? 'bg-gradient-to-b from-cyan-950 to-slate-900 text-cyan-300 border-soc-accent shadow-[0_0_15px_rgba(0,240,255,0.3),inset_0_1px_1px_rgba(255,255,255,0.2)]'
                        : 'bg-soc-panelHeader/80 text-soc-textSecondary border-soc-border hover:bg-soc-panelHover hover:text-slate-100 hover:border-slate-700'
                    }`}
                  >
                    <Icon className={`w-5 h-5 mb-2 ${isSelected ? 'text-soc-accent drop-shadow-[0_0_8px_rgba(0,240,255,0.6)]' : 'text-soc-textMuted'}`} />
                    <span className="font-bold tracking-wider">{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Quick Presets Bar */}
          <div className="flex items-center justify-between text-xs font-mono pt-1">
            <span className="text-soc-textMuted flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              Sample Evidence Presets:
            </span>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleTabChange(activeInputType)}
                className="text-soc-accent hover:text-cyan-300 underline underline-offset-2"
              >
                Load {activeInputType} Preset
              </button>
              <span className="text-soc-border">|</span>
              <button
                type="button"
                onClick={handleClear}
                className="text-soc-textMuted hover:text-slate-300 flex items-center gap-1"
              >
                <RotateCcw className="w-3 h-3" /> Clear
              </button>
            </div>
          </div>

          {/* Step 2: Enter/Upload Evidence */}
          <div>
            <label className="block text-xs font-mono text-soc-textMuted uppercase mb-1.5 flex justify-between">
              <span className="font-bold text-slate-200">
                Step 2: {activeInputType === 'PHONE' ? 'Phone Number Input' : `${activeInputType} Evidence Payload`}
              </span>
              <span className="text-soc-textMuted font-normal">{payloadText.length} chars</span>
            </label>

            {activeInputType === 'PHONE' ? (
              <div className="space-y-2">
                <input
                  type="text"
                  value={payloadText}
                  onChange={(e) => setPayloadText(e.target.value)}
                  placeholder="+919876543210"
                  className="w-full bg-soc-bg border border-soc-border rounded-lg p-4 font-mono text-sm text-cyan-300 placeholder:text-soc-textMuted focus:outline-none focus:border-soc-accent focus:ring-1 focus:ring-soc-accent transition-all shadow-inner"
                  required
                />
                <p className="text-[11px] font-mono text-soc-textMuted">
                  Supports international E.164 formats (e.g., +91 98765 43210 or 10-digit national numbers).
                </p>
              </div>
            ) : activeInputType === 'URL' ? (
              <input
                type="text"
                value={payloadText}
                onChange={(e) => setPayloadText(e.target.value)}
                placeholder="Enter suspicious URL (e.g. http://sbi-kyc-verify-update.help/login.php)"
                className="w-full bg-soc-bg border border-soc-border rounded-lg p-4 font-mono text-xs text-cyan-300 placeholder:text-soc-textMuted focus:outline-none focus:border-soc-accent transition-all"
                required
              />
            ) : activeInputType === 'FILE' ? (
              <div className="border-2 border-dashed border-soc-border hover:border-soc-accent rounded-lg p-6 text-center bg-soc-bg/60 space-y-2 cursor-pointer transition-colors">
                <UploadCloud className="w-8 h-8 text-soc-accent mx-auto" />
                <p className="text-xs font-mono text-slate-200">Drag and drop digital evidence artifact or click to browse</p>
                <p className="text-[10px] font-mono text-soc-textMuted">Supports APK, PCAP, RAW SMS PDU, EML headers, PDF logs</p>
              </div>
            ) : (
              <textarea
                rows={6}
                value={payloadText}
                onChange={(e) => setPayloadText(e.target.value)}
                placeholder={`Paste suspicious ${activeInputType.toLowerCase()} payload content...`}
                className="w-full bg-soc-bg border border-soc-border rounded-lg p-4 font-mono text-xs text-slate-100 placeholder:text-soc-textMuted focus:outline-none focus:border-soc-accent focus:ring-1 focus:ring-soc-accent transition-all resize-y"
                required
              />
            )}
          </div>

          {/* Secondary Metadata Inputs */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-mono text-soc-textMuted uppercase mb-1">
                Source Channel / Ingestion Origin:
              </label>
              <input
                type="text"
                value={sourceChannel}
                onChange={(e) => setSourceChannel(e.target.value)}
                placeholder="e.g. Telecom Gateway, Victim Portal, Sensor #04"
                className="w-full bg-soc-bg border border-soc-border rounded-md px-3 py-2 text-xs font-mono text-slate-200 focus:outline-none focus:border-soc-accent"
              />
            </div>

            <div>
              <label className="block text-xs font-mono text-soc-textMuted uppercase mb-1">
                Targeted Entity / Sector:
              </label>
              <input
                type="text"
                value={targetEntity}
                onChange={(e) => setTargetEntity(e.target.value)}
                placeholder="e.g. NetBanking User, Telecom Circle, Utility Customer"
                className="w-full bg-soc-bg border border-soc-border rounded-md px-3 py-2 text-xs font-mono text-slate-200 focus:outline-none focus:border-soc-accent"
              />
            </div>
          </div>

          {/* Privacy Notice Banner */}
          <div className="p-3 bg-slate-900/80 rounded-lg border border-slate-800 text-xs flex items-center justify-between font-mono text-soc-textMuted">
            <div className="flex items-center gap-2">
              <Lock className="w-4 h-4 text-soc-accent" />
              <span className="text-slate-300">Privacy Notice:</span>
              <span className="text-soc-textMuted text-[11px]">Only submit evidence you are authorized to analyze.</span>
            </div>
            <span className="text-[10px] text-cyan-400 font-bold uppercase">SECURE INGEST</span>
          </div>

          {/* Action Buttons (Step 3: Run Analysis & Step 4: Review Findings) */}
          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={handleClear}
              className="px-4 py-2.5 rounded-md border border-soc-border text-soc-textSecondary hover:text-slate-200 hover:bg-soc-panelHeader font-mono text-xs transition-colors"
            >
              Reset
            </button>

            <button
              type="submit"
              disabled={isAnalyzing || !payloadText.trim()}
              className="flex items-center gap-2 bg-soc-accent hover:bg-soc-accentHover disabled:opacity-50 text-slate-950 font-bold px-6 py-3 rounded-lg text-xs font-mono tracking-wider uppercase transition-all shadow-[0_0_20px_rgba(0,240,255,0.3)] cursor-pointer"
            >
              {isAnalyzing ? (
                <>
                  <div className="w-4 h-4 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
                  <span>{getCtaText()}</span>
                </>
              ) : (
                <>
                  <Zap className="w-4 h-4 fill-slate-950" />
                  <span>{activeInputType === 'PHONE' ? 'RUN PHONE ANALYSIS' : 'ANALYZE CASE'}</span>
                </>
              )}
            </button>
          </div>
        </form>
      </Card>
    </div>
  );
};
