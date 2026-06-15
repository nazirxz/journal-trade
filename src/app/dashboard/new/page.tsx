"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { EntryEditor } from "@/components/journal/EntryEditor";
import { EntryMetaPanel } from "@/components/journal/EntryMetaPanel";
import { Drawer } from "@/components/ui/Drawer";
import { estimateReadingTime } from "@/lib/reading-time";
import { Save, ArrowLeft, SlidersHorizontal } from "lucide-react";
import type { JSONContent } from "@tiptap/react";
import type { TradingSession, Holding, Tag as TagType, Mood } from "@/types/database";

export default function NewEntryPage() {
  const router = useRouter();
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
  const [saveMsg, setSaveMsg] = useState("");
  const [metaOpen, setMetaOpen] = useState(false);
  const bodyTextRef = useRef("");
  const debounceRef = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    async function load() {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return;

      const [{ data: s }, { data: h }, { data: t }] = await Promise.all([
        supabase.from("trading_sessions").select("*").eq("user_id", session.user.id).order("sort_order"),
        supabase.from("holdings").select("*").eq("user_id", session.user.id).eq("status", "open").order("ticker"),
        supabase.from("tags").select("*").eq("user_id", session.user.id).order("name"),
      ]);

      setSessions(s || []);
      setHoldings(h || []);
      setAllTags(t || []);
    }
    load();
  }, []);

  const handleBodyChange = useCallback((content: JSONContent, text: string) => {
    setBody(content);
    bodyTextRef.current = text;
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      setSaveMsg("Draft tersimpan otomatis...");
      setTimeout(() => setSaveMsg(""), 2000);
    }, 2000);
  }, []);

  async function handleSave() {
    if (!title.trim()) {
      alert("Judul tidak boleh kosong");
      return;
    }
    setSaving(true);

    const { data: { session } } = await supabase.auth.getSession();
    if (!session) return;

    const bodyText = bodyTextRef.current;
    const excerpt = bodyText.slice(0, 160) || "";
    const readingTime = estimateReadingTime(bodyText);

    const { data: entry, error } = await supabase
      .from("journal_entries")
      .insert({
        user_id: session.user.id,
        title: title.trim(),
        body,
        body_text: bodyText,
        excerpt,
        reading_time: readingTime,
        trading_date: tradingDate,
        session_id: sessionId || null,
        mood,
        is_draft: isDraft,
        published_at: !isDraft ? new Date().toISOString() : null,
      })
      .select()
      .single();

    if (error || !entry) {
      alert("Gagal menyimpan: " + error?.message);
      setSaving(false);
      return;
    }

    if (selectedTags.length > 0) {
      await supabase.from("entry_tags").insert(
        selectedTags.map((tag_id) => ({ entry_id: entry.id, tag_id }))
      );
    }
    if (selectedHoldings.length > 0) {
      await supabase.from("entry_holdings").insert(
        selectedHoldings.map((holding_id) => ({ entry_id: entry.id, holding_id }))
      );
    }

    router.push(`/dashboard/${entry.id}`);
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
      .select()
      .single();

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

  return (
    <div className="min-h-screen bg-background">
      {/* Sticky top bar */}
      <div className="sticky top-14 z-20 flex items-center gap-3 px-4 py-2.5 border-b border-border bg-background">
        <button
          onClick={() => router.back()}
          className="w-8 h-8 rounded-md flex items-center justify-center text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
        >
          <ArrowLeft size={16} />
        </button>
        <span className="text-sm text-muted-foreground truncate">
          {saveMsg || "Entry baru"}
        </span>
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
        {/* Main editor */}
        <div className="flex-1 px-4 sm:px-8 py-8 max-w-3xl min-w-0">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Judul entry..."
            className="w-full text-3xl sm:text-4xl font-bold tracking-tight mb-6 bg-transparent border-none outline-none text-foreground placeholder:text-muted-foreground/50"
          />
          <EntryEditor content={body} onChange={handleBodyChange} />
        </div>

        {/* Desktop sidebar meta */}
        <aside className="hidden xl:block w-64 shrink-0 border-l border-border sticky top-[6.5rem] h-[calc(100vh-6.5rem)] overflow-y-auto p-5">
          <EntryMetaPanel {...metaProps} />
        </aside>
      </div>

      {/* Mobile meta drawer */}
      <Drawer open={metaOpen} onClose={() => setMetaOpen(false)} title="Detail Entry">
        <EntryMetaPanel {...metaProps} />
      </Drawer>
    </div>
  );
}
