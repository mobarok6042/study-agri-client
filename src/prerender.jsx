// Server-side entry used only at build time (scripts/prerender.js). It renders the app for one
// URL to an HTML string, so the home page's content is in index.html before any JavaScript runs.
import { renderToString } from "react-dom/server";
import { StaticRouter } from "react-router-dom";
import App from "./App.jsx";

export function render(url) {
  return renderToString(
    <StaticRouter location={url}>
      <App />
    </StaticRouter>
  );
}
