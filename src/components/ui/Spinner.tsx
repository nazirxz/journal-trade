export function Spinner({ size = 20 }: { size?: number }) {
  return (
    <div
      className="border-2 border-current border-t-transparent rounded-full animate-spin inline-block text-muted-foreground"
      style={{ width: size, height: size }}
    />
  );
}

export function PageSpinner() {
  return (
    <div className="flex items-center justify-center min-h-[300px]">
      <Spinner size={28} />
    </div>
  );
}
