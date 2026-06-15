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
    <header className="sticky top-0 z-30 border-b border-border bg-background/80 backdrop-blur px-4 h-14 flex items-center justify-between lg:px-6">
      {/* Mobile brand */}
      <Link href="/dashboard" className="flex items-center gap-2 lg:hidden">
        <span className="font-semibold text-[15px] tracking-tight text-foreground">
          Trade Journal
        </span>
      </Link>

      <div className="hidden lg:block" />

      <div className="flex items-center gap-2">
        <Link
          href="/dashboard/new"
          className="hidden sm:flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium bg-primary text-primary-foreground transition-opacity hover:opacity-90"
        >
          <PenSquare size={13} />
          Tulis
        </Link>

        <ThemeToggle />

        {/* User dropdown */}
        <div className="relative" ref={ref}>
          <button
            onClick={() => setOpen(!open)}
            className="w-9 h-9 rounded-full flex items-center justify-center text-xs font-semibold bg-primary text-primary-foreground transition-opacity hover:opacity-90"
          >
            {initials}
          </button>

          {open && (
            <div className="absolute right-0 top-11 w-48 rounded-lg shadow-lg border border-border bg-background py-1 z-50">
              <div className="px-3 py-2 text-xs text-muted-foreground truncate">
                {displayName}
              </div>
              <div className="h-px mx-2 my-1 bg-border" />
              <Link
                href="/dashboard/settings"
                className="flex items-center gap-2 px-3 py-2 text-sm text-foreground hover:bg-surface transition-colors"
                onClick={() => setOpen(false)}
              >
                <User size={14} />
                Pengaturan
              </Link>
              <button
                onClick={handleLogout}
                className="flex items-center gap-2 w-full px-3 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-surface transition-colors"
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
