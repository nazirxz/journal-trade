"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { EntryReader } from "@/components/journal/EntryReader";
import { SessionBadge } from "@/components/journal/SessionBadge";
import { TagBadge } from "@/components/journal/TagBadge";
import { ReadingTimeBadge } from "@/components/journal/ReadingTimeBadge";
import { PnLBadge } from "@/components/trading/PnLBadge";
import { PageSpinner } from "@/components/ui/Spinner";
import { formatDate, MOOD_EMOJI, MOOD_LABEL } from "@/lib/utils";
import { Pencil, ArrowLeft, Trash2 } from "lucide-react";
import type { JournalEntryWithRelations } from "@/types/database";

export default function EntryPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [entry, setEntry] = useState<JournalEntryWithRelations | null>(null);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    async function load() {
      const { data } = await supabase
        .from("journal_entries")
        .select(`
          *,
          trading_session:session_id(id, label, color),
          tags:entry_tags(tag:tag_id(id, name, slug, color, user_id, created_at)),
          holdings:entry_holdings(
            holding:holding_id(
              *, sector:sector_id(id, name, color)
            )
          )
        `)
        .eq("id", id)
        .single();

      setEntry(data as unknown as JournalEntryWithRelations);
      setLoading(false);
    }
    load();
  }, [id]);

  async function handleDelete() {
    if (!confirm("Hapus entry ini? Tindakan ini tidak bisa diurungkan.")) return;
    setDeleting(true);
    await supabase.from("journal_entries").delete().eq("id", id);
    router.replace("/dashboard");
  }

  if (loading) return <PageSpinner />;
  if (!entry) return (
    <div className="max-w-2xl mx-auto px-4 py-16 text-center">
      <p className="text-muted-foreground">Entry tidak ditemukan.</p>
      <Link href="/dashboard" className="text-sm underline mt-2 block text-foreground">
        Kembali ke jurnal
      </Link>
    </div>
  );

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      {/* Nav */}
      <div className="flex items-center justify-between mb-8">
        <Link
          href="/dashboard"
          className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft size={14} /> Jurnal
        </Link>
        <div className="flex items-center gap-1.5">
          <Link
            href={`/dashboard/${id}/edit`}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium bg-muted text-muted-foreground hover:text-foreground transition-colors"
          >
            <Pencil size={12} /> Edit
          </Link>
          <button
            onClick={handleDelete}
            disabled={deleting}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium text-muted-foreground hover:bg-muted hover:text-red-600 dark:hover:text-red-400 transition-colors"
          >
            <Trash2 size={12} /> {deleting ? "..." : "Hapus"}
          </button>
        </div>
      </div>

      {/* Meta */}
      <div className="flex items-center gap-3 flex-wrap mb-4">
        {entry.trading_session && (
          <SessionBadge label={entry.trading_session.label} color={entry.trading_session.color} size="md" />
        )}
        {entry.tags.map((t) => (
          <TagBadge key={t.id} name={t.name} />
        ))}
        {entry.is_draft && (
          <span className="text-xs text-muted-foreground border border-border rounded-full px-2 py-0.5">
            Draft
          </span>
        )}
      </div>

      {/* Title */}
      <h1 className="text-3xl sm:text-4xl font-bold tracking-tight leading-tight mb-4 text-foreground">
        {entry.title}
      </h1>

      {/* Info row */}
      <div className="flex items-center gap-3 flex-wrap mb-8 pb-8 border-b border-border">
        <span className="text-sm text-muted-foreground">{formatDate(entry.trading_date)}</span>
        {entry.reading_time ? (
          <>
            <span className="text-border">·</span>
            <ReadingTimeBadge minutes={entry.reading_time} />
          </>
        ) : null}
        {entry.mood && (
          <>
            <span className="text-border">·</span>
            <span className="text-sm text-muted-foreground" title={MOOD_LABEL[entry.mood]}>
              {MOOD_EMOJI[entry.mood]} {MOOD_LABEL[entry.mood]}
            </span>
          </>
        )}
      </div>

      {/* Body */}
      <EntryReader content={entry.body} />

      {/* Holdings */}
      {entry.holdings && entry.holdings.length > 0 && (
        <div className="mt-12 pt-6 border-t border-border">
          <h3 className="text-sm font-medium mb-3 text-muted-foreground">Holdings Terkait</h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {entry.holdings.map((h: { id: string; ticker: string; name: string | null; avg_price: number; close_price: number | null; quantity: number; sector: { color: string; name: string } | null }) => (
              <div key={h.id} className="rounded-lg border border-border p-3">
                <p className="font-semibold text-sm mb-0.5 text-foreground">{h.ticker}</p>
                {h.name && (
                  <p className="text-xs truncate mb-2 text-muted-foreground">{h.name}</p>
                )}
                <PnLBadge avgPrice={h.avg_price} closePrice={h.close_price} quantity={h.quantity} showAmount={false} />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
