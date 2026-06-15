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
      <span className="text-xs px-2 py-0.5 rounded-full font-medium" style={{ background: "#dbeafe", color: "#1d4ed8" }}>
        Open
      </span>
    );
  }

  const pnl = (closePrice - avgPrice) * quantity;
  const pnlPct = ((closePrice - avgPrice) / avgPrice) * 100;
  const isPositive = pnl >= 0;

  return (
    <span
      className="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full font-medium"
      style={{
        background: isPositive ? "#dcfce7" : "#fee2e2",
        color: isPositive ? "#15803d" : "#b91c1c",
      }}
    >
      {isPositive ? <TrendingUp size={10} /> : <TrendingDown size={10} />}
      {pnlPct.toFixed(1)}%
      {showAmount && (
        <span>
          {" "}({isPositive ? "+" : ""}Rp {formatCurrency(Math.abs(pnl))})
        </span>
      )}
    </span>
  );
}
