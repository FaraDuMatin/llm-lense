"use client";

import { useState } from "react";
import { AuditResponse } from "@/types/audit";
import { LoadingState } from "@/components/LoadingState";
import { ResultsDashboard } from "@/components/ResultsDashboard";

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
