// The greenhouse is drawn in the same low-resolution coordinates as the
// treeline. The roof, glazing and brass planter use the robot's palette.
export function greenhouse(ctx, x, y) {
  const ink = "#183e58",
    shade = "#246374",
    brass = "#ffc667",
    cream = "#fff7cb",
    blue = "#4385b3";
  function pen(context) {
    return (x, y, w, h, color) => {
      context.fillStyle = color;
      context.fillRect(x, y, w, h);
    };
  }
  const rect = pen(ctx);
  ctx.save();
  ctx.translate(x, y);
  // A row of cells on the sloping roof of the workshop.
  rect(-25, -8, 43, 10, ink);
  for (let i = 0; i < 7; i++) {
    rect(-22 - i, -15 + i, 22, 1, ink);
    if (i === 0) continue;
    for (let n = 0; n < 4; n++) {
      rect(-21 - i + 5 * n, -15 + i, 4, 1, i === 4 ? "#9dcbd6" : n === 1 ? "#548bbd" : "#40699c");
    }
  }
  rect(-28, -9, 21, 1, cream);
  rect(-26, -6, 18, 5, shade);
  for (const i of [-24, -20, -16, -12]) {
    rect(i, -6, 3, 3, blue);
    rect(i, -6, 2, 2, "#ffdc83");
  }
  // A glass conservatory with curved steel ribs, warm reflected light and
  // a planted gallery behind the windows.
  const widths = [2, 5, 7, 9, 10, 11, 12, 13, 13, 14, 14, 14, 15, 15, 15, 15, 15, 15, 15, 15];
  for (const [i, width] of widths.entries()) {
    const row = i - 22;
    rect(-width, row, width * 2 + 1, 1, ink);
    rect(1 - width, row, 2 * width - 1, 1, i < 7 ? "#87dde0" : i < 13 ? "#53b6be" : shade);
    rect(1 - width, row, Math.ceil(width * 0.45), 1, "#a9e7dc");
    rect(1 - width, row, 1, 1, cream);
    rect(0, row, 1, 1, "#e0fff1");
    for (const s of [-1, 1]) {
      rect(s * Math.round(width * 0.615), row, 1, 1, s < 0 ? cream : "#c0edf1");
    }
  }
  rect(-12, -16, 25, 1, cream);
  rect(-14, -10, 29, 1, "#c1e8d5");
  rect(-14, -8, 29, 1, ink);
  rect(-3, -22, 7, 1, shade);
  rect(-2, -23, 5, 1, brass);
  rect(0, -25, 1, 2, ink);
  rect(0, -26, 1, 1, cream);
  for (const [i, h] of [
    [-14, 3],
    [-12, 5],
    [-10, 3],
    [8, 4],
    [10, 5],
    [13, 3],
  ]) {
    rect(i, -2 - h, 2, h, "#3a9369");
    rect(i, -3 - h, 2, 2, "#8fc960");
    rect(i, -4 - h, 1, 1, cream);
  }
  rect(-5, -9, 11, 8, ink);
  rect(-4, -8, 9, 7, brass);
  rect(-3, -7, 7, 6, shade);
  rect(-2, -6, 5, 3, "#fee59c");
  rect(0, -7, 1, 6, ink);
  rect(-16, -2, 43, 2, ink);
  rect(-16, -3, 43, 1, cream);
  rect(17, -5, 12, 2, shade);
  rect(18, -6, 10, 1, brass);
  rect(27, -4, 1, 6, ink);
  ctx.restore();

  // A short, one-time return flight. The sling stops on the ledge while
  // the drone takes off. The tiny rotor disks settle after landing.
  return function deliver(layer, seconds) {
    const g = layer.getContext("2d");
    g.clearRect(0, 0, layer.width, layer.height);
    const paint = pen(g);
    const ease = (a, b) => {
      const k = Math.min(1, Math.max(0, (seconds - a) / (b - a)));
      return k * k * (3 - 2 * k);
    };
    const arrive = ease(0.1, 2.13),
      takeOff = ease(2.29, 2.98),
      settle = ease(3.66, 4.37);
    const top = Math.min(36, Math.floor(layer.height * 0.065));
    const dx = Math.round((1 - arrive) * -43 - ease(2.83, 3.84) * 40);
    const dy = Math.round((1 - arrive) * -top - 6 * Math.sin(Math.PI * arrive) - takeOff * 19 + settle * 20);
    const px = x + 22,
      py = y - 6;
    const free = seconds >= 2.13;
    g.save();
    g.translate(px + (free ? 0 : dx), py + (free ? 0 : dy));
    paint(-2, -3, 5, 3, "#c66c38");
    paint(-3, -4, 7, 1, brass);
    paint(0, -7, 1, 3, "#4e8044");
    paint(-3, -8, 3, 2, "#52a74d");
    paint(-4, -9, 2, 2, "#a8d859");
    paint(1, -9, 3, 3, "#84c446");
    paint(3, -10, 2, 2, "#b6dd53");
    g.restore();

    g.save();
    g.translate(px + dx, py + dy - 14);
    const f = Math.floor(seconds * 18);
    for (const s of [-1, 1]) {
      paint(s * 8 - 3, -1, 7, 2, ink);
      paint(s * 10 - 1, -3, 3, 3, "#258c81");
      const rotor = settle === 1 ? 3 : f % 2 ? 5 : 2;
      paint(s * 10 - rotor, -4, 2 * rotor + 1, 1, ink);
      paint(s * 10 - 1, -5, 3, 1, brass);
      const n = free ? Math.round(6 * (1 - takeOff)) : 6;
      for (let i = 0; i < n; i++) paint(s * (4 - Math.floor(i / 3)), 4 + i, 1, 1, ink);
    }
    paint(-5, -5, 11, 10, ink);
    paint(-6, -4, 13, 8, ink);
    paint(-5, -4, 11, 8, cream);
    paint(-2, -6, 5, 1, brass);
    paint(-4, -3, 9, 6, ink);
    for (const s of [-1, 1]) paint(s * 2, -1, 1, 2, "#61f3ca");
    g.restore();
  };
}
