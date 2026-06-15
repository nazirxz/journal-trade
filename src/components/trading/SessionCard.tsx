"use client";

import { Pencil, Trash2, Clock } from "lucide-react";
import { formatTime } from "@/lib/utils";
import type { TradingSession } from "@/types/database";

interface SessionCardProps {
  session: TradingSession;
  onEdit: (session: TradingSession) => void;
  onDelete: (id: string) => void;
}

export function SessionCard({ session, onEdit, onDelete }: SessionCardProps) {
  return (
    <div
      className="flex items-center gap-4 rounded-xl border p-4 transition-shadow hover:shadow-sm"
      style={{ borderColor: "var(--border)", borderLeftWidth: 4, borderLeftColor: session.color, background: "var(--background)" }}
    >
      <div
        className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0"
        style={{ background: `${session.color}20` }}
      >
        <Clock size={18} style={{ color: session.color }} />
      </div>

      <div className="flex-1 min-w-0">
        <p className="font-semibold text-sm" style={{ color: "var(--foreground)" }}>
          {session.label}
        </p>
        <p className="text-xs mt-0.5" style={{ color: "var(--muted-foreground)" }}>
          {formatTime(session.start_time)} – {formatTime(session.end_time)}
        </p>
      </div>

      <div className="flex items-center gap-1">
        <button
          onClick={() => onEdit(session)}
          className="w-8 h-8 rounded-lg flex items-center justify-center transition-colors hover:opacity-70"
          style={{ background: "var(--muted)", color: "var(--muted-foreground)" }}
        >
          <Pencil size={13} />
        </button>
        <button
          onClick={() => onDelete(session.id)}
          className="w-8 h-8 rounded-lg flex items-center justify-center transition-colors hover:opacity-70"
          style={{ background: "#fee2e2", color: "#b91c1c" }}
        >
          <Trash2 size={13} />
        </button>
      </div>
    </div>
  );
}
