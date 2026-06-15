import Link from "next/link";
import { Pencil, FileText } from "lucide-react";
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
    <article
      className="group rounded-xl border p-5 sm:p-6 transition-shadow hover:shadow-sm"
      style={{ borderColor: "var(--border)", background: "var(--background)" }}
    >
      {/* Meta row */}
      <div className="flex items-center gap-2 flex-wrap mb-3">
        {entry.trading_session && (
          <SessionBadge
            label={entry.trading_session.label}
            color={entry.trading_session.color}
          />
        )}
        {entry.tags.slice(0, 3).map((tag) => (
          <TagBadge key={tag.id} name={tag.name} color={tag.color} />
        ))}
        {entry.is_draft && (
          <span
            className="px-2 py-0.5 text-xs rounded-full font-medium"
            style={{ background: "var(--muted)", color: "var(--muted-foreground)" }}
          >
            Draft
          </span>
        )}
        <span className="ml-auto text-lg" title={`Mood: ${entry.mood}`}>
          {entry.mood ? MOOD_EMOJI[entry.mood] : ""}
        </span>
      </div>

      {/* Title */}
      <Link href={`/dashboard/${entry.id}`}>
        <h2
          className="text-xl sm:text-2xl font-bold leading-snug mb-2 hover:opacity-80 transition-opacity"
          style={{ fontFamily: "var(--font-family-serif)", color: "var(--foreground)" }}
        >
          {entry.title}
        </h2>
      </Link>

      {/* Excerpt */}
      {entry.excerpt && (
        <p
          className="text-sm sm:text-base leading-relaxed line-clamp-2 mb-4"
          style={{ color: "var(--muted-foreground)" }}
        >
          {entry.excerpt}
        </p>
      )}

      {/* Footer */}
      <div className="flex items-center gap-3 flex-wrap">
        <span className="text-xs" style={{ color: "var(--muted-foreground)" }}>
          {formatDate(entry.trading_date)}
        </span>
        <span style={{ color: "var(--border)" }}>·</span>
        <ReadingTimeBadge minutes={entry.reading_time} />

        <div className="ml-auto flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
          <Link
            href={`/dashboard/${entry.id}/edit`}
            className="flex items-center gap-1 text-xs px-2.5 py-1.5 rounded-lg transition-colors hover:opacity-70"
            style={{ background: "var(--muted)", color: "var(--muted-foreground)" }}
          >
            <Pencil size={11} />
            Edit
          </Link>
          <Link
            href={`/dashboard/${entry.id}`}
            className="flex items-center gap-1 text-xs px-2.5 py-1.5 rounded-lg transition-colors hover:opacity-70"
            style={{ background: "var(--muted)", color: "var(--muted-foreground)" }}
          >
            <FileText size={11} />
            Baca
          </Link>
        </div>
      </div>
    </article>
  );
}
