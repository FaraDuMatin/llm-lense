export function PriorityBadge({ priority }: { priority: "High" | "Medium" }) {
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
