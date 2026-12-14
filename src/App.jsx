import Landing from "./components/Landing.jsx";
import { lazy, memo, Suspense, useCallback, useLayoutEffect, useRef, useState } from "react";
import ParticlesBackground from "./components/ParticlesBackground.jsx";
import BootScreen from "./components/BootScreen.jsx";
import Hud from "./components/Hud.jsx";
import Hero from "./components/Hero.jsx";
import Experience from "./components/Experience.jsx";
import Work from "./components/Work.jsx";
import Log from "./components/Log.jsx";
import Archive from "./components/Archive.jsx";
import CaseStudy from "./components/CaseStudy.jsx";
import Leadership from "./components/Leadership.jsx";
import Awards from "./components/Awards.jsx";
import Skills from "./components/Skills.jsx";
import Contact from "./components/Contact.jsx";
import ResumeViewer from "./components/ResumeViewer.jsx";
import { useDesign, labEnabled, isEmbed, compareMode } from "./lab/design.js";
import useShortcuts from "./components/useShortcuts.js";
import { caseStudies } from "./data/profile.js";
import { alignInitialAnchor } from "./lib/anchor.js";
import { navigate, usePath, workSlug } from "./lib/route.js";

// The logo and "Back to top" both leave #top in the address bar. Opening
// that address on another device is a normal visit to the landing scene.
const deepLinked =
  workSlug(window.location.pathname) !== null ||
  (window.location.hash !== "" && window.location.hash !== "#top");

// Design Lab code is only loaded in local development, so it never ships
const LabPanel = import.meta.env.DEV ? lazy(() => import("./lab/LabPanel.jsx")) : null;
const Compare = import.meta.env.DEV ? lazy(() => import("./lab/Compare.jsx")) : null;
const ReplicaBench = import.meta.env.DEV ? lazy(() => import("./lab/ReplicaBench.jsx")) : null;
const benchMode = import.meta.env.DEV && window.location.pathname === "/lab/replica";
const OgCard = import.meta.env.DEV ? lazy(() => import("./lab/OgCard.jsx")) : null;
const ogMode = import.meta.env.DEV && window.location.pathname === "/lab/og";

// Keep the project cards and archive out of the mobile camera transition.
const Portfolio = memo(function Portfolio({ onResume }) {
  return (
    <>
      <Work />
      <Experience />
      <Log />
      <Archive />
      <Leadership />
      <Awards />
      <Skills />
      <Contact onResume={onResume} />
    </>
  );
});

export default function App() {
  const [design, setDesign] = useDesign();
  const toast = useShortcuts();
  useLayoutEffect(() => {
    if (!workSlug(window.location.pathname)) return alignInitialAnchor(document.querySelector("main.shell"));
  }, []);
  const [resumeOpen, setResumeOpen] = useState(false);
  const shot = useRef({ time: 0, paint: null });
  const [loaded, setLoaded] = useState(false);
  const [phase, setPhase] = useState(() =>
    isEmbed ||
    deepLinked ||
    design.intro === "off" ||
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ? "skip"
      : "loading",
  );
  const onLoaded = useCallback((available) => {
    setLoaded(true);
    if (!available) setPhase("skip");
  }, []);
  const onReveal = useCallback(() => setPhase("reveal"), []);
  const onBootDone = useCallback((complete) => setPhase(complete ? "launch" : "skip"), []);
  const replay = useCallback(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
    shot.current.time = 0;
    if (!shot.current.paint) setLoaded(false);
    setPhase("loading");
  }, []);
  const ready = phase === "launch" || phase === "skip";
  // Plain clicks open the in-page viewer; cmd/ctrl-click still opens the PDF in a new tab
  const openResume = useCallback((e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    setResumeOpen(true);
  }, []);
  const closeResume = useCallback(() => setResumeOpen(false), []);
  const path = usePath();
  const slug = workSlug(path);
  const caseIndex = caseStudies.findIndex((p) => p.slug === slug);
  const closeCase = useCallback(() => {
    // Came from the page: go back so scroll position is kept. Came from a shared link: go home.
    if (window.history.state?.fromSite) window.history.back();
    else {
      navigate("/", { replace: true });
      requestAnimationFrame(() => document.getElementById("work")?.scrollIntoView({ behavior: "instant" }));
    }
  }, []);

  if (compareMode)
    return (
      <Suspense fallback={null}>
        <Compare />
      </Suspense>
    );
  if (benchMode)
    return (
      <Suspense fallback={null}>
        <ReplicaBench />
      </Suspense>
    );
  if (ogMode)
    return (
      <Suspense fallback={null}>
        <OgCard />
      </Suspense>
    );

  const showParticles = import.meta.env.DEV && (design.bg === "particles" || design.bg === "both");
  const showGrid = import.meta.env.DEV && (design.bg === "grid" || design.bg === "both");

  return (
    <>
      {showParticles && <ParticlesBackground />}
      {showGrid && <div className="bg-grid" aria-hidden="true" />}
      {import.meta.env.DEV && design.scan === "on" && <div className="scanlines" aria-hidden="true" />}
      {!ready && (
        <BootScreen
          shot={shot}
          variant={design.intro}
          loaded={design.hero !== "orbit" || loaded}
          onDone={onBootDone}
          onReveal={onReveal}
        />
      )}
      <Hud onResume={openResume} />
      <main className="mx-auto shell">
        {!import.meta.env.DEV || design.hero === "orbit" ? (
          <Landing shot={shot} phase={phase} onLoaded={onLoaded} onReplay={replay} />
        ) : (
          <Hero onResume={openResume} ready={ready} variant={design.hero} />
        )}
        <Portfolio onResume={openResume} />
      </main>
      <footer className="border-t-2 border-line py-8 text-center font-mono text-xs text-mute">
        <p>© {new Date().getFullYear()} David Antwi</p>
        <nav className="agent-links" aria-label="Machine-readable portfolio">
          <a href="/llms.txt">For AI agents ↗</a>
          <a href="/llms-full.txt">Full portfolio</a>
          <a href="/resume.md">Resume.md</a>
          <a href="/resume.json">Resume.json</a>
        </nav>
        <a className="mt-3 inline-block text-ember" href="#top">
          Back to top ↑
        </a>
      </footer>
      {labEnabled && (
        <Suspense fallback={null}>
          <LabPanel design={design} set={setDesign} onReplayIntro={replay} />
        </Suspense>
      )}
      {resumeOpen && <ResumeViewer onClose={closeResume} />}
      {caseIndex >= 0 && (
        <CaseStudy
          key={slug}
          project={caseStudies[caseIndex]}
          prev={caseStudies[caseIndex - 1]}
          next={caseStudies[caseIndex + 1]}
          onClose={closeCase}
        />
      )}
      {toast && (
        <div className="pointer-events-none fixed inset-x-4 bottom-6 z-50 flex justify-center">
          <div role="status" className="toast panel !border-gold px-5 py-3 font-mono text-xs text-gold">
            {toast}
          </div>
        </div>
      )}
    </>
  );
}
