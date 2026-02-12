export function LoadingState() {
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
