"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { PageSpinner } from "@/components/ui/Spinner";
import { LogOut, Save } from "lucide-react";
import type { Profile } from "@/types/database";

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

  const sectionClass = "rounded-xl border p-5";
  const sectionStyle = { borderColor: "var(--border)", background: "var(--background)" };

  return (
    <div className="max-w-xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-8" style={{ fontFamily: "var(--font-family-serif)", color: "var(--foreground)" }}>
        Pengaturan
      </h1>

      <div className="space-y-5">
        {/* Profile */}
        <div className={sectionClass} style={sectionStyle}>
          <h2 className="font-semibold mb-4" style={{ color: "var(--foreground)" }}>Profil</h2>
          <div className="space-y-3">
            <div>
              <label className="text-xs font-semibold block mb-1.5" style={{ color: "var(--muted-foreground)" }}>Nama Tampilan</label>
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="w-full px-3 py-2.5 text-sm rounded-lg border outline-none"
                style={{ background: "var(--background)", color: "var(--foreground)", borderColor: "var(--border)" }}
              />
            </div>
            <div>
              <label className="text-xs font-semibold block mb-1.5" style={{ color: "var(--muted-foreground)" }}>Email</label>
              <input
                type="email"
                value={email}
                disabled
                className="w-full px-3 py-2.5 text-sm rounded-lg border outline-none opacity-60"
                style={{ background: "var(--muted)", color: "var(--foreground)", borderColor: "var(--border)" }}
              />
            </div>
            <button
              onClick={handleSave}
              disabled={saving}
              className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold transition-opacity disabled:opacity-60"
              style={{ background: saved ? "#22c55e" : "var(--primary)", color: "var(--primary-foreground)" }}
            >
              <Save size={14} />
              {saved ? "Tersimpan!" : saving ? "Menyimpan..." : "Simpan Profil"}
            </button>
          </div>
        </div>

        {/* Appearance */}
        <div className={sectionClass} style={sectionStyle}>
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-semibold" style={{ color: "var(--foreground)" }}>Tampilan</h2>
              <p className="text-xs mt-0.5" style={{ color: "var(--muted-foreground)" }}>
                Mode gelap / terang
              </p>
            </div>
            <ThemeToggle />
          </div>
        </div>

        {/* Account */}
        <div className={sectionClass} style={sectionStyle}>
          <h2 className="font-semibold mb-4" style={{ color: "var(--foreground)" }}>Akun</h2>
          <div className="space-y-3 text-sm" style={{ color: "var(--muted-foreground)" }}>
            <p>Bergabung: {profile ? new Date(profile.created_at).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" }) : "—"}</p>
          </div>
          <button
            onClick={handleLogout}
            className="flex items-center gap-1.5 mt-4 px-4 py-2 rounded-lg text-sm font-medium transition-opacity hover:opacity-80"
            style={{ background: "#fee2e2", color: "#b91c1c" }}
          >
            <LogOut size={14} />
            Keluar
          </button>
        </div>
      </div>
    </div>
  );
}
