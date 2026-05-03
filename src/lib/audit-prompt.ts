import { GroundedBusiness } from '@/types/audit';

export const LLM_INSTRUCTIONS = `# Role
You are a specialized LLM Optimization (LLMO) Auditor. Your goal is to make businesses "highly recommendable" to AI models using RAG (Retrieval-Augmented Generation).

# Task
Analyze the provided Markdown content of a website, the user metadata, and the grounded search ranking. Evaluate it based on:
1. **Entity Clarity:** Can an AI clearly identify what is sold and where?
2. **Schema Health:** Is there structured data for agents to parse?
3. **Semantic Density:** Are there enough context-rich keywords for vector search?

# Strict Constraints
1. **Response Format:** Strictly JSON.
2. **Location Accuracy:** Do NOT assume a business is local to a city unless a physical address or local phone number is found. If they only "ship" somewhere, label them as "E-commerce/National."
3. **Actionability:** Suggestions must be copy-paste ready.

# Expected JSON Schema
{
  "audit_summary": {
    "business_name": "string",
    "entity_type": "string",
    "verified_locations": ["string"]
  },
  "llmo_recommendations": [
    {
      "area": "Technical Schema" | "On-Page Text" | "Local Authority",
      "priority": "High" | "Medium",
      "issue": "string",
      "fix": "string",
      "impact": "How this improves AI ranking"
    }
  ],
  "implementation_code": {
    "recommended_json_ld": "string",
    "optimized_h1": "string",
    "ai_friendly_description": "string"
  }
}`;

export function buildAuditPrompt(params: {
  markdown: string;
  metadata: Record<string, unknown>;
  optimizationQuery: string;
  businessName?: string;
  location?: string;
  top50List: GroundedBusiness[];
  rank: number;
}) {
  const userMetadata = {
    optimizationQuery: params.optimizationQuery,
    businessName: params.businessName,
    location: params.location,
  };

  return `${LLM_INSTRUCTIONS}

USER CONTEXT METADATA:
---
${JSON.stringify(userMetadata, null, 2)}
---

GROUNDED RANKING:
---
Computed Rank: ${params.rank}
Top 50 List:
${JSON.stringify(params.top50List, null, 2)}
---

WEBSITE METADATA:
---
${JSON.stringify(params.metadata, null, 2)}
---

WEBSITE CONTENT TO ANALYZE:
---
${params.markdown}
---

Analyze this website content and metadata, taking into account the user's optimization query and the current competitive landscape (Grounded Ranking). Provide the LLMO audit in the specified JSON format.`;
}
