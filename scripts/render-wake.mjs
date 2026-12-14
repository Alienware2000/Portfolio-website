// Render from the actual rig with the same lighting and shot clock.
import { chromium } from "playwright-core";
import { createServer } from "vite";
import { mkdir, writeFile } from "node:fs/promises";
import assert from "node:assert/strict";
import { duration, filmFrames as frames, frameHeight, shotAt } from "../src/components/wake.js";

const output = "public/images/wake";
const width = 1728,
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
      window.recordSheet = ({ index, frames, duration, w }) => {
        const h = (w * 4) / 3;
        sheet.width = w * 2;
        sheet.height = h;
        ctx.imageSmoothingQuality = "high";
        for (let i = 0; i < 2; i++) {
          const ms = ((index * 2 + i) * duration) / (frames - 1);
          controls.shot.paint(ms);
          ctx.drawImage(frame, i * w, 0, w, h);
          // Nothing on the robot should touch the crop or the next pose.
          for (const [x, y, a, b] of [
            [i * w, 0, 1, h],
            [(i + 1) * w - 1, 0, 1, h],
            [i * w, 0, w, 1],
            [i * w, h - 1, w, 1],
          ]) {
            const pixels = ctx.getImageData(x, y, a, b).data;
            for (let q = 3; q < pixels.length; q += 4)
              if (pixels[q] > 12) throw new Error("Clipped pose " + (index * 2 + i) + " at " + x + "," + y);
          }
        }
        // Keep the shell and eyes at full precision. Quantize only the
        // alpha channel of the soft outer glow and subpixel edge coverage.
        const pixels = ctx.getImageData(0, 0, sheet.width, h);
        const data = pixels.data;
        for (let q = 3; q < data.length; q += 4) {
          if (data[q] && data[q] < 255) data[q] = Math.round(data[q] / 5) * 5;
        }
        ctx.putImageData(pixels, 0, 0);
        return [sheet.toDataURL("image/webp", 0.8), frame.width, frame.height];
      };
      window.dispose = stop;
    },
    { width, height },
  );
  // Size each pair for a large phone at 3x using the actual camera curve.
  // A late pose doesn't need the same number of pixels as the visor close-up.
  const viewport = { width: 430, height: 830, figure: { left: 0, top: 0, width: 387, height: 387 } };
  for (let i = 0; i < frames / 2; i++) {
    const { size, closeup, pan } = shotAt((i * 2 * duration) / (frames - 1), viewport);
    const projected = size * (closeup + (1.11 - closeup) * pan) * frameHeight * 0.75 * 3;
    const target = Math.min(width, Math.max(888, Math.ceil(projected / 12) * 12));
    const [img, w, h] = await p.evaluate((opts) => window.recordSheet(opts), {
      index: i,
      frames,
      duration,
      w: target,
    });
    assert.deepEqual([w, h], [width, height]);
    const file = Buffer.from(img.split(",")[1], "base64");
    console.log(i, Math.round(file.length / 1024));
    await writeFile(output + "/pair-" + i + ".webp", file);
  }
  await p.evaluate(() => window.dispose());
} finally {
  await browser.close();
  await server.close();
}
