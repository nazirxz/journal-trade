"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { JournalCard } from "@/components/journal/JournalCard";
import { PageSpinner } from "@/components/ui/Spinner";
import { InstallBanner } from "@/components/pwa/InstallPrompt";
import { PenSquare } from "lucide-react";
import { cn } from "@/lib/utils";
import type { JournalEntryCard, TradingSession } from "@/types/database";

export default function DashboardPage() {
  const [entries, setEntries] = useState<JournalEntryCard[]>([]);
  const [sessions, setSessions] = useState<TradingSession[]>([]);
  const [filterSession, setFilterSession] = useState<string | null>(null);
  const [filterStatus, setFilterStatus] = useState<"all" | "draft" | "published">("all");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return;

      const [{ data: entries }, { data: sessions }] = await Promise.all([
        supabase
          .from("journal_entries")
          .select(`
            id, title, excerpt, trading_date, mood, reading_time,
            is_draft, published_at, created_at, updated_at, session_id, user_id,
            trading_session:session_id(id, label, color, slug),
            tags:entry_tags(tag:tag_id(id, name, slug, color))
          `)
          .eq("user_id", session.user.id)
          .order("trading_date", { ascending: false })
          .order("created_at", { ascending: false }),
        supabase
          .from("trading_sessions")
          .select("*")
          .eq("user_id", session.user.id)
          .order("sort_order"),
      ]);

      setEntries((entries as unknown as JournalEntryCard[]) || []);
      setSessions(sessions || []);
      setLoading(false);
    }
    load();
  }, []);

  const filtered = entries.filter((e) => {
    if (filterSession && e.session_id !== filterSession) return false;
    if (filterStatus === "draft" && !e.is_draft) return false;
    if (filterStatus === "published" && e.is_draft) return false;
    return true;
  });

  if (loading) return <PageSpinner />;

  const pill = (active: boolean) =>
    cn(
      "px-3 py-1.5 rounded-full text-xs font-medium transition-colors",
      active
        ? "bg-primary text-primary-foreground"
        : "text-muted-foreground hover:text-foreground hover:bg-surface"
    );

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <InstallBanner />

      {/* Header */}
      <div className="flex items-start justify-between gap-3 mb-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Jurnal Trading
          </h1>
          <p className="text-sm mt-1 text-muted-foreground">
            {entries.length} entry · {entries.filter((e) => !e.is_draft).length} dipublikasikan
          </p>
        </div>
        <Link
          href="/dashboard/new"
          className="hidden sm:flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium bg-primary text-primary-foreground transition-opacity hover:opacity-90 shrink-0"
        >
          <PenSquare size={15} />
          Tulis Entry
        </Link>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-1.5 flex-wrap mb-2 -mx-1 px-1 overflow-x-auto">
        <button onClick={() => setFilterStatus("all")} className={pill(filterStatus === "all")}>
          Semua
        </button>
        <button onClick={() => setFilterStatus("published")} className={pill(filterStatus === "published")}>
          Dipublikasikan
        </button>
        <button onClick={() => setFilterStatus("draft")} className={pill(filterStatus === "draft")}>
          Draft
        </button>

        {sessions.length > 0 && (
          <>
            <div className="w-px h-4 mx-1 bg-border shrink-0" />
            {sessions.map((s) => (
              <button
                key={s.id}
                onClick={() => setFilterSession(filterSession === s.id ? null : s.id)}
                className={cn(
                  "flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-colors shrink-0",
                  filterSession === s.id
                    ? "bg-muted text-foreground"
                    : "text-muted-foreground hover:text-foreground hover:bg-surface"
                )}
              >
                <span className="w-1.5 h-1.5 rounded-full" style={{ background: s.color }} />
                {s.label}
              </button>
            ))}
          </>
        )}
      </div>

      {/* Entries */}
      {filtered.length === 0 ? (
        <div className="text-center py-20">
          <p className="text-3xl mb-3">📓</p>
          <p className="font-medium mb-1 text-foreground">
            {entries.length === 0 ? "Belum ada entry" : "Tidak ada entry yang cocok"}
          </p>
          <p className="text-sm mb-5 text-muted-foreground">
            {entries.length === 0 ? "Mulai catat analisis trading harian kamu" : "Coba ubah filter"}
          </p>
          {entries.length === 0 && (
            <Link
              href="/dashboard/new"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium bg-primary text-primary-foreground hover:opacity-90 transition-opacity"
            >
              <PenSquare size={15} />
              Tulis Entry Pertama
            </Link>
          )}
        </div>
      ) : (
        <div className="divide-y divide-border">
          {filtered.map((entry) => (
            <JournalCard key={entry.id} entry={entry} />
          ))}
        </div>
      )}
    </div>
  );
}
