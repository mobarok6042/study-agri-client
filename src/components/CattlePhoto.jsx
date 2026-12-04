import { useRef, useState } from "react";
import { Camera } from "lucide-react";
import { Button } from "@/components/ui/button";
import { api, readImage } from "@/lib/api.js";

// One cattle's photo with add / change / remove.
// size "sm" is a compact row thumbnail for the list; "lg" is the detail page version.
export default function CattlePhoto({ animal, onChanged, size = "sm" }) {
  const inputRef = useRef(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const large = size === "lg";

  async function handleFile(e) {
    const file = e.target.files?.[0];
    e.target.value = ""; // allow choosing the same file again later
    if (!file) return;
    setError("");
    setBusy(true);
    try {
      const image = await readImage(file);
      await api(`/animals/${animal._id}/photo`, { method: "PUT", body: { photo: image } });
      await onChanged?.();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function removePhoto() {
    setError("");
    setBusy(true);
    try {
      await api(`/animals/${animal._id}/photo`, { method: "DELETE" });
      await onChanged?.();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  const button = animal.photo ? "Change photo" : "Add photo";

  return (
    // Clicks here must not open the row's cattle page.
    <div
      className={large ? "flex flex-col items-start gap-2" : "flex items-center gap-3"}
      onClick={(e) => e.stopPropagation()}
    >
      <div
        className={`${large ? "h-40 w-44" : "size-12"} flex shrink-0 items-center justify-center overflow-hidden rounded-lg border bg-accent`}
      >
        {animal.photo ? (
          <img src={animal.photo} alt={`Cattle ${animal.tag}`} className="size-full object-cover" />
        ) : (
          <Camera className="size-4 text-muted-foreground" aria-hidden="true" />
        )}
      </div>

      <div className="flex flex-col items-start gap-2">
        <input ref={inputRef} type="file" accept="image/*" className="hidden" onChange={handleFile} />
        <div className="flex flex-wrap gap-2">
          <Button size="sm" variant="outline" disabled={busy} onClick={() => inputRef.current?.click()}>
            {busy ? "Uploading..." : button}
          </Button>
          {large && animal.photo && (
            <Button size="sm" variant="ghost" disabled={busy} onClick={removePhoto}>
              Remove
            </Button>
          )}
        </div>
        {error && <p className="text-xs text-destructive">{error}</p>}
      </div>
    </div>
  );
}
