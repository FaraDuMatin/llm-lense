import { AuditResponse } from "@/types/audit";
import { RecommendationCard } from "./RecommendationCard";
import { CodePreview } from "./CodePreview";

export function ResultsDashboard({
  response,
}: {
  response: AuditResponse;
}) {
  const { audit, url, metadata } = response;
  const rank = audit.audit_summary.rank;
  
  return (
    <div className="max-w-6xl mx-auto px-6 py-12">
      {/* Header */}
      <div className="text-center mb-16">
        <h2 className="text-3xl font-bold tracking-tighter gradient-text mb-4">
          LLMO Audit Complete
        </h2>
        <p className="text-[#888888] mb-2">{url}</p>
        {metadata?.optimizationQuery && (
          <p className="text-sm text-[#00e5ff]">
            Intent Query: <span className="font-semibold text-white">{metadata.optimizationQuery}</span>
          </p>
        )}
      </div>

      {/* Summary Section */}
      <div className="grid md:grid-cols-3 gap-8 mb-16">
        {/* Score/Rank */}
        <div className="flex flex-col items-center justify-center bg-[#0a0a0a] border border-[#1f1f1f] rounded-xl p-8 text-center">
          <div className="w-40 h-40 flex flex-col items-center justify-center rounded-full border-8 border-[#1f1f1f] relative">
            <span className="text-5xl font-bold text-[#00e5ff]">
              {rank === 51 ? "N/A" : rank}
            </span>
          </div>
          <p className="mt-4 font-medium text-white">
            {rank === 51 ? "Not Found in Top 50" : `Ranked #${rank} for Intent`}
          </p>
          <p className="mt-1 text-sm text-[#888888]">Grounded AI Rank</p>
        </div>

        {/* Business Info */}
        <div className="md:col-span-2 bg-[#0a0a0a] border border-[#1f1f1f] rounded-xl p-8">
          <h3 className="text-xl font-semibold text-white mb-6">
            Business Profile
          </h3>
          <div className="grid sm:grid-cols-2 gap-6">
            <div>
              <p className="text-sm text-[#888888] mb-1">Business Name</p>
              <p className="text-lg text-white">
                {audit.audit_summary.business_name}
              </p>
            </div>
            <div>
              <p className="text-sm text-[#888888] mb-1">Entity Type</p>
              <p className="text-lg text-white">
                {audit.audit_summary.entity_type}
              </p>
            </div>
            <div className="sm:col-span-2">
              <p className="text-sm text-[#888888] mb-1">Verified Locations</p>
              <div className="flex flex-wrap gap-2 mt-2">
                {audit.audit_summary.verified_locations.length > 0 ? (
                  audit.audit_summary.verified_locations.map((loc, i) => (
                    <span
                      key={i}
                      className="px-3 py-1 bg-[#1f1f1f] rounded-full text-sm text-white"
                    >
                      {loc}
                    </span>
                  ))
                ) : (
                  <span className="text-[#888888]">
                    No verified physical locations
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Divider */}
      <div className="divider mb-16" />

      {/* Recommendations */}
      <div className="mb-16">
        <h3 className="text-2xl font-bold tracking-tighter gradient-text mb-8">
          Recommendations
        </h3>
        <div className="grid gap-6">
          {audit.llmo_recommendations.map((rec, i) => (
            <RecommendationCard key={i} recommendation={rec} />
          ))}
        </div>
      </div>

      {/* Divider */}
      <div className="divider mb-16" />

      {/* Implementation Code */}
      <div>
        <h3 className="text-2xl font-bold tracking-tighter gradient-text mb-8">
          Implementation Code
        </h3>
        <div className="grid gap-6">
          <CodePreview
            title="Recommended JSON-LD Schema"
            code={audit.implementation_code.recommended_json_ld}
          />
          <CodePreview
            title="Optimized H1 Tag"
            code={audit.implementation_code.optimized_h1}
          />
          <CodePreview
            title="AI-Friendly Meta Description"
            code={audit.implementation_code.ai_friendly_description}
          />
        </div>
      </div>

      {/* New Audit Button */}
      <div className="text-center mt-16">
        <button
          onClick={() => window.location.reload()}
          className="px-8 py-3 bg-transparent border border-[#1f1f1f] text-white rounded-md hover:bg-[#111111] transition-all"
        >
          Start New Audit
        </button>
      </div>
    </div>
  );
}
