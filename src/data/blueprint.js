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

// Small projects share the architecture chapter with long-form case studies.
// Public HTML, Markdown and search all use the same chapter and deep links.
export function projectSections(project) {
  if (project.case) return project.case.sections;
  return [
    {
      id: "architecture",
      nav: "Blueprint",
      title: project.blueprint.question,
      body: [project.blueprint.intro],
      blueprint: project.blueprint,
      source: project.blueprint.source,
    },
  ];
}
