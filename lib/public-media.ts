// Only public static artwork is eligible for ImageKit delivery.
// Keep originals available on the website for fallback and social-card rendering.
const base = "https://ik.imagekit.io/entivo/passdaily";
export function mediaUrl(path: string, transformation?: string): string {
  if (!/^\/(?:daily-verse-images\/[a-z0-9-]+\.webp|seasonal\/new-year-2027(?:-poster\.webp|\.mp4)|passdaily-hero\.webp)$/.test(path)) return path;
  return base + path + (transformation ? "?tr=" + encodeURIComponent(transformation) : "");
}
export function mediaSrcSet(path: string, widths: number[]): string {
  return widths.map(w => mediaUrl(path, "w-" + w + ",q-80") + " " + w + "w").join(", ");
}
export function fallbackMedia(image: HTMLImageElement, local: string) {
  if (image.getAttribute("src") === local) return;
  image.removeAttribute("srcset");
  image.src = local;
}
