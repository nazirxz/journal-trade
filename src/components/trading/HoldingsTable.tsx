"use client";

import { useState } from "react";
import { Pencil, ChevronUp, ChevronDown } from "lucide-react";
import { formatDate, formatCurrency } from "@/lib/utils";
import { PnLBadge } from "./PnLBadge";
import type { HoldingWithSector } from "@/types/database";

interface HoldingsTableProps {
  holdings: HoldingWithSector[];
  onEdit: (holding: HoldingWithSector) => void;
}

type SortKey = "ticker" | "avg_price" | "quantity" | "opened_at";

export function HoldingsTable({ holdings, onEdit }: HoldingsTableProps) {
  const [sortKey, setSortKey] = useState<SortKey>("opened_at");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");

  function toggleSort(key: SortKey) {
    if (sortKey === key) {
      setSortDir(sortDir === "asc" ? "desc" : "asc");
    } else {
      setSortKey(key);
      setSortDir("asc");
    }
  }

  const sorted = [...holdings].sort((a, b) => {
    const dir = sortDir === "asc" ? 1 : -1;
    if (sortKey === "ticker") return a.ticker.localeCompare(b.ticker) * dir;
    if (sortKey === "avg_price") return (a.avg_price - b.avg_price) * dir;
    if (sortKey === "quantity") return (a.quantity - b.quantity) * dir;
    if (sortKey === "opened_at") return a.opened_at.localeCompare(b.opened_at) * dir;
    return 0;
  });

  const SortIcon = ({ col }: { col: SortKey }) =>
    sortKey === col ? (
      sortDir === "asc" ? <ChevronUp size={12} /> : <ChevronDown size={12} />
    ) : null;

  const thStyle =
    "px-3 py-2.5 text-left text-xs font-medium text-muted-foreground whitespace-nowrap cursor-pointer select-none hover:text-foreground transition-colors";

  if (holdings.length === 0) {
    return (
      <div className="text-center py-16 text-sm text-muted-foreground border border-border rounded-lg">
        Belum ada holdings. Tambah saham yang kamu pegang.
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-lg border border-border">
      <table className="w-full text-sm">
        <thead>
          <tr className="bg-muted border-b border-border">
            <th className={thStyle} onClick={() => toggleSort("ticker")}>
              <span className="flex items-center gap-1">Ticker <SortIcon col="ticker" /></span>
            </th>
            <th className={`${thStyle} hidden sm:table-cell`}>Nama</th>
            <th className={`${thStyle} hidden md:table-cell`}>Sektor</th>
            <th className={thStyle} onClick={() => toggleSort("avg_price")}>
              <span className="flex items-center gap-1">Avg Price <SortIcon col="avg_price" /></span>
            </th>
            <th className={thStyle} onClick={() => toggleSort("quantity")}>
              <span className="flex items-center gap-1">Lot <SortIcon col="quantity" /></span>
            </th>
            <th className={`${thStyle} hidden sm:table-cell`}>Nilai</th>
            <th className={thStyle}>Status</th>
            <th className={thStyle} onClick={() => toggleSort("opened_at")}>
              <span className="flex items-center gap-1">Tanggal <SortIcon col="opened_at" /></span>
            </th>
            <th className={thStyle} />
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {sorted.map((h) => (
            <tr key={h.id} className="bg-background hover:bg-surface transition-colors">
              <td className="px-3 py-3 font-semibold text-sm text-foreground">{h.ticker}</td>
              <td className="px-3 py-3 hidden sm:table-cell text-xs text-muted-foreground">
                {h.name || "—"}
              </td>
              <td className="px-3 py-3 hidden md:table-cell">
                {h.sector ? (
                  <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                    <span className="w-1.5 h-1.5 rounded-full" style={{ background: h.sector.color }} />
                    {h.sector.name}
                  </span>
                ) : (
                  <span className="text-muted-foreground">—</span>
                )}
              </td>
              <td className="px-3 py-3 text-sm text-foreground tabular-nums">
                Rp {formatCurrency(h.avg_price)}
              </td>
              <td className="px-3 py-3 text-sm text-foreground tabular-nums">{h.quantity}</td>
              <td className="px-3 py-3 text-xs hidden sm:table-cell text-foreground tabular-nums">
                Rp {formatCurrency(h.avg_price * h.quantity * 100)}
              </td>
              <td className="px-3 py-3">
                <PnLBadge
                  avgPrice={h.avg_price}
                  closePrice={h.close_price}
                  quantity={h.quantity}
                  showAmount={false}
                />
              </td>
              <td className="px-3 py-3 text-xs text-muted-foreground whitespace-nowrap">
                {formatDate(h.opened_at)}
              </td>
              <td className="px-3 py-3">
                <button
                  onClick={() => onEdit(h)}
                  className="w-7 h-7 rounded-md flex items-center justify-center text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
                >
                  <Pencil size={12} />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
