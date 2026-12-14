import { navigate } from "../lib/route.js";

// Keep native link behavior for new tabs, keyboard navigation and shared URLs.
export default function StudyLink({ slug, chapter, component, step, children, ...rest }) {
  const query = component ? "?component=" + encodeURIComponent(component) : step ? "?step=" + step : "";
  const href = "/work/" + slug + query + (chapter ? "#" + chapter : "");
  return (
    <a
      href={href}
      onClick={(event) => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        navigate(href);
      }}
      {...rest}
    >
      {children}
    </a>
  );
}
