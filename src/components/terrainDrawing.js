// Print a second version of the *same* terrain. Depth order, ridges, trees
// and turbine hubs must register exactly when the diagonal wipe passes by.
export function traceTerrain(paper, scenery) {
  const [sky, clouds, valley, , trees] = scenery.children;
  const { width: w, height: h } = sky;
  paper.width = w;
  paper.height = h;
  const ctx = paper.getContext("2d", { willReadFrequently: true });
  ctx.drawImage(clouds, 0, 0);
  ctx.drawImage(valley, 0, 0);
  ctx.drawImage(trees, 0, 0);
  const input = ctx.getImageData(0, 0, w, h).data;
  const output = ctx.createImageData(w, h);
  const values = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) {
    const p = 4 * i;
    values[i] = input[p + 3] ? (input[p] * 0.48 + input[p + 1] * 0.39 + input[p + 2] * 0.13) / 255 : 1.17;
  }
  for (let y = 1; y < h; y++)
    for (let x = 1; x < w; x++) {
      const i = x + y * w;
      const value = values[i];
      if (value > 1) continue;
      const edge = Math.max(Math.abs(value - values[i - 1]), Math.abs(value - values[i - w]));
      const hatch = (x + y) % 4 === 0 ? 0.14 : 0;
      const opacity = Math.min(0.78, edge * 1.65) + (0.17 + hatch) * (1 - value);
      const p = i * 4;
      output.data[p] = 27;
      output.data[p + 1] = 95;
      output.data[p + 2] = 163;
      output.data[p + 3] = Math.round(255 * Math.min(1, opacity));
    }
  ctx.putImageData(output, 0, 0);
}
