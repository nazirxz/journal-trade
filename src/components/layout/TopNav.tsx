"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { PenSquare, LogOut, User } from "lucide-react";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { supabase } from "@/lib/supabase";
import { useState, useRef, useEffect } from "react";

interface TopNavProps {
  displayName?: string | null;
}

export function TopNav({ displayName }: TopNavProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handler(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  async function handleLogout() {
    await supabase.auth.signOut();
    router.replace("/login");
  }

  const initials = displayName
    ? displayName.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2)
    : "TJ";

  return (
    <header
      className="sticky top-0 z-30 border-b px-4 h-14 flex items-center justify-between lg:px-6"
      style={{ background: "var(--background)", borderColor: "var(--border)" }}
    >
      {/* Mobile brand */}
      <Link href="/dashboard" className="flex items-center gap-2 lg:hidden">
        <span className="font-bold text-base" style={{ fontFamily: "var(--font-family-serif)", color: "var(--foreground)" }}>
          Trade Journal
        </span>
      </Link>

      <div className="hidden lg:block" />

      <div className="flex items-center gap-2">
        <Link
          href="/dashboard/new"
          className="hidden sm:flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold transition-opacity hover:opacity-80"
          style={{ background: "var(--primary)", color: "var(--primary-foreground)" }}
        >
          <PenSquare size={13} />
          Tulis
        </Link>

        <ThemeToggle />

        {/* User dropdown */}
        <div className="relative" ref={ref}>
          <button
            onClick={() => setOpen(!open)}
            className="w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold transition-opacity hover:opacity-80"
            style={{ background: "var(--primary)", color: "var(--primary-foreground)" }}
          >
            {initials}
          </button>

          {open && (
            <div
              className="absolute right-0 top-11 w-44 rounded-xl shadow-lg border py-1 z-50"
              style={{ background: "var(--background)", borderColor: "var(--border)" }}
            >
              <div className="px-3 py-2 text-xs" style={{ color: "var(--muted-foreground)" }}>
                {displayName}
              </div>
              <div className="h-px mx-3 my-1" style={{ background: "var(--border)" }} />
              <Link
                href="/dashboard/settings"
                className="flex items-center gap-2 px-3 py-2 text-sm transition-colors hover:opacity-70"
                style={{ color: "var(--foreground)" }}
                onClick={() => setOpen(false)}
              >
                <User size={14} />
                Pengaturan
              </Link>
              <button
                onClick={handleLogout}
                className="flex items-center gap-2 w-full px-3 py-2 text-sm transition-colors hover:opacity-70"
                style={{ color: "var(--destructive)" }}
              >
                <LogOut size={14} />
                Keluar
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
