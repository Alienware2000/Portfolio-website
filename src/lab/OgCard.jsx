import { caseStudies, profile } from "../data/profile.js";
import Media from "../components/Media.jsx";
import Sky from "../components/Sky.jsx";

// Local 1200×630 cards for sharing the home page and individual case studies.
export default function OgCard() {
  const slug = new URLSearchParams(window.location.search).get("slug");
  const p = caseStudies.find((c) => c.slug === slug);
  return (
    <div className="share-art">
      <Sky still />
      {p ? (
        <>
          <div className="share-copy">
            <p className="eyebrow">
              {profile.name} &nbsp; / &nbsp; {p.case.ongoing && "Ongoing · "}
              {p.stage}
            </p>
            <h1>{p.title}</h1>
            <p>{p.case.oneLiner}</p>
          </div>
          <Media project={p} eager />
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
