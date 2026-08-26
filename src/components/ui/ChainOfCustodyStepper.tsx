import React from 'react';
import { CheckCircle2, ShieldCheck, Lock, Clock, FileCheck } from 'lucide-react';
import { AuditLogItem } from '../../types';

interface ChainOfCustodyStepperProps {
  timeline?: AuditLogItem[];
}

export const ChainOfCustodyStepper: React.FC<ChainOfCustodyStepperProps> = ({ timeline }) => {
  const steps = [
    { title: 'COLLECTED', desc: 'Raw payload ingested from gateway sensor', actor: 'SOC Sensor #04', status: 'COMPLETED' },
    { title: 'PRESERVED', desc: 'Digital artifact locked in RAM buffer', actor: 'Forensic Memory Guard', status: 'COMPLETED' },
    { title: 'HASHED', desc: 'Cryptographic SHA-256 digest generated', actor: 'FraudShield Ingest', status: 'COMPLETED' },
    { title: 'ANALYZED', desc: 'Extracted indicators parsed & scored', actor: 'FraudShield ML v1.2', status: 'COMPLETED' },
    { title: 'REVIEWED', desc: 'Assigned threat rating & analyst review', actor: 'Investigator FS-09', status: 'COMPLETED' },
    { title: 'SEALED', desc: 'Chain-of-custody sealed & verified', actor: 'Legal Audit Pipeline', status: 'COMPLETED' },
  ];

  return (
    <div className="panel-3d rounded-xl p-5 border border-soc-border space-y-4">
      <div className="flex items-center justify-between border-b border-soc-border pb-3 font-mono text-xs">
        <span className="font-bold text-slate-100 uppercase tracking-wider flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-soc-accent" />
          FORENSIC CHAIN OF CUSTODY PIPELINE
        </span>
        <span className="text-emerald-400 font-bold bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-800/60 text-[10px]">
          CRYPTO SEALED & VERIFIED
        </span>
      </div>

      {/* Pipeline Stepper Horizontal / Vertical Flow */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 pt-2">
        {steps.map((st, idx) => (
          <div key={idx} className="bg-soc-panelHeader/80 p-3 rounded-lg border border-soc-border relative space-y-1 font-mono text-xs">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold text-soc-accent">STEP 0{idx + 1}</span>
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
            </div>

            <span className="font-bold text-slate-100 block text-xs tracking-wider">
              {st.title}
            </span>

            <p className="text-[10px] text-soc-textMuted font-sans leading-tight">
              {st.desc}
            </p>

            <span className="text-[9px] text-soc-textMuted block pt-1 border-t border-slate-800">
              {st.actor}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};
