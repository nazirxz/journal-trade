export function estimateReadingTime(bodyText: string): number {
  const words = bodyText.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 200));
}

export function extractTextFromTiptap(body: Record<string, unknown>): string {
  if (!body || !body.content) return "";
  const texts: string[] = [];

  function traverse(node: unknown) {
    if (!node || typeof node !== "object") return;
    const n = node as Record<string, unknown>;
    if (n.type === "text" && typeof n.text === "string") {
      texts.push(n.text);
    }
    if (Array.isArray(n.content)) {
      n.content.forEach(traverse);
    }
  }

  traverse(body);
  return texts.join(" ");
}
