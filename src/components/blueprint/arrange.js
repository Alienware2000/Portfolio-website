// Each diagram has a three-column print and a two-column phone print. Both
// use the same component IDs, wires and ownership data. Coordinates are in
// drawing units, with HTML buttons registered over the SVG connection layer.
export function arrange(spec, compact, illustrated) {
  const width = compact ? 400 : 864;
  const nodeW = compact ? 158 : 200;
  const nodeH = illustrated ? (compact ? 101 : 114) : compact ? 86 : 85;
  const gapY = illustrated ? (compact ? 30 : 49) : compact ? 38 : 69;
  const inset = illustrated ? (compact ? 10 : 18) : compact ? 13 : 24;
  const rows = compact ? spec.narrow : spec.grid;
  const height = rows.length * (nodeH + gapY) - gapY + inset * 2;
  const pitch = (width - 2 * inset - nodeW) / (compact ? 1 : 2);
  const pos = {};
  rows.forEach((row, j) =>
    row.split(" ").forEach((id, i) => {
      if (id !== ".")
        pos[id] = { x: inset + nodeW / 2 + i * pitch, y: inset + nodeH / 2 + j * (gapY + nodeH) };
    }),
  );
  const connect = (edge) => {
    const a = pos[edge.from],
      b = pos[edge.to];
    const dx = Math.sign(b.x - a.x),
      dy = Math.sign(b.y - a.y);
    const alongRow = dy === 0;
    // Feed adjacent ports separately when several outputs meet one node.
    const offset = compact ? 30 : 56;
    const raise = illustrated && alongRow ? (compact ? 14 : 17) : 0;
    const port = nodeW / 2 + (illustrated ? 2 : 0);
    const x1 = a.x + (alongRow ? dx * port : dx * offset);
    const x2 = b.x - (alongRow ? dx * port : dx * offset);
    const y1 = a.y + (dy * nodeH) / 2 - raise,
      y2 = b.y - (dy * nodeH) / 2 - raise;
    const mx = (x1 + x2) / 2,
      my = (y1 + y2) / 2;
    const d =
      dx && dy
        ? `M${x1} ${y1}V${my - dy * 6}Q${x1} ${my} ${x1 + dx * 6} ${my}H${x2 - dx * 6}Q${x2} ${my} ${x2} ${my + dy * 6}V${y2 - dy * 3}`
        : `M${x1} ${y1}L${x2 - dx * 3} ${y2 - dy * 3}`;
    const rightBranch =
      !dx &&
      spec.edges.some(
        (other) =>
          (edge.from === other.from && pos[other.to].x > a.x && pos[other.to].y === b.y) ||
          (edge.to === other.to && pos[other.from].x > a.x && pos[other.from].y === a.y),
      );
    return {
      ...edge,
      d,
      x1,
      y1,
      lx: mx + (dx ? 0 : rightBranch ? -11 : 11),
      ly: my + (dy && !dx ? 6 : -9),
      align: dx ? "middle" : rightBranch ? "end" : "start",
    };
  };
  const wires = spec.edges.map((edge) => ({
    ...connect(edge),
    reverse: edge.reply && connect({ from: edge.to, to: edge.from, label: edge.reply }),
  }));
  return { width, height, nodeW, nodeH, wires, pos };
}
