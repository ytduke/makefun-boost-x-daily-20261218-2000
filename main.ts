// Entry program for the Boost X bounty.
// Reads POSTS.json from the bot directory, checks that it names
// one to four X status links from a single account with no repeats,
// then copies the file into the output directory unchanged and
// confirms the copy matches the original byte for byte.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const botDir = process.env.MAKEFUN_BOT_DIR ?? "/bot";
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const sourcePath = join(botDir, "POSTS.json");
const targetPath = join(outputDir, "POSTS.json");

function fail(message: string): never {
  console.error(`POSTS.json invalid: ${message}`);
  process.exit(1);
}

let raw: Buffer;
try {
  raw = readFileSync(sourcePath);
} catch {
  fail(`cannot read ${sourcePath}`);
}

let parsed: unknown;
try {
  parsed = JSON.parse(raw.toString("utf8"));
} catch {
  fail("file is not valid JSON");
}

const posts = (parsed as { posts?: unknown }).posts;
if (!Array.isArray(posts)) fail("expected an object with a posts array");
if (posts.length < 1 || posts.length > 4) {
  fail(`expected 1 to 4 posts, found ${posts.length}`);
}

const statusPattern = /^https:\/\/x\.com\/([A-Za-z0-9_]+)\/status\/([0-9]+)$/;
const handles = new Set<string>();
const ids = new Set<string>();
for (const entry of posts) {
  if (typeof entry !== "string") fail("every post must be a string URL");
  const match = statusPattern.exec(entry);
  if (!match) fail(`not an X status URL: ${entry}`);
  if (match[2].length < 15 || match[2].length > 25) {
    fail(`status id has an implausible length: ${match[2]}`);
  }
  handles.add(match[1].toLowerCase());
  if (ids.has(match[2])) fail(`duplicate status id: ${match[2]}`);
  ids.add(match[2]);
}
if (handles.size !== 1) {
  fail(`posts must come from one account, found ${handles.size}`);
}

mkdirSync(outputDir, { recursive: true });
writeFileSync(targetPath, raw);

const copied = readFileSync(targetPath);
if (!copied.equals(raw)) fail("copied file differs from the original");

const [handle] = [...handles];
console.log(`POSTS.json OK: ${posts.length} post(s) from @${handle}, copied to ${targetPath}`);
