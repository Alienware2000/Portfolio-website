export const sunMark =
  "M3 13h2v-3h2V8h3V7h4v1h3v2h2v3h2v1H3zM0 16h24v1H0zM11 1h2v4h-2zM3 5h2v2H3zM19 5h2v2h-2zM0 10h2v1H0zM22 10h2v1h-2z";

// The opening and the homepage share the same skyline, buildings and trees.
// Draw the night colors once per resize and reuse those layers as dawn breaks.
export function sunrise(canvas, host) {
  const [sky, clouds, valley, rotor, pines] = host.children;
  const w = sky.width,
    h = sky.height;
  const pad = Math.round((canvas.clientHeight / host.clientHeight) * h) - h;
  canvas.width = w;
  canvas.height = h + pad;
  const ctx = canvas.getContext("2d");
  const night = (layer, dark, light) => {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    const c2 = c.getContext("2d");
    c2.drawImage(layer, 0, 0);
    const pixels = c2.getImageData(0, 0, w, h);
    const a = pixels.data;
    for (let i = 0; i < a.length; i += 4) {
      if (!a[i + 3]) continue;
      const k = (a[i] * 0.44 + a[i + 1] * 0.47 + a[i + 2] * 0.09) / 255;
      for (let n = 0; n < 3; n++) a[i + n] = dark[n] + k * (light[n] - dark[n]);
    }
    c2.putImageData(pixels, 0, 0);
    return c;
  };
  const hills = night(valley, [6, 23, 48], [77, 150, 174]);
  const trees = night(pines, [4, 19, 44], [20, 92, 100]);
  const duskClouds = night(clouds, [12, 36, 63], [88, 145, 168]);
  const narrow = w / h < 1.13;
  const sunX = Math.round(w * (narrow ? 0.16 : 0.884));
  const unit = Math.min(w * 0.035, h * 0.058);
  const stars = [];
  for (let k = 1; k < (w * h) / 1210; k++) {
    const x = Math.round(((k * 0.6180339887) % 1) * w);
    const y = Math.round((Math.sin(k * 74.179) * 0.5 + 0.5) * (h * 0.65 + pad)) - pad;
    stars.push([x, y, k % 24 === 0]);
  }
  const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
  const paint = (a, b, t) => "rgb(" + mix(a, b, t).join(",") + ")";
  let last = -1;
  return function draw(fraction) {
    const current = Math.round(fraction * 55);
    if (current === last) return;
    last = current;
    const t = current / 55;
    ctx.setTransform(1, 0, 0, 1, 0, pad);
    const sunY = Math.round(h * (narrow ? 0.281 : 0.74) - unit * t * (narrow ? 3.25 : 3.03));
    const air = ctx.createLinearGradient(0, -pad, 0, h * 0.88);
    air.addColorStop(0, paint([5, 17, 40], [21, 71, 117], t));
    air.addColorStop(0.52, paint([12, 37, 65], [83, 169, 192], t));
    air.addColorStop(0.82, paint([31, 73, 94], [247, 205, 148], t));
    air.addColorStop(1, paint([70, 116, 126], [255, 236, 181], t));
    ctx.fillStyle = air;
    ctx.fillRect(0, -pad, w, h + pad);
    for (const [x, y, large] of stars) {
      ctx.globalAlpha = (1 - t * 0.88) * (0.48 + 0.41 * Math.sin(x + t * 6.3) ** 2);
      ctx.fillStyle = "#f5ffea";
      ctx.fillRect(x, y, 1, 1);
      if (large) {
        ctx.globalAlpha *= 0.52;
        ctx.fillRect(x - 1, y, 3, 1);
        ctx.fillRect(x, y - 1, 1, 3);
      }
    }
    ctx.globalAlpha = 0.3 + 0.38 * t;
    ctx.drawImage(duskClouds, 0, 0);
    ctx.globalAlpha = t * 0.45;
    ctx.drawImage(clouds, 0, 0);
    ctx.globalAlpha = 1;
    // Warm light at the horizon, with a stepped edge on the rising sun.
    const halo = ctx.createRadialGradient(sunX, sunY, unit * 0.7, sunX, sunY, unit * 7.8);
    halo.addColorStop(0, "rgba(255,234,143," + t * 0.95 + ")");
    halo.addColorStop(0.28, "rgba(255,211,115," + t * 0.5 + ")");
    halo.addColorStop(1, "rgba(255,204,111,0)");
    ctx.fillStyle = halo;
    ctx.fillRect(0, -pad, w, h + pad);
    const r = Math.round(unit);
    ctx.globalAlpha = t;
    ctx.fillStyle = "#fffad3";
    for (let i = -r; i <= r; i++) {
      const dx = Math.round(Math.sqrt(r * r - i * i));
      ctx.fillRect(sunX - dx, sunY + i, dx * 2 + 1, 1);
    }
    ctx.globalAlpha = 1;
    ctx.drawImage(hills, 0, 0);
    ctx.globalAlpha = 0.27 + t * 0.6;
    ctx.drawImage(rotor, 0, 0);
    ctx.globalAlpha = 1;
    ctx.drawImage(trees, 0, 0);
  };
}
