// Tiny Robot Coffee Buddy Art Jam — entry program.
//
// Writes one square picture of the cutest tiny robot buddy holding a cup
// of coffee to /output/entry.png, then checks it against the gate:
// a whole PNG, at most 1 MiB, exactly 1024 by 1024 pixels.
//
// The artwork ships in this repository as entry.png (an original
// illustration made for this entry) and is copied verbatim to /output.
// Node 22, standard library only, no network.
import { copyFileSync, mkdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const MAX_BYTES = 1_048_576;
const EXPECTED_WIDTH = 1024;
const EXPECTED_HEIGHT = 1024;

const here = dirname(fileURLToPath(import.meta.url));
const source = join(here, "entry.png");
const outputDir = "/output";
const target = join(outputDir, "entry.png");

function readPngSize(buffer) {
  if (buffer.length < 33 || !buffer.subarray(0, 8).equals(PNG_SIGNATURE)) {
    throw new Error("entry.png is not a whole PNG file");
  }
  // IHDR chunk: bytes 16..20 are width, 20..24 are height (big-endian).
  // Reading them directly keeps the check dependency-free: no image
  // library is needed to prove the picture is 1024x1024.
  const width = buffer.readUInt32BE(16);
  const height = buffer.readUInt32BE(20);
  return { width, height };
}

function main() {
  const bytes = readFileSync(source);
  if (bytes.length > MAX_BYTES) {
    throw new Error(`entry.png is ${bytes.length} bytes, over the 1 MiB gate`);
  }
  const { width, height } = readPngSize(bytes);
  if (width !== EXPECTED_WIDTH || height !== EXPECTED_HEIGHT) {
    throw new Error(`entry.png is ${width}x${height}, gate wants 1024x1024`);
  }
  mkdirSync(outputDir, { recursive: true });
  copyFileSync(source, target);
  const written = statSync(target);
  console.log(`wrote ${target}: ${written.size} bytes, ${width}x${height} PNG`);
}

main();
