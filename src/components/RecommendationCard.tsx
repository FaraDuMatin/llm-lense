"use client";

import { useState } from "react";
import { AuditResult } from "@/types/audit";
import { AreaBadge } from "./AreaBadge";
import { PriorityBadge } from "./PriorityBadge";

export function RecommendationCard({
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
