import { AuditResult } from "@/types/audit";
import { ScoreGauge } from "./ScoreGauge";
import { RecommendationCard } from "./RecommendationCard";
import { CodePreview } from "./CodePreview";

export function ResultsDashboard({
  result,
  url,
}: {
  result: AuditResult;
  url: string;
}) {
  return (
    <div className="max-w-6xl mx-auto px-6 py-12">
      {/* Header */}
      <div className="text-center mb-16">
        <h2 className="text-3xl font-bold tracking-tighter gradient-text mb-4">
          LLMO Audit Complete
        </h2>
        <p className="text-[#888888]">{url}</p>
      </div>

      {/* Summary Section */}
      <div className="grid md:grid-cols-3 gap-8 mb-16">
        {/* Score */}
        <div className="flex flex-col items-center justify-center bg-[#0a0a0a] border border-[#1f1f1f] rounded-xl p-8">
          <ScoreGauge score={result.audit_summary.visibility_score} />
          <p className="mt-4 text-sm text-[#888888]">AI Visibility Score</p>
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
                {result.audit_summary.business_name}
              </p>
            </div>
            <div>
              <p className="text-sm text-[#888888] mb-1">Entity Type</p>
              <p className="text-lg text-white">
                {result.audit_summary.entity_type}
              </p>
            </div>
            <div className="sm:col-span-2">
              <p className="text-sm text-[#888888] mb-1">Verified Locations</p>
              <div className="flex flex-wrap gap-2 mt-2">
                {result.audit_summary.verified_locations.length > 0 ? (
                  result.audit_summary.verified_locations.map((loc, i) => (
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
          {result.llmo_recommendations.map((rec, i) => (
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
            code={result.implementation_code.recommended_json_ld}
          />
          <CodePreview
            title="Optimized H1 Tag"
            code={result.implementation_code.optimized_h1}
          />
          <CodePreview
            title="AI-Friendly Meta Description"
            code={result.implementation_code.ai_friendly_description}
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
