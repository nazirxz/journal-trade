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
    <div className="max-w-3xl mx-auto px-4 py-16 text-center">
      <p style={{ color: "var(--muted-foreground)" }}>Entry tidak ditemukan.</p>
      <Link href="/dashboard" className="text-sm underline mt-2 block" style={{ color: "var(--foreground)" }}>
        Kembali ke jurnal
      </Link>
    </div>
  );

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      {/* Nav */}
      <div className="flex items-center justify-between mb-8">
        <Link
          href="/dashboard"
          className="flex items-center gap-1.5 text-sm hover:opacity-70 transition-opacity"
          style={{ color: "var(--muted-foreground)" }}
        >
          <ArrowLeft size={14} /> Jurnal
        </Link>
        <div className="flex items-center gap-2">
          <Link
            href={`/dashboard/${id}/edit`}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium hover:opacity-70"
            style={{ background: "var(--muted)", color: "var(--muted-foreground)" }}
          >
            <Pencil size={12} /> Edit
          </Link>
          <button
            onClick={handleDelete}
            disabled={deleting}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium hover:opacity-70"
            style={{ background: "#fee2e2", color: "#b91c1c" }}
          >
            <Trash2 size={12} /> {deleting ? "..." : "Hapus"}
          </button>
        </div>
      </div>

      {/* Meta */}
      <div className="flex items-center gap-2 flex-wrap mb-4">
        {entry.trading_session && (
          <SessionBadge label={entry.trading_session.label} color={entry.trading_session.color} size="md" />
        )}
        {entry.tags.map((t) => (
          <TagBadge key={t.id} name={t.name} color={t.color} />
        ))}
        {entry.is_draft && (
          <span className="px-2 py-0.5 text-xs rounded-full font-medium" style={{ background: "var(--muted)", color: "var(--muted-foreground)" }}>
            Draft
          </span>
        )}
      </div>

      {/* Title */}
      <h1
        className="text-3xl sm:text-4xl font-bold leading-tight mb-4"
        style={{ fontFamily: "var(--font-family-serif)", color: "var(--foreground)" }}
      >
        {entry.title}
      </h1>

      {/* Info row */}
      <div className="flex items-center gap-3 flex-wrap mb-8 pb-8 border-b" style={{ borderColor: "var(--border)" }}>
        <span className="text-sm" style={{ color: "var(--muted-foreground)" }}>
          {formatDate(entry.trading_date)}
        </span>
        <span style={{ color: "var(--border)" }}>·</span>
        <ReadingTimeBadge minutes={entry.reading_time} />
        {entry.mood && (
          <>
            <span style={{ color: "var(--border)" }}>·</span>
            <span className="text-sm" title={MOOD_LABEL[entry.mood]}>
              {MOOD_EMOJI[entry.mood]} {MOOD_LABEL[entry.mood]}
            </span>
          </>
        )}
      </div>

      {/* Body */}
      <EntryReader content={entry.body} />

      {/* Holdings sidebar-like panel at bottom */}
      {entry.holdings && entry.holdings.length > 0 && (
        <div className="mt-12 pt-6 border-t" style={{ borderColor: "var(--border)" }}>
          <h3 className="text-sm font-semibold mb-3" style={{ color: "var(--muted-foreground)" }}>
            Holdings Terkait
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {entry.holdings.map((h: { id: string; ticker: string; name: string | null; avg_price: number; close_price: number | null; quantity: number; sector: { color: string; name: string } | null }) => (
              <div
                key={h.id}
                className="rounded-xl border p-3"
                style={{ borderColor: "var(--border)", background: "var(--muted)" }}
              >
                <p className="font-bold text-sm mb-0.5" style={{ color: "var(--foreground)" }}>
                  {h.ticker}
                </p>
                {h.name && (
                  <p className="text-xs truncate mb-2" style={{ color: "var(--muted-foreground)" }}>
                    {h.name}
                  </p>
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
