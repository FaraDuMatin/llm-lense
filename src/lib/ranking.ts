import { GroundedBusiness } from "@/types/audit";

function normalizeDomain(url: string) {
  return new URL(url).hostname.replace(/^www\./, "").toLowerCase();
}

export function computeRank(params: {
  url: string;
  businessName?: string;
  list: GroundedBusiness[];
}): number {
  const domain = normalizeDomain(params.url);
  const normalizedName = params.businessName?.trim().toLowerCase();

  const index = params.list.findIndex((item) => {
    const itemUrl = item.website_url?.toLowerCase() || "";
    const itemName = item.name.toLowerCase();

    const domainMatch = itemUrl.includes(domain);
    const nameMatch = normalizedName
      ? itemName.includes(normalizedName)
      : false;

    return domainMatch || nameMatch;
  });

  return index === -1 ? 51 : index + 1;
}
