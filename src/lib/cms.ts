/**
 * Edits made in the admin panel under "Page Text & Images".
 * cms/transform.cjs wraps the site's wording, images and links in cms() at build time.
 */
const PORTAL = "ayurveda";
const CACHE = `cms-content-${PORTAL}`;
const API = import.meta.env.VITE_API_URL || "https://api.ishaninstitute.edu.in/api";

let edits: Record<string, string> = {};

/** `keepIfEmpty` (images, links): an empty edit falls back to the original. */
export function cms(key: string, original: string, keepIfEmpty?: 1): string {
  const value = edits[key];
  if (typeof value !== "string") return original;
  return keepIfEmpty && !value.trim() ? original : value;
}

/** Loads the edits before the site starts. Never fails: worst case shows the original wording. */
export async function loadCms(): Promise<void> {
  try {
    const res = await fetch(`${API}/page-content/${PORTAL}`, { signal: AbortSignal.timeout(2500) });
    if (!res.ok) throw new Error(String(res.status));
    edits = (await res.json()) || {};
    try { localStorage.setItem(CACHE, JSON.stringify(edits)); } catch { /* storage blocked */ }
  } catch {
    try { edits = JSON.parse(localStorage.getItem(CACHE) || "{}") || {}; } catch { edits = {}; }
  }
  const title = edits["site|title"];
  if (title) document.title = title;
  const description = edits["site|description"];
  if (description) document.querySelector('meta[name="description"]')?.setAttribute("content", description);
  document.querySelectorAll<HTMLElement>("[data-cms]").forEach((el) => {
    const value = edits[el.dataset.cms!];
    if (typeof value !== "string") return;
    el.textContent = value;
    // Clearing the "temporary version" notice in the admin panel removes it.
    if (!value.trim()) document.getElementById("temp-version-banner")?.remove();
  });
}

/**
 * Many images swap in a backup photo when they fail. If the backup fails too,
 * that handler would run again and again and hang the page, so each address gets
 * one try per image and then the image is hidden.
 */
const failedImages = new WeakMap<HTMLImageElement, Set<string>>();
if (typeof document !== "undefined") {
  document.addEventListener("error", (event) => {
    const img = event.target;
    if (!(img instanceof HTMLImageElement)) return;
    const tried = failedImages.get(img) || new Set<string>();
    if (tried.has(img.src)) {
      event.stopImmediatePropagation();
      img.style.visibility = "hidden";
      return;
    }
    failedImages.set(img, tried.add(img.src));
  }, true);
  // A reused image element that gets a working photo later must show again.
  document.addEventListener("load", (event) => {
    if (event.target instanceof HTMLImageElement && failedImages.delete(event.target)) event.target.style.visibility = "";
  }, true);
}
