"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { PenSquare } from "lucide-react";

export function ComposeFab() {
  const pathname = usePathname();

  // Hide on the composer/editor itself to avoid redundancy
  if (pathname === "/dashboard/new" || pathname.endsWith("/edit")) return null;

  return (
    <Link
      href="/dashboard/new"
      aria-label="Tulis entry baru"
      className="lg:hidden fixed right-4 z-30 w-14 h-14 rounded-full bg-primary text-primary-foreground shadow-lg flex items-center justify-center transition-transform active:scale-95"
      style={{ bottom: "calc(env(safe-area-inset-bottom) + 4.5rem)" }}
    >
      <PenSquare size={22} />
    </Link>
  );
}
