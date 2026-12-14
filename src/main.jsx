import "@fontsource/jersey-10/latin-400.css";
import "@fontsource-variable/space-grotesk";
import { StrictMode } from "react";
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

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
