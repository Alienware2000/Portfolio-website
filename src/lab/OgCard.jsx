import { projects, profile } from "../data/profile.js";
import { DraftingCompass } from "lucide-react";
import Sketch from "../components/blueprint/Sketch.jsx";
import Print from "../components/blueprint/Print.jsx";
import Media from "../components/Media.jsx";
import Sky from "../components/Sky.jsx";

// Local 1200×630 cards for sharing the home page and individual case studies.
export default function OgCard() {
  const slug = new URLSearchParams(window.location.search).get("slug");
  const p = projects.find((c) => c.slug === slug);
  return (
    <div className="share-art">
      <Sky still />
      {p ? (
        <>
          <div className="share-copy">
            <p className="eyebrow">
              {profile.name} &nbsp; / &nbsp; {p.case?.ongoing && "Ongoing · "}
              {p.stage}
            </p>
            <h1>{p.title}</h1>
            <p>{p.case?.oneLiner ?? p.blueprint.summary}</p>
          </div>
          {p.case ? (
            <Media project={p} eager />
          ) : (
            <div className="share-board arch">
              <div className="blue-paper">
                <div className="board-head">
                  <strong>
                    <DraftingCompass size={22} /> {p.blueprint.trace}
                  </strong>
                </div>
                <Print spec={p.blueprint} Sketch={Sketch} />
              </div>
            </div>
          )}
        </>
      ) : (
        <>
          <div className="share-copy">
            <p className="eyebrow">Yale University &nbsp; / &nbsp; EECS ’28</p>
            <h1>
              {profile.name}
              <span className="text-ember">.</span>
            </h1>
            <p>{profile.role}</p>
            <p>{profile.tagline}</p>
          </div>
          <img alt="" src="/images/probe.png" />
        </>
      )}
    </div>
  );
}
