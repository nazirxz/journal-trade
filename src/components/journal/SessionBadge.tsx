interface SessionBadgeProps {
  label: string;
  color: string;
  size?: "sm" | "md";
}

export function SessionBadge({ label, color, size = "sm" }: SessionBadgeProps) {
  const padding = size === "sm" ? "px-2 py-0.5 text-xs" : "px-2.5 py-1 text-sm";
  return (
    <span
      className={`inline-flex items-center rounded-full font-medium ${padding}`}
      style={{
        background: `${color}20`,
        color: color,
        border: `1px solid ${color}40`,
      }}
    >
      {label}
    </span>
  );
}
