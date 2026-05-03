import Firecrawl from '@mendable/firecrawl-js';

const MAX_MARKDOWN_LENGTH = 50000;

export async function scrapeWebsite(url: string, apiKey: string) {
  try {
    const firecrawl = new Firecrawl({ apiKey });
    const scrapeResult = await firecrawl.scrape(url, {
      formats: ['markdown'],
    }) as any;

    const markdown = scrapeResult?.markdown || scrapeResult?.data?.markdown;
    const metadata = scrapeResult?.metadata || scrapeResult?.data?.metadata || {};

    if (!markdown) {
      throw new Error(
        `Failed to scrape the website: ${scrapeResult?.error || 'No markdown content returned'}`
      );
    }

    return {
      markdown,
      sanitizedMarkdown: markdown.slice(0, MAX_MARKDOWN_LENGTH),
      metadata,
    };
  } catch (error: any) {
    throw new Error(`Firecrawl API Error: ${error?.message || error}`);
  }
}
