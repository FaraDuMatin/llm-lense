"use client";

import { useState } from "react";
import { AuditResponse, AuditResult } from "@/types/audit";
import Image from "next/image";

// Score Gauge Component
function ScoreGauge({ score }: { score: number }) {
  const getScoreColor = (score: number) => {
    if (score >= 80) return "#00e5ff";
    if (score >= 60) return "#22c55e";
    if (score >= 40) return "#eab308";
    return "#ef4444";
  };

  const color = getScoreColor(score);
  const circumference = 2 * Math.PI * 45;
  const strokeDashoffset = circumference - (score / 100) * circumference;

  return (
    <div className="relative w-40 h-40 pulse-glow rounded-full">
      <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
        <circle
          cx="50"
          cy="50"
          r="45"
          stroke="#1f1f1f"
          strokeWidth="8"
          fill="none"
        />
        <circle
          cx="50"
          cy="50"
          r="45"
          stroke={color}
          strokeWidth="8"
          fill="none"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          style={{ transition: "stroke-dashoffset 1s ease-out" }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-4xl font-bold" style={{ color }}>
          {score}
        </span>
        <span className="text-sm text-[#888888]">AI Score</span>
      </div>
    </div>
  );
}

// Priority Badge Component
function PriorityBadge({ priority }: { priority: "High" | "Medium" }) {
  const styles = {
    High: "bg-red-500/20 text-red-400 border-red-500/30",
    Medium: "bg-yellow-500/20 text-yellow-400 border-yellow-500/30",
  };

  return (
    <span
      className={`px-2 py-1 text-xs font-medium rounded border ${styles[priority]}`}
    >
      {priority}
    </span>
  );
}

// Area Badge Component
function AreaBadge({ area }: { area: string }) {
  const styles: Record<string, string> = {
    "Technical Schema": "bg-purple-500/20 text-purple-400 border-purple-500/30",
    "On-Page Text": "bg-blue-500/20 text-blue-400 border-blue-500/30",
    "Local Authority": "bg-green-500/20 text-green-400 border-green-500/30",
  };

  return (
    <span
      className={`px-2 py-1 text-xs font-medium rounded border ${styles[area] || "bg-gray-500/20 text-gray-400 border-gray-500/30"}`}
    >
      {area}
    </span>
  );
}

// Recommendation Card Component
function RecommendationCard({
  recommendation,
}: {
  recommendation: AuditResult["llmo_recommendations"][0];
}) {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <div className="bg-[#0a0a0a] border border-[#1f1f1f] rounded-xl p-6 hover:bg-zinc-900/50 transition-all">
      <div className="flex items-start justify-between gap-4 mb-4">
        <div className="flex gap-2 flex-wrap">
          <AreaBadge area={recommendation.area} />
          <PriorityBadge priority={recommendation.priority} />
        </div>
      </div>

      <h3 className="text-lg font-semibold text-white mb-2">
        {recommendation.issue}
      </h3>

      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="text-[#00e5ff] text-sm hover:underline flex items-center gap-1"
      >
        {isExpanded ? "Hide" : "Show"} Fix
        <svg
          className={`w-4 h-4 transition-transform ${isExpanded ? "rotate-180" : ""}`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M19 9l-7 7-7-7"
          />
        </svg>
      </button>

      {isExpanded && (
        <div className="mt-4 space-y-4">
          <div>
            <h4 className="text-sm font-medium text-[#888888] mb-2">
              Recommended Fix
            </h4>
            <div className="code-block text-green-400 whitespace-pre-wrap">
              {recommendation.fix}
            </div>
          </div>
          <div>
            <h4 className="text-sm font-medium text-[#888888] mb-2">Impact</h4>
            <p className="text-sm text-white/80">{recommendation.impact}</p>
          </div>
        </div>
      )}
    </div>
  );
}

// Code Preview Component
function CodePreview({ title, code }: { title: string; code: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-[#0a0a0a] border border-[#1f1f1f] rounded-xl overflow-hidden">
      <div className="flex items-center justify-between px-4 py-3 border-b border-[#1f1f1f]">
        <h3 className="text-sm font-medium text-white">{title}</h3>
        <button
          onClick={handleCopy}
          className="text-xs text-[#888888] hover:text-white transition-colors flex items-center gap-1"
        >
          {copied ? (
            <>
              <svg
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M5 13l4 4L19 7"
                />
              </svg>
              Copied!
            </>
          ) : (
            <>
              <svg
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"
                />
              </svg>
              Copy
            </>
          )}
        </button>
      </div>
      <pre className="p-4 text-sm text-[#00e5ff] overflow-x-auto font-mono whitespace-pre-wrap break-all">
        {code}
      </pre>
    </div>
  );
}

// Loading State Component
function LoadingState() {
  return (
    <div className="max-w-4xl mx-auto px-6 py-24">
      <div className="text-center mb-12">
        <div className="inline-flex items-center gap-3 px-4 py-2 bg-[#0a0a0a] border border-[#1f1f1f] rounded-full mb-6">
          <div className="w-2 h-2 bg-[#00e5ff] rounded-full animate-pulse" />
          <span className="text-sm text-[#888888]">
            Analyzing Semantic Footprint...
          </span>
        </div>
      </div>

      <div className="space-y-6">
        <div className="h-40 w-40 mx-auto rounded-full shimmer" />
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-32 rounded-xl shimmer" />
          ))}
        </div>
      </div>
    </div>
  );
}

// Results Dashboard Component
function ResultsDashboard({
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

// Main Page Component
export default function Home() {
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AuditResponse | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const response = await fetch("/api/audit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to analyze website");
      }

      setResult(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "An unexpected error occurred",
      );
    } finally {
      setLoading(false);
    }
  };

  // Show results if we have them
  if (result) {
    return <ResultsDashboard result={result.audit} url={result.url} />;
  }

  // Show loading state
  if (loading) {
    return <LoadingState />;
  }

  // Show input form
  return (
    <main className="min-h-screen flex flex-col">
      {/* Hero Section */}
      <div className="flex-1 flex flex-col items-center justify-center px-6 py-24">
        <div className="max-w-2xl mx-auto text-center">
          {/* Badge */}
          {/* <div className="inline-flex items-center gap-2 px-4 py-2 bg-[#0a0a0a] border border-[#1f1f1f] rounded-full mb-8">
            <span className="w-2 h-2 bg-[#00e5ff] rounded-full" />
            <span className="text-sm text-[#888888]">LLM Optimization Audit Tool</span>
          </div> */}

          {/* Title */}
          <h1 className="text-5xl md:text-6xl font-bold tracking-tighter gradient-text mb-6 flex items-center justify-center gap-4">
            LLM Lens
          </h1>

          {/* Subtitle */}
          <p className="text-lg text-[#888888] mb-12 max-w-lg mx-auto">
            Discover how AI models see your website. Get actionable
            recommendations to boost your visibility in LLM-powered search and
            RAG systems.
          </p>

          {/* Input Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="relative">
              <input
                type="url"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://your-website.com"
                required
                className="w-full px-6 py-4 bg-black border border-[#1f1f1f] rounded-xl text-white placeholder-[#888888] focus:border-[#00e5ff] focus:ring-1 focus:ring-[#00e5ff] transition-all outline-none text-lg"
              />
              <div className="absolute right-2 top-1/2 -translate-y-1/2">
                <button
                  type="submit"
                  disabled={!url}
                  className="px-6 py-2 bg-white text-black rounded-md hover:bg-zinc-200 transition-all disabled:opacity-50 disabled:cursor-not-allowed font-medium"
                >
                  Analyze
                </button>
              </div>
            </div>

            {error && (
              <div className="p-4 bg-red-500/10 border border-red-500/30 rounded-xl">
                <p className="text-red-400 text-sm">{error}</p>
              </div>
            )}
          </form>

          {/* Features */}
          <div className="grid sm:grid-cols-3 gap-6 mt-16">
            {[
              {
                title: "Entity Clarity",
                desc: "Verify AI can identify your business",
              },
              {
                title: "Schema Health",
                desc: "Check structured data for agents",
              },
              { title: "Semantic Density", desc: "Optimize for vector search" },
            ].map((feature, i) => (
              <div
                key={i}
                className="p-6 bg-[#0a0a0a] border border-[#1f1f1f] rounded-xl"
              >
                <h3 className="text-white font-semibold mb-2">
                  {feature.title}
                </h3>
                <p className="text-sm text-[#888888]">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="border-t border-[#1f1f1f] py-8">
        <div className="max-w-6xl mx-auto px-6 text-center">
          <p className="text-sm text-[#888888]">
            Powered by Firecrawl + Gemini AI
          </p>
        </div>
      </footer>
    </main>
  );
}
