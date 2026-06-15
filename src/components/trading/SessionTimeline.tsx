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
          className="flex-1 min-w-[120px] rounded-lg border border-border p-3 shrink-0"
        >
          <span
            className="block w-2 h-2 rounded-full mb-2"
            style={{ background: session.color }}
          />
          <p className="text-xs font-medium text-foreground">{session.label}</p>
          <p className="text-xs mt-0.5 text-muted-foreground">
            {formatTime(session.start_time)} – {formatTime(session.end_time)}
          </p>
        </div>
      ))}
    </div>
  );
}
