// Reply messages travel back along an existing connection. The inspector,
// screen-reader captions and plain text articles all use the same direction.
export function messages(edges) {
  return edges.flatMap(({ from, to, label, reply }) => [
    { from, to, label },
    ...(reply ? [{ from: to, to: from, label: reply }] : []),
  ]);
}

export function describeStep(spec, step) {
  const label = (id) => spec.nodes.find((node) => node.id === id).label;
  return messages(spec.edges)
    .filter((edge) => step.via.includes(edge.label))
    .map((edge) => `${label(edge.from)} → ${label(edge.to)} (${edge.label})`)
    .join(" · ");
}
