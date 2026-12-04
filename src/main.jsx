import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App.jsx";
import ThemeToggle from "./components/ThemeToggle.jsx";
import { applyTheme, getTheme } from "./lib/theme.js";
import { startReveal } from "./lib/reveal.js";
import "./index.css";

// Set the theme before the first render so the page does not flash the wrong colours.
applyTheme(getTheme());
startReveal();

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter>
      <App />
      <ThemeToggle />
    </BrowserRouter>
  </StrictMode>
);
