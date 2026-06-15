"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  BarChart2,
  Clock,
  Layers,
  TrendingUp,
  Settings,
  PenSquare,
} from "lucide-react";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/dashboard", icon: BookOpen, label: "Jurnal" },
  { href: "/dashboard/sessions", icon: Clock, label: "Sesi Trading" },
  { href: "/dashboard/sectors", icon: Layers, label: "Sektor" },
  { href: "/dashboard/holdings", icon: TrendingUp, label: "Holdings" },
  { href: "/dashboard/analytics", icon: BarChart2, label: "Analitik" },
  { href: "/dashboard/settings", icon: Settings, label: "Pengaturan" },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside
      className="hidden lg:flex flex-col w-56 min-h-screen border-r sticky top-0 h-screen"
      style={{ background: "var(--background)", borderColor: "var(--border)" }}
    >
      <div className="p-5 border-b" style={{ borderColor: "var(--border)" }}>
        <Link href="/dashboard" className="flex items-center gap-2">
          <BookOpen size={22} style={{ color: "var(--foreground)" }} />
          <span className="font-bold text-base" style={{ fontFamily: "var(--font-family-serif)", color: "var(--foreground)" }}>
            Trade Journal
          </span>
        </Link>
      </div>

      <nav className="flex-1 p-3 space-y-0.5">
        {navItems.map(({ href, icon: Icon, label }) => {
          const isActive = pathname === href || (href !== "/dashboard" && pathname.startsWith(href));
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
                isActive ? "font-semibold" : "hover:opacity-70"
              )}
              style={{
                background: isActive ? "var(--muted)" : "transparent",
                color: isActive ? "var(--foreground)" : "var(--muted-foreground)",
              }}
            >
              <Icon size={17} />
              {label}
            </Link>
          );
        })}
      </nav>

      <div className="p-3 border-t" style={{ borderColor: "var(--border)" }}>
        <Link
          href="/dashboard/new"
          className="flex items-center justify-center gap-2 w-full py-2.5 rounded-lg text-sm font-semibold transition-opacity hover:opacity-80"
          style={{ background: "var(--primary)", color: "var(--primary-foreground)" }}
        >
          <PenSquare size={16} />
          Tulis Entry
        </Link>
      </div>
    </aside>
  );
}
