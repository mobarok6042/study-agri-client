import { useState } from "react";
import { Link } from "react-router-dom";
import { Menu, X } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client.js";
import { cn } from "@/lib/utils";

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
  const close = () => setOpen(false);

  const authLink = session ? (
    <Link to="/dashboard" className={buttonVariants({ size: "default" })} onClick={close}>
      Dashboard
    </Link>
  ) : (
    <Link to="/signin" className={buttonVariants({ variant: "outline" })} onClick={close}>
      Sign in
    </Link>
  );

  return (
    <header className="sticky top-0 z-50 border-b bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-20 w-[min(1140px,92%)] items-center justify-between">
        <Link to="/" aria-label="Study Agri home" onClick={close}>
          <img src="/agricon.png" alt="Study Agri logo" className="size-[76px] object-cover" />
        </Link>

        <nav className="hidden items-center gap-6 md:flex" aria-label="Main navigation">
          {sectionLinks.map((l) => (
            <a key={l.href} href={l.href} className="text-sm font-medium hover:text-primary">
              {l.label}
            </a>
          ))}
          <a
            href="/#contact"
            className="rounded-full bg-[#f5b335] px-4 py-2 text-sm font-semibold text-[#0f3d2e] hover:bg-[#f5b335]/85"
          >
            Contact
          </a>
          {authLink}
        </nav>

        <Button
          variant="ghost"
          size="icon"
          className="md:hidden"
          aria-label="Toggle menu"
          aria-expanded={open}
          onClick={() => setOpen((o) => !o)}
        >
          {open ? <X /> : <Menu />}
        </Button>
      </div>

      <nav
        className={cn(
          "border-t bg-white px-4 py-4 md:hidden",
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
