"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { SectorCard } from "@/components/trading/SectorCard";
import { Modal } from "@/components/ui/Modal";
import { PageSpinner } from "@/components/ui/Spinner";
import { Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import { DEFAULT_SECTORS } from "@/lib/seeds";
import type { Sector } from "@/types/database";

const COLORS = ["#3b82f6", "#f59e0b", "#10b981", "#8b5cf6", "#ef4444", "#06b6d4", "#f97316", "#84cc16", "#ec4899", "#6366f1"];
const EMPTY_FORM = { name: "", code: "", color: "#10b981", description: "" };

const inputClass =
  "w-full px-3 py-2.5 text-sm rounded-lg border border-border bg-background text-foreground outline-none focus:border-foreground/40 transition-colors";

type SectorWithCount = Sector & { holdings_count: number };

export default function SectorsPage() {
  const [sectors, setSectors] = useState<SectorWithCount[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Sector | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  async function load() {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) return;

    const { data: s } = await supabase
      .from("sectors")
      .select("*, holdings:holdings(id)")
      .eq("user_id", session.user.id)
      .order("sort_order");

    const list = (s || []).map((sec: Sector & { holdings: { id: string }[] }) => ({
      ...sec,
      holdings_count: sec.holdings?.length || 0,
    }));

    if (list.length === 0) {
      const seeds = DEFAULT_SECTORS.map((s, i) => ({ ...s, user_id: session.user.id, sort_order: i }));
      const { data: seeded } = await supabase.from("sectors").insert(seeds).select("*, holdings:holdings(id)");
      const seededList = (seeded || []).map((sec: Sector & { holdings: { id: string }[] }) => ({
        ...sec,
        holdings_count: sec.holdings?.length || 0,
      }));
      setSectors(seededList);
    } else {
      setSectors(list);
    }
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  function openNew() {
    setEditing(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  }

  function openEdit(s: Sector) {
    setEditing(s);
    setForm({ name: s.name, code: s.code || "", color: s.color, description: s.description || "" });
    setModalOpen(true);
  }

  async function handleSave() {
    if (!form.name.trim()) return;
    setSaving(true);
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) return;

    if (editing) {
      await supabase.from("sectors").update({ ...form, code: form.code || null, description: form.description || null }).eq("id", editing.id);
    } else {
      await supabase.from("sectors").insert({ ...form, code: form.code || null, description: form.description || null, user_id: session.user.id, sort_order: sectors.length });
    }

    setModalOpen(false);
    await load();
    setSaving(false);
  }

  async function handleDelete(id: string) {
    if (!confirm("Hapus sektor ini? Holdings terkait akan kehilangan sektornya.")) return;
    await supabase.from("sectors").delete().eq("id", id);
    await load();
  }

  if (loading) return <PageSpinner />;

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <div className="flex items-start justify-between gap-3 mb-8">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">Sektor Saham</h1>
          <p className="text-sm mt-1 text-muted-foreground">
            {sectors.length} sektor · {sectors.reduce((a, s) => a + s.holdings_count, 0)} total holdings
          </p>
        </div>
        <button
          onClick={openNew}
          className="flex items-center gap-1.5 px-4 py-2.5 rounded-lg text-sm font-medium bg-primary text-primary-foreground hover:opacity-90 transition-opacity shrink-0"
        >
          <Plus size={15} /> <span className="hidden sm:inline">Tambah Sektor</span>
        </button>
      </div>

      <div className="grid sm:grid-cols-2 gap-3">
        {sectors.map((s) => (
          <SectorCard key={s.id} sector={s} onEdit={openEdit} onDelete={handleDelete} />
        ))}
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? "Edit Sektor" : "Tambah Sektor"}>
        <div className="space-y-4">
          <div>
            <label className="text-xs font-medium block mb-1.5 text-muted-foreground">Nama Sektor</label>
            <input type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Cth: Perbankan" className={inputClass} />
          </div>
          <div>
            <label className="text-xs font-medium block mb-1.5 text-muted-foreground">Kode (opsional)</label>
            <input type="text" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} placeholder="Cth: IDX Finance" className={inputClass} />
          </div>
          <div>
            <label className="text-xs font-medium block mb-1.5 text-muted-foreground">Deskripsi (opsional)</label>
            <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Deskripsi singkat sektor ini..." rows={2} className={`${inputClass} resize-none`} />
          </div>
          <div>
            <label className="text-xs font-medium block mb-2 text-muted-foreground">Warna</label>
            <div className="flex gap-2 flex-wrap">
              {COLORS.map((c) => (
                <button
                  key={c}
                  onClick={() => setForm({ ...form, color: c })}
                  className={cn("w-7 h-7 rounded-full transition-transform hover:scale-110", form.color === c && "ring-2 ring-offset-2 ring-offset-background ring-foreground")}
                  style={{ background: c }}
                />
              ))}
            </div>
          </div>
          <div className="flex gap-2 pt-2">
            <button onClick={() => setModalOpen(false)} className="flex-1 py-2.5 rounded-lg text-sm font-medium bg-muted text-muted-foreground hover:text-foreground transition-colors">Batal</button>
            <button onClick={handleSave} disabled={saving} className="flex-1 py-2.5 rounded-lg text-sm font-medium bg-primary text-primary-foreground hover:opacity-90 transition-opacity disabled:opacity-60">
              {saving ? "Menyimpan..." : "Simpan"}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
