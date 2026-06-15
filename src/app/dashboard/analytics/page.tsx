"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { MoodFrequencyChart } from "@/components/analytics/MoodFrequencyChart";
import { PageSpinner } from "@/components/ui/Spinner";
import { formatCurrency } from "@/lib/utils";
import { BookOpen, TrendingUp, Clock, Layers, BarChart3 } from "lucide-react";
import type { TradingSession } from "@/types/database";

interface Stats {
  totalEntries: number;
  publishedEntries: number;
  openHoldings: number;
  closedHoldings: number;
  totalInvested: number;
  moodData: { mood: number; count: number }[];
  entriesPerSession: { session: TradingSession; count: number }[];
  avgReadingTime: number;
  holdingsBySector: { name: string; color: string; count: number }[];
}

export default function AnalyticsPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return;

      const uid = session.user.id;

      const [{ data: entries }, { data: holdings }, { data: sessions }] = await Promise.all([
        supabase.from("journal_entries").select("mood, reading_time, is_draft, session_id").eq("user_id", uid),
        supabase.from("holdings").select("status, avg_price, quantity, sector:sector_id(name, color)").eq("user_id", uid),
        supabase.from("trading_sessions").select("*").eq("user_id", uid).order("sort_order"),
      ]);

      const e = entries || [];
      const h = (holdings as unknown as { status: string; avg_price: number; quantity: number; sector: { name: string; color: string } | null }[]) || [];
      const s = (sessions as TradingSession[]) || [];

      const moodCounts = [1, 2, 3, 4, 5].map((m) => ({
        mood: m,
        count: e.filter((en) => en.mood === m).length,
      }));

      const entriesPerSession = s.map((sess) => ({
        session: sess,
        count: e.filter((en) => en.session_id === sess.id).length,
      }));

      const openH = h.filter((h) => h.status === "open");
      const totalInvested = openH.reduce((sum, h) => sum + h.avg_price * h.quantity * 100, 0);

      const sectorMap = new Map<string, { name: string; color: string; count: number }>();
      h.forEach((holding) => {
        if (holding.sector) {
          const key = holding.sector.name;
          if (!sectorMap.has(key)) {
            sectorMap.set(key, { name: holding.sector.name, color: holding.sector.color, count: 0 });
          }
          sectorMap.get(key)!.count++;
        }
      });

      const avgRT = e.filter((en) => en.reading_time).reduce((s, en) => s + (en.reading_time || 0), 0) / Math.max(e.filter((en) => en.reading_time).length, 1);

      setStats({
        totalEntries: e.length,
        publishedEntries: e.filter((en) => !en.is_draft).length,
        openHoldings: openH.length,
        closedHoldings: h.filter((h) => h.status === "closed").length,
        totalInvested,
        moodData: moodCounts,
        entriesPerSession,
        avgReadingTime: Math.round(avgRT),
        holdingsBySector: Array.from(sectorMap.values()).sort((a, b) => b.count - a.count),
      });
      setLoading(false);
    }
    load();
  }, []);

  if (loading) return <PageSpinner />;
  if (!stats) return null;

  const maxSessionCount = Math.max(...stats.entriesPerSession.map((s) => s.count), 1);

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold" style={{ fontFamily: "var(--font-family-serif)", color: "var(--foreground)" }}>
          Analitik
        </h1>
        <p className="text-sm mt-0.5" style={{ color: "var(--muted-foreground)" }}>
          Ringkasan jurnal dan portofolio trading kamu
        </p>
      </div>

      {/* KPI cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
        {[
          { icon: BookOpen, label: "Total Entry", value: stats.totalEntries, sub: `${stats.publishedEntries} dipublikasikan` },
          { icon: Clock, label: "Rata-rata Baca", value: `${stats.avgReadingTime} mnt`, sub: "per entry" },
          { icon: TrendingUp, label: "Open Holdings", value: stats.openHoldings, sub: `${stats.closedHoldings} closed` },
          { icon: BarChart3, label: "Total Investasi", value: `Rp ${formatCurrency(stats.totalInvested)}`, sub: "dari holdings open" },
        ].map(({ icon: Icon, label, value, sub }) => (
          <div key={label} className="rounded-xl border p-4" style={{ borderColor: "var(--border)", background: "var(--background)" }}>
            <div className="flex items-center gap-2 mb-2">
              <Icon size={15} style={{ color: "var(--muted-foreground)" }} />
              <span className="text-xs" style={{ color: "var(--muted-foreground)" }}>{label}</span>
            </div>
            <p className="text-xl font-bold" style={{ color: "var(--foreground)" }}>{value}</p>
            <p className="text-xs mt-0.5" style={{ color: "var(--muted-foreground)" }}>{sub}</p>
          </div>
        ))}
      </div>

      <div className="grid sm:grid-cols-2 gap-6">
        {/* Mood chart */}
        <div className="rounded-xl border p-5" style={{ borderColor: "var(--border)" }}>
          <h2 className="font-semibold text-sm mb-4" style={{ color: "var(--foreground)" }}>
            Distribusi Mood
          </h2>
          <MoodFrequencyChart data={stats.moodData} />
        </div>

        {/* Entries per session */}
        <div className="rounded-xl border p-5" style={{ borderColor: "var(--border)" }}>
          <h2 className="font-semibold text-sm mb-4" style={{ color: "var(--foreground)" }}>
            Entry per Sesi
          </h2>
          {stats.entriesPerSession.length === 0 ? (
            <p className="text-xs" style={{ color: "var(--muted-foreground)" }}>Belum ada sesi</p>
          ) : (
            <div className="space-y-3">
              {stats.entriesPerSession.map(({ session, count }) => (
                <div key={session.id}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-medium" style={{ color: "var(--foreground)" }}>{session.label}</span>
                    <span className="text-xs" style={{ color: "var(--muted-foreground)" }}>{count}</span>
                  </div>
                  <div className="h-2 rounded-full overflow-hidden" style={{ background: "var(--muted)" }}>
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{ width: `${(count / maxSessionCount) * 100}%`, background: session.color, minWidth: count > 0 ? "0.5rem" : 0 }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Holdings by sector */}
        {stats.holdingsBySector.length > 0 && (
          <div className="rounded-xl border p-5 sm:col-span-2" style={{ borderColor: "var(--border)" }}>
            <h2 className="font-semibold text-sm mb-4 flex items-center gap-2" style={{ color: "var(--foreground)" }}>
              <Layers size={14} /> Holdings per Sektor
            </h2>
            <div className="flex flex-wrap gap-3">
              {stats.holdingsBySector.map(({ name, color, count }) => (
                <div key={name} className="flex items-center gap-2 px-3 py-2 rounded-xl" style={{ background: `${color}15`, border: `1px solid ${color}30` }}>
                  <div className="w-2 h-2 rounded-full" style={{ background: color }} />
                  <span className="text-sm font-medium" style={{ color }}>{name}</span>
                  <span className="text-xs font-bold" style={{ color: "var(--muted-foreground)" }}>{count}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
