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
        // On return, a stale fragment like #top can scroll the robot shut.
        // Keep the notebook's actual scroll position and any work filters.
        if (location.hash && event.currentTarget.closest("#top")) {
          history.replaceState(history.state, "", location.pathname + location.search);
        }
        navigate(href);
      }}
      {...rest}
    >
      {children}
    </a>
  );
}
