import { ChevronDown, DraftingCompass } from "lucide-react";

// Real fragment links keep open-in-new-tab and link sharing useful, including
// for someone who came straight from a search result or a single experiment.
export function SectionLink({ to, jump, children, ...props }) {
  return (
    <a
      {...props}
      href={"#" + to}
      onClick={(event) => {
        if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
        event.preventDefault();
        jump(to);
      }}
    >
      {children}
    </a>
  );
}

export function BlueprintLink({ jump }) {
  return (
    <SectionLink className="reader-blueprint" to="architecture" jump={jump}>
      <DraftingCompass size={17} aria-hidden="true" /> Blueprint
    </SectionLink>
  );
}

export function SectionPicker({ study, jump }) {
  return (
    <label className="choose-chapter">
      Sections <ChevronDown size={15} />
      <select aria-label="Jump to a section" value="" onChange={(event) => jump(event.target.value)}>
        <option value="" disabled>
          Sections
        </option>
        <optgroup label="Project">
          <option value="overview">Overview</option>
          <option value="results">Results</option>
          <option value="demo">Demo</option>
        </optgroup>
        <optgroup label="Walkthrough">
          {study.walkthrough.map((s) => (
            <option key={s.id} value={s.id}>
              {s.blueprint ? "System blueprint" : s.nav}
            </option>
          ))}
        </optgroup>
        {study.notes.length > 0 && (
          <optgroup label="Further reading">
            {study.notes.map((s) => (
              <option key={s.id} value={s.id}>
                {s.nav}
              </option>
            ))}
          </optgroup>
        )}
      </select>
    </label>
  );
}

export function StudyContents({ study, jump }) {
  return (
    <nav className="study-contents" aria-label="In this guide">
      <p className="eyebrow">In this guide</p>
      {study.walkthrough.map((s, index) => (
        <SectionLink key={s.id} to={s.id} jump={jump}>
          <span aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
          {s.nav}
        </SectionLink>
      ))}
      {study.notes.length > 0 && (
        <SectionLink to="further-reading" jump={jump}>
          Further reading ({study.notes.length})
        </SectionLink>
      )}
    </nav>
  );
}
