import { TrendingUp, TrendingDown } from "lucide-react";
import { formatCurrency } from "@/lib/utils";

interface PnLBadgeProps {
  avgPrice: number;
  closePrice?: number | null;
  quantity: number;
  showAmount?: boolean;
}

export function PnLBadge({ avgPrice, closePrice, quantity, showAmount = true }: PnLBadgeProps) {
  if (!closePrice) {
    return (
      <span className="inline-flex items-center text-xs px-2 py-0.5 rounded-full font-medium bg-muted text-muted-foreground">
        Open
      </span>
    );
  }

  const pnl = (closePrice - avgPrice) * quantity;
  const pnlPct = ((closePrice - avgPrice) / avgPrice) * 100;
  const isPositive = pnl >= 0;

  return (
    <span
      className={`inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full font-medium ${
        isPositive
          ? "text-emerald-600 dark:text-emerald-400"
          : "text-red-600 dark:text-red-400"
      }`}
    >
      {isPositive ? <TrendingUp size={11} /> : <TrendingDown size={11} />}
      {pnlPct.toFixed(1)}%
      {showAmount && (
        <span className="text-muted-foreground">
          ({isPositive ? "+" : "−"}Rp {formatCurrency(Math.abs(pnl))})
        </span>
      )}
    </span>
  );
}
