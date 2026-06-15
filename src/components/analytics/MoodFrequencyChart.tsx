import { MOOD_EMOJI, MOOD_LABEL } from "@/lib/utils";
import type { Mood } from "@/types/database";

interface MoodFrequencyChartProps {
  data: { mood: number; count: number }[];
}

export function MoodFrequencyChart({ data }: MoodFrequencyChartProps) {
  const max = Math.max(...data.map((d) => d.count), 1);

  return (
    <div className="space-y-2.5">
      {([1, 2, 3, 4, 5] as Mood[]).map((mood) => {
        const item = data.find((d) => d.mood === mood);
        const count = item?.count || 0;
        const pct = (count / max) * 100;
        return (
          <div key={mood} className="flex items-center gap-3">
            <span className="w-5 text-center text-sm">{MOOD_EMOJI[mood]}</span>
            <div className="flex-1 h-2 rounded-full overflow-hidden bg-muted">
              <div
                className="h-full rounded-full bg-foreground/80 transition-all duration-500"
                style={{ width: `${pct}%`, minWidth: count > 0 ? "0.5rem" : 0 }}
              />
            </div>
            <span className="w-4 text-right text-xs font-medium text-muted-foreground tabular-nums">
              {count}
            </span>
          </div>
        );
      })}
      <div className="flex gap-3 pt-1 text-xs text-muted-foreground">
        <span>😰 {MOOD_LABEL[1]}</span>
        <span className="ml-auto">🤩 {MOOD_LABEL[5]}</span>
      </div>
    </div>
  );
}
