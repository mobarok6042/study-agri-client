// Small fetch wrapper for the Express API. Requests are same-origin (Vite proxies /api),
// so the Better Auth session cookie is sent automatically.
export async function api(path, { method = "GET", body } = {}) {
  const res = await fetch(`/api${path}`, {
    method,
    credentials: "include",
    headers: body !== undefined ? { "Content-Type": "application/json" } : {},
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    // A 404 with no JSON body means the server is running an older version without this route.
    if (res.status === 404 && !data.error) {
      throw new Error("This feature is missing on the server. Restart it with npm run dev in study-agri-server.");
    }
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
}

// Photos are sent as data URLs, so the upload limit is on the encoded image.
const MAX_IMAGE_BYTES = 3 * 1024 * 1024;
const MAX_SIDE_PX = 2048; // longest side of an optimized photo

function readAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error("Could not read the image"));
    reader.readAsDataURL(file);
  });
}

function canvasToBlob(canvas, quality) {
  return new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", quality));
}

// Shrinks and re-encodes a large photo as JPEG until it fits under the upload limit.
async function optimizeImage(file) {
  let bitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    throw new Error("Could not read this photo. Try a JPEG or PNG.");
  }
  try {
    let side = MAX_SIDE_PX;
    for (let attempt = 0; attempt < 4; attempt += 1) {
      const scale = Math.min(1, side / Math.max(bitmap.width, bitmap.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(bitmap.width * scale);
      canvas.height = Math.round(bitmap.height * scale);
      const ctx = canvas.getContext("2d");
      // JPEG has no transparency, so transparent areas of a PNG become white.
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);

      for (const quality of [0.9, 0.8, 0.7, 0.6]) {
        const blob = await canvasToBlob(canvas, quality);
        if (blob && blob.size <= MAX_IMAGE_BYTES) return readAsDataUrl(blob);
      }
      side = Math.round(side * 0.75); // still too big: make it smaller and try again
    }
  } finally {
    bitmap.close?.();
  }
  throw new Error("This photo is still too large after optimizing. Please choose a smaller one.");
}

// Reads an image file as a data URL so it can be saved. Every photo is stored as JPEG: JPEGs under 3 MB are
// used as they are, and anything else (PNG, WebP, large files) is converted and optimized to JPEG.
export async function readImage(file) {
  if (!file) return null;
  if (!file.type.startsWith("image/")) throw new Error("Please choose an image file");
  if (file.type === "image/jpeg" && file.size <= MAX_IMAGE_BYTES) return readAsDataUrl(file);
  return optimizeImage(file);
}
