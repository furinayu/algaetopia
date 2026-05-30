/**
 * Resolve a path that lives under /public so it works whether the app is
 * served from the domain root ("/") or a sub-path ("/algaetopia/", as is
 * the case on GitHub Pages).
 *
 * Vite injects `import.meta.env.BASE_URL` at build time. It always ends
 * with a trailing slash, so we strip the leading slash from `path` before
 * concatenating.
 *
 * Example:
 *   asset("/cutscenes/A1.mp4")
 *     → "/cutscenes/A1.mp4"           in dev / root deploy
 *     → "/algaetopia/cutscenes/A1.mp4" on GitHub Pages
 */
export function asset(path: string): string {
  const base = import.meta.env.BASE_URL || "/";
  // Drop a single leading slash from `path` so we don't end up with "//"
  return base + (path.startsWith("/") ? path.slice(1) : path);
}
