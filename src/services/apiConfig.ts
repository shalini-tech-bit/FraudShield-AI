/**
 * FraudShield AI - FastAPI Backend API Configuration
 * 
 * Future FastAPI endpoints configuration.
 * When the Python/FastAPI backend is ready, set VITE_FASTAPI_URL environment variable
 * or update fastApiBaseUrl to connect real ML/AI analysis pipelines.
 */

export const FASTAPI_CONFIG = {
  baseUrl: (import.meta as unknown as { env?: Record<string, string> }).env?.VITE_FASTAPI_URL || 'http://localhost:8000/api/v1',
  timeoutMs: 15000,
  endpoints: {
    health: '/health',
    analyze: '/investigate/analyze',
    phoneAnalyze: '/phone/analyze',
    urlAnalyze: '/url/analyze',
    correlationAnalyze: '/correlation/analyze',
    messageAnalyze: '/message/analyze',
    aiAnalyze: '/ai/analyze',
    ipAnalyze: '/ip/analyze',
    evidenceUpload: '/evidence/upload',
    evidenceDetails: (id: string) => `/evidence/${id}`,
    evidenceIntegrity: (id: string) => `/evidence/${id}/integrity`,
    evidenceSeal: (id: string) => `/evidence/${id}/seal`,
    reportGenerate: '/reports/generate',
    reportPdf: (id: string) => `/reports/${id}/pdf`,
    reportJson: (id: string) => `/reports/${id}/json`,
    cases: '/cases',
    caseDetails: (id: string) => `/cases/${id}`,
    evidence: '/evidence',
    locationIntel: '/location-intel',
    reports: '/reports',
    aiModels: '/ai/models'
  }
};

/**
 * Check if Python FastAPI server is currently reachable
 */
export async function checkFastApiHealth(): Promise<boolean> {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 2000);
    
    // Try primary api/v1/health or root /health
    let response = await fetch(`${FASTAPI_CONFIG.baseUrl}${FASTAPI_CONFIG.endpoints.health}`, {
      method: 'GET',
      signal: controller.signal
    }).catch(() => null);
    
    if (!response || !response.ok) {
      response = await fetch('http://localhost:8000/health', {
        method: 'GET',
        signal: controller.signal
      }).catch(() => null);
    }

    clearTimeout(timeoutId);
    return Boolean(response && response.ok);
  } catch (err) {
    return false;
  }
}
