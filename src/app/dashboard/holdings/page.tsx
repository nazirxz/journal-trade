"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { HoldingsTable } from "@/components/trading/HoldingsTable";
import { Modal } from "@/components/ui/Modal";
import { Drawer } from "@/components/ui/Drawer";
import { PnLBadge } from "@/components/trading/PnLBadge";
import { PageSpinner } from "@/components/ui/Spinner";
import { formatDate, formatCurrency, cn } from "@/lib/utils";
import { Plus } from "lucide-react";
import type { HoldingWithSector, Sector } from "@/types/database";

const EMPTY_FORM = {
  ticker: "", name: "", avg_price: "", quantity: "", sector_id: "",
  status: "open" as "open" | "closed", opened_at: new Date().toISOString().split("T")[0],
  close_price: "", closed_at: "", note: "",
};

const inputClass =
  "w-full px-3 py-2 text-sm rounded-lg border border-border bg-background text-foreground outline-none focus:border-foreground/40 transition-colors";
const labelClass = "text-xs font-medium block mb-1 text-muted-foreground";

export default function HoldingsPage() {
  const [holdings, setHoldings] = useState<HoldingWithSector[]>([]);
  const [sectors, setSectors] = useState<Sector[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [selected, setSelected] = useState<HoldingWithSector | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [filterSector, setFilterSector] = useState<string | null>(null);
  const [filterStatus, setFilterStatus] = useState<"all" | "open" | "closed">("all");

  async function load() {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) return;

    const [{ data: h }, { data: s }] = await Promise.all([
      supabase
        .from("holdings")
        .select("*, sector:sector_id(id, name, color)")
        .eq("user_id", session.user.id)
        .order("opened_at", { ascending: false }),
      supabase.from("sectors").select("*").eq("user_id", session.user.id).order("sort_order"),
    ]);

    setHoldings((h as unknown as HoldingWithSector[]) || []);
    setSectors(s || []);
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  function openNew() {
    setForm({ ...EMPTY_FORM, opened_at: new Date().toISOString().split("T")[0] });
    setModalOpen(true);
  }

  function openEdit(h: HoldingWithSector) {
    setSelected(h);
    setForm({
      ticker: h.ticker, name: h.name || "", avg_price: String(h.avg_price),
      quantity: String(h.quantity), sector_id: h.sector_id || "",
      status: h.status, opened_at: h.opened_at,
      close_price: h.close_price ? String(h.close_price) : "",
      closed_at: h.closed_at || "", note: h.note || "",
    });
    setDrawerOpen(true);
  }

  async function handleSave() {
    if (!form.ticker.trim() || !form.avg_price || !form.quantity) {
      alert("Ticker, harga rata-rata, dan lot wajib diisi");
      return;
    }
    setSaving(true);
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) return;

    const payload = {
      ticker: form.ticker.toUpperCase().trim(),
      name: form.name || null,
      avg_price: parseFloat(form.avg_price),
      quantity: parseInt(form.quantity),
      sector_id: form.sector_id || null,
      status: form.status,
      opened_at: form.opened_at,
      close_price: form.close_price ? parseFloat(form.close_price) : null,
      closed_at: form.closed_at || null,
      note: form.note || null,
    };

    if (selected) {
      await supabase.from("holdings").update(payload).eq("id", selected.id);
    } else {
      await supabase.from("holdings").insert({ ...payload, user_id: session.user.id });
    }

    setModalOpen(false);
    setDrawerOpen(false);
    setSelected(null);
    await load();
    setSaving(false);
  }

  async function handleDelete() {
    if (!selected || !confirm("Hapus holding ini?")) return;
    await supabase.from("holdings").delete().eq("id", selected.id);
    setDrawerOpen(false);
    setSelected(null);
    await load();
  }

  const filtered = holdings.filter((h) => {
    if (filterSector && h.sector_id !== filterSector) return false;
    if (filterStatus !== "all" && h.status !== filterStatus) return false;
    return true;
  });

  const totalOpen = holdings.filter((h) => h.status === "open").length;

  if (loading) return <PageSpinner />;

  const FormFields = () => (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className={labelClass}>Ticker *</label>
          <input type="text" value={form.ticker} onChange={(e) => setForm({ ...form, ticker: e.target.value.toUpperCase() })} placeholder="BBCA" className={`${inputClass} uppercase`} />
        </div>
        <div>
          <label className={labelClass}>Status</label>
          <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as "open" | "closed" })} className={inputClass}>
            <option value="open">Open</option>
            <option value="closed">Closed</option>
          </select>
        </div>
      </div>
      <div>
        <label className={labelClass}>Nama Perusahaan</label>
        <input type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Bank Central Asia" className={inputClass} />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className={labelClass}>Avg Price (Rp) *</label>
          <input type="number" value={form.avg_price} onChange={(e) => setForm({ ...form, avg_price: e.target.value })} placeholder="9500" className={inputClass} />
        </div>
        <div>
          <label className={labelClass}>Lot *</label>
          <input type="number" value={form.quantity} onChange={(e) => setForm({ ...form, quantity: e.target.value })} placeholder="10" className={inputClass} />
        </div>
      </div>
      {form.status === "closed" && (
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className={labelClass}>Harga Jual</label>
            <input type="number" value={form.close_price} onChange={(e) => setForm({ ...form, close_price: e.target.value })} placeholder="10000" className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Tanggal Jual</label>
            <input type="date" value={form.closed_at} onChange={(e) => setForm({ ...form, closed_at: e.target.value })} className={inputClass} />
          </div>
        </div>
      )}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className={labelClass}>Sektor</label>
          <select value={form.sector_id} onChange={(e) => setForm({ ...form, sector_id: e.target.value })} className={inputClass}>
            <option value="">Tanpa sektor</option>
            {sectors.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
        </div>
        <div>
          <label className={labelClass}>Tanggal Beli</label>
          <input type="date" value={form.opened_at} onChange={(e) => setForm({ ...form, opened_at: e.target.value })} className={inputClass} />
        </div>
      </div>
      <div>
        <label className={labelClass}>Catatan</label>
        <textarea value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} placeholder="Catatan tentang holding ini..." rows={2} className={`${inputClass} resize-none`} />
      </div>
    </div>
  );

  const filterPill = (active: boolean) =>
    cn(
      "px-3 py-1.5 rounded-full text-xs font-medium transition-colors shrink-0",
      active ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground hover:bg-surface"
    );

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="flex items-start justify-between gap-3 mb-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">Holdings</h1>
          <p className="text-sm mt-1 text-muted-foreground">
            {totalOpen} open · {holdings.filter((h) => h.status === "closed").length} closed
          </p>
        </div>
        <button
          onClick={openNew}
          className="flex items-center gap-1.5 px-4 py-2.5 rounded-lg text-sm font-medium bg-primary text-primary-foreground hover:opacity-90 transition-opacity shrink-0"
        >
          <Plus size={15} /> <span className="hidden sm:inline">Tambah</span>
        </button>
      </div>

      <div className="flex items-center gap-1.5 flex-wrap mb-5 overflow-x-auto -mx-1 px-1">
        {(["all", "open", "closed"] as const).map((s) => (
          <button key={s} onClick={() => setFilterStatus(s)} className={filterPill(filterStatus === s)}>
            {s === "all" ? "Semua" : s === "open" ? "Open" : "Closed"}
          </button>
        ))}
        {sectors.length > 0 && (
          <>
            <div className="w-px h-4 mx-1 bg-border shrink-0" />
            {sectors.map((s) => (
              <button
                key={s.id}
                onClick={() => setFilterSector(filterSector === s.id ? null : s.id)}
                className={cn(
                  "flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-colors shrink-0",
                  filterSector === s.id ? "bg-muted text-foreground" : "text-muted-foreground hover:text-foreground hover:bg-surface"
                )}
              >
                <span className="w-1.5 h-1.5 rounded-full" style={{ background: s.color }} />
                {s.name}
              </button>
            ))}
          </>
        )}
      </div>

      <HoldingsTable holdings={filtered} onEdit={openEdit} />

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Tambah Holding" size="lg">
        <FormFields />
        <div className="flex gap-2 pt-4">
          <button onClick={() => setModalOpen(false)} className="flex-1 py-2.5 rounded-lg text-sm font-medium bg-muted text-muted-foreground hover:text-foreground transition-colors">Batal</button>
          <button onClick={handleSave} disabled={saving} className="flex-1 py-2.5 rounded-lg text-sm font-medium bg-primary text-primary-foreground hover:opacity-90 transition-opacity disabled:opacity-60">
            {saving ? "Menyimpan..." : "Simpan"}
          </button>
        </div>
      </Modal>

      <Drawer open={drawerOpen} onClose={() => { setDrawerOpen(false); setSelected(null); }} title={`Edit: ${selected?.ticker}`}>
        {selected && (
          <div>
            <div className="rounded-lg border border-border p-4 mb-5">
              <div className="flex items-start justify-between mb-2">
                <div>
                  <p className="font-semibold text-lg text-foreground">{selected.ticker}</p>
                  {selected.name && <p className="text-xs text-muted-foreground">{selected.name}</p>}
                </div>
                <PnLBadge avgPrice={selected.avg_price} closePrice={selected.close_price} quantity={selected.quantity} />
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs text-muted-foreground">
                <span>Avg: Rp {formatCurrency(selected.avg_price)}</span>
                <span>Lot: {selected.quantity}</span>
                <span>Nilai: Rp {formatCurrency(selected.avg_price * selected.quantity * 100)}</span>
                <span>Dibeli: {formatDate(selected.opened_at)}</span>
              </div>
            </div>

            <FormFields />

            <div className="flex gap-2 pt-4">
              <button onClick={handleDelete} className="px-4 py-2.5 rounded-lg text-sm font-medium text-red-600 dark:text-red-400 hover:bg-muted transition-colors">Hapus</button>
              <button onClick={handleSave} disabled={saving} className="flex-1 py-2.5 rounded-lg text-sm font-medium bg-primary text-primary-foreground hover:opacity-90 transition-opacity disabled:opacity-60">
                {saving ? "Menyimpan..." : "Simpan Perubahan"}
              </button>
            </div>
          </div>
        )}
      </Drawer>
    </div>
  );
}
