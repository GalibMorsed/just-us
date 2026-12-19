import { by, reduced, clamp, download } from "./shared.js";
import { albumData } from "./photos.js";
import { saveProject } from "./export.js";
export function hasPhotos() {
  return gallery.length >= 3;
}
const load = async (url) => {
  const i = new Image();
  i.src = url;
  await i.decode();
  return i;
};
const strip = by("strip"),
  ink = strip.getContext("2d"),
  booth = by("booth");
let gallery = [],
  pool = [],
  slots = [],
  serial = 0,
  active = 0,
  custom;
async function init() {
  gallery = await Promise.all(albumData.map(load));
  by("info").textContent =
    "Select your original photos together. Save website embeds the files unchanged, including any location metadata. Photos stay on this device until you share the site.";
  await document.fonts.load("110px hand");
}
export const ready = init().catch(() => {
  by("info").textContent =
    "Check the image paths in js/photos.js or select your photos here.";
});
for (let i = 0; i < 26; i++) {
  const el = document.createElement("i");
  el.className = "star";
  el.textContent = "✦";
  el.style.cssText =
    "left:" +
    ((i * 37 + 7) % 97) +
    "%;top:" +
    ((i * 53 + 9) % 92) +
    "%;font-size:" +
    (9 + (i % 5) * 4) +
    "px;animation-delay:-" +
    i * 0.42 +
    "s";
  booth.append(el);
}
const captions = [
  "My favorite us",
  "Still choosing you",
  "One more kiss?",
  "You, every time",
  "Keep this one",
  "Just us two",
];
function compose() {
  ink.fillStyle = "#fff4df";
  ink.fillRect(0, 0, 1080, 2400);
  ink.textAlign = "center";
  ink.fillStyle = "#84223e";
  ink.font = "bold 32px monospace";
  ink.fillText(
    "U S    ♥    F I L M      /      " + String(serial).padStart(2, "0"),
    540,
    70,
  );
  slots.forEach((index, i) => {
    const img = gallery[index],
      w = img.width,
      h = img.height,
      ratio = Math.max(w / 972, h / 648);
    const y = 110 + i * 682;
    ink.drawImage(
      img,
      540 - w / ratio / 2,
      y + 324 - h / ratio / 2,
      w / ratio,
      h / ratio,
    );
  });
  ink.font = "110px hand";
  ink.fillText(captions[(serial - 1) % captions.length], 540, 2280);
  ink.font = "45px Georgia";
  ink.fillText("♥", 540, 2362);
}
export function shuffle() {
  // Draw without replacement, including when a strip crosses a deck boundary.
  const old = slots.join();
  do {
    slots = [];
    while (slots.length < 3) {
      if (!pool.length) {
        pool = gallery.map((_, i) => i);
        for (let i = pool.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [pool[i], pool[j]] = [pool[j], pool[i]];
        }
      }
      const pos = pool.findIndex((n) => !slots.includes(n));
      slots.push(pool.splice(pos, 1)[0]);
    }
  } while (slots.join() === old);
  serial++;
  compose();
  by("status").textContent =
    "Strip " + String(serial).padStart(2, "0") + "  ·  Tap a photo";
  if (reduced.matches) return;
  const rack = by("rack");
  rack.getAnimations().forEach((a) => a.cancel());
  rack.animate(
    [
      {
        transform: "translateY(-12%) rotate(5deg)",
        opacity: 0,
        clipPath: "inset(0 0 100% 0)",
      },
      {
        transform: "translateY(2%) rotate(-5deg)",
        opacity: 1,
        clipPath: "inset(-10% -25% -10% -25%)",
        offset: 0.78,
      },
      { transform: "rotate(-3deg)", clipPath: "inset(-10% -25% -10% -25%)" },
    ],
    { duration: 1100, easing: "cubic-bezier(.21,.72,.27,1)" },
  );
  strip.animate([{ filter: "brightness(1.9)" }, { filter: "brightness(1)" }], {
    duration: 850,
  });
}
by("mix").onclick = shuffle;
by("save").onclick = () => download(strip.toDataURL(), "us-" + serial + ".png");
function full(i) {
  active = i;
  const item = gallery[slots[i]],
    img = by("light").querySelector("img");
  img.src = item.src || item.toDataURL();
  if (!by("light").open) by("light").showModal();
  if (!reduced.matches)
    img.animate(
      [
        { opacity: 0.4, transform: "scale(.96)" },
        { opacity: 1, transform: "scale(1)" },
      ],
      { duration: 340 },
    );
}
strip.onclick = (e) =>
  full(
    clamp(
      Math.floor(((e.offsetY / strip.clientHeight) * 2400 - 110) / 682),
      0,
      2,
    ),
  );
by("advance").onclick = () => full((active + 1) % 3);
by("close").onclick = () => by("light").close();
strip.onkeydown = (e) => {
  if (e.key === "Enter" || e.key === " ") {
    e.preventDefault();
    e.currentTarget.click();
  }
};
by("edit").onclick = () => by("settings").showModal();
by("done").onclick = () => by("settings").close();
by("settings").onclose = () => {
  if (booth.hidden && gallery.length) by("go").click();
};
by("files").onchange = async (e) => {
  const files = [...e.target.files],
    info = by("info");
  if (files.length < 3) {
    info.textContent = "Please select at least three photos together.";
    return;
  }
  info.textContent = "Preparing photos…";
  by("export").hidden = true;
  try {
    const data = [];
    for (const file of files) {
      data.push(
        await new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result);
          reader.onerror = () => reject(reader.error);
          reader.readAsDataURL(file);
        }),
      );
    }
    gallery = await Promise.all(data.map(load));
    custom = files;
    pool = [];
    slots = [];
    serial = 0;
    if (!booth.hidden) shuffle();
    info.textContent =
      files.length + " photos ready. Save the website to keep this collection.";
    by("export").hidden = false;
  } catch {
    info.textContent = "One photo could not be read. Try JPEG or PNG files.";
  }
};

by("export").onclick = async () => {
  const button = by("export");
  button.disabled = true;
  try {
    await saveProject(custom);
    by("info").textContent = "Website ZIP ready.";
  } catch (error) {
    by("info").textContent =
      "Could not save the project. Check your connection and try again.";
    console.error(error);
  } finally {
    button.disabled = false;
  }
};
