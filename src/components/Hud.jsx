import { ArrowUpRight, Menu, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { profile, SECTIONS } from "../data/profile.js";
import { focusIndex } from "../lib/anchor.js";

const sections = [...SECTIONS, { id: "contact", label: "Contact", primary: true }];

export default function Hud({ onResume }) {
  const [active, setActive] = useState("");
  const more = useRef(null);

  useEffect(() => {
    const els = sections.map((s) => document.getElementById(s.id)).filter(Boolean);
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: "-24% 0px -58% 0px" },
    );
    els.forEach((el) => io.observe(el));
    const onScroll = () => {
      if (window.scrollY < window.innerHeight * 0.5) setActive("");
      else if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 5)
        setActive("contact");
    };
    const close = (event) => {
      if (!more.current.contains(event.target)) more.current.open = false;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pointerdown", close);
    window.addEventListener("focusin", close);
    return () => {
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointerdown", close);
      window.removeEventListener("focusin", close);
    };
  }, []);

  function link(s) {
    return (
      <a
        key={s.id}
        href={`#${s.id}`}
        aria-current={active === s.id ? "location" : undefined}
        onClick={(event) => {
          if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
          more.current.open = false;
          if (s.id === "projects") focusIndex(event);
        }}
      >
        {s.label}
      </a>
    );
  }

  return (
    <header className="mast sticky top-0 z-30">
      <div className="shell">
        <a href="#top" aria-label="DA. David Antwi, back to top">
          <span className="wordmark">
            DA<span className="text-ember">.</span>
          </span>
        </a>
        <nav className="main-links" aria-label="Sections">
          {sections.filter((s) => s.primary).map(link)}
        </nav>
        <a href={profile.resume} onClick={onResume} className="cv">
          Resume <ArrowUpRight size={16} />
        </a>
        <details
          ref={more}
          className="more-sections"
          onKeyDown={(event) => {
            if (event.key === "Escape") {
              more.current.open = false;
              more.current.querySelector("summary").focus();
            }
          }}
        >
          <summary aria-label="More sections">
            <Menu size={22} />
            <X size={22} />
          </summary>
          <nav aria-label="More sections">
            {sections.filter((s) => s.id !== "work" && s.id !== "experience").map(link)}
          </nav>
        </details>
      </div>
    </header>
  );
}
