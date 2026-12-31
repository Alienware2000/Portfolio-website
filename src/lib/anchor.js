// Keep native hash history and modified clicks. A search shortcut should be
// ready to type into without waiting to glide through the work and job lists.
export function focusIndex(event) {
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  requestAnimationFrame(() => {
    const input = document.getElementById("search-index");
    if (!input) return;
    input.closest("section").scrollIntoView({ behavior: "instant" });
    input.focus({ preventScroll: true });
    input.select();
  });
}

// Keep the chapter as a real fragment for browsers without JavaScript.
// A component is only meaningful within the architecture chapter.
export function studyAddress(chapter, component, step) {
  const url = new URL(window.location.href);
  url.hash = chapter || "";
  if (chapter === "architecture" && component) url.searchParams.set("component", component);
  else url.searchParams.delete("component");
  if (chapter === "architecture" && !component && step) url.searchParams.set("step", step);
  else url.searchParams.delete("step");
  return url.href;
}

// Keep the explanation and as much of the drawing as possible together.
// A four-row diagram can be taller than the entire phone viewport.
export function frameBlueprint(panel, instant = false) {
  const dialog = panel?.closest("dialog[open]");
  if (!dialog) return;
  const paper = panel.closest(".blue-paper");
  const chart = paper.querySelector(".system-print");
  const node = chart.querySelector('[aria-pressed="true"]');
  const start = dialog.querySelector(".reader-bar").getBoundingClientRect().bottom + 10;
  const end = dialog.clientHeight - 14;
  const { top, bottom } = panel.getBoundingClientRect();
  const options = [paper, chart, node].filter(Boolean).map((el) => el.getBoundingClientRect().top);
  // On short screens keep the selected part and its text together even if
  // the last row of connections has to stay below the fold.
  const textEnd =
    panel.querySelector('.flow-notes [aria-hidden="false"] p, #part-description > p')?.getBoundingClientRect()
      .bottom ?? bottom;
  const fits = (limit) => options.find((y) => limit - y <= end - start);
  const first = fits(bottom) ?? fits(textEnd) ?? top;
  const delta = Math.min(first - start, Math.max(0, bottom - end));
  if (Math.abs(delta) > 1)
    dialog.scrollBy({
      top: delta,
      behavior: instant || matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
    });
}

// Direct links may be followed before a web font or interactive demo has
// its final height. Keep the target in view only until the first user input.
export function alignInitialAnchor(container) {
  const target = document.getElementById(window.location.hash.slice(1));
  if (!target || !container?.contains(target)) return;

  const controller = new AbortController();
  const { signal } = controller;
  const align = () => {
    if (signal.aborted) return;
    // The section picker uses replaceState, which doesn't fire hashchange.
    // Expanding a note can resize the article after the reader has moved on.
    if (window.location.hash.slice(1) !== target.id) return stop();
    target.scrollIntoView({ block: "start", behavior: "instant" });
    if (target.id === "architecture") {
      const step = new URLSearchParams(location.search).has("step");
      frameBlueprint(target.querySelector(step ? ".connections" : '.connections[data-active="true"]'), true);
    }
  };
  const observer = new ResizeObserver(align);
  const stop = () => {
    controller.abort();
    observer.disconnect();
  };
  for (const name of ["pointerdown", "wheel", "keydown", "touchstart", "input", "popstate", "hashchange"]) {
    window.addEventListener(name, stop, { signal, passive: true });
  }
  observer.observe(container);
  observer.observe(target);
  align();
  document.fonts.ready.then(align);
  return stop;
}
