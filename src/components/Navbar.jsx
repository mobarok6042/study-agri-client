import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Download, Menu, X } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import ThemeToggle from "@/components/ThemeToggle.jsx";
import { authClient } from "@/lib/auth-client.js";
import { cn } from "@/lib/utils";

// The Android app file, served from the site's public folder.
const APP_DOWNLOAD_URL = "/StudyAgri.apk";

// Inside the installed app there is nothing to download, so the button is hidden there.
const isInstalledApp =
  typeof window !== "undefined" && window.matchMedia?.("(display-mode: standalone)").matches;

// Section links use "/#id" so they work from any page.
const sectionLinks = [
  { href: "/#nutrition", label: "Animal Food" },
  { href: "/#chart", label: "Nutrition Chart" },
  { href: "/#faq", label: "FAQ" },
  { href: "/#mission", label: "Mission & Vision" },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { data: session } = authClient.useSession();
  const navigate = useNavigate();
  const close = () => setOpen(false);

  async function handleSignOut() {
    close();
    await authClient.signOut();
    navigate("/", { replace: true });
  }

  const authLink = session ? (
    <div className="flex items-center gap-2">
      <Link to="/dashboard" className={buttonVariants({ size: "default" })} onClick={close}>
        Dashboard
      </Link>
      <Button variant="outline" onClick={handleSignOut}>
        Sign out
      </Button>
    </div>
  ) : (
    <Link to="/signin" className={buttonVariants({ variant: "outline" })} onClick={close}>
      Sign in
    </Link>
  );

  const downloadButton = isInstalledApp ? null : (
    <a
      href={APP_DOWNLOAD_URL}
      download
      className={buttonVariants({ variant: "secondary", size: "sm" })}
    >
      <Download data-icon="inline-start" />
      Download app
    </a>
  );

  return (
    <header className="nav-glass sticky top-0 z-50 rounded-none border-x-0 border-t-0">
      <div className="mx-auto flex h-14 w-[min(1140px,92%)] items-center justify-between sm:h-20">
        <Link to="/" aria-label="Study Agri home" onClick={close}>
          <img src="/agricon.png" alt="Study Agri logo" className="size-11 object-cover sm:size-19" />
        </Link>

        <nav className="hidden items-center gap-6 md:flex" aria-label="Main navigation">
          {sectionLinks.map((l) => (
            <a key={l.href} href={l.href} className="text-sm font-medium hover:text-primary">
              {l.label}
            </a>
          ))}
          <a
            href="/#contact"
            className="rounded-full bg-[#f5b335] px-4 py-2 text-sm font-semibold text-brand hover:bg-[#f5b335]/85"
          >
            Contact
          </a>
          {downloadButton}
          <ThemeToggle />
          {authLink}
        </nav>

        <div className="flex items-center gap-2 md:hidden">
          {downloadButton}
          <ThemeToggle />
          <Button
            variant="ghost"
            size="icon"
            aria-label="Toggle menu"
            aria-expanded={open}
            onClick={() => setOpen((o) => !o)}
          >
            {open ? <X /> : <Menu />}
          </Button>
        </div>
      </div>

      <nav
        className={cn(
          "nav-glass border-x-0 border-b-0 px-4 py-4 md:hidden",
          open ? "flex flex-col gap-3" : "hidden"
        )}
        aria-label="Mobile navigation"
      >
        {sectionLinks.map((l) => (
          <a key={l.href} href={l.href} onClick={close} className="py-1 font-medium">
            {l.label}
          </a>
        ))}
        <a href="/#contact" onClick={close} className="py-1 font-medium">
          Contact
        </a>
        <div onClick={close}>{authLink}</div>
      </nav>
    </header>
  );
}
