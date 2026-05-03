"use client";

import { useState } from "react";
import { AuditResponse, ScrapePayload } from "@/types/audit";
import { runAudit } from "@/lib/auditApi";

type MetadataFormProps = {
	url: string;
	scrape: ScrapePayload | null;
	preScrapeLoading: boolean;
	preScrapeError: string | null;
	onLoadingChange: (loading: boolean) => void;
	onComplete: (result: AuditResponse) => void;
};

export function MetadataForm({
	url,
	scrape,
	preScrapeLoading,
	preScrapeError,
	onLoadingChange,
	onComplete,
}: MetadataFormProps) {
	const [optimizationQuery, setOptimizationQuery] = useState("");
	const [businessName, setBusinessName] = useState("");
	const [location, setLocation] = useState("");
	const [error, setError] = useState<string | null>(null);

	const [isAuditing, setIsAuditing] = useState(false);

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		setError(null);
		setIsAuditing(true);

		try {
			const result = await runAudit({
				url,
				optimizationQuery,
				businessName,
				location,
				scrape,
			});

			onComplete(result);
		} catch (err) {
			setError(
				err instanceof Error ? err.message : "An unexpected error occurred",
			);
		} finally {
			setIsAuditing(false);
		}
	};

	return (
		<div className="space-y-6 text-left">
			<div className="text-center">
				<h2 className="text-2xl font-bold tracking-tighter gradient-text mb-2">
					Add Context For Grounded Ranking
				</h2>
				<p className="text-sm text-[#888888]">
					We are scanning your site in the background while you fill this out.
				</p>
				<p className="text-xs text-[#888888] mt-3">{url}</p>
			</div>

			<form onSubmit={handleSubmit} className="space-y-4">
				<div>
					<label className="block text-sm text-[#888888] mb-2">
						Optimization Query
					</label>
					<input
						type="text"
						value={optimizationQuery}
						onChange={(e) => setOptimizationQuery(e.target.value)}
						placeholder='"Best cookies in Ottawa"'
						required
						className="w-full px-4 py-3 bg-black border border-[#1f1f1f] rounded-lg text-white placeholder-[#888888] focus:border-[#00e5ff] focus:ring-1 focus:ring-[#00e5ff] transition-all outline-none"
					/>
					<p className="text-xs text-[#888888] mt-2">
						The exact question you want to rank for.
					</p>
				</div>

				<div>
					<label className="block text-sm text-[#888888] mb-2">
						Business Name (optional)
					</label>
					<input
						type="text"
						value={businessName}
						onChange={(e) => setBusinessName(e.target.value)}
						placeholder="Your business name"
						className="w-full px-4 py-3 bg-black border border-[#1f1f1f] rounded-lg text-white placeholder-[#888888] focus:border-[#00e5ff] focus:ring-1 focus:ring-[#00e5ff] transition-all outline-none"
					/>
				</div>

				<div>
					<label className="block text-sm text-[#888888] mb-2">
						Location (optional)
					</label>
					<input
						type="text"
						value={location}
						onChange={(e) => setLocation(e.target.value)}
						placeholder="City, region, or country"
						className="w-full px-4 py-3 bg-black border border-[#1f1f1f] rounded-lg text-white placeholder-[#888888] focus:border-[#00e5ff] focus:ring-1 focus:ring-[#00e5ff] transition-all outline-none"
					/>
				</div>

				{error && (
					<div className="p-4 bg-red-500/10 border border-red-500/30 rounded-xl">
						<p className="text-red-400 text-sm">{error}</p>
					</div>
				)}

				<div className="flex items-center justify-between">
					<div className="text-xs text-[#888888]">
						{preScrapeLoading && "Preparing site scan..."}
						{!preScrapeLoading && scrape && "Site scan ready."}
						{!preScrapeLoading && preScrapeError &&
							<span className="text-red-400">{preScrapeError}</span>}
					</div>
					<button
						type="submit"
						disabled={!optimizationQuery || isAuditing}
						className="px-6 py-2 bg-white text-black rounded-md hover:bg-zinc-200 transition-all disabled:opacity-50 disabled:cursor-not-allowed font-medium"
					>
						{isAuditing ? "Auditing..." : "Run Audit"}
					</button>
				</div>
			</form>
		</div>
	);
}
