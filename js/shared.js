export const reduced = matchMedia("(prefers-reduced-motion: reduce)");
export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const by = (id) => document.getElementById(id);
export function download(url, name) {
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
}
