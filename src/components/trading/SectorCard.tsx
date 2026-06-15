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
    <div className="group rounded-lg border border-border p-4 transition-colors hover:bg-surface">
      <div className="flex items-start justify-between mb-2">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span
              className="w-2.5 h-2.5 rounded-full shrink-0"
              style={{ background: sector.color }}
            />
            <span className="font-medium text-sm text-foreground truncate">
              {sector.name}
            </span>
          </div>
          {sector.code && (
            <span className="text-xs mt-1 ml-4.5 text-muted-foreground block">
              {sector.code}
            </span>
          )}
        </div>
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={() => onEdit(sector)}
            className="w-7 h-7 rounded-md flex items-center justify-center text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
          >
            <Pencil size={12} />
          </button>
          <button
            onClick={() => onDelete(sector.id)}
            className="w-7 h-7 rounded-md flex items-center justify-center text-muted-foreground hover:bg-muted hover:text-red-600 dark:hover:text-red-400 transition-colors"
          >
            <Trash2 size={12} />
          </button>
        </div>
      </div>

      {sector.description && (
        <p className="text-xs mb-3 line-clamp-2 text-muted-foreground">
          {sector.description}
        </p>
      )}

      <div className="text-xs text-muted-foreground">
        <span className="font-medium text-foreground">{sector.holdings_count}</span>{" "}
        holdings
      </div>
    </div>
  );
}
