interface SessionBadgeProps {
  label: string;
  color: string;
  size?: "sm" | "md";
}

export function SessionBadge({ label, color, size = "sm" }: SessionBadgeProps) {
  const text = size === "sm" ? "text-xs" : "text-sm";
  return (
    <span className={`inline-flex items-center gap-1.5 font-medium text-muted-foreground ${text}`}>
      <span
        className="w-1.5 h-1.5 rounded-full shrink-0"
        style={{ background: color }}
      />
      {label}
    </span>
  );
}
