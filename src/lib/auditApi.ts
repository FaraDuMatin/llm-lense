import { AuditResponse, ScrapePayload } from "@/types/audit";

type JsonResponse = {
  error?: string;
};

export async function preScrapeUrl(url: string): Promise<ScrapePayload> {
  const response = await fetch("/api/audit", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ url, mode: "prescrape" }),
  });

  const data = (await response.json()) as JsonResponse & {
    scrape?: ScrapePayload;
  };

  if (!response.ok) {
    throw new Error(data.error || "Failed to pre-scrape website");
  }

  if (!data.scrape) {
    throw new Error("Pre-scrape response was missing data");
  }

  return data.scrape;
}

export async function runAudit(payload: {
  url: string;
  optimizationQuery: string;
  businessName?: string;
  location?: string;
  scrape: ScrapePayload | null;
}): Promise<AuditResponse> {
  const response = await fetch("/api/audit", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  const data = (await response.json()) as JsonResponse & AuditResponse;

  if (!response.ok) {
    throw new Error(data.error || "Failed to analyze website");
  }

  return data;
}
