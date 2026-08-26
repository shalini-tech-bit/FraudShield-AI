export type RiskLevel = 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';

export type CaseStatus = 'OPEN' | 'UNDER_REVIEW' | 'FLAGGED' | 'CLOSED';

export type IndicatorType = 'URL' | 'PHONE' | 'EMAIL' | 'UPI' | 'KEYWORD' | 'IP';

export type EvidenceType = 'SMS' | 'URL_PAYLOAD' | 'EMAIL_HEADER' | 'TRANSACTION_LOG' | 'IMAGE' | 'CALL_RECORD' | 'DOCUMENT';

export type ChainOfCustodyStatus = 'SEALED & VERIFIED' | 'UNDER_VERIFICATION' | 'ARCHIVED' | 'EXTRACTED';

export type InvestigationTabType = 'MESSAGE' | 'URL' | 'EMAIL' | 'PHONE' | 'UPI' | 'FILE';

export interface IndicatorItem {
  id: string;
  type: IndicatorType;
  value: string;
  context: string;
  riskRating: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
  details?: string;
  flaggedAt?: string;
}

export interface LocationIntel {
  region: string;
  city: string;
  country: string;
  confidenceScore: number; // 0 to 100
  evidenceSupporting: string[];
  approximateCoords?: {
    lat: number;
    lng: number;
  };
  associatedIP?: string;
  isp?: string;
  asn?: string;
  disclaimer: string;
}

export interface UrlIndicatorItem {
  name: string;
  status: 'VERIFIED' | 'POTENTIAL_INDICATOR' | 'WARNING' | 'UNAVAILABLE';
  description: string;
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
}

export interface UrlIntelligenceData {
  url: string;
  valid: boolean;
  scheme: string;
  hostname: string;
  domain: string;
  tld: string;
  port?: number;
  path: string;
  query_params: Record<string, any>;
  resolved_ip: string;
  dns_info: Record<string, any>;
  tls_available: boolean;
  redirect_count: number;
  redirect_chain: string[];
  final_url: string;
  indicators: UrlIndicatorItem[];
  threat_reputation: {
    provider_configured: boolean;
    status: string;
    vendor: string;
    reputation_score?: number;
  };
  risk_score: number;
  risk_level: RiskLevel;
  reasons: string[];
  source: string;
  warnings: string[];
}

export interface PhoneIntelligenceData {
  phone_number: string;
  valid: boolean;
  country: string;
  country_code: string;
  calling_code: string;
  national_format: string;
  international_format: string;
  line_type: string;
  carrier: string;
  source: string;
  provider_configured: boolean;
  confidence: string;
  location_info: {
    associated_location: string;
    disclaimer: string;
  };
  warnings: string[];
}

export interface CorrelationNodeItem {
  id: string;
  label: string;
  type: 'CASE' | 'PHONE' | 'URL' | 'DOMAIN' | 'IP' | 'LOCATION' | 'CARRIER' | 'UPI' | 'EMAIL';
  details?: string;
  risk_level?: RiskLevel;
}

export interface CorrelationEdgeItem {
  source: string;
  target: string;
  relation: string;
  evidence_ref: string;
  confidence: number;
  reason: string;
}

export interface CorrelationGraphData {
  case_id: string;
  total_nodes: number;
  total_edges: number;
  nodes: CorrelationNodeItem[];
  edges: CorrelationEdgeItem[];
  correlated_insights: string[];
}

export interface ExtractedIOCItem {
  value: string;
  type: 'PHONE' | 'URL' | 'DOMAIN' | 'IP' | 'EMAIL' | 'UPI' | 'CRYPTO';
  context?: string;
  start_pos?: number;
  end_pos?: number;
}

export interface MessageIndicatorItem {
  category: 'SOCIAL_ENGINEERING' | 'CREDENTIAL_LURE' | 'PAYMENT_REQUEST' | 'URGENCY';
  name: string;
  matched_text: string;
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
}

export interface MessageIntelligenceData {
  message: string;
  valid: boolean;
  phones: ExtractedIOCItem[];
  urls: ExtractedIOCItem[];
  domains: ExtractedIOCItem[];
  ips: ExtractedIOCItem[];
  emails: ExtractedIOCItem[];
  upi_ids: ExtractedIOCItem[];
  crypto_addresses: ExtractedIOCItem[];
  keywords: string[];
  social_engineering_indicators: MessageIndicatorItem[];
  risk_indicators: MessageIndicatorItem[];
  risk_score: number;
  risk_level: RiskLevel;
  reasons: string[];
  source: string;
  warnings: string[];
}

export interface AIAnalysisData {
  case_id: string;
  configured: boolean;
  status: string;
  assessment: string;
  key_indicators: string[];
  evidence_summary: string[];
  correlations: string[];
  recommended_verification: string[];
  risk_interpretation: string;
  confidence: number;
  limitations: string[];
  source: string;
  warnings: string[];
}

export interface IpIntelligenceData {
  ip_address: string;
  version: string;
  valid: boolean;
  country: string;
  country_code: string;
  region: string;
  city: string;
  latitude?: number | null;
  longitude?: number | null;
  timezone: string;
  isp: string;
  organization: string;
  asn: string;
  source: string;
  confidence: number;
  warnings: string[];
  provider_configured: boolean;
  disclaimer: string;
}

export interface CaseItem {
  id: string; // e.g. "FS-2026-8842"
  title: string;
  sourceType: InvestigationTabType;
  riskScore: number; // 0 - 100
  riskLevel: RiskLevel;
  status: CaseStatus;
  createdAt: string;
  updatedAt: string;
  aiSummary: string;
  analystNotes?: string;
  indicators: IndicatorItem[];
  locationIntel: LocationIntel;
  phoneIntel?: PhoneIntelligenceData;
  urlIntel?: UrlIntelligenceData;
  messageIntel?: MessageIntelligenceData;
  ipIntel?: IpIntelligenceData;
  correlationGraph?: CorrelationGraphData;
  aiAnalysis?: AIAnalysisData;
  evidenceItems: EvidenceItem[];
  recentTimeline: AuditLogItem[];
}

export interface EvidenceItem {
  id: string; // e.g. "EVD-9041"
  caseId: string;
  fileName: string;
  sha256Hash: string;
  timestamp: string;
  source: string;
  evidenceType: EvidenceType;
  chainOfCustodyStatus: ChainOfCustodyStatus;
  fileSize?: string;
  notes?: string;
}

export interface ReportItem {
  id: string; // e.g. "RPT-2026-041"
  caseId: string;
  caseTitle: string;
  date: string;
  riskLevel: RiskLevel;
  status: 'GENERATED' | 'DRAFT' | 'ARCHIVED';
  reportType: 'FULL_FORENSIC' | 'EXECUTIVE_SUMMARY' | 'LAW_ENFORCEMENT_BRIEF';
  generatedBy: string;
  downloadUrl?: string;
}

export interface AuditLogItem {
  id: string;
  timestamp: string;
  action: string;
  actor: string;
  details: string;
  type: 'INFO' | 'WARNING' | 'ALERT' | 'SYSTEM';
}

export interface InvestigationInput {
  type: InvestigationTabType;
  payload: string;
  sourceChannel?: string;
  targetEntity?: string;
  notes?: string;
}

export interface SystemConfig {
  fastApiBaseUrl: string;
  isBackendConnected: boolean;
  activeModel: string;
  analystId: string;
  socRegion: string;
}
