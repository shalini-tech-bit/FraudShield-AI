import React, { useState } from 'react';
import {
  Network,
  Maximize2,
  Minimize2,
  Shield,
  Globe,
  Phone,
  Mail,
  CreditCard,
  MapPin,
  Server,
  Radio,
  Info,
  CheckCircle2,
  Cpu,
  Layers,
  ArrowRight
} from 'lucide-react';
import { CaseItem, CorrelationNodeItem, CorrelationEdgeItem } from '../../types';

interface EvidenceGraphProps {
  activeCase?: CaseItem | null;
}

export const EvidenceGraph: React.FC<EvidenceGraphProps> = ({ activeCase }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [selectedEdge, setSelectedEdge] = useState<CorrelationEdgeItem | null>(null);

  const graph = activeCase?.correlationGraph;
  const nodes = graph?.nodes || [];
  const edges = graph?.edges || [];

  const getNodeIcon = (type: string) => {
    switch (type) {
      case 'CASE': return Shield;
      case 'PHONE': return Phone;
      case 'URL': return Globe;
      case 'DOMAIN': return Globe;
      case 'IP': return Server;
      case 'LOCATION': return MapPin;
      case 'CARRIER': return Radio;
      case 'UPI': return CreditCard;
      case 'EMAIL': return Mail;
      default: return Cpu;
    }
  };

  const getNodeColor = (type: string, isSelected: boolean) => {
    if (isSelected) {
      return 'bg-cyan-950 border-soc-accent text-cyan-300 shadow-[0_0_20px_rgba(0,240,255,0.5)]';
    }
    switch (type) {
      case 'CASE': return 'bg-purple-950/80 border-purple-500/60 text-purple-300 hover:border-purple-400';
      case 'PHONE': return 'bg-sky-950/80 border-sky-500/60 text-sky-300 hover:border-sky-400';
      case 'URL': return 'bg-cyan-950/80 border-cyan-500/60 text-cyan-300 hover:border-cyan-400';
      case 'DOMAIN': return 'bg-blue-950/80 border-blue-500/60 text-blue-300 hover:border-blue-400';
      case 'IP': return 'bg-indigo-950/80 border-indigo-500/60 text-indigo-300 hover:border-indigo-400';
      case 'LOCATION': return 'bg-emerald-950/80 border-emerald-500/60 text-emerald-300 hover:border-emerald-400';
      case 'CARRIER': return 'bg-teal-950/80 border-teal-500/60 text-teal-300 hover:border-teal-400';
      case 'UPI': return 'bg-amber-950/80 border-amber-500/60 text-amber-300 hover:border-amber-400';
      case 'EMAIL': return 'bg-rose-950/80 border-rose-500/60 text-rose-300 hover:border-rose-400';
      default: return 'bg-soc-panelHeader border-soc-border text-slate-200';
    }
  };

  const activeNode = nodes.find(n => n.id === selectedNodeId);

  return (
    <div className={`panel-3d rounded-xl border border-soc-border overflow-hidden transition-all duration-300 ${isExpanded ? 'fixed inset-4 z-50 bg-soc-bg/95 backdrop-blur-xl p-6 flex flex-col justify-between' : 'p-5'}`}>
      {/* Graph Header Controls */}
      <div className="flex items-center justify-between border-b border-soc-border pb-3 mb-4">
        <div className="flex items-center gap-2 font-mono">
          <div className="w-8 h-8 rounded bg-cyan-950/80 border border-soc-accent/50 flex items-center justify-center text-soc-accent shadow-[0_0_12px_rgba(0,240,255,0.2)]">
            <Network className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-100 uppercase tracking-wider flex items-center gap-2">
              EVIDENCE CORRELATION GRAPH
              <span className="text-[9px] bg-cyan-500/20 text-cyan-300 px-1.5 py-0.5 rounded border border-cyan-400/40 font-bold">
                {graph ? `${graph.total_nodes} NODES • ${graph.total_edges} EDGES` : 'CORRELATION ACTIVE'}
              </span>
            </h3>
            <p className="text-[10px] text-soc-textMuted font-sans">
              Deterministic evidence-backed correlation graph linking phone, URL, domain, IP, and financial vectors.
            </p>
          </div>
        </div>

        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-soc-panelHeader border border-soc-border hover:border-soc-accent text-xs font-mono text-soc-textSecondary hover:text-slate-100 transition-colors cursor-pointer"
        >
          {isExpanded ? (
            <>
              <Minimize2 className="w-3.5 h-3.5" /> <span>COLLAPSE GRAPH</span>
            </>
          ) : (
            <>
              <Maximize2 className="w-3.5 h-3.5" /> <span>EXPAND GRAPH</span>
            </>
          )}
        </button>
      </div>

      {/* Main Grid: Visual Graph Canvas & Evidence Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Visual Graph Canvas (2 cols) */}
        <div className="lg:col-span-2 relative min-h-[360px] bg-soc-bg/90 hologram-grid rounded-lg border border-soc-border/80 p-6 flex flex-col justify-between overflow-hidden">
          {/* Ambient Holographic Radar Ring */}
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-15">
            <div className="w-[300px] h-[300px] rounded-full border border-dashed border-cyan-400 animate-spin" style={{ animationDuration: '40s' }} />
          </div>

          {/* Node Grid Viewport */}
          <div className="relative z-10 space-y-4 my-auto">
            {nodes.length > 0 ? (
              <div className="flex flex-wrap items-center justify-center gap-3">
                {nodes.map((node) => {
                  const Icon = getNodeIcon(node.type);
                  const isSelected = selectedNodeId === node.id;
                  const colorClass = getNodeColor(node.type, isSelected);

                  return (
                    <div
                      key={node.id}
                      onClick={() => {
                        setSelectedNodeId(node.id);
                        const edge = edges.find(e => e.source === node.id || e.target === node.id);
                        if (edge) setSelectedEdge(edge);
                      }}
                      className={`p-3 rounded-lg border text-xs font-mono transition-all cursor-pointer shadow-lg flex items-center gap-2.5 min-w-[170px] ${colorClass}`}
                    >
                      <Icon className="w-4 h-4 shrink-0" />
                      <div className="min-w-0">
                        <span className="text-[9px] opacity-80 block font-sans uppercase font-bold">{node.type}</span>
                        <span className="font-bold truncate block">{node.label}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-xs font-mono text-soc-textMuted text-center">No correlation nodes active.</p>
            )}

            {/* Edge Connection Pills List */}
            {edges.length > 0 && (
              <div className="pt-4 border-t border-soc-border/60 flex flex-wrap justify-center gap-2">
                {edges.map((edge, idx) => (
                  <button
                    key={idx}
                    onClick={() => setSelectedEdge(edge)}
                    className={`px-2.5 py-1 rounded text-[10px] font-mono border transition-all cursor-pointer flex items-center gap-1 ${
                      selectedEdge?.evidence_ref === edge.evidence_ref
                        ? 'bg-cyan-950 text-cyan-300 border-soc-accent font-bold shadow-[0_0_10px_rgba(0,240,255,0.3)]'
                        : 'bg-soc-panelHeader/80 text-slate-300 border-soc-border hover:border-slate-600'
                    }`}
                  >
                    <span>{edge.relation}</span>
                    <span className="text-[9px] text-cyan-400">({(edge.confidence * 100).toFixed(0)}%)</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Graph Footer Legend */}
          <div className="relative z-10 flex items-center justify-between text-[10px] font-mono text-soc-textMuted pt-2 border-t border-soc-border/40">
            <span>Click any node or edge to inspect source evidence reference</span>
            <span className="text-cyan-400 font-bold">100% Deterministic Edges</span>
          </div>
        </div>

        {/* Evidence Inspector Side Panel (1 col) */}
        <div className="bg-soc-panelHeader/90 p-4 rounded-lg border border-soc-border space-y-4 font-mono text-xs flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center justify-between border-b border-soc-border pb-2">
              <span className="font-bold text-cyan-400 uppercase tracking-wider flex items-center gap-1.5">
                <Layers className="w-4 h-4 text-soc-accent" /> EVIDENCE INSPECTOR
              </span>
              <span className="text-[10px] text-soc-textMuted">Edge Telemetry</span>
            </div>

            {selectedEdge ? (
              <div className="space-y-3">
                <div className="p-2.5 bg-slate-900 rounded border border-slate-800 space-y-1">
                  <span className="text-[10px] text-soc-textMuted block">RELATIONSHIP CLASSIFICATION:</span>
                  <span className="font-bold text-cyan-300 block">{selectedEdge.relation}</span>
                </div>

                <div className="p-2.5 bg-slate-900 rounded border border-slate-800 space-y-1">
                  <span className="text-[10px] text-soc-textMuted block">SOURCE EVIDENCE REFERENCE ID:</span>
                  <span className="font-bold text-emerald-400 block break-all text-[11px]">{selectedEdge.evidence_ref}</span>
                </div>

                <div className="p-2.5 bg-slate-900 rounded border border-slate-800 space-y-1">
                  <span className="text-[10px] text-soc-textMuted block font-bold">CORRELATION REASON / JUSTIFICATION:</span>
                  <p className="text-[11px] text-slate-200 font-sans leading-relaxed">{selectedEdge.reason}</p>
                </div>

                <div className="p-2.5 bg-slate-900 rounded border border-slate-800 flex justify-between items-center text-xs">
                  <span className="text-soc-textMuted">CORRELATION CONFIDENCE:</span>
                  <span className="font-bold text-cyan-400 font-mono">{(selectedEdge.confidence * 100).toFixed(0)}%</span>
                </div>
              </div>
            ) : activeNode ? (
              <div className="space-y-3">
                <div className="p-2.5 bg-slate-900 rounded border border-slate-800 space-y-1">
                  <span className="text-[10px] text-soc-textMuted block">SELECTED NODE:</span>
                  <span className="font-bold text-slate-100 text-sm block">{activeNode.label}</span>
                </div>

                <div className="p-2.5 bg-slate-900 rounded border border-slate-800 space-y-1">
                  <span className="text-[10px] text-soc-textMuted block">TYPE:</span>
                  <span className="font-bold text-cyan-300 uppercase block">{activeNode.type}</span>
                </div>

                {activeNode.details && (
                  <div className="p-2.5 bg-slate-900 rounded border border-slate-800 space-y-1">
                    <span className="text-[10px] text-soc-textMuted block">DETAILS:</span>
                    <p className="text-slate-300 text-[11px] font-sans">{activeNode.details}</p>
                  </div>
                )}
              </div>
            ) : (
              <div className="p-4 bg-slate-900/60 rounded border border-slate-800 text-center text-soc-textMuted text-xs font-sans">
                Select any node or relationship edge in the correlation graph to view its source evidence ID and justification.
              </div>
            )}
          </div>

          <div className="p-2.5 bg-slate-950 rounded border border-slate-800 text-[10px] text-soc-textMuted flex items-center gap-2">
            <Info className="w-3.5 h-3.5 text-soc-accent shrink-0" />
            <span>Every graph edge cites a source evidence record ID.</span>
          </div>
        </div>
      </div>
    </div>
  );
};
