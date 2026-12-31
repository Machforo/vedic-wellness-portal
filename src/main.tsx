import { createRoot } from "react-dom/client";
import { loadCms } from "./lib/cms";
import "./index.css";
import { installImageFallback } from "./lib/imageFallback";

installImageFallback();

/**
 * After a new version is published, a tab that is still open asks for files that
 * no longer exist. Reload once to pick up the new version.
 */
window.addEventListener("vite:preloadError", (event) => {
  const last = Number(sessionStorage.getItem("reloaded_at") || 0);
  if (Date.now() - last < 60_000) return;
  sessionStorage.setItem("reloaded_at", String(Date.now()));
  event.preventDefault();
  window.location.reload();
});

// Edits from the admin panel load first, so every module sees the current wording.
loadCms()
  .then(() => import("./App.tsx"))
  .then(({ default: App }) => createRoot(document.getElementById("root")!).render(<App />));
