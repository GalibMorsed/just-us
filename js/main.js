import { by, reduced } from "./shared.js";
import { pausePortrait, resetPortrait } from "./portrait.js";
import { ready, shuffle, hasPhotos } from "./booth.js";
import { openGarden } from "./garden.js";
const booth = by("booth");

const sky = document.createElement("div");
sky.className = "sky";
sky.ariaHidden = "true";
document.querySelector("main").prepend(sky);
for (let i = 0; i < 125; i++) {
  const star = document.createElement("i");
  const size = i % 5 ? 1 + Math.random() * 2 : 9 + Math.random() * 17;
  Object.assign(star.style, {
    left: Math.random() * 100 + "%",
    top: Math.random() * 100 + "%",
    width: size + "px",
    animationDuration: 3 + Math.random() * 5 + "s",
    animationDelay: -Math.random() * 8 + "s",
  });
  sky.append(star);
}
sky.append(document.createElement("b"));

const wishes = [
  "তোমার প্রতিটি সকাল শুরু হোক হাসি দিয়ে।",
  "কোনো এক বর্ষায় তোমার হাত ধরে সারাটা শহর হাঁটব।",
  "তোমার মন খারাপের দিনেও আমি পাশে থাকব।",
  "একদিন দুজনে মিলে সমুদ্রের ধারে সূর্যোদয় দেখব।",
  "আমাদের গল্পে যেন কখনও হাসির অভাব না হয়।",
  "বয়স বাড়লেও তোমার জন্য ফুল নিয়ে ফিরব।",
];
let wishIndex = 0, wishTimer;
function makeWish() {
  const note = by("wish");
  note.textContent = wishes[wishIndex++ % wishes.length];
  clearTimeout(wishTimer);
  wishTimer = setTimeout(() => note.textContent = "", 5200);
  if (!reduced.matches)
    note.animate([{ opacity: 0, translate: "0 12px" }, { opacity: 1, translate: "0" }],
      { duration: 450, easing: "ease-out" });
}
by("wishStar").onclick = makeWish;
// Only visible stars outside the portrait mask should intercept a tap.
document.querySelector("main").addEventListener("click", (event) => {
  if (!event.detail || event.target.closest("button, .butterflies")) return;
  const x = event.clientX, y = event.clientY;
  const radius = Math.min(innerWidth * .48, innerHeight * .34);
  if (Math.hypot(x - innerWidth / 2, (y - innerHeight / 2) / 1.3) < radius * .8) return;
  for (const star of sky.children) {
    if (star.tagName !== "I") continue;
    const r = star.getBoundingClientRect();
    if (Math.hypot(r.x + r.width / 2 - x, r.y + r.height / 2 - y) < Math.max(6, r.width)) {
      event.stopPropagation();
      makeWish();
      break;
    }
  }
}, true);

by("gardenOpen").onclick = () => {
  pausePortrait();
  openGarden();
};
by("garden").onclose = resetPortrait;

function addButterflies(parent, count) {
  const flock = document.createElement("div");
  flock.className = "butterflies";
  flock.ariaHidden = "true";
  for (let i = 0; i < count; i++) {
    const butterfly = document.createElement("i");
    butterfly.onclick = (event) => {
      event.stopPropagation();
      if (reduced.matches) return;
      const rect = butterfly.getBoundingClientRect();
      const dx = (rect.left < innerWidth / 2 ? 1 : -1) * Math.min(135, innerWidth * .27);
      const dy = rect.top < innerHeight * .35 ? 90 : -105;
      butterfly.animate([{}, {
        translate: `calc(-50% + ${dx}px) calc(-50% + ${dy}px)`,
        rotate: dx > 0 ? "38deg" : "-38deg", offset: .26,
      }, {
        translate: `calc(-50% + ${dx * .62}px) calc(-50% + ${dy * 1.35}px)`,
        rotate: "-18deg", offset: .52,
      }, {}], { duration: 3200, easing: "ease-in-out" });
    };
    flock.append(butterfly);
  }
  parent.append(flock);
}
addButterflies(document.querySelector("main"), 4);
addButterflies(by("rack"), 3);
addButterflies(by("light"), 2);
addButterflies(by("garden"), 2);

by("go").onclick = async () => {
  await ready;
  if (!hasPhotos()) {
    by("settings").showModal();
    return;
  }
  pausePortrait();
  booth.hidden = false;
  document.querySelector("main").inert = true;
  if (!reduced.matches)
    booth.animate(
      [
        { clipPath: "circle(0% at 90% 5%)" },
        { clipPath: "circle(145% at 90% 5%)" },
      ],
      { duration: 620, easing: "ease-in-out" },
    );
  shuffle();
  by("mix").focus({ preventScroll: true });
};
by("back").onclick = () => {
  booth.hidden = true;
  document.querySelector("main").inert = false;
  resetPortrait();
  by("go").focus();
};
