// Usage: node update-posts.mjs <x-status-url> [<x-status-url> ...]
// Rewrites POSTS.json next to this script with the given post URLs.
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const urls = process.argv.slice(2);
if (urls.length < 1 || urls.length > 4) {
  console.error("expected 1 to 4 X status URLs");
  process.exit(1);
}
for (const url of urls) {
  if (!/^https:\/\/x\.com\/[A-Za-z0-9_]+\/status\/[0-9]+$/.test(url)) {
    console.error(`not an X status URL: ${url}`);
    process.exit(1);
  }
}
const here = dirname(fileURLToPath(import.meta.url));
const body = JSON.stringify({ posts: urls }, null, 2) + "\n";
writeFileSync(join(here, "POSTS.json"), body);
console.log(`POSTS.json updated with ${urls.length} post(s)`);
