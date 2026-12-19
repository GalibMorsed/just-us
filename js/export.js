import { download } from "./shared.js";

// Include only the selected album in a personalized copy.
const files = [
  "index.html",
  "css/style.css",
  "css/magic.css",
  "js/garden.js",
  "js/main.js",
  "js/shared.js",
  "js/booth.js",
  "js/import-photo.js",
  "js/export.js",
  "js/portrait.js",
  "js/phrases.js",
  "assets/images/portrait.webp",
  "assets/images/wing.svg",
  "assets/fonts/caveat.ttf",
  "assets/fonts/OFL.txt",
  "vendor/fflate.js",
  "vendor/LICENSE.txt",
  "vendor/heic-to.js",
  "vendor/heic-to-LICENSE.txt",
  "vendor/utif.js",
  "vendor/utif-LICENSE.txt",
  "vendor/pako-LICENSE.txt",
];

export async function saveProject(photos) {
  const { zipSync, strToU8 } = await import("../vendor/fflate.js");
  const archive = {};
  await Promise.all(
    files.map(async (path) => {
      const response = await fetch(path);
      if (!response.ok) throw Error(path);
      archive[path] = new Uint8Array(await response.arrayBuffer());
    }),
  );
  const paths = [];
  for (const [index, photo] of photos.entries()) {
    const bundled = typeof photo === "string";
    const file = bundled ? await fetch(photo) : photo;
    if (bundled && !file.ok) throw Error(photo);
    const ext = (bundled ? photo : file.name).split(".").pop().toLowerCase();
    const path =
      "assets/images/photo-" +
      String(index + 1).padStart(2, "0") +
      "." +
      (/^(png|jpg|jpeg|gif|webp|avif|bmp|heic|heif|ico)$/.test(ext) ? ext : "img");
    paths.push(path);
    archive[path] = new Uint8Array(await file.arrayBuffer());
  }
  archive["js/photos.js"] = strToU8(
    "export const albumData = " + JSON.stringify(paths, null, 2) + ";\n",
  );
  const url = URL.createObjectURL(
    new Blob([zipSync(archive, { level: 0 })], { type: "application/zip" }),
  );
  download(url, "just-us-site.zip");
  setTimeout(() => URL.revokeObjectURL(url), 60000);
}
