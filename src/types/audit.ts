export interface AuditSummary {
  business_name: string;
  entity_type: string;
  verified_locations: string[];
  rank?: number;
  visibility_score?: number;
}

export interface ScrapePayload {
  markdown: string;
  metadata: Record<string, unknown>;
}

export interface PreScrapeResponse {
  success: boolean;
  url: string;
  scrape: ScrapePayload;
}

export interface LLMORecommendation {
  area: 'Technical Schema' | 'On-Page Text' | 'Local Authority';
  priority: 'High' | 'Medium';
  issue: string;
  fix: string;
  impact: string;
}

export interface ImplementationCode {
  recommended_json_ld: string;
  optimized_h1: string;
  ai_friendly_description: string;
}

export interface GroundedBusiness {
  name: string;
  website_url?: string;
}

export interface GroundingData {
  top50List: GroundedBusiness[];
  rank: number;
}

export interface AuditResult {
  audit_summary: AuditSummary;
  llmo_recommendations: LLMORecommendation[];
  implementation_code: ImplementationCode;
}

export interface AuditResponse {
  success: boolean;
  url: string;
  audit: AuditResult;
  grounding?: GroundingData;
  metadata?: {
    optimizationQuery?: string;
    businessName?: string;
    location?: string;
  };
}
