import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenAI } from '@google/genai';
import { fetchGroundedList } from '@/lib/grounding';
import { computeRank } from '@/lib/ranking';
import { buildAuditPrompt } from '@/lib/audit-prompt';
import { scrapeWebsite } from '@/lib/scrape';

const MAX_MARKDOWN_LENGTH = 50000;

export async function POST(request: NextRequest) {
  try {
    const { url, scrape, mode, optimizationQuery, businessName, location } = await request.json();

    if (!url) {
      return NextResponse.json({ error: 'URL is required' }, { status: 400 });
    }

    // Validate URL format
    try {
      new URL(url);
    } catch {
      return NextResponse.json({ error: 'Invalid URL format' }, { status: 400 });
    }

    if (mode === 'prescrape') {
      if (!process.env.FIRECRAWL_API_KEY) {
        return NextResponse.json(
          { error: 'FIRECRAWL_API_KEY is not configured' },
          { status: 500 }
        );
      }

      const scrapeResult = await scrapeWebsite(url, process.env.FIRECRAWL_API_KEY);

      return NextResponse.json({
        success: true,
        url,
        scrape: {
          markdown: scrapeResult.sanitizedMarkdown,
          metadata: scrapeResult.metadata,
        },
      });
    }

    let markdown = '';
    let metadata: Record<string, unknown> = {};
    let sanitizedMarkdown = '';

    if (scrape && typeof scrape.markdown === 'string') {
      markdown = scrape.markdown;
      metadata = typeof scrape.metadata === 'object' && scrape.metadata
        ? scrape.metadata
        : {};
      sanitizedMarkdown = markdown.slice(0, MAX_MARKDOWN_LENGTH);
    } else {
      if (!process.env.FIRECRAWL_API_KEY) {
        return NextResponse.json(
          { error: 'FIRECRAWL_API_KEY is not configured' },
          { status: 500 }
        );
      }

      // Step 1: Scrape the website using Firecrawl
      const scrapeResult = await scrapeWebsite(url, process.env.FIRECRAWL_API_KEY);

      markdown = scrapeResult.markdown;
      metadata = scrapeResult.metadata;
      sanitizedMarkdown = scrapeResult.sanitizedMarkdown;
    }

    if (!process.env.GOOGLE_API_KEY) {
      return NextResponse.json(
        { error: 'GOOGLE_API_KEY is not configured' },
        { status: 500 }
      );
    }

    if (!optimizationQuery || typeof optimizationQuery !== 'string') {
      return NextResponse.json(
        { error: 'optimizationQuery is required' },
        { status: 400 }
      );
    }

    const top50List = await fetchGroundedList({
      apiKey: process.env.GOOGLE_API_KEY,
      optimizationQuery,
      location: typeof location === 'string' ? location : undefined,
    });

    const rank = computeRank({
      url,
      businessName: typeof businessName === 'string' ? businessName : undefined,
      list: top50List,
    });

    // Step 2: Send to Gemini for LLMO analysis
    const ai = new GoogleGenAI({ apiKey: process.env.GOOGLE_API_KEY });

    const prompt = buildAuditPrompt({
      markdown: sanitizedMarkdown,
      metadata,
      optimizationQuery,
      businessName: typeof businessName === 'string' ? businessName : undefined,
      location: typeof location === 'string' ? location : undefined,
      top50List,
      rank,
    });

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    const text = response.text ?? '';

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

    // Tighten API response: Ensure deterministic rank is embedded
    if (auditResult && auditResult.audit_summary) {
      auditResult.audit_summary.rank = rank;
      // Risk check: the “not found” path returns only recommendations (no score)
      if (rank === 51) {
        delete auditResult.audit_summary.visibility_score;
      }
    }

    return NextResponse.json({
      success: true,
      url,
      audit: auditResult,
      grounding: {
        top50List,
        rank,
      },
      metadata: {
        optimizationQuery,
        businessName,
        location,
      }
    });

  } catch (error) {
    console.error('Audit error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'An unexpected error occurred' },
      { status: 500 }
    );
  }
}
