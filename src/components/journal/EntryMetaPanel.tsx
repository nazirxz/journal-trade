"use client";

import { Tag, Link2 } from "lucide-react";
import { MoodSelector } from "./MoodSelector";
import { cn } from "@/lib/utils";
import type { TradingSession, Holding, Tag as TagType, Mood } from "@/types/database";

interface EntryMetaPanelProps {
  tradingDate: string;
  setTradingDate: (v: string) => void;
  sessionId: string;
  setSessionId: (v: string) => void;
  mood: Mood | null;
  setMood: (m: Mood) => void;
  sessions: TradingSession[];
  holdings: Holding[];
  allTags: TagType[];
  selectedTags: string[];
  setSelectedTags: (fn: (prev: string[]) => string[]) => void;
  selectedHoldings: string[];
  setSelectedHoldings: (fn: (prev: string[]) => string[]) => void;
  newTagInput: string;
  setNewTagInput: (v: string) => void;
  onAddTag: () => void;
}

const inputClass =
  "w-full px-3 py-2 text-sm rounded-lg border border-border bg-background text-foreground outline-none focus:border-foreground/40 transition-colors";

export function EntryMetaPanel(props: EntryMetaPanelProps) {
  const {
    tradingDate, setTradingDate, sessionId, setSessionId, mood, setMood,
    sessions, holdings, allTags, selectedTags, setSelectedTags,
    selectedHoldings, setSelectedHoldings, newTagInput, setNewTagInput, onAddTag,
  } = props;

  return (
    <div className="space-y-6">
      <div>
        <label className="text-xs font-medium block mb-1.5 text-muted-foreground">
          Tanggal Trading
        </label>
        <input
          type="date"
          value={tradingDate}
          onChange={(e) => setTradingDate(e.target.value)}
          className={inputClass}
        />
      </div>

      {sessions.length > 0 && (
        <div>
          <label className="text-xs font-medium block mb-1.5 text-muted-foreground">
            Sesi Trading
          </label>
          <select
            value={sessionId}
            onChange={(e) => setSessionId(e.target.value)}
            className={inputClass}
          >
            <option value="">Pilih sesi...</option>
            {sessions.map((s) => (
              <option key={s.id} value={s.id}>{s.label}</option>
            ))}
          </select>
        </div>
      )}

      <MoodSelector value={mood} onChange={setMood} />

      <div>
        <label className="text-xs font-medium flex items-center gap-1 mb-2 text-muted-foreground">
          <Tag size={11} /> Tags
        </label>
        <div className="flex gap-1.5 mb-2">
          <input
            type="text"
            value={newTagInput}
            onChange={(e) => setNewTagInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), onAddTag())}
            placeholder="Tambah tag..."
            className="flex-1 px-2.5 py-1.5 text-xs rounded-lg border border-border bg-background text-foreground outline-none focus:border-foreground/40 transition-colors"
          />
          <button
            onClick={onAddTag}
            className="px-2.5 py-1.5 text-xs rounded-lg bg-muted text-muted-foreground hover:text-foreground transition-colors"
          >
            +
          </button>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {allTags.map((t) => {
            const active = selectedTags.includes(t.id);
            return (
              <button
                key={t.id}
                onClick={() =>
                  setSelectedTags((prev) =>
                    prev.includes(t.id) ? prev.filter((id) => id !== t.id) : [...prev, t.id]
                  )
                }
                className={cn(
                  "px-2 py-0.5 rounded-md text-xs transition-colors",
                  active
                    ? "bg-foreground text-background"
                    : "bg-muted text-muted-foreground hover:text-foreground"
                )}
              >
                #{t.name}
              </button>
            );
          })}
        </div>
      </div>

      {holdings.length > 0 && (
        <div>
          <label className="text-xs font-medium flex items-center gap-1 mb-2 text-muted-foreground">
            <Link2 size={11} /> Holdings Terkait
          </label>
          <div className="space-y-1">
            {holdings.map((h) => {
              const active = selectedHoldings.includes(h.id);
              return (
                <button
                  key={h.id}
                  onClick={() =>
                    setSelectedHoldings((prev) =>
                      prev.includes(h.id) ? prev.filter((id) => id !== h.id) : [...prev, h.id]
                    )
                  }
                  className={cn(
                    "flex items-center gap-2 w-full px-2.5 py-2 rounded-lg text-xs transition-colors",
                    active
                      ? "bg-muted text-foreground"
                      : "text-muted-foreground hover:bg-surface"
                  )}
                >
                  <span className="font-semibold">{h.ticker}</span>
                  <span className="truncate">{h.name}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
