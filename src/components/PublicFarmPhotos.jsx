import { useEffect, useState } from "react";
import { Globe } from "lucide-react";
import { api } from "@/lib/api.js";
import { authClient } from "@/lib/auth-client.js";

// Homepage section with the newest public farm photos. Only signed-in users can see the photos,
// so the section is hidden for visitors and when there are no public photos yet.
export default function PublicFarmPhotos() {
  const { data: session, isPending } = authClient.useSession();
  const [photos, setPhotos] = useState([]);

  useEffect(() => {
    if (!session) return;
    api("/community/photos?limit=12")
      .then((data) => setPhotos(data.photos))
      .catch(() => setPhotos([]));
  }, [session]);

  if (isPending || !session || photos.length === 0) return null;

  return (
    <section id="farm-photos" className="py-20">
      <div className="mx-auto w-[min(1140px,92%)]">
        <header className="mx-auto mb-12 max-w-2xl text-center">
          <span className="text-sm font-bold uppercase tracking-widest text-[#36a269]">Community</span>
          <h2 className="mt-2 text-3xl font-bold text-brand md:text-4xl">Photos from Our Farms</h2>
          <p className="mt-3 text-muted-foreground">
            Public photos shared by farm owners on Study Agri.
          </p>
        </header>

        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {photos.map((photo) => (
            <li key={photo._id} className="group relative overflow-hidden rounded-xl border bg-accent shadow-sm">
              <img
                src={photo.url}
                alt={`Photo from ${photo.farmName}`}
                loading="lazy"
                className="aspect-square w-full object-cover transition-transform duration-300 group-hover:scale-105"
              />
              <span className="pointer-events-none absolute bottom-2 left-2 inline-flex max-w-[calc(100%-1rem)] items-center gap-1 truncate rounded-full bg-black/60 px-2.5 py-1 text-xs font-medium text-white">
                <Globe className="size-3 shrink-0" aria-hidden="true" />
                <span className="truncate">{photo.mine ? "Your farm" : photo.farmName}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
