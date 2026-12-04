import { useCallback, useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, ExternalLink, Trash2 } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { api, readImage } from "@/lib/api.js";

export default function FarmPhotos() {
  const [photos, setPhotos] = useState([]);
  const [progress, setProgress] = useState(null); // { done, total } while uploading
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState(null);
  const [viewerIndex, setViewerIndex] = useState(null); // null = viewer closed

  const load = useCallback(async () => {
    const data = await api("/photos");
    setPhotos(data.photos);
  }, []);

  useEffect(() => {
    load().catch((err) => setError(err.message));
  }, [load]);

  const count = photos.length;
  const isOpen = viewerIndex !== null && count > 0;

  // Previous and next wrap around, so the buttons always work.
  const showPrevious = useCallback(
    () => setViewerIndex((i) => (i === null ? null : (i - 1 + count) % count)),
    [count]
  );
  const showNext = useCallback(
    () => setViewerIndex((i) => (i === null ? null : (i + 1) % count)),
    [count]
  );

  // Arrow keys move between photos while the viewer is open.
  useEffect(() => {
    if (!isOpen) return;
    function onKeyDown(e) {
      if (e.key === "ArrowLeft") showPrevious();
      if (e.key === "ArrowRight") showNext();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, showPrevious, showNext]);

  // Uploads the chosen files one by one, so each one gets its own result.
  async function handleFiles(e) {
    const files = Array.from(e.target.files ?? []);
    e.target.value = ""; // allow choosing the same file again later
    if (files.length === 0) return;

    setError("");
    let lastError = "";
    for (const [index, file] of files.entries()) {
      setProgress({ done: index, total: files.length });
      try {
        const image = await readImage(file);
        await api("/photos", { method: "POST", body: { image } });
      } catch (err) {
        lastError = err.message;
      }
    }
    setProgress(null);
    if (lastError) setError(lastError);
    await load().catch((err) => setError(err.message));
  }

  async function remove(photo, index) {
    setError("");
    setBusyId(photo._id);
    try {
      await api(`/photos/${photo._id}`, { method: "DELETE" });
      setPhotos((list) => list.filter((p) => p._id !== photo._id));
      // Keep the viewer on a valid photo after deleting the one it showed.
      setViewerIndex((i) => {
        if (i === null) return null;
        if (count - 1 === 0) return null;
        return i >= count - 1 ? count - 2 : i;
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId(null);
    }
  }

  const current = isOpen ? photos[viewerIndex] : null;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-xl text-brand">Farm photo gallery</CardTitle>
        <CardDescription>
          Add as many photos as you like. Choose several files at once, up to 3 MB each. Click a photo to view it.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {error && (
          <Alert variant="destructive">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <div className="flex flex-wrap items-center gap-4">
          <Input
            type="file"
            accept="image/*"
            multiple
            className="max-w-sm"
            aria-label="Choose photos to add"
            disabled={progress !== null}
            onChange={handleFiles}
          />
          {progress && (
            <span className="text-sm text-muted-foreground">
              Uploading {Math.min(progress.done + 1, progress.total)} of {progress.total}...
            </span>
          )}
        </div>

        {count === 0 ? (
          <p className="text-sm text-muted-foreground">No photos yet. Add your first photo above.</p>
        ) : (
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {photos.map((photo, index) => (
              <li key={photo._id} className="group relative overflow-hidden rounded-lg border bg-accent">
                <button
                  type="button"
                  className="block w-full cursor-zoom-in"
                  aria-label={`Open photo ${index + 1}`}
                  onClick={() => setViewerIndex(index)}
                >
                  <img src={photo.url} alt={`Farm photo ${index + 1}`} className="aspect-square w-full object-cover" loading="lazy" />
                </button>
                <Button
                  size="icon-sm"
                  variant="destructive"
                  className="absolute right-2 top-2 opacity-90"
                  aria-label="Delete photo"
                  disabled={busyId === photo._id}
                  onClick={() => remove(photo, index)}
                >
                  <Trash2 />
                </Button>
              </li>
            ))}
          </ul>
        )}
      </CardContent>

      <Dialog open={isOpen} onOpenChange={(open) => !open && setViewerIndex(null)}>
        <DialogContent className="max-w-4xl gap-4 bg-black/95 p-4 text-white ring-0 sm:max-w-4xl">
          <DialogTitle className="sr-only">Photo viewer</DialogTitle>
          <DialogDescription className="sr-only">
            Use the previous and next buttons, or the arrow keys, to move between photos.
          </DialogDescription>

          {current && (
            <>
              <div className="flex items-center gap-3">
                <Button
                  variant="secondary"
                  size="icon"
                  aria-label="Previous photo"
                  onClick={showPrevious}
                  disabled={count < 2}
                >
                  <ChevronLeft />
                </Button>

                <div className="flex h-[70vh] flex-1 items-center justify-center overflow-hidden">
                  <img
                    src={current.url}
                    alt={`Farm photo ${viewerIndex + 1} of ${count}`}
                    className="max-h-full max-w-full object-contain"
                  />
                </div>

                <Button
                  variant="secondary"
                  size="icon"
                  aria-label="Next photo"
                  onClick={showNext}
                  disabled={count < 2}
                >
                  <ChevronRight />
                </Button>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
                <span>
                  {viewerIndex + 1} / {count}
                </span>
                <div className="flex gap-2">
                  <a
                    href={current.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 rounded-md border border-white/30 px-3 py-1.5 hover:bg-white/10"
                  >
                    <ExternalLink className="size-4" /> Open original
                  </a>
                  <Button
                    variant="destructive"
                    size="sm"
                    disabled={busyId === current._id}
                    onClick={() => remove(current, viewerIndex)}
                  >
                    <Trash2 /> Delete
                  </Button>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </Card>
  );
}
