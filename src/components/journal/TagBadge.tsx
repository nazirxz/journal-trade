interface TagBadgeProps {
  name: string;
}

export function TagBadge({ name }: TagBadgeProps) {
  return (
    <span className="inline-flex items-center text-xs text-muted-foreground hover:text-foreground transition-colors">
      #{name}
    </span>
  );
}
