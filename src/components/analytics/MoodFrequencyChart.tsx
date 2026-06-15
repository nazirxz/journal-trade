import { MOOD_EMOJI, MOOD_LABEL } from "@/lib/utils";
import type { Mood } from "@/types/database";

interface MoodFrequencyChartProps {
  data: { mood: number; count: number }[];
}

export function MoodFrequencyChart({ data }: MoodFrequencyChartProps) {
  const max = Math.max(...data.map((d) => d.count), 1);

  return (
    <div className="space-y-2">
      {([1, 2, 3, 4, 5] as Mood[]).map((mood) => {
        const item = data.find((d) => d.mood === mood);
        const count = item?.count || 0;
        const pct = (count / max) * 100;
        return (
          <div key={mood} className="flex items-center gap-3">
            <span className="w-6 text-center text-base">{MOOD_EMOJI[mood]}</span>
            <div className="flex-1 h-6 rounded-full overflow-hidden" style={{ background: "var(--muted)" }}>
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{
                  width: `${pct}%`,
                  background: mood >= 4 ? "#22c55e" : mood === 3 ? "#f59e0b" : "#ef4444",
                  minWidth: count > 0 ? "1rem" : 0,
                }}
              />
            </div>
            <span className="w-4 text-right text-xs font-medium" style={{ color: "var(--muted-foreground)" }}>
              {count}
            </span>
          </div>
        );
      })}
      <div className="flex gap-3 pt-1 text-xs" style={{ color: "var(--muted-foreground)" }}>
        <span>😰 {MOOD_LABEL[1]}</span>
        <span className="ml-auto">🤩 {MOOD_LABEL[5]}</span>
      </div>
    </div>
  );
}
