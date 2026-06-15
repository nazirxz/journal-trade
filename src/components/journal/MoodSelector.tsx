"use client";

import { MOOD_EMOJI, MOOD_LABEL } from "@/lib/utils";
import type { Mood } from "@/types/database";
import { cn } from "@/lib/utils";

interface MoodSelectorProps {
  value: Mood | null;
  onChange: (mood: Mood) => void;
}

export function MoodSelector({ value, onChange }: MoodSelectorProps) {
  return (
    <div>
      <p className="text-xs font-medium mb-2 text-muted-foreground">
        Mood Trading
      </p>
      <div className="flex gap-1.5">
        {([1, 2, 3, 4, 5] as Mood[]).map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => onChange(m)}
            title={MOOD_LABEL[m]}
            className={cn(
              "flex-1 flex items-center justify-center py-2 rounded-md text-base transition-colors",
              value === m
                ? "bg-muted ring-1 ring-foreground/20"
                : "hover:bg-surface"
            )}
          >
            <span>{MOOD_EMOJI[m]}</span>
          </button>
        ))}
      </div>
      {value && (
        <p className="text-xs mt-2 text-muted-foreground">
          {MOOD_EMOJI[value]} {MOOD_LABEL[value]}
        </p>
      )}
    </div>
  );
}
