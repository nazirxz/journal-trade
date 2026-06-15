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
    <aside className="hidden lg:flex flex-col w-56 shrink-0 border-r border-border bg-background sticky top-0 h-screen">
      <div className="px-5 h-14 flex items-center border-b border-border">
        <Link href="/dashboard" className="flex items-center gap-2">
          <BookOpen size={20} className="text-foreground" />
          <span className="font-semibold text-[15px] tracking-tight text-foreground">
            Trade Journal
          </span>
        </Link>
      </div>

      <nav className="flex-1 p-3 space-y-0.5">
        {navItems.map(({ href, icon: Icon, label }) => {
          const isActive =
            pathname === href ||
            (href !== "/dashboard" && pathname.startsWith(href));
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-colors",
                isActive
                  ? "bg-muted text-foreground font-medium"
                  : "text-muted-foreground hover:text-foreground hover:bg-surface"
              )}
            >
              <Icon size={17} className="shrink-0" />
              {label}
            </Link>
          );
        })}
      </nav>

      <div className="p-3 border-t border-border">
        <Link
          href="/dashboard/new"
          className="flex items-center justify-center gap-2 w-full py-2.5 rounded-lg text-sm font-medium bg-primary text-primary-foreground transition-opacity hover:opacity-90"
        >
          <PenSquare size={16} />
          Tulis Entry
        </Link>
      </div>
    </aside>
  );
}
