import { useState } from "react";
import { Download, ExternalLink, X, ZoomIn, ZoomOut } from "lucide-react";
import { profile } from "../data/profile.js";
import { useOverlay } from "../lib/overlay.js";

/** Full-screen resume reader: nothing to download, works on phones, Esc closes. */
export default function ResumeViewer({ onClose }) {
  const dialog = useOverlay(onClose);
  const [zoom, setZoom] = useState(false);

  return (
    <dialog
      {...dialog}
      aria-label="Resume"
      className="fixed inset-0 z-50 flex flex-col bg-night"
      onClick={onClose}
    >
      <div
        className="flex items-center gap-2 border-b border-line bg-panel px-2.5 py-2.5 sm:gap-3 sm:px-6"
        onClick={(e) => e.stopPropagation()}
      >
        <p className="label mr-auto !text-ink">Resume</p>
        <button
          className="btn !px-3 !py-1.5"
          onClick={() => setZoom(!zoom)}
          aria-pressed={zoom}
          aria-label={zoom ? "Fit resume" : "Enlarge resume"}
        >
          {zoom ? <ZoomOut size={16} /> : <ZoomIn size={16} />}{" "}
          <span className="hidden sm:inline">{zoom ? "Fit" : "Enlarge"}</span>
        </button>
        <a href={profile.resume} target="_blank" rel="noopener noreferrer" className="btn !px-3 !py-1.5">
          <ExternalLink size={14} aria-hidden="true" /> <span className="hidden sm:inline">Open</span> PDF
        </a>
        <a href={profile.resume} download className="btn !px-3 !py-1.5" aria-label="Download resume">
          <Download size={14} aria-hidden="true" /> <span className="hidden sm:inline">Download</span>
        </a>
        <button type="button" onClick={onClose} className="btn btn-primary !px-3 !py-1.5" aria-label="Close">
          <X size={14} aria-hidden="true" /> <span className="hidden min-[360px]:inline">Close</span>
        </button>
      </div>
      <div className="flex-1 overflow-auto p-3 sm:p-8" tabIndex={0} role="region" aria-label="Resume preview">
        <button
          type="button"
          className={`mx-auto block ${zoom ? "w-[1024px] cursor-zoom-out" : "w-full max-w-4xl cursor-zoom-in"}`}
          aria-label={zoom ? "Fit resume to screen" : "Zoom in on resume"}
          onClick={(e) => {
            e.stopPropagation();
            const paper = e.currentTarget;
            const pane = paper.parentElement;
            // Keep the same line under the reader’s pointer after zooming.
            const bounds = paper.getBoundingClientRect();
            const x = (e.clientX - bounds.left) / bounds.width;
            const y = (e.clientY - bounds.top) / bounds.height;
            if (e.detail > 0)
              requestAnimationFrame(() => {
                const next = paper.getBoundingClientRect();
                pane.scrollBy({
                  left: next.left + x * next.width - e.clientX,
                  top: next.top + y * next.height - e.clientY,
                  behavior: "instant",
                });
              });
            setZoom(!zoom);
          }}
        >
          <img
            src={profile.resumeImage}
            alt="David Antwi’s resume. Open the PDF for selectable text."
            className="w-full border border-line bg-white"
          />
        </button>
      </div>
    </dialog>
  );
}
