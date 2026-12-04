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

const MAX_IMAGE_BYTES = 3 * 1024 * 1024;

// Reads an image file as a data URL so it can be saved with the farm.
export function readImage(file) {
  return new Promise((resolve, reject) => {
    if (!file) return resolve(null);
    if (!file.type.startsWith("image/")) return reject(new Error("Please choose an image file"));
    if (file.size > MAX_IMAGE_BYTES) return reject(new Error("Image must be 3 MB or smaller"));
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error("Could not read the image"));
    reader.readAsDataURL(file);
  });
}
