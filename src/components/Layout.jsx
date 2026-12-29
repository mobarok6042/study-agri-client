import { useEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";
import Navbar from "@/components/Navbar.jsx";
import Footer from "@/components/Footer.jsx";
import BackToTop from "@/components/BackToTop.jsx";

// Main address of the site. Both studyagri.com and www.studyagri.com serve the app,
// so every page tells search engines which address is the real one.
const SITE_ORIGIN = "https://studyagri.com";

export default function Layout() {
  const { pathname } = useLocation();

  // index.html ships a canonical link for the home page; keep it pointing at the current page.
  useEffect(() => {
    const link = document.querySelector('link[rel="canonical"]');
    if (link) link.href = SITE_ORIGIN + pathname;
  }, [pathname]);

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
      {/* The dashboard's phone tab bar sits in the same corner, so the button is left off there. */}
      {!pathname.startsWith("/dashboard") && <BackToTop />}
    </div>
  );
}
