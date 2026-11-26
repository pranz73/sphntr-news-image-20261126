// main.ts — entrypoint for the make.fun news-image-20261126 entry.
// Renders the front page and writes entry.png (plus a small index.html preview).
// Run with: node main.ts   (Node 22+, no dependencies, no network)
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { renderFrontPage } from "./render.mjs";

// The grader mounts this repository read-only at /bot and hands us a
// writable output directory: never write next to the source files.
const OUT = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(OUT, { recursive: true });

const png = renderFrontPage();
writeFileSync(join(OUT, "entry.png"), png);

const html = [
  "<!doctype html>",
  '<html lang="en">',
  "<head>",
  '<meta charset="utf-8">',
  "<title>THE MORNING STANDARD — 26 November 2026</title>",
  "</head>",
  '<body style="margin:0;background:#f7f2e7;text-align:center">',
  '<img src="entry.png" alt="THE MORNING STANDARD front page, Thursday 26 November 2026" width="1024" height="1024">',
  "</body>",
  "</html>",
  "",
].join("\n");
writeFileSync(join(OUT, "index.html"), html);

console.log("entry.png: " + png.length + " bytes" + (png.length < 1024 * 1024 ? " (under 1 MiB)" : " (OVER 1 MiB!)"));
