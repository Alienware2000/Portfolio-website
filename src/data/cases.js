import eli from "./studies/eli.js";
import benmpPartnerPlatform from "./studies/benmp-partner-platform.js";
import cloudCodingAgent from "./studies/cloud-coding-agent.js";
import betterOfficeHours from "./studies/better-office-hours.js";
import marsRoverAutonomy from "./studies/mars-rover-autonomy.js";
import ymauRegistrationDesk from "./studies/ymau-registration-desk.js";
import intentionality from "./studies/intentionality.js";
import emberRun from "./studies/ember-run.js";
import yaisPlatform from "./studies/yais-platform.js";
import droneSwarm from "./studies/drone-swarm.js";
import ticketdodge from "./studies/ticketdodge.js";

// The site, static HTML and Markdown all read the same ordered chapters.
// The gallery and notebook link back to figures and passages in those chapters.
function study(article) {
  const chapter = (id) => article.sections.find((s) => s.id === id);
  const walkthrough = article.sections.filter((s) => !s.optional);
  const notes = article.sections.filter((s) => s.optional);
  const notesTitle = notes[0]?.group ?? "Further reading";
  const recommended = notes.filter((s) => s.recommended);
  return {
    ...article,
    // A deep dive should never interrupt the first read. Keep its original
    // fragment and put it after the conclusion in every format.
    walkthrough,
    sections: [...walkthrough, ...notes.map((s, i) => (i ? s : { ...s, group: notesTitle }))],
    notes,
    relatedNotes: (recommended.length ? recommended : notes).slice(0, 3),
    noteTitle: chapter("challenge").title,
    opening: chapter("challenge").body[0],
    arch: chapter("architecture").blueprint,
    media: article.sections.flatMap((s) => s.media ?? []),
    comparison: chapter("comparison")?.comparison,
  };
}

export const cases = {
  eli: study(eli),
  "benmp-partner-platform": study(benmpPartnerPlatform),
  "cloud-coding-agent": study(cloudCodingAgent),
  "better-office-hours": study(betterOfficeHours),
  "mars-rover-autonomy": study(marsRoverAutonomy),
  "ymau-registration-desk": study(ymauRegistrationDesk),
  intentionality: study(intentionality),
  "ember-run": study(emberRun),
  "yais-platform": study(yaisPlatform),
  "drone-swarm": study(droneSwarm),
  ticketdodge: study(ticketdodge),
};
