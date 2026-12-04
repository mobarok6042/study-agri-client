import { Link } from "react-router-dom";
import { CONTACT, DEVELOPER } from "@/lib/contact-info.js";

const linkClass = "text-white/80 transition-colors hover:text-[#f5b335]";

export default function Footer() {
  return (
    <footer className="bg-[#0f3d2e] text-[#d8eee3]">
      <div className="mx-auto grid w-[min(1140px,92%)] gap-10 py-14 sm:grid-cols-2 lg:grid-cols-3">
        <div className="flex flex-col gap-4">
          <Link to="/" aria-label="Study Agri home">
            <img src="/agricon.png" alt="Study Agri logo" className="size-[76px] object-cover" />
          </Link>
          <p className="max-w-xs opacity-85">
            Learning sustainable animal nutrition, one feed at a time.
          </p>
          <div className="flex flex-col gap-2 text-sm">
            <h4 className="font-semibold text-[#f5b335]">Contact</h4>
            <a href={`mailto:${CONTACT.email}`} className={linkClass}>{CONTACT.email}</a>
            <a href={`tel:${CONTACT.phone}`} className={linkClass}>{CONTACT.phone}</a>
            <span className="opacity-85">{CONTACT.location}</span>
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <h4 className="mb-1 font-semibold text-[#f5b335]">Quick Links</h4>
          <a href="/#home" className={linkClass}>Home</a>
          <a href="/#nutrition" className={linkClass}>Animal Food</a>
          <a href="/#chart" className={linkClass}>Nutrition Chart</a>
          <a href="/#faq" className={linkClass}>FAQ</a>
        </div>

        <div className="flex flex-col gap-2">
          <h4 className="mb-1 font-semibold text-[#f5b335]">Account & About</h4>
          <Link to="/signin" className={linkClass}>Sign in</Link>
          <Link to="/signup" className={linkClass}>Sign up</Link>
          <a href="/#mission" className={linkClass}>Mission & Vision</a>
          <a href="/#contact" className={linkClass}>Complaints & Opinions</a>
        </div>
      </div>
      <div className="flex flex-col items-center gap-2 border-t border-white/10 py-5 text-center text-sm opacity-85 sm:flex-row sm:justify-center sm:gap-3">
        <p>&copy; {new Date().getFullYear()} Study Agri. All rights reserved.</p>
        <span className="hidden sm:inline" aria-hidden="true">·</span>
        <p>
          Developed by{" "}
          <a
            href={DEVELOPER.url}
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-[#f5b335] hover:underline"
          >
            {DEVELOPER.name}
          </a>
        </p>
      </div>
    </footer>
  );
}
