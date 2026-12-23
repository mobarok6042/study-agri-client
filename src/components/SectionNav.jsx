import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

// Sticky sub navigation for a long page. Each button jumps to a section (an element with a matching id),
// and the section being read is highlighted as the page scrolls.
export default function SectionNav({ items }) {
  const [active, setActive] = useState(items[0]?.id);
  // The effect depends on the ids as a string, so a new items array with the same ids does not re-subscribe.
  const idList = items.map((item) => item.id).join(",");

  useEffect(() => {
    const sections = idList
      .split(",")
      .map((id) => document.getElementById(id))
      .filter(Boolean);
    if (!("IntersectionObserver" in window) || sections.length === 0) return;

    // A section counts as current while it crosses the upper part of the screen.
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: "-30% 0px -60% 0px" }
    );
    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, [idList]);

  function jumpTo(id) {
    setActive(id);
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <nav aria-label="Cattle sections" className="sticky top-14 z-30 sm:top-20">
      <div className="glass flex gap-1 overflow-x-auto rounded-xl border p-1.5 shadow-sm [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {items.map((item) => {
          const current = active === item.id;
          return (
            <button
              key={item.id}
              type="button"
              aria-current={current ? "true" : undefined}
              onClick={() => jumpTo(item.id)}
              className={cn(
                "shrink-0 rounded-lg px-3 py-1.5 text-sm font-medium transition",
                current
                  ? "bg-primary text-primary-foreground shadow"
                  : "text-muted-foreground hover:bg-accent hover:text-foreground"
              )}
            >
              {item.label}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
