// Runs after `vite build`: renders the home page with the server build in dist-ssr and writes
// the HTML into dist/index.html, so search engines see the page's text without running JavaScript.
// In the browser, main.jsx still mounts the app with createRoot, which replaces this markup.
import { readFile, rm, writeFile } from "node:fs/promises";
import { fileURLToPath, pathToFileURL } from "node:url";
import path from "node:path";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SITE_ORIGIN = "https://studyagri.com";

// Minimal browser globals for modules that read them when imported (auth client, theme).
const memory = new Map();
globalThis.window ??= globalThis; // Node already has atob, btoa, fetch, etc. on its global object.
// Animation libraries (gsap, motion) attach listeners to window when they load; there is nothing to listen to here.
globalThis.addEventListener ??= () => {};
globalThis.removeEventListener ??= () => {};
globalThis.location ??= { origin: SITE_ORIGIN, href: `${SITE_ORIGIN}/`, pathname: "/" };
globalThis.localStorage ??= {
  getItem: (k) => (memory.has(k) ? memory.get(k) : null),
  setItem: (k, v) => memory.set(k, String(v)),
  removeItem: (k) => memory.delete(k),
};

const ssrDir = path.join(root, "dist-ssr");
const { render } = await import(pathToFileURL(path.join(ssrDir, "prerender.js")).href);
const appHtml = render("/");

const indexPath = path.join(root, "dist", "index.html");
const template = await readFile(indexPath, "utf8");
const marker = '<div id="root"></div>';
if (!template.includes(marker)) throw new Error(`${marker} not found in dist/index.html`);
await writeFile(indexPath, template.replace(marker, `<div id="root">${appHtml}</div>`));
await rm(ssrDir, { recursive: true, force: true });

console.log(`Pre-rendered / into dist/index.html (${appHtml.length} characters of HTML).`);
