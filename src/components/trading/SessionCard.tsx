"use client";

import { Pencil, Trash2 } from "lucide-react";
import { formatTime } from "@/lib/utils";
import type { TradingSession } from "@/types/database";

interface SessionCardProps {
  session: TradingSession;
  onEdit: (session: TradingSession) => void;
  onDelete: (id: string) => void;
}

export function SessionCard({ session, onEdit, onDelete }: SessionCardProps) {
  return (
    <div className="group flex items-center gap-3 rounded-lg border border-border p-4 transition-colors hover:bg-surface">
      <span
        className="w-2.5 h-2.5 rounded-full shrink-0"
        style={{ background: session.color }}
      />

      <div className="flex-1 min-w-0">
        <p className="font-medium text-sm text-foreground">{session.label}</p>
        <p className="text-xs mt-0.5 text-muted-foreground">
          {formatTime(session.start_time)} – {formatTime(session.end_time)}
        </p>
      </div>

      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
        <button
          onClick={() => onEdit(session)}
          className="w-8 h-8 rounded-md flex items-center justify-center text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
        >
          <Pencil size={13} />
        </button>
        <button
          onClick={() => onDelete(session.id)}
          className="w-8 h-8 rounded-md flex items-center justify-center text-muted-foreground hover:bg-muted hover:text-red-600 dark:hover:text-red-400 transition-colors"
        >
          <Trash2 size={13} />
        </button>
      </div>
    </div>
  );
}
