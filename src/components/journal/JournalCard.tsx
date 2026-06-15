import Link from "next/link";
import { Pencil } from "lucide-react";
import { formatDate, MOOD_EMOJI } from "@/lib/utils";
import { SessionBadge } from "./SessionBadge";
import { TagBadge } from "./TagBadge";
import { ReadingTimeBadge } from "./ReadingTimeBadge";
import type { JournalEntryCard } from "@/types/database";

interface JournalCardProps {
  entry: JournalEntryCard;
}

export function JournalCard({ entry }: JournalCardProps) {
  return (
    <article className="group relative py-6">
      {/* Meta row */}
      <div className="flex items-center gap-3 flex-wrap mb-2">
        {entry.trading_session && (
          <SessionBadge
            label={entry.trading_session.label}
            color={entry.trading_session.color}
          />
        )}
        {entry.tags.slice(0, 3).map((tag) => (
          <TagBadge key={tag.id} name={tag.name} />
        ))}
        {entry.is_draft && (
          <span className="text-xs text-muted-foreground border border-border rounded-full px-2 py-0.5">
            Draft
          </span>
        )}
        {entry.mood && (
          <span className="ml-auto text-sm" title={`Mood: ${entry.mood}`}>
            {MOOD_EMOJI[entry.mood]}
          </span>
        )}
      </div>

      {/* Title */}
      <Link href={`/dashboard/${entry.id}`}>
        <h2 className="text-lg sm:text-xl font-semibold tracking-tight leading-snug mb-1.5 text-foreground group-hover:opacity-70 transition-opacity">
          {entry.title}
        </h2>
      </Link>

      {/* Excerpt */}
      {entry.excerpt && (
        <p className="text-sm leading-relaxed line-clamp-2 mb-3 text-muted-foreground">
          {entry.excerpt}
        </p>
      )}

      {/* Footer */}
      <div className="flex items-center gap-3 flex-wrap">
        <span className="text-xs text-muted-foreground">
          {formatDate(entry.trading_date)}
        </span>
        {entry.reading_time ? (
          <>
            <span className="text-border">·</span>
            <ReadingTimeBadge minutes={entry.reading_time} />
          </>
        ) : null}

        <Link
          href={`/dashboard/${entry.id}/edit`}
          className="ml-auto flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground opacity-0 group-hover:opacity-100 transition-all"
        >
          <Pencil size={11} />
          Edit
        </Link>
      </div>
    </article>
  );
}
