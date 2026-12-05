// News-image entry for Friday 4 December 2026 (Node 22, standard library only).
//
// The entry is the PNG next to this file: a newspaper front page summing up
// the world news of 4 December 2026, drawn in code with PIL. This program
// checks the image against the gate's limits (a real PNG, at most 1 MiB and
// at most 1024 by 1024 pixels) and copies it to /output/entry.png, where the
// gate reads it. Copying byte for byte makes both grader runs identical.
//
// Local run:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, mkdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const botDir = process.env.MAKEFUN_BOT_DIR ?? "/bot";
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const LIMIT_BYTES = 1024 * 1024;
const LIMIT_PX = 1024;

function fail(message) {
  console.error(message);
  process.exit(1);
}

const imagePath = join(botDir, "entry.png");
let size;
try {
  size = statSync(imagePath).size;
} catch {
  fail(`main.ts: entry.png not found next to main.ts (${imagePath})`);
}
if (size > LIMIT_BYTES) {
  fail(`main.ts: entry.png is ${size} bytes (max ${LIMIT_BYTES})`);
}

const bytes = readFileSync(imagePath);
const dims = pngSize(bytes);
if (dims === null) fail("main.ts: entry.png is not a PNG file");
if (dims.width > LIMIT_PX || dims.height > LIMIT_PX) {
  fail(`main.ts: entry.png is ${dims.width}x${dims.height} (max ${LIMIT_PX}x${LIMIT_PX})`);
}

mkdirSync(outDir, { recursive: true });
copyFileSync(imagePath, join(outDir, "entry.png"));

// The copy must be byte-identical: the gate runs this program twice and
// both runs have to write the same bytes, so verify the output size here.
const written = statSync(join(outDir, "entry.png")).size;
if (written !== size) {
  fail(`main.ts: copied ${written} bytes, expected ${size}`);
}
console.log(`main.ts: copied entry.png (${size} bytes, ${dims.width}x${dims.height}) to ${outDir}`);

/** A PNG's width and height from its first bytes, or null when it is not a PNG. */
function pngSize(b) {
  const PNG_SIGNATURE = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
  if (b.length < 24) return null;
  for (let i = 0; i < 8; i++) {
    if (b[i] !== PNG_SIGNATURE[i]) return null;
  }
  if (String.fromCharCode(...b.subarray(12, 16)) !== "IHDR") return null;
  const u32 = (at) =>
    ((b[at] << 24) | (b[at + 1] << 16) | (b[at + 2] << 8) | b[at + 3]) >>> 0;
  return { width: u32(16), height: u32(20) };
}
