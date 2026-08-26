import React, { createContext, useContext, useState, useEffect } from 'react';
import { CaseItem, EvidenceItem, InvestigationInput, ReportItem } from '../types';
import { checkFastApiHealth } from '../services/apiConfig';
import { analyzePayload, getCases, getAllEvidence, getReports, createReport } from '../services/investigationService';

export type NavTab = 
  | 'dashboard'
  | 'new-investigation'
  | 'cases'
  | 'case-details'
  | 'evidence'
  | 'location-intel'
  | 'ai-analysis'
  | 'reports'
  | 'settings';

interface InvestigationContextType {
  activeTab: NavTab;
  setActiveTab: (tab: NavTab) => void;
  selectedCaseId: string | null;
  setSelectedCaseId: (id: string | null) => void;
  activeCase: CaseItem | null;
  cases: CaseItem[];
  reports: ReportItem[];
  evidenceList: EvidenceItem[];
  isAnalyzing: boolean;
  fastApiConnected: boolean;
  checkBackendHealth: () => Promise<void>;
  runAnalysis: (input: InvestigationInput) => Promise<CaseItem>;
  generateNewReport: (caseId: string) => Promise<ReportItem>;
  navigateToCase: (caseId: string) => void;
}

const InvestigationContext = createContext<InvestigationContextType | undefined>(undefined);

export const InvestigationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [activeTab, setActiveTab] = useState<NavTab>('dashboard');
  const [selectedCaseId, setSelectedCaseId] = useState<string | null>('FS-2026-8842');
  const [cases, setCases] = useState<CaseItem[]>([]);
  const [reports, setReports] = useState<ReportItem[]>([]);
  const [evidenceList, setEvidenceList] = useState<EvidenceItem[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [fastApiConnected, setFastApiConnected] = useState<boolean>(false);

  const checkBackendHealth = async () => {
    const isOk = await checkFastApiHealth();
    setFastApiConnected(isOk);
  };

  const loadData = async () => {
    const loadedCases = await getCases();
    setCases(loadedCases);

    const loadedEvidence = await getAllEvidence();
    setEvidenceList(loadedEvidence);

    const loadedReports = await getReports();
    setReports(loadedReports);
  };

  useEffect(() => {
    checkBackendHealth();
    loadData();
  }, []);

  const activeCase = cases.find(c => c.id === selectedCaseId) || cases[0] || null;

  const navigateToCase = (caseId: string) => {
    setSelectedCaseId(caseId);
    setActiveTab('case-details');
  };

  const runAnalysis = async (input: InvestigationInput): Promise<CaseItem> => {
    setIsAnalyzing(true);
    try {
      const resultCase = await analyzePayload(input);
      await loadData(); // refresh list
      setSelectedCaseId(resultCase.id);
      setActiveTab('case-details');
      return resultCase;
    } finally {
      setIsAnalyzing(false);
    }
  };

  const generateNewReport = async (caseId: string): Promise<ReportItem> => {
    const report = await createReport(caseId);
    await loadData();
    return report;
  };

  return (
    <InvestigationContext.Provider
      value={{
        activeTab,
        setActiveTab,
        selectedCaseId,
        setSelectedCaseId,
        activeCase,
        cases,
        reports,
        evidenceList,
        isAnalyzing,
        fastApiConnected,
        checkBackendHealth,
        runAnalysis,
        generateNewReport,
        navigateToCase
      }}
    >
      {children}
    </InvestigationContext.Provider>
  );
};

export const useInvestigation = () => {
  const context = useContext(InvestigationContext);
  if (!context) {
    throw new Error('useInvestigation must be used within an InvestigationProvider');
  }
  return context;
};
