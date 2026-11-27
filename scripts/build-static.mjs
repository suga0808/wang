import { cp, mkdir, rm, stat } from "node:fs/promises";
import { dirname, join } from "node:path";

const root = process.cwd();
const output = join(root, "dist");
const requiredEntries = [
  "index.html",
  "styles.css",
  "app.js",
  "sprint.js",
  "sprint-data.js",
  "pronunciation.js",
  "pronunciation-data.js",
  "notebook.js",
  "notebook-data.js",
  "practice-import.js",
  "practice-import-data.js",
  "listening-library.js",
  "us-voice.js",
  "sw.js",
  "manifest.webmanifest",
  "icon.svg",
  "assets/icon-192.png",
  "assets/icon-512.png",
  "assets/apple-touch-icon.png",
  "assets/flowen-coach.png",
  "_headers",
  "_redirects",
  "robots.txt",
];

async function assertExists(entry) {
  try {
    await stat(join(root, entry));
  } catch {
    throw new Error(`Missing required deploy asset: ${entry}`);
  }
}

await rm(output, { recursive: true, force: true });
await mkdir(output, { recursive: true });

for (const entry of requiredEntries) {
  await assertExists(entry);
  await mkdir(dirname(join(output, entry)), { recursive: true });
  await cp(join(root, entry), join(output, entry), { recursive: true });
}

console.log(`Flowen static bundle created at ${output}`);
