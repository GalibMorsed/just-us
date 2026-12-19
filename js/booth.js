import { by, reduced, clamp, download } from "./shared.js";
import { albumData } from "./photos.js";
import { saveProject } from "./export.js";
import { importPhoto, load } from "./import-photo.js";
export function hasPhotos() {
  return gallery.length >= 3;
}
const strip = by("strip"),
  ink = strip.getContext("2d"),
  booth = by("booth");
let gallery = [],
  pool = [],
  slots = [],
  serial = 0,
  active = 0,
  albumFiles = [];
function showAlbum(images) {
  gallery = images;
  by("edit").textContent = "All photos · " + images.length;
  const thumbnails = images.map((image, index) => {
    const button = document.createElement("button");
    button.ariaLabel = "Open photo " + (index + 1);
    const thumbnail = image.cloneNode();
    thumbnail.alt = "";
    button.append(thumbnail);
    button.onclick = () => full(index);
    return button;
  });
  by("album").replaceChildren(...thumbnails);
}
async function init() {
  showAlbum(await Promise.all(albumData.map(load)));
  albumFiles = albumData;
  by("info").textContent =
    "Add one or more photos, including HEIC, JPEG, PNG and TIFF. Changes stay on this device until you reload. Save a ZIP to keep your album.";
  await document.fonts.load("110px hand");
}
export const ready = init().catch(() => {
  by("info").textContent =
    "Check the image paths in js/photos.js or select your photos here.";
});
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
for (let i = 0; i < 3; i++) {
  const film = document.createElement("i");
  film.className = "film";
  film.style.top = (128 + i * 682) / 24 + "%";
  by("rack").append(film);
}
const petals = document.createElement("div");
petals.className = "petals";
petals.ariaHidden = "true";
for (let i = 0; i < 9; i++) {
  const petal = document.createElement("i");
  petal.style.left = (i * 37 % 93) + "%";
  petal.style.animationDelay = -i * 3.7 + "s";
  petal.style.animationDuration = 12 + i * .83 + "s";
  petals.append(petal);
}
booth.prepend(petals);

let pending;
function cancelOpen() {
  clearTimeout(pending?.timer);
  pending = null;
}
export function shuffle() {
  cancelOpen();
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
    "Tap to open · Double-tap for ♥";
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
  rack.querySelectorAll(".film").forEach((film, i) => {
    film.getAnimations().forEach(animation => animation.cancel());
    film.animate([{ opacity: 1 }, { opacity: .72 }, { opacity: 0 }], {
      duration: 1850, delay: 180 + i * 210, fill: "backwards", easing: "ease-out",
    });
  });
}
by("mix").onclick = shuffle;
by("save").onclick = () => download(strip.toDataURL(), "us-" + serial + ".png");
function full(i) {
  active = i;
  const item = gallery[i],
    img = by("light").querySelector("img");
  img.alt = "Photo " + (i + 1) + " of " + gallery.length;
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
function react(event) {
  const parent = by("light").open ? by("light") : booth;
  for (let i = 0; i < (reduced.matches ? 1 : 10); i++) {
    const heart = document.createElement("span");
    heart.className = "reaction";
    heart.ariaHidden = "true";
    heart.textContent = "♥";
    heart.style.left = event.clientX + "px";
    heart.style.top = event.clientY + "px";
    parent.append(heart);
    if (reduced.matches) {
      setTimeout(() => heart.remove(), 650);
      return;
    }
    const angle = i * Math.PI * 2 / 9;
    const dx = i ? Math.cos(angle) * 74 : 0;
    const dy = i ? Math.sin(angle) * 55 - 74 : -25;
    heart.animate([
      { transform: "scale(.1)", opacity: 0 },
      { transform: `translate(${dx * .5}px,${dy * .45}px) scale(${i ? .6 : 1.3})`, opacity: 1, offset: .32 },
      { transform: `translate(${dx}px,${dy}px) scale(.45)`, opacity: 0 },
    ], { duration: 1100, easing: "ease-out" }).onfinish = () => heart.remove();
  }
}
function photoTap(e, index) {
  if (!e.detail) return full(index);
  const double = pending?.index === index &&
    Math.hypot(e.clientX - pending.x, e.clientY - pending.y) < 45;
  cancelOpen();
  if (double) return react(e);
  pending = {
    index, x: e.clientX, y: e.clientY,
    timer: setTimeout(() => {
      pending = null;
      if (index !== null && !booth.hidden) full(index);
    }, 310),
  };
}
strip.onclick = e => {
  const row = clamp(Math.floor((e.offsetY / strip.clientHeight * 2400 - 110) / 682), 0, 2);
  photoTap(e, slots[row]);
};
by("light").querySelector("img").onclick = e => photoTap(e, null);
by("light").onclose = cancelOpen;
by("back").addEventListener("click", cancelOpen);
by("edit").addEventListener("click", cancelOpen);
by("advance").onclick = () => full((active + 1) % gallery.length);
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
  const input = e.target, files = [...input.files], info = by("info");
  input.value = "";
  if (!files.length) return;
  const replace = by("replace").checked;
  const added = [], skipped = [];
  input.disabled = by("replace").disabled = by("export").disabled = true;
  try {
    // Process one at a time to limit peak memory on phones.
    for (const [i, file] of files.entries()) {
      info.textContent = `Preparing photo ${i + 1} of ${files.length}…`;
      try {
        added.push(await importPhoto(file));
      } catch {
        skipped.push(file.name);
      }
    }
    const warning = skipped.length ? " Couldn’t open: " + skipped.join(", ") + "." : "";
    const images = replace ? [] : [...gallery];
    if (!added.length || images.length + added.length < 3) {
      for (const item of added) URL.revokeObjectURL(item.image.src);
      info.textContent = "Album unchanged. " + (added.length ?
        "A new album needs at least three readable photos." : "Try another photo.") + warning;
      return;
    }
    if (replace) {
      for (const image of gallery) {
        if (image.src.startsWith("blob:")) URL.revokeObjectURL(image.src);
      }
    }
    showAlbum(images.concat(added.map(item => item.image)));
    albumFiles = (replace ? [] : albumFiles).concat(added.map(item => item.file));
    pool = [];
    slots = [];
    serial = 0;
    if (!booth.hidden) shuffle();
    else if (!by("settings").open) by("go").click();
    info.textContent =
      `${gallery.length} photos ready.${warning} Save a ZIP before reloading. It includes the entire album and may contain location metadata.`;
    by("replace").checked = false;
    by("export").hidden = false;
  } finally {
    input.disabled = by("replace").disabled = by("export").disabled = false;
  }
};

by("export").onclick = async () => {
  const button = by("export");
  button.disabled = true;
  try {
    await saveProject(albumFiles);
    by("info").textContent = "Website ZIP ready.";
  } catch (error) {
    by("info").textContent =
      "Could not save the project. Check your connection and try again.";
    console.error(error);
  } finally {
    button.disabled = false;
  }
};
