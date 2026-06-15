import { Clock } from "lucide-react";

export function ReadingTimeBadge({ minutes }: { minutes: number | null }) {
  if (!minutes) return null;
  return (
    <span className="inline-flex items-center gap-1 text-xs" style={{ color: "var(--muted-foreground)" }}>
      <Clock size={11} />
      {minutes} mnt baca
    </span>
  );
}
