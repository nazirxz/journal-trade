"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { PageSpinner } from "@/components/ui/Spinner";
import { InstallButton } from "@/components/pwa/InstallPrompt";
import { LogOut, Save } from "lucide-react";
import type { Profile } from "@/types/database";

const inputClass =
  "w-full px-3 py-2.5 text-sm rounded-lg border border-border bg-background text-foreground outline-none focus:border-foreground/40 transition-colors";

export default function SettingsPage() {
  const router = useRouter();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [email, setEmail] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    async function load() {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return;
      setEmail(session.user.email || "");

      const { data } = await supabase.from("profiles").select("*").eq("id", session.user.id).single();
      if (data) {
        setProfile(data);
        setDisplayName(data.display_name || "");
      }
      setLoading(false);
    }
    load();
  }, []);

  async function handleSave() {
    setSaving(true);
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) return;
    await supabase.from("profiles").update({ display_name: displayName }).eq("id", session.user.id);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
    setSaving(false);
  }

  async function handleLogout() {
    await supabase.auth.signOut();
    router.replace("/login");
  }

  if (loading) return <PageSpinner />;

  return (
    <div className="max-w-xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold tracking-tight mb-8 text-foreground">Pengaturan</h1>

      <div className="space-y-4">
        {/* Profile */}
        <div className="rounded-lg border border-border p-5">
          <h2 className="font-medium mb-4 text-foreground">Profil</h2>
          <div className="space-y-3">
            <div>
              <label className="text-xs font-medium block mb-1.5 text-muted-foreground">Nama Tampilan</label>
              <input type="text" value={displayName} onChange={(e) => setDisplayName(e.target.value)} className={inputClass} />
            </div>
            <div>
              <label className="text-xs font-medium block mb-1.5 text-muted-foreground">Email</label>
              <input type="email" value={email} disabled className={`${inputClass} bg-muted opacity-60`} />
            </div>
            <button
              onClick={handleSave}
              disabled={saving}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium transition-opacity disabled:opacity-60 ${
                saved ? "bg-emerald-600 text-white" : "bg-primary text-primary-foreground hover:opacity-90"
              }`}
            >
              <Save size={14} />
              {saved ? "Tersimpan!" : saving ? "Menyimpan..." : "Simpan Profil"}
            </button>
          </div>
        </div>

        {/* Appearance */}
        <div className="rounded-lg border border-border p-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-medium text-foreground">Tampilan</h2>
              <p className="text-xs mt-0.5 text-muted-foreground">Mode gelap / terang</p>
            </div>
            <ThemeToggle />
          </div>
        </div>

        {/* Install app */}
        <div className="rounded-lg border border-border p-5">
          <h2 className="font-medium mb-1 text-foreground">Aplikasi</h2>
          <p className="text-xs mb-4 text-muted-foreground">
            Pasang Trade Journal di HP atau desktop agar bisa dibuka seperti aplikasi biasa.
          </p>
          <InstallButton />
        </div>

        {/* Account */}
        <div className="rounded-lg border border-border p-5">
          <h2 className="font-medium mb-4 text-foreground">Akun</h2>
          <p className="text-sm text-muted-foreground">
            Bergabung: {profile ? new Date(profile.created_at).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" }) : "—"}
          </p>
          <button
            onClick={handleLogout}
            className="flex items-center gap-1.5 mt-4 px-4 py-2 rounded-lg text-sm font-medium text-red-600 dark:text-red-400 border border-border hover:bg-muted transition-colors"
          >
            <LogOut size={14} />
            Keluar
          </button>
        </div>
      </div>
    </div>
  );
}
