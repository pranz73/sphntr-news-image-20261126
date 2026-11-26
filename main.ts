// main.ts — entrypoint for the make.fun news-image-20261126 entry.
// Renders the front page and writes entry.png (plus a small index.html preview).
// Run with: node main.ts   (Node 22+, no dependencies, no network)
import { writeFileSync } from "node:fs";
import { renderFrontPage } from "./render.mjs";

const png = renderFrontPage();
writeFileSync(new URL("./entry.png", import.meta.url), png);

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
writeFileSync(new URL("./index.html", import.meta.url), html);

console.log("entry.png: " + png.length + " bytes" + (png.length < 1024 * 1024 ? " (under 1 MiB)" : " (OVER 1 MiB!)"));
