import type { TradingSession } from "@/types/database";
import { formatTime } from "@/lib/utils";

interface SessionTimelineProps {
  sessions: TradingSession[];
}

export function SessionTimeline({ sessions }: SessionTimelineProps) {
  if (sessions.length === 0) return null;

  return (
    <div className="flex gap-2 overflow-x-auto pb-1">
      {sessions.map((session) => (
        <div
          key={session.id}
          className="flex-1 min-w-[120px] rounded-xl p-3 flex-shrink-0"
          style={{ background: `${session.color}15`, border: `1px solid ${session.color}30` }}
        >
          <div className="w-2 h-2 rounded-full mb-2" style={{ background: session.color }} />
          <p className="text-xs font-semibold" style={{ color: session.color }}>
            {session.label}
          </p>
          <p className="text-xs mt-0.5" style={{ color: "var(--muted-foreground)" }}>
            {formatTime(session.start_time)} – {formatTime(session.end_time)}
          </p>
        </div>
      ))}
    </div>
  );
}
