import React, { useState } from 'react';
import {
  FileText,
  Download,
  Plus,
  Eye,
  FileCheck2,
  AlertTriangle,
  Loader2,
  CheckCircle2,
  FileCode,
  Info
} from 'lucide-react';
import { useInvestigation } from '../context/InvestigationContext';
import { Card } from '../components/ui/Card';
import { RiskBadge } from '../components/ui/Badge';
import { generateInvestigationReport } from '../services/investigationService';

export const ReportsView: React.FC = () => {
  const { reports, cases, activeCase, navigateToCase } = useInvestigation();
  const [reportState, setReportState] = useState<'IDLE' | 'GENERATING' | 'READY' | 'FAILED'>('IDLE');
  const [generatedReport, setGeneratedReport] = useState<any | null>(null);
  const [reportError, setUploadError] = useState<string | null>(null);

  const handleCreateNewReport = async () => {
    const caseToUse = activeCase || cases[0];
    if (!caseToUse) return;

    setReportState('GENERATING');
    setUploadError(null);
    setGeneratedReport(null);

    try {
      const res = await generateInvestigationReport(caseToUse);
      setGeneratedReport(res);
      setReportState('READY');
    } catch (err: any) {
      setReportState('FAILED');
      setUploadError(err.message || 'Error generating investigation report.');
    }
  };

  const handleDownloadPdf = (reportId: string, pdfUrl?: string) => {
    const url = pdfUrl || `http://localhost:8000/api/v1/reports/${reportId}/pdf`;
    window.open(url, '_blank');
  };

  const handleExportJson = (reportId: string, jsonUrl?: string) => {
    const url = jsonUrl || `http://localhost:8000/api/v1/reports/${reportId}/json`;
    window.open(url, '_blank');
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto font-sans">
      {/* 3D Header Controls */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-soc-border pb-4">
        <div>
          <h2 className="text-xl font-bold text-slate-100 flex items-center gap-2 font-sans tracking-tight">
            <FileText className="w-5 h-5 text-soc-accent" />
            FORENSIC INVESTIGATION REPORT REGISTRY
          </h2>
          <p className="text-xs text-soc-textSecondary mt-1 font-mono">
            Exportable legal & executive briefs for law enforcement & compliance teams.
          </p>
        </div>

        <button
          onClick={handleCreateNewReport}
          disabled={reportState === 'GENERATING'}
          className="flex items-center gap-2 bg-soc-accent hover:bg-soc-accentHover text-slate-950 font-bold px-5 py-2.5 rounded-lg text-xs font-mono transition-all shadow-[0_0_15px_rgba(0,240,255,0.3)] cursor-pointer disabled:opacity-50"
        >
          {reportState === 'GENERATING' ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" /> GENERATING REPORT...
            </>
          ) : (
            <>
              <Plus className="w-4 h-4" /> GENERATE REPORT
            </>
          )}
        </button>
      </div>

      {/* Progress & State Notifications */}
      {reportState === 'GENERATING' && (
        <div className="p-4 bg-cyan-950/40 border border-cyan-500/40 rounded-xl font-mono text-xs text-cyan-200 flex items-center gap-3">
          <Loader2 className="w-5 h-5 text-cyan-400 animate-spin shrink-0" />
          <div>
            <span className="font-bold text-cyan-300 block uppercase">Generating Forensic PDF & JSON Investigation Report</span>
            <span className="text-[11px] text-cyan-200/80 font-sans">Compiling evidence inventory, telephone/URL/IP intelligence, correlation graph, AI Analyst brief, and chain of custody.</span>
          </div>
        </div>
      )}

      {reportState === 'READY' && generatedReport && (
        <div className="p-4 bg-emerald-950/40 border border-emerald-500/40 rounded-xl font-mono text-xs text-emerald-200 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
            <div>
              <span className="font-bold text-emerald-300 block uppercase">REPORT READY: #{generatedReport.report_id}</span>
              <span className="text-[11px] text-emerald-200/90 font-sans">Report successfully generated and stored in cryptographic vault.</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => handleDownloadPdf(generatedReport.report_id, generatedReport.pdf_url)}
              className="px-3.5 py-1.5 rounded bg-emerald-500 text-slate-950 font-bold hover:bg-emerald-400 flex items-center gap-1.5 text-xs shadow-md"
            >
              <Download className="w-3.5 h-3.5" /> DOWNLOAD PDF
            </button>
            <button
              onClick={() => handleExportJson(generatedReport.report_id, generatedReport.json_url)}
              className="px-3 py-1.5 rounded bg-slate-900 border border-emerald-500/40 text-emerald-300 font-bold hover:bg-slate-800 flex items-center gap-1.5 text-xs"
            >
              <FileCode className="w-3.5 h-3.5" /> EXPORT JSON
            </button>
          </div>
        </div>
      )}

      {reportState === 'FAILED' && (
        <div className="p-4 bg-red-950/40 border border-red-500/40 rounded-xl font-mono text-xs text-red-200 flex items-center gap-3">
          <AlertTriangle className="w-5 h-5 text-red-400 shrink-0" />
          <div>
            <span className="font-bold text-red-300 block uppercase">REPORT GENERATION FAILED</span>
            <span className="text-[11px] text-red-200/80 font-sans">{reportError || 'Error generating PDF report file. Check server backend connectivity.'}</span>
          </div>
        </div>
      )}

      {/* Reports Registry Table */}
      <Card title={`Generated Intelligence Reports (${reports.length})`} className="panel-3d">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead>
              <tr className="border-b border-soc-border text-soc-textMuted uppercase text-[10px] tracking-wider">
                <th className="py-3.5 px-3">REPORT ID</th>
                <th className="py-3.5 px-3">CASE FILE</th>
                <th className="py-3.5 px-3">INVESTIGATION TITLE</th>
                <th className="py-3.5 px-3">DATE GENERATED</th>
                <th className="py-3.5 px-3">RISK RATING</th>
                <th className="py-3.5 px-3">REPORT TYPE</th>
                <th className="py-3.5 px-3 text-right">REPORT ACTIONS</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-soc-border/50">
              {reports.map((rpt) => (
                <tr key={rpt.id} className="hover:bg-soc-panelHover transition-colors">
                  <td className="py-3.5 px-3 font-bold text-soc-accent">
                    #{rpt.id}
                  </td>
                  <td className="py-3.5 px-3 font-bold text-cyan-400">
                    <button
                      onClick={() => navigateToCase(rpt.caseId)}
                      className="hover:underline"
                    >
                      #{rpt.caseId}
                    </button>
                  </td>
                  <td className="py-3.5 px-3 font-sans font-medium text-slate-200">
                    {rpt.caseTitle}
                  </td>
                  <td className="py-3.5 px-3 text-soc-textMuted">
                    {rpt.date}
                  </td>
                  <td className="py-3.5 px-3">
                    <RiskBadge level={rpt.riskLevel} size="sm" />
                  </td>
                  <td className="py-3.5 px-3 text-slate-300 text-[11px]">
                    <span className="px-2 py-0.5 rounded bg-slate-800 border border-slate-700 font-bold">
                      {rpt.reportType}
                    </span>
                  </td>
                  <td className="py-3.5 px-3 text-right space-x-2">
                    <button
                      onClick={() => navigateToCase(rpt.caseId)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-slate-800 border border-slate-700 text-slate-200 hover:text-white transition-all text-[11px]"
                    >
                      <Eye className="w-3 h-3" /> INSPECT
                    </button>

                    <button
                      onClick={() => handleDownloadPdf(rpt.id)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-soc-accent/10 border border-soc-accent/40 text-soc-accent hover:bg-soc-accent hover:text-slate-950 font-bold transition-all text-[11px]"
                    >
                      <Download className="w-3 h-3" /> EXPORT PDF
                    </button>

                    <button
                      onClick={() => handleExportJson(rpt.id)}
                      className="inline-flex items-center gap-1 px-2 py-1 rounded bg-slate-800 border border-slate-700 text-slate-300 hover:text-slate-100 transition-all text-[11px]"
                    >
                      EXPORT JSON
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
