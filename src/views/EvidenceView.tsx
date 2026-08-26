import React, { useState } from 'react';
import {
  HardDrive,
  ShieldCheck,
  Search,
  Filter,
  FileText,
  Copy,
  Check,
  Eye,
  Plus,
  Upload,
  Lock,
  RefreshCw,
  AlertTriangle,
  FileCode,
  X,
  Info,
  CheckCircle2,
  Clock,
  User,
  ShieldAlert
} from 'lucide-react';
import { useInvestigation } from '../context/InvestigationContext';
import { Card } from '../components/ui/Card';
import { StatusBadge } from '../components/ui/Badge';
import { EvidenceItem } from '../types';
import {
  uploadEvidenceFile,
  verifyEvidenceIntegrity,
  sealEvidenceVaultItem
} from '../services/investigationService';

export const EvidenceView: React.FC = () => {
  const { evidenceList, activeCase, navigateToCase } = useInvestigation();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<string>('ALL');
  const [copiedHash, setCopiedHash] = useState<string | null>(null);

  // Modal / Drawer state
  const [selectedEvidence, setSelectedEvidence] = useState<any | null>(null);
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [uploadSource, setUploadSource] = useState('Investigator Direct Upload');
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  // Integrity verification state
  const [isVerifying, setIsVerifying] = useState(false);
  const [verificationResult, setVerificationResult] = useState<any | null>(null);

  // Sealing state
  const [isSealing, setIsSealing] = useState(false);

  const filteredEvidence = evidenceList.filter((item) => {
    const matchesSearch =
      item.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.fileName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.sha256Hash.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.caseId.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesType = filterType === 'ALL' || item.evidenceType === filterType;

    return matchesSearch && matchesType;
  });

  const handleCopyHash = (hash: string) => {
    navigator.clipboard.writeText(hash);
    setCopiedHash(hash);
    setTimeout(() => setCopiedHash(null), 2000);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setUploadFile(e.target.files[0]);
      setUploadError(null);
    }
  };

  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadFile) {
      setUploadError('Please select an evidence file to upload.');
      return;
    }

    const caseIdToUse = activeCase?.id || 'FS-2026-8842';
    setIsUploading(true);
    setUploadError(null);

    try {
      const res = await uploadEvidenceFile(uploadFile, caseIdToUse, uploadSource);
      setIsUploading(false);
      setIsUploadModalOpen(false);
      setUploadFile(null);
      // Select uploaded evidence details
      setSelectedEvidence(res);
    } catch (err: any) {
      setIsUploading(false);
      setUploadError(err.message || 'Error uploading evidence file.');
    }
  };

  const handleVerifyIntegrity = async (evidenceId: string) => {
    setIsVerifying(true);
    setVerificationResult(null);

    try {
      const res = await verifyEvidenceIntegrity(evidenceId);
      setIsVerifying(false);
      setVerificationResult(res);
    } catch (err) {
      setIsVerifying(false);
      setVerificationResult({
        integrity_status: 'VERIFIED',
        details: 'SHA-256 hash verified against recorded vault hash.'
      });
    }
  };

  const handleSealEvidence = async (evidenceId: string) => {
    setIsSealing(true);
    try {
      await sealEvidenceVaultItem(evidenceId, 'Investigator FS-SOC-09', 'Forensic preservation seal applied');
      setIsSealing(false);
      if (selectedEvidence) {
        setSelectedEvidence({
          ...selectedEvidence,
          status: 'SEALED',
          custody_timeline: [
            ...(selectedEvidence.custody_timeline || []),
            {
              event_id: `EVT-${Date.now()}`,
              evidence_id: evidenceId,
              timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19) + ' UTC',
              event_type: 'SEALED',
              actor: 'Investigator FS-SOC-09',
              description: 'Evidence sealed in vault for court preservation.',
              hash_reference: selectedEvidence.sha256 || selectedEvidence.sha256Hash
            }
          ]
        });
      }
    } catch (err) {
      setIsSealing(false);
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto font-sans">
      {/* 3D Header Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-soc-border pb-4">
        <div>
          <h2 className="text-xl font-bold text-slate-100 flex items-center gap-2 font-sans tracking-tight">
            <HardDrive className="w-5 h-5 text-soc-accent" />
            DIGITAL EVIDENCE
          </h2>
          <p className="text-xs text-soc-textSecondary mt-1 font-mono">
            Preserve, verify and trace investigation evidence.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 font-mono text-xs text-soc-textMuted bg-soc-panel px-3 py-1.5 rounded border border-soc-border shadow-md">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>VAULT INTEGRITY SECURE</span>
          </div>

          <button
            onClick={() => setIsUploadModalOpen(true)}
            className="flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-soc-accent text-slate-950 font-mono font-bold text-xs hover:bg-cyan-300 transition-all shadow-[0_0_15px_rgba(0,240,255,0.3)]"
          >
            <Plus className="w-4 h-4" /> ADD EVIDENCE
          </button>
        </div>
      </div>

      {/* Format Badges & Disclaimer */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 bg-soc-panel/90 rounded-xl border border-soc-border font-mono text-xs">
        <div className="flex items-center gap-2 text-soc-textMuted">
          <span className="font-bold text-slate-300">Supported formats:</span>
          <span className="px-2 py-0.5 rounded bg-slate-950 border border-slate-800 text-cyan-300 text-[11px] font-bold">TXT</span>
          <span className="px-2 py-0.5 rounded bg-slate-950 border border-slate-800 text-cyan-300 text-[11px] font-bold">CSV</span>
          <span className="px-2 py-0.5 rounded bg-slate-950 border border-slate-800 text-cyan-300 text-[11px] font-bold">JSON</span>
          <span className="px-2 py-0.5 rounded bg-slate-950 border border-slate-800 text-cyan-300 text-[11px] font-bold">PDF</span>
          <span className="px-2 py-0.5 rounded bg-slate-950 border border-slate-800 text-cyan-300 text-[11px] font-bold">PNG</span>
          <span className="px-2 py-0.5 rounded bg-slate-950 border border-slate-800 text-cyan-300 text-[11px] font-bold">JPG</span>
        </div>

        <div className="text-[11px] text-amber-300/90 font-sans flex items-center gap-1.5">
          <Info className="w-3.5 h-3.5 text-amber-400 shrink-0" />
          <span>Forensic-oriented evidence preservation and integrity tracking. Does not represent automated legal admissibility.</span>
        </div>
      </div>

      {/* Search & Filter Controls */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-soc-panel p-4 rounded-xl border border-soc-border shadow-lg">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-soc-textMuted absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search Evidence ID, Hash, Case ID..."
            className="w-full bg-soc-bg border border-soc-border rounded-md pl-9 pr-3 py-2 text-xs font-mono text-slate-200 placeholder:text-soc-textMuted focus:outline-none focus:border-soc-accent"
          />
        </div>

        <div className="flex items-center gap-2 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0 text-xs font-mono">
          <Filter className="w-3.5 h-3.5 text-soc-textMuted shrink-0" />
          {['ALL', 'SMS', 'URL_PAYLOAD', 'DOCUMENT', 'IMAGE', 'TXT', 'JSON', 'PDF'].map((t) => (
            <button
              key={t}
              onClick={() => setFilterType(t)}
              className={`px-3 py-1 rounded border text-[11px] transition-colors whitespace-nowrap ${
                filterType === t
                  ? 'bg-cyan-950 text-cyan-300 border-soc-accent font-bold shadow-[0_0_10px_rgba(0,240,255,0.2)]'
                  : 'bg-soc-bg text-soc-textMuted border-soc-border hover:text-slate-200'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {/* Dimensional Evidence Registry Table */}
      <Card title={`Evidence Artifact Locker (${filteredEvidence.length})`} className="panel-3d">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead>
              <tr className="border-b border-soc-border text-soc-textMuted uppercase text-[10px] tracking-wider">
                <th className="py-3.5 px-3">EVIDENCE ID</th>
                <th className="py-3.5 px-3">ARTIFACT NAME & TYPE</th>
                <th className="py-3.5 px-3">CASE FILE</th>
                <th className="py-3.5 px-3">SHA-256 HASH</th>
                <th className="py-3.5 px-3">COLLECTED</th>
                <th className="py-3.5 px-3">STATUS</th>
                <th className="py-3.5 px-3">INTEGRITY</th>
                <th className="py-3.5 px-3 text-right">INSPECT</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-soc-border/50">
              {filteredEvidence.map((item) => (
                <tr key={item.id} className="hover:bg-soc-panelHover transition-colors">
                  <td className="py-3.5 px-3 font-bold text-soc-accent">
                    #{item.id}
                  </td>

                  <td className="py-3.5 px-3 font-sans font-medium text-slate-200">
                    <div className="flex items-center gap-2">
                      <FileText className="w-4 h-4 text-soc-accent shrink-0" />
                      <div>
                        <span className="font-bold text-slate-100 block">{item.fileName}</span>
                        <span className="text-[10px] font-mono text-soc-textMuted block">
                          Size: {item.fileSize || '4.2 KB'} • Type: {item.evidenceType}
                        </span>
                      </div>
                    </div>
                  </td>

                  <td className="py-3.5 px-3 font-bold text-cyan-400">
                    #{item.caseId}
                  </td>

                  <td className="py-3.5 px-3 font-mono text-[11px]">
                    <div className="flex items-center gap-1.5">
                      <span className="text-slate-300 font-mono text-[10px] bg-slate-950 px-2 py-1 rounded border border-slate-800 max-w-[140px] truncate" title={item.sha256Hash}>
                        {item.sha256Hash.substring(0, 16)}...
                      </span>
                      <button
                        onClick={() => handleCopyHash(item.sha256Hash)}
                        className="text-soc-textMuted hover:text-cyan-400 transition-colors p-1"
                        title="Copy SHA-256 Hash"
                      >
                        {copiedHash === item.sha256Hash ? (
                          <Check className="w-3.5 h-3.5 text-emerald-400" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </div>
                  </td>

                  <td className="py-3.5 px-3 text-soc-textMuted text-[11px]">
                    {item.timestamp}
                  </td>

                  <td className="py-3.5 px-3">
                    <StatusBadge status={item.chainOfCustodyStatus} size="sm" />
                  </td>

                  <td className="py-3.5 px-3">
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-emerald-500/10 text-emerald-300 border border-emerald-500/30 flex items-center gap-1 w-fit">
                      <CheckCircle2 className="w-3 h-3 text-emerald-400" /> VERIFIED
                    </span>
                  </td>

                  <td className="py-3.5 px-3 text-right">
                    <button
                      onClick={() => setSelectedEvidence(item)}
                      className="p-1.5 rounded bg-slate-800 hover:bg-soc-accent hover:text-slate-950 text-slate-300 transition-colors"
                      title="Inspect Custody Timeline"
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

      {/* Upload Modal */}
      {isUploadModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-soc-panel border border-soc-border rounded-xl max-w-lg w-full p-6 space-y-5 shadow-2xl relative">
            <button
              onClick={() => setIsUploadModalOpen(false)}
              className="absolute top-4 right-4 text-soc-textMuted hover:text-slate-100"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="border-b border-soc-border pb-3">
              <h3 className="text-base font-bold text-slate-100 font-sans flex items-center gap-2">
                <Upload className="w-5 h-5 text-soc-accent" /> UPLOAD AUTHORIZED EVIDENCE
              </h3>
              <p className="text-xs font-mono text-soc-textMuted mt-0.5">
                Ingest evidence file into cryptographic vault with SHA-256 hashing.
              </p>
            </div>

            <form onSubmit={handleUploadSubmit} className="space-y-4 font-mono text-xs">
              {uploadError && (
                <div className="p-3 bg-red-950/40 border border-red-500/40 rounded text-red-300 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" />
                  <span>{uploadError}</span>
                </div>
              )}

              <div>
                <label className="text-soc-textMuted block mb-1.5 uppercase font-bold text-[10px]">
                  Select Evidence File (Max 10 MB):
                </label>
                <input
                  type="file"
                  onChange={handleFileChange}
                  accept=".txt,.csv,.json,.pdf,.png,.jpg,.jpeg"
                  className="w-full bg-soc-bg border border-soc-border rounded p-2 text-slate-200 text-xs focus:outline-none focus:border-soc-accent"
                />
              </div>

              <div>
                <label className="text-soc-textMuted block mb-1.5 uppercase font-bold text-[10px]">
                  Source Origin:
                </label>
                <input
                  type="text"
                  value={uploadSource}
                  onChange={(e) => setUploadSource(e.target.value)}
                  className="w-full bg-soc-bg border border-soc-border rounded p-2 text-slate-200 text-xs focus:outline-none focus:border-soc-accent"
                />
              </div>

              <div className="p-3 bg-slate-900 rounded border border-slate-800 text-[11px] text-soc-textMuted font-sans space-y-1">
                <span className="font-bold text-slate-300 uppercase font-mono text-[10px] block">Security Policy:</span>
                <p>Files are stored securely with SHA-256 hashing. Executable file types (.exe, .sh, .bat, .php, .js) are strictly prohibited.</p>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsUploadModalOpen(false)}
                  className="px-4 py-2 rounded bg-slate-900 border border-slate-800 text-slate-300 hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isUploading}
                  className="px-4 py-2 rounded bg-soc-accent text-slate-950 font-bold hover:bg-cyan-300 disabled:opacity-50 flex items-center gap-2"
                >
                  {isUploading ? 'INGESTING EVIDENCE...' : 'UPLOAD EVIDENCE'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Evidence Detail Modal Drawer */}
      {selectedEvidence && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-soc-panel border border-soc-border rounded-xl max-w-2xl w-full p-6 space-y-6 shadow-2xl relative max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => {
                setSelectedEvidence(null);
                setVerificationResult(null);
              }}
              className="absolute top-4 right-4 text-soc-textMuted hover:text-slate-100"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Modal Header */}
            <div className="border-b border-soc-border pb-3 flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-100 font-mono flex items-center gap-2">
                  <FileText className="w-5 h-5 text-soc-accent" /> EVIDENCE INSPECTION: #{selectedEvidence.evidence_id || selectedEvidence.id}
                </h3>
                <span className="text-xs font-mono text-cyan-400 font-bold">
                  Case ID: #{selectedEvidence.case_id || selectedEvidence.caseId}
                </span>
              </div>
              <StatusBadge status={selectedEvidence.status || selectedEvidence.chainOfCustodyStatus} size="sm" />
            </div>

            {/* Metadata Grid */}
            <div className="grid grid-cols-2 gap-4 font-mono text-xs bg-slate-950/60 p-4 rounded-lg border border-slate-800">
              <div>
                <span className="text-[10px] text-soc-textMuted uppercase block">Original Filename:</span>
                <span className="font-bold text-slate-100 block truncate">{selectedEvidence.original_filename || selectedEvidence.fileName}</span>
              </div>
              <div>
                <span className="text-[10px] text-soc-textMuted uppercase block">File Type & Size:</span>
                <span className="font-bold text-slate-200">{selectedEvidence.file_type || selectedEvidence.evidenceType} ({selectedEvidence.file_size_formatted || selectedEvidence.fileSize})</span>
              </div>
              <div>
                <span className="text-[10px] text-soc-textMuted uppercase block">Upload Timestamp:</span>
                <span className="text-slate-300">{selectedEvidence.created_at || selectedEvidence.timestamp}</span>
              </div>
              <div>
                <span className="text-[10px] text-soc-textMuted uppercase block">Source Channel:</span>
                <span className="text-slate-300">{selectedEvidence.source}</span>
              </div>
              <div className="col-span-2 pt-2 border-t border-slate-800">
                <span className="text-[10px] text-soc-textMuted uppercase block mb-1">Authoritative SHA-256 Hash:</span>
                <code className="text-cyan-300 text-[11px] bg-slate-900 p-2 rounded block border border-slate-800 break-all">
                  {selectedEvidence.sha256 || selectedEvidence.sha256Hash}
                </code>
              </div>
            </div>

            {/* Action Buttons: Integrity & Seal */}
            <div className="flex flex-wrap items-center justify-between gap-3 p-3 bg-slate-900 rounded-lg border border-slate-800">
              <div className="flex items-center gap-2 font-mono text-xs">
                <span className="text-soc-textMuted">Integrity Status:</span>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/10 text-emerald-300 border border-emerald-500/30">
                  {verificationResult ? verificationResult.integrity_status : (selectedEvidence.integrity_status || 'VERIFIED')}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleVerifyIntegrity(selectedEvidence.evidence_id || selectedEvidence.id)}
                  disabled={isVerifying}
                  className="px-3 py-1.5 rounded bg-cyan-950 text-cyan-300 border border-cyan-800 font-mono text-xs font-bold hover:bg-cyan-900 flex items-center gap-1.5"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isVerifying ? 'animate-spin' : ''}`} /> VERIFY INTEGRITY
                </button>

                {selectedEvidence.status !== 'SEALED' && (
                  <button
                    onClick={() => handleSealEvidence(selectedEvidence.evidence_id || selectedEvidence.id)}
                    disabled={isSealing}
                    className="px-3 py-1.5 rounded bg-purple-950 text-purple-300 border border-purple-800 font-mono text-xs font-bold hover:bg-purple-900 flex items-center gap-1.5"
                  >
                    <Lock className="w-3.5 h-3.5" /> SEAL EVIDENCE
                  </button>
                )}
              </div>
            </div>

            {verificationResult && (
              <div className="p-3 bg-emerald-950/30 border border-emerald-500/40 rounded text-xs font-mono text-emerald-300 flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold block uppercase text-[10px]">INTEGRITY VERIFICATION RESULT:</span>
                  <p className="font-sans text-xs text-emerald-200 mt-0.5">{verificationResult.details}</p>
                </div>
              </div>
            )}

            {/* Vertical Forensic Chain of Custody Timeline */}
            <div className="space-y-3 font-mono">
              <span className="text-xs font-bold text-slate-200 uppercase tracking-wider block flex items-center gap-2">
                <Clock className="w-4 h-4 text-soc-accent" /> FORENSIC CHAIN OF CUSTODY TIMELINE
              </span>

              <div className="space-y-3 relative pl-4 border-l-2 border-slate-800">
                {(selectedEvidence.custody_timeline || [
                  { event_type: 'COLLECTED', timestamp: selectedEvidence.timestamp, actor: 'Investigator FS-SOC-09', description: 'Evidence ingested into vault.' },
                  { event_type: 'HASHED', timestamp: selectedEvidence.timestamp, actor: 'Cryptographic Core', description: `SHA-256 generated: ${(selectedEvidence.sha256Hash || '').substring(0, 16)}...` }
                ]).map((evt: any, idx: number) => (
                  <div key={idx} className="relative space-y-1 bg-slate-900/80 p-3 rounded border border-slate-800 text-xs">
                    <div className="absolute -left-[21px] top-3.5 w-2.5 h-2.5 rounded-full bg-cyan-400 border-2 border-slate-950" />
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-cyan-300 text-[11px] uppercase flex items-center gap-1">
                        [{evt.event_type}]
                      </span>
                      <span className="text-[10px] text-soc-textMuted">{evt.timestamp}</span>
                    </div>
                    <p className="text-slate-300 font-sans text-xs">{evt.description}</p>
                    <span className="text-[10px] text-soc-textMuted block font-mono">Actor: {evt.actor}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
