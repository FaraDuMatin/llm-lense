export function AreaBadge({ area }: { area: string }) {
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
