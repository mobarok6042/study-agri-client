import { useOutletContext } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";

export default function FarmProfile() {
  const { farm } = useOutletContext();
  const initials = farm.farmName
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <Card className="overflow-hidden p-0">
      <div
        className="h-52 bg-gradient-to-r from-[#36a269] to-[#0f3d2e]"
        style={
          farm.coverImage
            ? { backgroundImage: `url(${farm.coverImage})`, backgroundSize: "cover", backgroundPosition: "center" }
            : undefined
        }
        aria-label="Cover photo"
      />

      <CardContent className="space-y-6 pb-6">
        {/* The profile picture overlaps the bottom of the cover; the name sits fully below it. */}
        <div className="-mt-16 flex flex-col gap-4 sm:flex-row sm:items-end">
          <div className="flex size-32 shrink-0 items-center justify-center overflow-hidden rounded-full border-4 border-white bg-accent shadow-lg">
            {farm.dpImage ? (
              <img src={farm.dpImage} alt={`${farm.farmName} profile`} className="size-full object-cover" />
            ) : (
              <span className="text-3xl font-bold text-primary">{initials}</span>
            )}
          </div>
          <div className="pb-1">
            <h2 className="text-3xl font-bold text-brand">{farm.farmName}</h2>
            <p className="text-muted-foreground">Owner: {farm.ownerName}</p>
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
