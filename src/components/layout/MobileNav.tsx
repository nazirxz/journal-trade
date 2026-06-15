"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, Clock, Layers, TrendingUp, BarChart2 } from "lucide-react";
import { cn } from "@/lib/utils";

const items = [
  { href: "/dashboard", icon: BookOpen, label: "Jurnal" },
  { href: "/dashboard/sessions", icon: Clock, label: "Sesi" },
  { href: "/dashboard/sectors", icon: Layers, label: "Sektor" },
  { href: "/dashboard/holdings", icon: TrendingUp, label: "Holdings" },
  { href: "/dashboard/analytics", icon: BarChart2, label: "Analitik" },
];

export function MobileNav() {
  const pathname = usePathname();

  return (
    <nav
      className="lg:hidden fixed bottom-0 left-0 right-0 z-30 border-t flex items-center"
      style={{ background: "var(--background)", borderColor: "var(--border)" }}
    >
      {items.map(({ href, icon: Icon, label }) => {
        const isActive = pathname === href || (href !== "/dashboard" && pathname.startsWith(href));
        return (
          <Link
            key={href}
            href={href}
            className={cn("flex-1 flex flex-col items-center justify-center py-3 gap-1 text-[10px] font-medium transition-colors")}
            style={{ color: isActive ? "var(--foreground)" : "var(--muted-foreground)" }}
          >
            <Icon size={20} strokeWidth={isActive ? 2.5 : 1.5} />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
