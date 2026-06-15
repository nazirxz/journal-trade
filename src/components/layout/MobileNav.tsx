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
      className="lg:hidden fixed bottom-0 left-0 right-0 z-30 border-t border-border bg-background/90 backdrop-blur flex items-stretch"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      {items.map(({ href, icon: Icon, label }) => {
        const isActive =
          pathname === href ||
          (href !== "/dashboard" && pathname.startsWith(href));
        return (
          <Link
            key={href}
            href={href}
            className={cn(
              "flex-1 flex flex-col items-center justify-center py-2.5 gap-1 text-[10px] transition-colors",
              isActive ? "text-foreground font-medium" : "text-muted-foreground"
            )}
          >
            <Icon size={20} strokeWidth={isActive ? 2.4 : 1.7} />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
