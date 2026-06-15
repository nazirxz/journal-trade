interface TagBadgeProps {
  name: string;
  color?: string;
}

export function TagBadge({ name, color = "#6366f1" }: TagBadgeProps) {
  return (
    <span
      className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium"
      style={{
        background: `${color}15`,
        color: color,
        border: `1px solid ${color}30`,
      }}
    >
      #{name}
    </span>
  );
}
