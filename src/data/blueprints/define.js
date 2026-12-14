// Short projects follow one example. Keep the animated links and the text
// walkthrough together so changing a step can't leave a stale arrow in the drawing.
export function part(id, sketch, label, tech, detail) {
  return { id, sketch, label, tech, detail };
}

export function built(...args) {
  return { ...part(...args), mine: true };
}

// Each link is [sender, receiver, payload]. Several links in a step travel together.
export function step(title, detail, ...links) {
  return { title, detail, links };
}

export function defineBlueprint({ steps, ...spec }) {
  const edges = [];
  const flow = steps.map(({ title, detail, links }) => {
    const via = links.map(([from, to, label]) => {
      const back = edges.find((edge) => edge.from === to && edge.to === from);
      if (back) back.reply = label;
      else edges.push({ from, to, label });
      return label;
    });
    return { title, detail, via };
  });
  return { ...spec, edges, flow };
}
