// Regenerate local link previews after a project or its artwork changes.
// Keep the browser's font, pixel density and viewport identical for every card.
import assert from "node:assert/strict";
import { mkdir, writeFile } from "node:fs/promises";
import { chromium } from "playwright-core";
import { createServer } from "vite";
import { projects, guides, profile } from "../src/data/profile.js";

const cards = process.argv.includes("--guides")
  ? guides
  : [{ slug: "home", title: profile.name + "." }, ...projects];
const images = [];
const browser = await chromium.launch({ channel: process.env.CHROME_CHANNEL || "chrome" });
let server;
try {
  server = await createServer({
    server: { host: "127.0.0.1", port: 0, hmr: false, open: false },
    logLevel: "error",
  });
  await server.listen();
  const page = await browser.newPage({
    viewport: { width: 1200, height: 630 },
    deviceScaleFactor: 1,
    reducedMotion: "reduce",
  });
  const failures = [];
  page.on("pageerror", (error) => failures.push(error.message));
  page.on("response", (r) => {
    if (r.status() >= 400) failures.push(r.url());
  });

  for (const { slug, title, cover } of cards) {
    const url = new URL("/lab/og", server.resolvedUrls.local[0]);
    url.searchParams.set("slug", slug);
    await page.goto(url.href);
    const heading = page.locator(".share-copy h1");
    assert.equal(await heading.textContent(), title);
    if (cover?.replica) await page.waitForSelector("[data-replica]", { state: "attached" });
    await page.waitForFunction(() => document.querySelector(".sky canvas")?.dataset.painted);
    await page.evaluate(async () => {
      await document.fonts.ready;
      await Promise.all([...document.images].map((image) => image.decode()));
      await Promise.all(
        [...document.querySelectorAll("video[poster]")].map((video) => {
          const image = new Image();
          image.src = video.poster;
          return image.decode();
        }),
      );
    });
    await page.waitForLoadState("networkidle");
    const bounds = await page.locator(".share-copy").boundingBox();
    assert.ok(bounds.y >= 0 && bounds.y + bounds.height <= 630, slug + " copy out of frame");
    assert.ok(await heading.evaluate((el) => el.scrollWidth <= el.clientWidth + 1), slug + " title too wide");
    images.push({ slug, jpg: await page.screenshot({ type: "jpeg", quality: 94 }) });
  }
  assert.deepEqual(failures, []);
} finally {
  await browser.close();
  await server?.close();
}
// Avoid leaving a partial set of images if a preview does not render.
await mkdir("public/og", { recursive: true });
for (const { slug, jpg } of images) await writeFile(`public/og/${slug}.jpg`, jpg);
console.log(`Rendered ${images.length} 1200×630 cards in public/og.`);
