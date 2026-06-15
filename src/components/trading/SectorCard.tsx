"use client";

import { Pencil, Trash2 } from "lucide-react";
import type { Sector } from "@/types/database";

interface SectorCardProps {
  sector: Sector & { holdings_count: number };
  onEdit: (sector: Sector) => void;
  onDelete: (id: string) => void;
}

export function SectorCard({ sector, onEdit, onDelete }: SectorCardProps) {
  return (
    <div
      className="relative rounded-xl border p-4 transition-shadow hover:shadow-sm"
      style={{ borderColor: `${sector.color}40`, borderLeftWidth: 4, borderLeftColor: sector.color, background: "var(--background)" }}
    >
      <div className="flex items-start justify-between mb-2">
        <div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full" style={{ background: sector.color }} />
            <span className="font-semibold text-sm" style={{ color: "var(--foreground)" }}>
              {sector.name}
            </span>
          </div>
          {sector.code && (
            <span className="text-xs mt-0.5" style={{ color: "var(--muted-foreground)" }}>
              {sector.code}
            </span>
          )}
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={() => onEdit(sector)}
            className="w-7 h-7 rounded-lg flex items-center justify-center transition-colors hover:opacity-70"
            style={{ background: "var(--muted)", color: "var(--muted-foreground)" }}
          >
            <Pencil size={12} />
          </button>
          <button
            onClick={() => onDelete(sector.id)}
            className="w-7 h-7 rounded-lg flex items-center justify-center transition-colors hover:opacity-70"
            style={{ background: "#fee2e2", color: "#b91c1c" }}
          >
            <Trash2 size={12} />
          </button>
        </div>
      </div>

      {sector.description && (
        <p className="text-xs mb-3 line-clamp-2" style={{ color: "var(--muted-foreground)" }}>
          {sector.description}
        </p>
      )}

      <div className="text-xs" style={{ color: "var(--muted-foreground)" }}>
        <span className="font-semibold" style={{ color: "var(--foreground)" }}>
          {sector.holdings_count}
        </span>{" "}
        holdings
      </div>
    </div>
  );
}
