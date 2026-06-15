"use client";

import { MOOD_EMOJI, MOOD_LABEL } from "@/lib/utils";
import type { Mood } from "@/types/database";

interface MoodSelectorProps {
  value: Mood | null;
  onChange: (mood: Mood) => void;
}

export function MoodSelector({ value, onChange }: MoodSelectorProps) {
  return (
    <div>
      <p className="text-xs font-medium mb-2" style={{ color: "var(--muted-foreground)" }}>
        Mood Trading
      </p>
      <div className="flex gap-2">
        {([1, 2, 3, 4, 5] as Mood[]).map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => onChange(m)}
            title={MOOD_LABEL[m]}
            className="flex flex-col items-center gap-1 p-2 rounded-lg transition-all"
            style={{
              background: value === m ? "var(--muted)" : "transparent",
              border: `2px solid ${value === m ? "var(--primary)" : "var(--border)"}`,
            }}
          >
            <span className="text-xl">{MOOD_EMOJI[m]}</span>
            <span className="text-[9px]" style={{ color: "var(--muted-foreground)" }}>
              {m}
            </span>
          </button>
        ))}
      </div>
      {value && (
        <p className="text-xs mt-1.5" style={{ color: "var(--muted-foreground)" }}>
          {MOOD_EMOJI[value]} {MOOD_LABEL[value]}
        </p>
      )}
    </div>
  );
}
