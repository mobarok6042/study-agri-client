import { useEffect, useState } from "react";
import { ArrowUp } from "lucide-react";

// Floating button in the bottom-right corner. It appears after scrolling down and returns to the top.
export default function BackToTop() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 400);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (!visible) return null;

  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      aria-label="Back to top"
      title="Back to top"
      className="glass fixed right-5 bottom-5 z-40 flex size-12 items-center justify-center rounded-full text-brand transition-transform hover:scale-110 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
    >
      <ArrowUp className="size-5" />
    </button>
  );
}
