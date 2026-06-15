"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { EntryEditor } from "@/components/journal/EntryEditor";
import { MoodSelector } from "@/components/journal/MoodSelector";
import { estimateReadingTime } from "@/lib/reading-time";
import { PageSpinner } from "@/components/ui/Spinner";
import { Save, ArrowLeft, Tag, Link2 } from "lucide-react";
import type { JSONContent } from "@tiptap/react";
import type { TradingSession, Holding, Tag as TagType, Mood, JournalEntry } from "@/types/database";

export default function EditEntryPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [entry, setEntry] = useState<JournalEntry | null>(null);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState<JSONContent>({});
  const [tradingDate, setTradingDate] = useState(new Date().toISOString().split("T")[0]);
  const [sessionId, setSessionId] = useState<string>("");
  const [mood, setMood] = useState<Mood | null>(null);
  const [isDraft, setIsDraft] = useState(true);
  const [sessions, setSessions] = useState<TradingSession[]>([]);
  const [holdings, setHoldings] = useState<Holding[]>([]);
  const [allTags, setAllTags] = useState<TagType[]>([]);
  const [selectedHoldings, setSelectedHoldings] = useState<string[]>([]);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [newTagInput, setNewTagInput] = useState("");
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const bodyTextRef = useRef("");

  useEffect(() => {
    async function load() {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return;

      const [{ data: e }, { data: s }, { data: h }, { data: t }, { data: et }, { data: eh }] = await Promise.all([
        supabase.from("journal_entries").select("*").eq("id", id).single(),
        supabase.from("trading_sessions").select("*").eq("user_id", session.user.id).order("sort_order"),
        supabase.from("holdings").select("*").eq("user_id", session.user.id).order("ticker"),
        supabase.from("tags").select("*").eq("user_id", session.user.id).order("name"),
        supabase.from("entry_tags").select("tag_id").eq("entry_id", id),
        supabase.from("entry_holdings").select("holding_id").eq("entry_id", id),
      ]);

      if (e) {
        setEntry(e);
        setTitle(e.title);
        setBody(e.body as JSONContent);
        bodyTextRef.current = e.body_text || "";
        setTradingDate(e.trading_date);
        setSessionId(e.session_id || "");
        setMood(e.mood as Mood | null);
        setIsDraft(e.is_draft);
      }

      setSessions(s || []);
      setHoldings(h || []);
      setAllTags(t || []);
      setSelectedTags((et || []).map((r: { tag_id: string }) => r.tag_id));
      setSelectedHoldings((eh || []).map((r: { holding_id: string }) => r.holding_id));
      setLoading(false);
    }
    load();
  }, [id]);

  const handleBodyChange = useCallback((content: JSONContent, text: string) => {
    setBody(content);
    bodyTextRef.current = text;
  }, []);

  async function handleSave() {
    if (!title.trim()) { alert("Judul tidak boleh kosong"); return; }
    setSaving(true);

    const bodyText = bodyTextRef.current;
    const excerpt = bodyText.slice(0, 160);
    const readingTime = estimateReadingTime(bodyText);

    const { error } = await supabase
      .from("journal_entries")
      .update({
        title: title.trim(),
        body,
        body_text: bodyText,
        excerpt,
        reading_time: readingTime,
        trading_date: tradingDate,
        session_id: sessionId || null,
        mood,
        is_draft: isDraft,
        published_at: !isDraft && entry?.is_draft ? new Date().toISOString() : entry?.published_at,
      })
      .eq("id", id);

    if (error) { alert("Gagal: " + error.message); setSaving(false); return; }

    await Promise.all([
      supabase.from("entry_tags").delete().eq("entry_id", id),
      supabase.from("entry_holdings").delete().eq("entry_id", id),
    ]);

    await Promise.all([
      selectedTags.length > 0 && supabase.from("entry_tags").insert(
        selectedTags.map((tag_id) => ({ entry_id: id, tag_id }))
      ),
      selectedHoldings.length > 0 && supabase.from("entry_holdings").insert(
        selectedHoldings.map((holding_id) => ({ entry_id: id, holding_id }))
      ),
    ]);

    router.push(`/dashboard/${id}`);
  }

  async function handleAddTag() {
    if (!newTagInput.trim()) return;
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) return;
    const name = newTagInput.trim();
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    const { data } = await supabase
      .from("tags")
      .upsert({ user_id: session.user.id, name, slug }, { onConflict: "user_id,slug" })
      .select().single();
    if (data) {
      setAllTags((prev) => [...prev.filter((t) => t.id !== data.id), data]);
      setSelectedTags((prev) => [...prev, data.id]);
    }
    setNewTagInput("");
  }

  if (loading) return <PageSpinner />;

  return (
    <div className="min-h-screen" style={{ background: "var(--background)" }}>
      <div
        className="sticky top-14 z-20 flex items-center gap-3 px-4 py-3 border-b"
        style={{ background: "var(--background)", borderColor: "var(--border)" }}
      >
        <button
          onClick={() => router.back()}
          className="w-8 h-8 rounded-lg flex items-center justify-center hover:opacity-70"
          style={{ background: "var(--muted)", color: "var(--muted-foreground)" }}
        >
          <ArrowLeft size={16} />
        </button>
        <span className="text-sm" style={{ color: "var(--muted-foreground)" }}>Edit Entry</span>
        <div className="ml-auto flex items-center gap-2">
          <label className="flex items-center gap-2 text-xs cursor-pointer" style={{ color: "var(--muted-foreground)" }}>
            <div
              className="relative w-9 h-5 rounded-full transition-colors cursor-pointer"
              style={{ background: isDraft ? "var(--border)" : "var(--primary)" }}
              onClick={() => setIsDraft(!isDraft)}
            >
              <div
                className="absolute top-0.5 w-4 h-4 rounded-full transition-transform"
                style={{ background: "white", transform: isDraft ? "translateX(2px)" : "translateX(18px)" }}
              />
            </div>
            {isDraft ? "Draft" : "Publish"}
          </label>
          <button
            onClick={handleSave}
            disabled={saving}
            className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold transition-opacity disabled:opacity-60"
            style={{ background: "var(--primary)", color: "var(--primary-foreground)" }}
          >
            <Save size={14} />
            {saving ? "Menyimpan..." : "Simpan"}
          </button>
        </div>
      </div>

      <div className="flex max-w-6xl mx-auto">
        <div className="flex-1 px-4 sm:px-8 py-8 max-w-3xl">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Judul entry..."
            className="w-full text-3xl sm:text-4xl font-bold mb-6 bg-transparent border-none outline-none"
            style={{ fontFamily: "var(--font-family-serif)", color: "var(--foreground)" }}
          />
          {body && Object.keys(body).length > 0 && (
            <EntryEditor content={body} onChange={handleBodyChange} />
          )}
        </div>

        <aside
          className="hidden xl:block w-64 flex-shrink-0 border-l sticky top-28 h-[calc(100vh-112px)] overflow-y-auto p-5 space-y-6"
          style={{ borderColor: "var(--border)" }}
        >
          <div>
            <label className="text-xs font-semibold block mb-1.5" style={{ color: "var(--muted-foreground)" }}>Tanggal Trading</label>
            <input type="date" value={tradingDate} onChange={(e) => setTradingDate(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-lg border outline-none"
              style={{ background: "var(--background)", color: "var(--foreground)", borderColor: "var(--border)" }} />
          </div>
          {sessions.length > 0 && (
            <div>
              <label className="text-xs font-semibold block mb-1.5" style={{ color: "var(--muted-foreground)" }}>Sesi Trading</label>
              <select value={sessionId} onChange={(e) => setSessionId(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border outline-none"
                style={{ background: "var(--background)", color: "var(--foreground)", borderColor: "var(--border)" }}>
                <option value="">Pilih sesi...</option>
                {sessions.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
              </select>
            </div>
          )}
          <MoodSelector value={mood} onChange={setMood} />
          <div>
            <label className="text-xs font-semibold flex items-center gap-1 mb-2" style={{ color: "var(--muted-foreground)" }}>
              <Tag size={11} /> Tags
            </label>
            <div className="flex gap-1 mb-2">
              <input type="text" value={newTagInput} onChange={(e) => setNewTagInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleAddTag()} placeholder="Tambah tag..."
                className="flex-1 px-2 py-1.5 text-xs rounded-lg border outline-none"
                style={{ background: "var(--background)", color: "var(--foreground)", borderColor: "var(--border)" }} />
              <button onClick={handleAddTag} className="px-2 py-1.5 text-xs rounded-lg"
                style={{ background: "var(--muted)", color: "var(--muted-foreground)" }}>+</button>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {allTags.map((t) => (
                <button key={t.id}
                  onClick={() => setSelectedTags((prev) => prev.includes(t.id) ? prev.filter((i) => i !== t.id) : [...prev, t.id])}
                  className="px-2 py-0.5 rounded-full text-xs font-medium transition-all"
                  style={{
                    background: selectedTags.includes(t.id) ? `${t.color}20` : "var(--muted)",
                    color: selectedTags.includes(t.id) ? t.color : "var(--muted-foreground)",
                    border: `1px solid ${selectedTags.includes(t.id) ? t.color + "40" : "transparent"}`,
                  }}>#{t.name}</button>
              ))}
            </div>
          </div>
          {holdings.length > 0 && (
            <div>
              <label className="text-xs font-semibold flex items-center gap-1 mb-2" style={{ color: "var(--muted-foreground)" }}>
                <Link2 size={11} /> Holdings Terkait
              </label>
              <div className="space-y-1">
                {holdings.map((h) => (
                  <button key={h.id}
                    onClick={() => setSelectedHoldings((prev) => prev.includes(h.id) ? prev.filter((i) => i !== h.id) : [...prev, h.id])}
                    className="flex items-center gap-2 w-full px-2.5 py-2 rounded-lg text-xs transition-all"
                    style={{
                      background: selectedHoldings.includes(h.id) ? "var(--muted)" : "transparent",
                      color: selectedHoldings.includes(h.id) ? "var(--foreground)" : "var(--muted-foreground)",
                      border: `1px solid ${selectedHoldings.includes(h.id) ? "var(--border)" : "transparent"}`,
                    }}>
                    <span className="font-bold">{h.ticker}</span>
                    <span className="truncate">{h.name}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
