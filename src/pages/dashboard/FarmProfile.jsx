import { useRef, useState } from "react";
import { useOutletContext } from "react-router-dom";
import { Camera } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { api, readImage } from "@/lib/api.js";

export default function FarmProfile() {
  const { farm, refreshFarm } = useOutletContext();
  const [busy, setBusy] = useState(""); // "dpImage" or "coverImage" while one is uploading
  const [error, setError] = useState("");
  const dpInput = useRef(null);
  const coverInput = useRef(null);

  const initials = farm.farmName
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  // Uploads a new profile picture or cover photo. Only the field being changed is sent.
  async function changePhoto(field, e) {
    const file = e.target.files?.[0];
    e.target.value = ""; // allow choosing the same file again later
    if (!file) return;
    setError("");
    setBusy(field);
    try {
      const image = await readImage(file);
      await api("/farm/images", { method: "PUT", body: { [field]: image } });
      await refreshFarm?.();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy("");
    }
  }

  return (
    <Card className="overflow-hidden p-0">
      <div className="relative h-52 bg-gradient-to-r from-[#36a269] to-[#0f3d2e]">
        {farm.coverImage && (
          <img src={farm.coverImage} alt="" className="absolute inset-0 size-full object-cover" />
        )}
        <input
          ref={coverInput}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => changePhoto("coverImage", e)}
        />
        <Button
          size="sm"
          variant="secondary"
          className="absolute right-3 bottom-3 gap-2 bg-white/85 backdrop-blur hover:bg-white"
          disabled={busy !== ""}
          onClick={() => coverInput.current?.click()}
        >
          <Camera className="size-4" aria-hidden="true" />
          {busy === "coverImage" ? "Uploading..." : "Change cover photo"}
        </Button>
      </div>

      <CardContent className="space-y-6 pb-6">
        {error && (
          <Alert variant="destructive">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {/* The profile picture overlaps the bottom of the cover; the name sits fully below it. */}
        <div className="-mt-16 flex flex-col gap-4 sm:flex-row sm:items-end">
          <div className="relative size-32 shrink-0">
            <div className="flex size-full items-center justify-center overflow-hidden rounded-full border-4 border-white bg-accent shadow-lg">
              {farm.dpImage ? (
                <img src={farm.dpImage} alt={`${farm.farmName} profile`} className="size-full object-cover" />
              ) : (
                <span className="text-3xl font-bold text-primary">{initials}</span>
              )}
            </div>
            <input
              ref={dpInput}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => changePhoto("dpImage", e)}
            />
            <button
              type="button"
              aria-label="Change profile picture"
              disabled={busy !== ""}
              onClick={() => dpInput.current?.click()}
              className="absolute right-1 bottom-1 flex size-9 items-center justify-center rounded-full border bg-white text-brand shadow-md transition hover:scale-105 disabled:opacity-60"
            >
              <Camera className="size-4" aria-hidden="true" />
            </button>
          </div>
          <div className="pb-1">
            <h2 className="text-3xl font-bold text-brand">{farm.farmName}</h2>
            <p className="text-muted-foreground">Owner: {farm.ownerName}</p>
            {busy === "dpImage" && <p className="text-xs text-muted-foreground">Uploading profile picture...</p>}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-lg bg-muted p-4">
            <p className="text-xs font-semibold uppercase text-muted-foreground">Location</p>
            <p className="font-medium">{farm.location}</p>
          </div>
          <div className="rounded-lg bg-muted p-4">
            <p className="text-xs font-semibold uppercase text-muted-foreground">Registered</p>
            <p className="font-medium">{new Date(farm.createdAt).toLocaleDateString()}</p>
          </div>
        </div>

        <div>
          <h3 className="mb-2 font-semibold text-brand">About the farm</h3>
          <p className="whitespace-pre-line leading-relaxed text-muted-foreground">{farm.description}</p>
        </div>
      </CardContent>
    </Card>
  );
}
