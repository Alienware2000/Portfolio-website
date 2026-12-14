import "@fontsource/jersey-10/latin-400.css";
import "@fontsource-variable/space-grotesk";
import { lazy, StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import "./styles/variants.css";
import "./styles/navigation.css";
import "./styles/media.css";
import "./styles/landing.css";
import "./styles/intro.css";
import "./styles/work.css";
import "./styles/profile.css";
import "./styles/archive.css";
import "./styles/study.css";
import "./styles/interactions.css";
import App from "./App.jsx";

const loadStudy = () => import("./components/CaseStudy.jsx");

function mount(CaseStudy) {
  createRoot(document.getElementById("root")).render(
    <StrictMode>
      <App CaseStudy={CaseStudy} />
    </StrictMode>,
  );
}

// A shared link already contains a readable article. Keep it and its contact
// links in place until the viewer is ready, even if a module fails to load.
if (document.querySelector("#static-profile[data-project]")) {
  loadStudy().then(
    ({ default: Study }) => mount(Study),
    (error) => console.warn("Using the HTML article because the interactive reader failed to load.", error),
  );
} else {
  mount(lazy(loadStudy));
}
