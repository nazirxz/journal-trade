// Generate PWA PNG icons from public/icon.svg using sharp.
// Run: node scripts/gen-icons.mjs
import sharp from "sharp";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const __dirname = dirname(fileURLToPath(import.meta.url));
const publicDir = join(__dirname, "..", "public");
const svg = readFileSync(join(publicDir, "icon.svg"));

const BG = "#18181b";

async function render(size, out, { maskable = false } = {}) {
  if (maskable) {
    // Maskable: keep a safe zone by rendering the glyph at ~78% on a solid bg.
    const inner = Math.round(size * 0.78);
    const glyph = await sharp(svg).resize(inner, inner).png().toBuffer();
    const pad = Math.round((size - inner) / 2);
    await sharp({
      create: { width: size, height: size, channels: 4, background: BG },
    })
      .composite([{ input: glyph, top: pad, left: pad }])
      .png()
      .toFile(join(publicDir, out));
  } else {
    await sharp(svg).resize(size, size).png().toFile(join(publicDir, out));
  }
  console.log("✓", out);
}

await render(192, "icon-192.png");
await render(512, "icon-512.png");
await render(512, "icon-maskable-512.png", { maskable: true });
await render(180, "apple-touch-icon.png");

console.log("Done.");
