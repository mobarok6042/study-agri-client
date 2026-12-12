import { useState } from "react";
import { ArrowLeftRight } from "lucide-react";

// Before and after photos of one cattle, with a slider that reveals the change.
// The before photo sits on the left of the handle and the current photo on the right.
// The range input covers the whole frame, so dragging works with a mouse, touch or keyboard.
export default function PhotoComparison({ before, after, tag }) {
  const [split, setSplit] = useState(50);
  const beforeDate = before.replacedAt ? new Date(before.replacedAt).toLocaleDateString() : null;

  return (
    <div className="relative mx-auto w-full max-w-2xl select-none">
      <div className="relative aspect-4/3 overflow-hidden rounded-2xl border border-white/30 shadow-xl ring-1 ring-black/5">
        <img
          src={after}
          alt={`Cattle ${tag} now`}
          draggable={false}
          className="absolute inset-0 size-full object-cover"
        />
        <img
          src={before.url}
          alt={`Cattle ${tag} before`}
          draggable={false}
          className="absolute inset-0 size-full object-cover"
          style={{ clipPath: `inset(0 ${100 - split}% 0 0)` }}
        />

        <div
          className="pointer-events-none absolute inset-y-0 w-0.5 -translate-x-1/2 bg-white shadow-[0_0_12px_rgba(0,0,0,0.35)]"
          style={{ left: `${split}%` }}
        >
          <span className="absolute top-1/2 left-1/2 flex size-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-white/60 bg-white/85 text-brand shadow-lg backdrop-blur">
            <ArrowLeftRight className="size-4" aria-hidden="true" />
          </span>
        </div>

        <span className="pointer-events-none absolute top-3 left-3 rounded-full bg-black/55 px-3 py-1 text-xs font-semibold tracking-wide text-white backdrop-blur">
          BEFORE{beforeDate ? ` · until ${beforeDate}` : ""}
        </span>
        <span className="pointer-events-none absolute top-3 right-3 rounded-full bg-[#36a269]/90 px-3 py-1 text-xs font-semibold tracking-wide text-white backdrop-blur">
          NOW
        </span>

        <input
          type="range"
          min={0}
          max={100}
          value={split}
          onChange={(e) => setSplit(Number(e.target.value))}
          aria-label="Compare the photo before and now"
          className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0"
        />
      </div>
      <p className="mt-3 text-center text-xs text-muted-foreground">Drag the line to compare</p>
    </div>
  );
}
