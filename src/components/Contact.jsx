import { Github, Linkedin, Mail, FileText } from "lucide-react";
import XMark from "./XMark";
import Sky from "./Sky";
import { profile } from "../data/profile.js";

export default function Contact({ onResume }) {
  return (
    <section id="contact" className="py-16">
      <Sky still delivery />
      <div className="text-center">
        <h2 className="font-pixel text-4xl text-ink sm:text-5xl">
          Let’s talk<span className="text-ember">.</span>
        </h2>
        <p className="mx-auto mt-4 max-w-xl text-mute">
          I’m looking for a software engineering internship for summer 2027. I’d love to hear what your team
          is building.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <a href={`mailto:${profile.email}`} className="btn btn-primary">
            <Mail size={14} aria-hidden="true" /> {profile.email}
          </a>
          <a href={profile.linkedin} target="_blank" rel="noopener noreferrer" className="btn">
            <Linkedin size={14} aria-hidden="true" /> LinkedIn
          </a>
          <a href={profile.x} aria-label="X" target="_blank" rel="noopener noreferrer" className="btn">
            <XMark size={16} />
          </a>
          <a href={profile.github} target="_blank" rel="noopener noreferrer" className="btn">
            <Github size={14} aria-hidden="true" /> GitHub
          </a>
          <a href={profile.resume} onClick={onResume} className="btn">
            <FileText size={14} aria-hidden="true" /> Resume
          </a>
        </div>
      </div>
    </section>
  );
}
