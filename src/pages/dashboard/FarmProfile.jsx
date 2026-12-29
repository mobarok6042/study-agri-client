import { useState } from "react";
import { useOutletContext } from "react-router-dom";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Card, CardContent } from "@/components/ui/card";
import PhotoSourceButtons from "@/components/PhotoSourceButtons.jsx";
import { api, readImage } from "@/lib/api.js";

export default function FarmProfile() {
  const { farm, refreshFarm } = useOutletContext();
  const [busy, setBusy] = useState(""); // "dpImage" or "coverImage" while one is uploading
  const [error, setError] = useState("");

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
        <PhotoSourceButtons
          variant="secondary"
          size="sm"
          disabled={busy !== ""}
          className="absolute right-3 bottom-3"
          buttonClassName="bg-white/85 backdrop-blur hover:bg-white"
          cameraLabel={busy === "coverImage" ? "Uploading..." : "Take photo"}
          galleryLabel={busy === "coverImage" ? "Uploading..." : "Change cover"}
          onChange={(e) => changePhoto("coverImage", e)}
        />
      </div>

      <CardContent className="space-y-6 pb-6">
        {error && (
          <Alert variant="destructive">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {/* The profile picture overlaps the bottom of the cover; the name sits fully below it. */}
        <div className="relative z-10 -mt-16 flex flex-col gap-4 sm:flex-row sm:items-end">
          <div className="flex size-32 shrink-0 items-center justify-center overflow-hidden rounded-full border-4 border-white bg-accent shadow-lg">
            {farm.dpImage ? (
              <img src={farm.dpImage} alt={`${farm.farmName} profile`} className="size-full object-cover" />
            ) : (
              <span className="text-3xl font-bold text-primary">{initials}</span>
            )}
          </div>
          <div className="space-y-2 pb-1">
            <h2 className="text-3xl font-bold text-brand">{farm.farmName}</h2>
            <p className="text-muted-foreground">Owner: {farm.ownerName}</p>
            <PhotoSourceButtons
              disabled={busy !== ""}
              cameraLabel={busy === "dpImage" ? "Uploading..." : "Take profile photo"}
              galleryLabel={busy === "dpImage" ? "Uploading..." : "Change profile photo"}
              onChange={(e) => changePhoto("dpImage", e)}
            />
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
