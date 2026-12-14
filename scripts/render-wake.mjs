// Render from the actual rig with the same lighting and shot clock.
import { chromium } from "playwright-core";
import { createServer } from "vite";
import { mkdir, writeFile } from "node:fs/promises";
import assert from "node:assert/strict";
import { duration, filmFrames as frames } from "../src/components/wake.js";

const output = "public/images/wake";
const width = 1296,
  height = (width * 4) / 3;
const browser = await chromium.launch({ channel: "chrome", args: ["--enable-unsafe-swiftshader"] });
const server = await createServer({ server: { host: "127.0.0.1", port: 0, hmr: false }, logLevel: "error" });
try {
  await server.listen();
  await mkdir(output, { recursive: true });
  const p = await browser.newPage({ viewport: { width: 430, height: 768 }, reducedMotion: "reduce" });
  p.on("pageerror", (e) => console.error(e));
  await p.goto(server.resolvedUrls.local[0] + "#work");
  await p.waitForSelector(".sky canvas[data-painted]");
  await p.evaluate(
    async ({ width, height }) => {
      const { launch } = await import("/src/components/probe.js");
      const frame = document.createElement("canvas");
      frame.style.cssText = `position:fixed;width:${width}px;height:${height}px;left:0;top:0`;
      document.querySelector("#top .stage").appendChild(frame);
      frame.getContext("webgl2", { preserveDrawingBuffer: true, alpha: true, antialias: true });
      const controls = {
        phase: "loading",
        paused: false,
        override: 0,
        film: true,
        drawing: false,
        landscape: {},
        resetDrawing() {},
        setExpanded() {},
        shot: { time: 0 },
      };
      const stop = launch(frame, controls);
      controls.draw();
      const sheet = document.createElement("canvas");
      const ctx = sheet.getContext("2d", { willReadFrequently: true });
      window.recordSheet = ({ index, frames, duration }) => {
        // Concentrate detail on the close-up and downsample as the camera retreats.
        const w = index < 5 ? width : index < 12 ? 960 : 768;
        const h = (w * 4) / 3;
        sheet.width = w * 2;
        sheet.height = h * 2;
        ctx.imageSmoothingQuality = "high";
        for (let i = 0; i < 4; i++) {
          const ms = ((index * 4 + i) * duration) / (frames - 1);
          controls.shot.paint(ms);
          ctx.drawImage(frame, (i % 2) * w, Math.floor(i / 2) * h, w, h);
        }
        return [sheet.toDataURL("image/webp", 0.76), frame.width, frame.height];
      };
      window.dispose = stop;
    },
    { width, height },
  );
  for (let i = 0; i < frames / 4; i++) {
    const [img, w, h] = await p.evaluate((opts) => window.recordSheet(opts), { index: i, frames, duration });
    assert.deepEqual([w, h], [width, height]);
    const file = Buffer.from(img.split(",")[1], "base64");
    console.log(i, Math.round(file.length / 1024));
    await writeFile(output + "/" + i + ".webp", file);
  }
  await p.evaluate(() => window.dispose());
} finally {
  await browser.close();
  await server.close();
}
