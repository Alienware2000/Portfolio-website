import { useLayoutEffect, useRef } from "react";

// Native modal dialogs keep Tab, Escape and focus restoration in the browser.
// Notify the renderer and the previews so they can stop work while covered.
function notify() {
  document.documentElement.dataset.overlay = document.querySelector("dialog[open]") ? "open" : "closed";
  window.dispatchEvent(new Event("overlaychange"));
}

export function useOverlay(onClose) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    notify();
    return () => {
      dialog.close();
      notify();
    };
  }, []);

  function onCancel(event) {
    // The router may need to restore the previous history entry first.
    event.preventDefault();
    onClose();
  }

  return { ref, onCancel };
}
