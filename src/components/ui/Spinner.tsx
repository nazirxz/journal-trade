export function Spinner({ size = 20 }: { size?: number }) {
  return (
    <div
      className="border-2 border-current border-t-transparent rounded-full animate-spin inline-block"
      style={{ width: size, height: size, color: "var(--muted-foreground)" }}
    />
  );
}

export function PageSpinner() {
  return (
    <div className="flex items-center justify-center min-h-[300px]">
      <Spinner size={32} />
    </div>
  );
}
