import { greenhouse } from "./nursery.js";

// An original pixel landscape. All coordinates below are in low-resolution
// pixels. The outlines stay sharp on a Retina screen and in the share cards.
export function drawValley(host, width, height, inkRotors) {
  // Keep one art pixel per CSS pixel on phones. A two-pixel grid made
  // the dawn canvas only 195 px wide on a 390 px screen.
  const portrait = inkRotors && width < 680 && height > width;
  const pixel = portrait ? 1 : Math.max(2, Math.round(Math.min(width / 455, height / 160)));
  const w = Math.round(width / pixel);
  const h = Math.round(height / pixel);
  const narrow = w / h < 1.13;
  const footer = host.closest("#contact");
  const postcard = host.closest(".share-art");
  const layers = Array.from(host.children, (canvas) => {
    canvas.width = w;
    canvas.height = h;
    return canvas.getContext("2d");
  });
  const round = Math.round;
  let ctx = layers[0];
  let seed = 7723;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const pick = (array) => array[Math.floor(random() * array.length)];
  const rect = (x, y, dx, dy, color) => {
    ctx.fillStyle = color;
    ctx.fillRect(round(x), round(y), round(dx), round(dy));
  };
  function line(x, y, x2, y2, color) {
    const steps = Math.max(Math.abs(x2 - x), Math.abs(y2 - y), 1);
    for (let i = 0; i <= steps; i++) {
      rect(x + ((x2 - x) * i) / steps, y + ((y2 - y) * i) / steps, 1, 1, color);
    }
  }
  function oval(x, y, rx, ry, color) {
    for (let i = -round(ry); i <= round(ry); i++) {
      const dx = round(rx * Math.sqrt(Math.max(0, 1 - (i * i) / (ry * ry))));
      rect(x - dx, y + i, dx * 2 + 1, 1, color);
    }
  }
  const air = ctx.createLinearGradient(0, 0, 0, h * 0.88);
  air.addColorStop(0, "#72c1fb");
  air.addColorStop(0.48, "#abe6fc");
  air.addColorStop(0.82, "#d8f5f2");
  air.addColorStop(1, "#fff8d0");
  rect(0, 0, w, h, air);

  // A small flock in the clear space above the pass.
  const bird = (x, y, size) => {
    const color = "#47749c";
    line(x - size, y - 1, x - size * 0.4, y - 1, color);
    line(x - size * 0.4, y - 1, x, y + 1, color);
    line(x, y + 1, x + size * 0.7, y - 2, color);
    line(x + size * 0.7, y - 2, x + size, y - 2, color);
  };
  const above = h * (postcard ? 0.103 : narrow ? (height < 620 ? 0.63 : 0.57) : 0.165);
  const across = w * (narrow ? 0.81 : footer || postcard ? 0.23 : 0.46);
  bird(across, above, 3);
  bird(across + 11, above - 8, 2);
  bird(across + 20, above - 3, 2);

  // Cumulus banks have a single lit contour, a cooler underside and flat wisps.
  ctx = layers[1];
  // The lobes are drawn in two passes so their shadows never erase a
  // neighboring highlight. A few horizontal strokes catch the afternoon sun.
  function cloud(x, y, r, distant = false) {
    const [low, mid, lit] = distant ? ["#c1e6f2", "#fff4df", "#fffdea"] : ["#b6dffe", "#e1f4ff", "#fffef5"];
    const lumps = [
      [-1.33, -0.08, 0.36],
      [-0.83, -0.31, 0.53],
      [-0.55, -0.46, 0.42],
      [-0.15, -0.5, 0.7],
      [0.21, -0.41, 0.64],
      [0.78, -0.19, 0.43],
      [1.13, -0.09, 0.41],
      [1.63, 0.02, 0.22],
    ];
    for (const [dx, dy, a] of lumps) oval(x + dx * r, y + dy * r, a * r, a * r, lit);
    for (const [dx, dy, a] of lumps) {
      const shade = random() * 0.25 + 0.54;
      oval(x + (dx + 0.055) * r, y + (dy + 0.13) * r, a * r * 0.94, a * r * shade, mid);
    }
    for (const [dx, , a] of lumps) {
      oval(x + dx * r, y + 0.19 * r, a * r * 1.02, a * r * 0.32, low);
    }
    for (let i = 0; i < r * 1.3; i++) {
      const dx = random() * 2.85 - 1.52;
      const radius = (random() * 0.12 + 0.08) * r;
      const cy = y - (random() * 0.24 + 0.11) * r;
      oval(x + dx * r, cy, radius * 1.2, radius, pick([mid, lit, mid]));
    }
    ctx.clearRect(round(x - r * 2), round(y + r * 0.17), round(4 * r), round(0.65 * r) + 1);
    for (let i = 0; i < 9; i++) {
      const dx = (random() - 0.5) * r * 4;
      rect(x + dx, y + (random() * 0.28 - 0.06) * r, random() * r + 2, random() + 1, pick([low, mid, lit]));
    }
  }
  const unit = Math.min(w * 0.068, h * 0.134);
  if (!narrow) {
    cloud(w * 0.99, h * 0.245, unit * 1.1);
    if (!footer) {
      cloud(w * 0.64, h * 0.46, unit * 0.58);
      cloud(w * 0.385, h * 0.122, unit * 0.34);
    }
    cloud(-w * 0.052, h * 0.375, unit * 0.84);
  } else {
    cloud(w, h * 0.095, unit * 0.84);
    cloud(w * 0.04, h * 0.59, unit * 1.48);
    cloud(w * 0.97, h * 0.705, unit * 1.8);
  }
  cloud(w * 0.986, h * 0.68, unit * 1.6, true);
  if (!footer) cloud(w * 0.56, h * 0.706, unit * 0.98, true);
  cloud(w * 0.09, h * 0.795, unit * 0.72, true);

  ctx = layers[2];
  const water = round(h * 0.907);
  const terrain = Math.min(1.3, h / 230);
  const depth = footer ? 0.47 : narrow ? 0.66 : postcard ? 0.72 : 1;
  // Each profile is an art-directed skyline with a small amount of erosion.
  function ridge(knots, color, shade, roughness, trees = false, snow = false) {
    let j = 1;
    let noise = 0;
    let sunlight = 0;
    let snowline = 0;
    for (let x = 0; x < w; x++) {
      const t = x / w;
      while (t > knots[j][0]) j++;
      const [left, y1] = knots[j - 1],
        [right, y2] = knots[j];
      noise = noise * 0.84 + roughness * (random() - 0.5);
      const level = y1 + ((t - left) * (y2 - y1)) / (right - left);
      const y = round((0.87 + (level - 0.87) * depth) * h + noise);
      rect(x, y, 1, h, color);
      if (trees) {
        const size = random() * 4 + 1;
        rect(x, y - size, 1, size + 1, color);
        if (random() < 0.24) rect(x, y + 1, 1, size * 2, shade);
      } else {
        sunlight = sunlight * 0.86 + (random() - 0.47) * 3;
        const band = Math.min(16, Math.max(3, (water - y) * 0.47));
        const light = round((y2 < y1 ? band * 0.7 : 1) + sunlight);
        if (light > 0) {
          line(x, y, x - light * 0.69, y + light, shade);
          if (random() > 0.64) line(x, y + light, x - 2, y + light + 3, shade);
        }
        if (snow) {
          snowline = snowline * 0.89 + (random() - 0.5) * 3.6;
          const cap = round((0.87 - 0.193 * depth) * h - y + snowline);
          if (cap > 0) {
            const ice = y2 < y1 ? "#fffdeb" : "#d6f4fa";
            line(x, y, x - cap * 0.6, y + cap, ice);
            if (cap > 3) rect(x - 1, y + 1, 2, 2, ice);
          }
        }
      }
    }
  }
  ridge(
    [
      [0, 0.69],
      [0.06, 0.77],
      [0.17, 0.81],
      [0.26, 0.77],
      [0.34, 0.82],
      [0.438, 0.65],
      [0.469, 0.68],
      [0.51, 0.61],
      [0.558, 0.7],
      [0.58, 0.68],
      [0.67, 0.81],
      [0.75, 0.73],
      [0.8, 0.76],
      [0.91, 0.64],
      [1, 0.69],
    ],
    "#88b7dd",
    "#a6d9ec",
    1.75,
    false,
    true,
  );
  ridge(
    [
      [0, 0.61],
      [0.058, 0.76],
      [0.18, 0.87],
      [0.29, 0.85],
      [0.36, 0.79],
      [0.45, 0.82],
      [0.57, 0.719],
      [0.63, 0.77],
      [0.69, 0.75],
      [0.76, 0.84],
      [0.91, 0.71],
      [1, 0.58],
    ],
    "#5d9fca",
    "#87c7dc",
    1.45,
  );
  // Turbines rise out of the ridge. Stems are part of the scenery. The
  // rotors are a separate, low-resolution layer driven by the robot clock.
  const mills = [];
  function turbine(x, y, r, offset) {
    x = round(x * w);
    y = round(y * h);
    r = Math.max(5, round(r));
    const footing = water;
    rect(x - 1, y, 2, footing - y, "#d7eef1");
    rect(x, y, 1, footing - y, "#5992ad");
    rect(x - 1, y + r * 0.8, 2, footing - y - r * 0.8, "#fff0c7");
    rect(x + 1, y + r * 0.8, 1, footing - y - r * 0.8, "#6599a5");
    rect(x - 1, y + 4, 2, 1, "#487e99");
    mills.push({ x, y, r, offset });
  }
  const windUnit = Math.min(w * 0.04, h * 0.077);
  if (!narrow && !postcard && !footer) {
    turbine(0.511, 0.758, windUnit * 0.59, -0.52);
    turbine(0.544, 0.785, windUnit * 0.405, 0.5);
  }
  ridge(
    [
      [0, 0.7],
      [0.06, 0.82],
      [0.21, 0.89],
      [0.36, 0.9],
      [0.46, 0.84],
      [0.5, 0.855],
      [0.58, 0.812],
      [0.66, 0.84],
      [0.81, 0.75],
      [0.86, 0.8],
      [1, 0.655],
    ],
    "#3c88a9",
    "#529da6",
    1.1,
    true,
  );

  // Campus bell tower. A clock, louvres and the four corner pinnacles are
  // distinct pixels even at phone sizes.
  const tower = round(w * (narrow ? 0.17 : footer ? 0.22 : 0.414));
  const skyline = "#306b92";
  for (let x = 0; x < w; x += 4) {
    const high = (1 - Math.min(1, Math.abs(x - tower) / 80)) * 8;
    const y = water - round(random() * (6 + high)) - 1;
    rect(x, y, 4, water - y, skyline);
    if (random() > 0.5) rect(x + 1, y - 2, 2, 2, skyline);
    if (random() > 0.4) rect(x, y, 1, 3, "#7dc6d7");
  }
  const ty = water - round(28 * terrain);
  rect(tower, ty, 7, water - ty, skyline);
  rect(tower, ty, 2, water - ty, "#78baca");
  rect(tower - 1, ty + 7, 9, 1, "#3b84a3");
  for (const x of [-1, 1, 5, 7]) rect(tower + x, ty - (x === -1 || x === 7 ? 4 : 2), 1, 12, skyline);
  for (const x of [2, 4]) rect(tower + x, ty + 1, 1, 4, "#d1f3ef");
  rect(tower + 2, ty + 10, 3, 3, "#ffefb9");
  rect(tower + 3, ty + 10, 1, 2, skyline);
  for (const x of [-13, 16]) {
    rect(tower + x, ty + 8, 3, water - ty - 8, skyline);
    rect(tower + x + 1, ty + 4, 1, 6, skyline);
  }
  rect(0, water, w, h - water, "#63bada");
  rect(0, water, w, 1, "#c0f6f1");
  for (let i = 0; i < w * 0.86; i++) {
    rect(
      random() * w,
      water + random() * (h - water),
      random() * 9 + 1,
      1,
      pick(["#a2e7ed", "#479dc3", "#e7fff9", "#6dccdb"]),
    );
  }
  if (narrow) {
    turbine(0.946, 0.697, windUnit * 1.4, -0.74);
  } else if (!postcard) {
    turbine(0.929, footer ? 0.61 : 0.68, windUnit * 0.98, 0.13);
    turbine(0.973, footer ? 0.705 : 0.715, windUnit * 0.6, -0.36);
  }
  ridge(
    [
      [0, 0.77],
      [0.105, 0.845],
      [0.19, 0.915],
      [0.28, 0.94],
      [0.4, 1.015],
      [0.52, 1.04],
      [0.69, 0.925],
      [0.79, 0.91],
      [0.95, 0.8],
      [1, 0.79],
    ],
    "#23668a",
    "#388894",
    1.3,
    true,
  );

  ctx = layers[4];
  function pine(x, y, size) {
    const top = y - size;
    rect(x - 1, top + 2, 2, size, "#163e5a");
    for (let i = 0; i < size * 0.9; i++) {
      const radius = (i * 0.196 + 0.5) * (0.54 + (i % 7) * 0.085);
      const l = round(radius * (0.9 + random() * 0.4));
      const r = round(radius * (0.9 + random() * 0.4));
      rect(x - l, top + i, r + l + 1, 2, "#123e59");
      rect(x, top + i, r + 1, 1, "#12616b");
      if (random() < 0.65) rect(x + r, top + i, 1 + random(), 1, "#319581");
    }
  }
  let deliver;
  for (const side of [0, 1]) {
    const length = round(w * (side ? 0.34 : 0.31));
    const edge = (i) => h - round(h * 0.117 * (1 - i / length) ** 1.3 + Math.sin(i * 0.088) * 2);
    const at = (i) => (side ? w - i - 1 : i);
    for (let i = 0; i < length; i += 2 + round(random() * 5)) {
      const size = round((9 + 33 * (1 - i / length) ** 2.4) * (random() * 0.67 + 0.49) * terrain);
      const y = edge(i);
      pine(at(i), y, size);
    }
    for (let i = 0; i < length; i++) {
      const y = edge(i) - round(2 * random());
      rect(at(i), y, 1, h, "#103453");
      rect(at(i), y, 1, 1 + 5 * random(), "#17616a");
      if (random() < 0.4) rect(at(i), y - 1, 2, 2, "#2f997a");
    }
    if (!side && !postcard && (footer || (!narrow && w >= 370))) {
      const x = footer ? Math.max(43, round(0.117 * w)) : round(0.113 * w);
      deliver = greenhouse(ctx, x, h - round(terrain * 10));
    }
    // Sunlit grass frames the lake without running behind any of the copy.
    const bank = round(length * (side ? 0.72 : 0.88));
    for (let i = 0; i < bank; i++) {
      const x = at(i);
      const y = h - round((1 - (i / bank) ** 1.78) * terrain * 10 + Math.sin(i / 7) + random());
      rect(x, y, 1, h, "#155467");
      rect(x, y, 1, 2 + random() * 3, pick(["#157664", "#157664", "#308b69"]));
      rect(x, y - random(), 1, 2, pick(["#5eb96d", "#78c468", "#5eb96d", "#9fd577"]));
      if (i < bank * 0.71 && i % 19 === 5) {
        const dy = (i % 3) + 4;
        rect(x, y - dy, 1, dy, "#65b64c");
        rect(x - 2, y - 2, 2, 1, "#9ae467");
        const petals = i % 2 ? "#ffd34b" : "#fffce1";
        rect(x - 1, y - dy, 3, 1, petals);
        rect(x, y - dy - 1, 1, 3, petals);
        rect(x, y - dy, 1, 1, i % 2 ? "#f9823d" : "#ffc343");
      } else if (random() < 0.12) {
        rect(x, y - 3, 1, 3, "#6cb879");
        rect(x, y - 3, 1, 1, pick(["#fff8cc", "#ffd971", "#ffba70"]));
      }
    }
  }

  let ink;
  if (inkRotors) {
    inkRotors.width = w;
    inkRotors.height = h;
    ink = inkRotors.getContext("2d");
    ink.fillStyle = "#18569a";
  }
  let previous;
  function wind(t) {
    const frame = round(t * 15);
    if (frame === previous) return;
    previous = frame;
    ctx = layers[3];
    ctx.clearRect(0, 0, w, h);
    for (const { x, y, r, offset } of mills) {
      for (let j = 0; j < 3; j++) {
        const theta = offset + frame * (0.012 + 0.19 / r) + (j * 2 * Math.PI) / 3;
        const dx = r * Math.sin(theta),
          dy = -r * Math.cos(theta);
        line(x + 1, y + 1, x + dx + 1, y + dy + 1, "#588ba3");
        line(x, y, x + dx, y + dy, "#fffbea");
        if (r >= 10) {
          line(x - dy * 0.085, y + dx * 0.085, x + dx * 0.54, y + dy * 0.54, "#fff4c6");
          line(x, y, x + dx * 0.3, y + dy * 0.3, "#badbe6");
        }
      }
      oval(x, y, r >= 11 ? 1 : 0.8, 1, "#5285a3");
      rect(x - 1, y - 1, 2, 2, "#fff2b2");
    }
    if (ink) {
      ink.clearRect(0, 0, w, h);
      ink.drawImage(ctx.canvas, 0, 0);
      ink.globalCompositeOperation = "source-in";
      ink.fillRect(0, 0, w, h);
      ink.globalCompositeOperation = "source-over";
    }
  }
  wind(0);
  return { wind, deliver };
}
