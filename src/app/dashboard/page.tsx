"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { JournalCard } from "@/components/journal/JournalCard";
import { PageSpinner } from "@/components/ui/Spinner";
import { PenSquare, SlidersHorizontal } from "lucide-react";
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

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold" style={{ fontFamily: "var(--font-family-serif)", color: "var(--foreground)" }}>
            Jurnal Trading
          </h1>
          <p className="text-sm mt-0.5" style={{ color: "var(--muted-foreground)" }}>
            {entries.length} entry · {entries.filter((e) => !e.is_draft).length} dipublikasikan
          </p>
        </div>
        <Link
          href="/dashboard/new"
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-opacity hover:opacity-80"
          style={{ background: "var(--primary)", color: "var(--primary-foreground)" }}
        >
          <PenSquare size={15} />
          Tulis Entry
        </Link>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-2 flex-wrap mb-6">
        <SlidersHorizontal size={14} style={{ color: "var(--muted-foreground)" }} />
        <button
          onClick={() => setFilterStatus("all")}
          className="px-3 py-1.5 rounded-full text-xs font-medium transition-colors"
          style={{
            background: filterStatus === "all" ? "var(--primary)" : "var(--muted)",
            color: filterStatus === "all" ? "var(--primary-foreground)" : "var(--muted-foreground)",
          }}
        >
          Semua
        </button>
        <button
          onClick={() => setFilterStatus("published")}
          className="px-3 py-1.5 rounded-full text-xs font-medium transition-colors"
          style={{
            background: filterStatus === "published" ? "var(--primary)" : "var(--muted)",
            color: filterStatus === "published" ? "var(--primary-foreground)" : "var(--muted-foreground)",
          }}
        >
          Dipublikasikan
        </button>
        <button
          onClick={() => setFilterStatus("draft")}
          className="px-3 py-1.5 rounded-full text-xs font-medium transition-colors"
          style={{
            background: filterStatus === "draft" ? "var(--primary)" : "var(--muted)",
            color: filterStatus === "draft" ? "var(--primary-foreground)" : "var(--muted-foreground)",
          }}
        >
          Draft
        </button>

        {sessions.length > 0 && (
          <>
            <div className="w-px h-4 mx-1" style={{ background: "var(--border)" }} />
            <button
              onClick={() => setFilterSession(null)}
              className="px-3 py-1.5 rounded-full text-xs font-medium transition-colors"
              style={{
                background: filterSession === null ? "var(--muted)" : "transparent",
                color: "var(--muted-foreground)",
                border: "1px solid var(--border)",
              }}
            >
              Semua Sesi
            </button>
            {sessions.map((s) => (
              <button
                key={s.id}
                onClick={() => setFilterSession(filterSession === s.id ? null : s.id)}
                className="px-3 py-1.5 rounded-full text-xs font-medium transition-colors"
                style={{
                  background: filterSession === s.id ? `${s.color}20` : "transparent",
                  color: filterSession === s.id ? s.color : "var(--muted-foreground)",
                  border: `1px solid ${filterSession === s.id ? s.color + "60" : "var(--border)"}`,
                }}
              >
                {s.label}
              </button>
            ))}
          </>
        )}
      </div>

      {/* Entries */}
      {filtered.length === 0 ? (
        <div className="text-center py-16">
          <p className="text-3xl mb-3">📓</p>
          <p className="font-medium mb-1" style={{ color: "var(--foreground)" }}>
            {entries.length === 0 ? "Belum ada entry" : "Tidak ada entry yang cocok"}
          </p>
          <p className="text-sm mb-5" style={{ color: "var(--muted-foreground)" }}>
            {entries.length === 0
              ? "Mulai catat analisis trading harian kamu"
              : "Coba ubah filter"}
          </p>
          {entries.length === 0 && (
            <Link
              href="/dashboard/new"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold"
              style={{ background: "var(--primary)", color: "var(--primary-foreground)" }}
            >
              <PenSquare size={15} />
              Tulis Entry Pertama
            </Link>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((entry) => (
            <JournalCard key={entry.id} entry={entry} />
          ))}
        </div>
      )}
    </div>
  );
}
