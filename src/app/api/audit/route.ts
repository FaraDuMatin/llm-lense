import { NextRequest, NextResponse } from 'next/server';
import Firecrawl from '@mendable/firecrawl-js';
import { GoogleGenerativeAI } from '@google/generative-ai';

const LLM_INSTRUCTIONS = `# Role
You are a specialized LLM Optimization (LLMO) Auditor. Your goal is to make businesses "highly recommendable" to AI models using RAG (Retrieval-Augmented Generation).

# Task
Analyze the provided Markdown content of a website. Evaluate it based on:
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
    "verified_locations": ["string"],
    "visibility_score": 0-100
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

export async function POST(request: NextRequest) {
  try {
    const { url } = await request.json();

    if (!url) {
      return NextResponse.json({ error: 'URL is required' }, { status: 400 });
    }

    // Validate URL format
    try {
      new URL(url);
    } catch {
      return NextResponse.json({ error: 'Invalid URL format' }, { status: 400 });
    }

    // Step 1: Scrape the website using Firecrawl
    const firecrawl = new Firecrawl({ apiKey: process.env.FIRECRAWL_API_KEY! });
    
    const scrapeResult = await firecrawl.scrape(url, { 
      formats: ['markdown'],
    });

    if (!scrapeResult || !scrapeResult.markdown) {
      return NextResponse.json(
        { error: 'Failed to scrape the website. Please check the URL and try again.' },
        { status: 500 }
      );
    }

    const markdown = scrapeResult.markdown;
    const metadata = scrapeResult.metadata || {};

    // Sanitize: limit content length for LLM
    const sanitizedMarkdown = markdown.slice(0, 50000);

    // Step 2: Send to Gemini for LLMO analysis
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);
    const model = genAI.getGenerativeModel({ 
      model: 'gemini-2.5-flash',
      generationConfig: {
        responseMimeType: 'application/json',
      }
    });

    const prompt = `${LLM_INSTRUCTIONS}

WEBSITE METADATA:
---
Title: ${metadata.title || 'Not found'}
Language: ${metadata.language || 'Not specified'}
Generator: ${metadata.generator || 'Not specified'}
Viewport: ${metadata.viewport || 'Not specified'}
${metadata.description ? `Description: ${metadata.description}` : ''}
${metadata.keywords ? `Keywords: ${metadata.keywords}` : ''}
---

WEBSITE CONTENT TO ANALYZE:
---
${sanitizedMarkdown}
---

Analyze this website content and metadata and provide the LLMO audit in the specified JSON format.`;

    const result = await model.generateContent(prompt);
    const response = result.response;
    const text = response.text();

    // Parse the JSON response
    let auditResult;
    try {
      auditResult = JSON.parse(text);
    } catch {
      // Try to extract JSON from markdown code blocks
      const jsonMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/);
      if (jsonMatch) {
        auditResult = JSON.parse(jsonMatch[1]);
      } else {
        throw new Error('Failed to parse LLM response as JSON');
      }
    }

    return NextResponse.json({
      success: true,
      url,
      audit: auditResult,
    });

  } catch (error) {
    console.error('Audit error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'An unexpected error occurred' },
      { status: 500 }
    );
  }
}
