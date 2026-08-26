import React from 'react';
import { InvestigationProvider, useInvestigation } from './context/InvestigationContext';
import { Layout } from './components/layout/Layout';
import { DashboardView } from './views/DashboardView';
import { NewInvestigationView } from './views/NewInvestigationView';
import { CasesView } from './views/CasesView';
import { CaseDetailsView } from './views/CaseDetailsView';
import { EvidenceView } from './views/EvidenceView';
import { LocationIntelView } from './views/LocationIntelView';
import { AIAnalysisView } from './views/AIAnalysisView';
import { ReportsView } from './views/ReportsView';
import { SettingsView } from './views/SettingsView';

const MainContentSwitcher: React.FC = () => {
  const { activeTab } = useInvestigation();

  switch (activeTab) {
    case 'dashboard':
      return <DashboardView />;
    case 'new-investigation':
      return <NewInvestigationView />;
    case 'cases':
      return <CasesView />;
    case 'case-details':
      return <CaseDetailsView />;
    case 'evidence':
      return <EvidenceView />;
    case 'location-intel':
      return <LocationIntelView />;
    case 'ai-analysis':
      return <AIAnalysisView />;
    case 'reports':
      return <ReportsView />;
    case 'settings':
      return <SettingsView />;
    default:
      return <DashboardView />;
  }
};

export function App() {
  return (
    <InvestigationProvider>
      <Layout>
        <MainContentSwitcher />
      </Layout>
    </InvestigationProvider>
  );
}

export default App;
