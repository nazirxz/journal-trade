"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { SessionCard } from "@/components/trading/SessionCard";
import { SessionTimeline } from "@/components/trading/SessionTimeline";
import { Modal } from "@/components/ui/Modal";
import { PageSpinner } from "@/components/ui/Spinner";
import { Plus } from "lucide-react";
import { DEFAULT_SESSIONS } from "@/lib/seeds";
import type { TradingSession } from "@/types/database";

const COLORS = ["#3b82f6", "#f59e0b", "#10b981", "#8b5cf6", "#ef4444", "#06b6d4", "#f97316", "#84cc16"];

const EMPTY_FORM = { label: "", slug: "", start_time: "09:00", end_time: "11:30", color: "#3b82f6" };

export default function SessionsPage() {
  const [sessions, setSessions] = useState<TradingSession[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<TradingSession | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  async function load() {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) return;
    const { data } = await supabase
      .from("trading_sessions")
      .select("*")
      .eq("user_id", session.user.id)
      .order("sort_order");

    const list = data || [];

    // Seed defaults for new users
    if (list.length === 0) {
      const seeds = DEFAULT_SESSIONS.map((s, i) => ({ ...s, user_id: session.user.id, sort_order: i }));
      const { data: seeded } = await supabase.from("trading_sessions").insert(seeds).select();
      setSessions(seeded || []);
    } else {
      setSessions(list);
    }
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  function openNew() {
    setEditing(null);
    setForm({ ...EMPTY_FORM, sort_order: sessions.length } as typeof EMPTY_FORM & { sort_order: number });
    setModalOpen(true);
  }

  function openEdit(s: TradingSession) {
    setEditing(s);
    setForm({ label: s.label, slug: s.slug, start_time: s.start_time.slice(0, 5), end_time: s.end_time.slice(0, 5), color: s.color });
    setModalOpen(true);
  }

  async function handleSave() {
    if (!form.label.trim()) return;
    setSaving(true);
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) return;

    const slug = form.label.toLowerCase().replace(/[^a-z0-9]+/g, "-");

    if (editing) {
      await supabase.from("trading_sessions").update({ ...form, slug }).eq("id", editing.id);
    } else {
      await supabase.from("trading_sessions").insert({
        ...form, slug, user_id: session.user.id, sort_order: sessions.length,
      });
    }

    setModalOpen(false);
    await load();
    setSaving(false);
  }

  async function handleDelete(id: string) {
    if (!confirm("Hapus sesi ini?")) return;
    await supabase.from("trading_sessions").delete().eq("id", id);
    await load();
  }

  if (loading) return <PageSpinner />;

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold" style={{ fontFamily: "var(--font-family-serif)", color: "var(--foreground)" }}>
            Sesi Trading
          </h1>
          <p className="text-sm mt-0.5" style={{ color: "var(--muted-foreground)" }}>
            Kelola waktu trading harianmu
          </p>
        </div>
        <button
          onClick={openNew}
          className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-semibold hover:opacity-80 transition-opacity"
          style={{ background: "var(--primary)", color: "var(--primary-foreground)" }}
        >
          <Plus size={15} /> Tambah Sesi
        </button>
      </div>

      {/* Timeline visual */}
      {sessions.length > 0 && (
        <div className="mb-8">
          <p className="text-xs font-semibold mb-3 uppercase tracking-wider" style={{ color: "var(--muted-foreground)" }}>
            Timeline Hari Ini
          </p>
          <SessionTimeline sessions={sessions} />
        </div>
      )}

      {/* Cards */}
      <div className="space-y-3">
        {sessions.map((s) => (
          <SessionCard key={s.id} session={s} onEdit={openEdit} onDelete={handleDelete} />
        ))}
      </div>

      {/* Modal */}
      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? "Edit Sesi" : "Tambah Sesi"}>
        <div className="space-y-4">
          <div>
            <label className="text-xs font-semibold block mb-1.5" style={{ color: "var(--muted-foreground)" }}>Nama Sesi</label>
            <input
              type="text"
              value={form.label}
              onChange={(e) => setForm({ ...form, label: e.target.value })}
              placeholder="Cth: Morning Session"
              className="w-full px-3 py-2.5 text-sm rounded-lg border outline-none"
              style={{ background: "var(--background)", color: "var(--foreground)", borderColor: "var(--border)" }}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold block mb-1.5" style={{ color: "var(--muted-foreground)" }}>Mulai</label>
              <input type="time" value={form.start_time} onChange={(e) => setForm({ ...form, start_time: e.target.value })}
                className="w-full px-3 py-2.5 text-sm rounded-lg border outline-none"
                style={{ background: "var(--background)", color: "var(--foreground)", borderColor: "var(--border)" }} />
            </div>
            <div>
              <label className="text-xs font-semibold block mb-1.5" style={{ color: "var(--muted-foreground)" }}>Selesai</label>
              <input type="time" value={form.end_time} onChange={(e) => setForm({ ...form, end_time: e.target.value })}
                className="w-full px-3 py-2.5 text-sm rounded-lg border outline-none"
                style={{ background: "var(--background)", color: "var(--foreground)", borderColor: "var(--border)" }} />
            </div>
          </div>
          <div>
            <label className="text-xs font-semibold block mb-2" style={{ color: "var(--muted-foreground)" }}>Warna</label>
            <div className="flex gap-2 flex-wrap">
              {COLORS.map((c) => (
                <button key={c} onClick={() => setForm({ ...form, color: c })}
                  className="w-7 h-7 rounded-full border-2 transition-transform hover:scale-110"
                  style={{ background: c, borderColor: form.color === c ? "var(--foreground)" : "transparent" }} />
              ))}
            </div>
          </div>
          <div className="flex gap-2 pt-2">
            <button onClick={() => setModalOpen(false)} className="flex-1 py-2.5 rounded-lg text-sm font-medium"
              style={{ background: "var(--muted)", color: "var(--muted-foreground)" }}>Batal</button>
            <button onClick={handleSave} disabled={saving} className="flex-1 py-2.5 rounded-lg text-sm font-semibold disabled:opacity-60"
              style={{ background: "var(--primary)", color: "var(--primary-foreground)" }}>
              {saving ? "Menyimpan..." : "Simpan"}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
