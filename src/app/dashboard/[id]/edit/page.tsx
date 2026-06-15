"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { EntryEditor } from "@/components/journal/EntryEditor";
import { EntryMetaPanel } from "@/components/journal/EntryMetaPanel";
import { Drawer } from "@/components/ui/Drawer";
import { PageSpinner } from "@/components/ui/Spinner";
import { estimateReadingTime } from "@/lib/reading-time";
import { Save, ArrowLeft, SlidersHorizontal } from "lucide-react";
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
  const [metaOpen, setMetaOpen] = useState(false);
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

  const metaProps = {
    tradingDate, setTradingDate, sessionId, setSessionId, mood, setMood,
    sessions, holdings, allTags, selectedTags, setSelectedTags,
    selectedHoldings, setSelectedHoldings, newTagInput, setNewTagInput,
    onAddTag: handleAddTag,
  };

  if (loading) return <PageSpinner />;

  return (
    <div className="min-h-screen bg-background">
      <div className="sticky top-14 z-20 flex items-center gap-3 px-4 py-2.5 border-b border-border bg-background">
        <button
          onClick={() => router.back()}
          className="w-8 h-8 rounded-md flex items-center justify-center text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
        >
          <ArrowLeft size={16} />
        </button>
        <span className="text-sm text-muted-foreground">Edit Entry</span>
        <div className="ml-auto flex items-center gap-2">
          <button
            onClick={() => setMetaOpen(true)}
            className="xl:hidden flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium bg-muted text-muted-foreground hover:text-foreground transition-colors"
          >
            <SlidersHorizontal size={13} />
            Detail
          </button>
          <button
            onClick={() => setIsDraft(!isDraft)}
            className="flex items-center gap-2 text-xs text-muted-foreground"
          >
            <span
              className={`relative w-9 h-5 rounded-full transition-colors ${isDraft ? "bg-border" : "bg-primary"}`}
            >
              <span
                className="absolute top-0.5 w-4 h-4 rounded-full bg-white transition-transform"
                style={{ transform: isDraft ? "translateX(2px)" : "translateX(18px)" }}
              />
            </span>
            {isDraft ? "Draft" : "Publish"}
          </button>
          <button
            onClick={handleSave}
            disabled={saving}
            className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium bg-primary text-primary-foreground transition-opacity disabled:opacity-60 hover:opacity-90"
          >
            <Save size={14} />
            <span className="hidden sm:inline">{saving ? "Menyimpan..." : "Simpan"}</span>
          </button>
        </div>
      </div>

      <div className="flex max-w-6xl mx-auto">
        <div className="flex-1 px-4 sm:px-8 py-8 max-w-3xl min-w-0">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Judul entry..."
            className="w-full text-3xl sm:text-4xl font-bold tracking-tight mb-6 bg-transparent border-none outline-none text-foreground placeholder:text-muted-foreground/50"
          />
          {body && Object.keys(body).length > 0 && (
            <EntryEditor content={body} onChange={handleBodyChange} />
          )}
        </div>

        <aside className="hidden xl:block w-64 shrink-0 border-l border-border sticky top-[6.5rem] h-[calc(100vh-6.5rem)] overflow-y-auto p-5">
          <EntryMetaPanel {...metaProps} />
        </aside>
      </div>

      <Drawer open={metaOpen} onClose={() => setMetaOpen(false)} title="Detail Entry">
        <EntryMetaPanel {...metaProps} />
      </Drawer>
    </div>
  );
}
