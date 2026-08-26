import React, { useState } from 'react';
import { Settings, Server, RefreshCw, CheckCircle2, Shield, Save } from 'lucide-react';
import { FASTAPI_CONFIG } from '../services/apiConfig';
import { useInvestigation } from '../context/InvestigationContext';
import { Card } from '../components/ui/Card';

export const SettingsView: React.FC = () => {
  const { fastApiConnected, checkBackendHealth } = useInvestigation();
  const [fastApiUrl, setFastApiUrl] = useState(FASTAPI_CONFIG.baseUrl);
  const [analystId, setAnalystId] = useState('FS-SOC-09');
  const [isSaved, setIsSaved] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    FASTAPI_CONFIG.baseUrl = fastApiUrl;
    checkBackendHealth();
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 2500);
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="border-b border-soc-border pb-4">
        <h2 className="text-xl font-bold text-slate-100 flex items-center gap-2 font-sans tracking-tight">
          <Settings className="w-5 h-5 text-soc-accent" />
          SYSTEM SETTINGS & FASTAPI INTEGRATION
        </h2>
        <p className="text-xs text-soc-textSecondary mt-1 font-mono">
          Configure Python FastAPI backend endpoint URLs and SOC investigator credentials.
        </p>
      </div>

      <Card title="FastAPI Backend Integration Config" className="panel-3d">
        <form onSubmit={handleSave} className="space-y-6 font-mono text-xs">
          <div>
            <label className="block text-soc-textMuted uppercase mb-1">
              Python / FastAPI Base URL:
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={fastApiUrl}
                onChange={(e) => setFastApiUrl(e.target.value)}
                placeholder="http://localhost:8000/api/v1"
                className="flex-1 bg-soc-bg border border-soc-border rounded px-3 py-2 text-slate-200 focus:outline-none focus:border-soc-accent"
              />
              <button
                type="button"
                onClick={checkBackendHealth}
                className="px-4 py-2 bg-soc-panelHeader border border-soc-border hover:border-soc-accent rounded text-soc-textSecondary hover:text-slate-100 flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" /> Test Connection
              </button>
            </div>
            <p className="text-[11px] text-soc-textMuted mt-1.5 font-sans">
              Configured endpoints: <code className="text-cyan-400">/phone/analyze</code>, <code className="text-cyan-400">/investigate/analyze</code>, <code className="text-cyan-400">/cases</code>.
            </p>
          </div>

          <div className="p-3 bg-soc-panelHeader rounded-lg border border-soc-border flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Server className="w-4 h-4 text-soc-accent" />
              <span>Current Integration Status:</span>
            </div>
            <span className={`font-bold ${fastApiConnected ? 'text-emerald-400' : 'text-amber-400'}`}>
              {fastApiConnected ? 'FASTAPI ONLINE' : 'DISCONNECTED (FALLBACK TO MODULAR MOCK DATA)'}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
            <div>
              <label className="block text-soc-textMuted uppercase mb-1">
                Active Investigator ID:
              </label>
              <input
                type="text"
                value={analystId}
                onChange={(e) => setAnalystId(e.target.value)}
                className="w-full bg-soc-bg border border-soc-border rounded px-3 py-2 text-slate-200 focus:outline-none focus:border-soc-accent"
              />
            </div>

            <div>
              <label className="block text-soc-textMuted uppercase mb-1">
                SOC Region Cluster:
              </label>
              <input
                type="text"
                value="IND-NORTH-WEST-01"
                disabled
                className="w-full bg-soc-bg border border-soc-border rounded px-3 py-2 text-soc-textMuted opacity-70"
              />
            </div>
          </div>

          <div className="flex justify-end pt-4 border-t border-soc-border">
            <button
              type="submit"
              className="flex items-center gap-2 bg-soc-accent hover:bg-soc-accentHover text-slate-950 font-bold px-6 py-2.5 rounded-lg text-xs font-mono tracking-wider uppercase transition-all shadow-[0_0_15px_rgba(0,240,255,0.3)] cursor-pointer"
            >
              {isSaved ? (
                <>
                  <CheckCircle2 className="w-4 h-4 text-slate-950" />
                  <span>SETTINGS SAVED</span>
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  <span>SAVE CONFIGURATION</span>
                </>
              )}
            </button>
          </div>
        </form>
      </Card>
    </div>
  );
};
