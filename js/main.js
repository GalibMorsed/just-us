import { by, reduced } from "./shared.js";
import { pausePortrait, resetPortrait } from "./portrait.js";
import { ready, shuffle, hasPhotos } from "./booth.js";
import { openGarden } from "./garden.js";
const booth = by("booth");
const portrait = document.querySelector("main");
let lastSpark = -Infinity, origin, dragged;
portrait.addEventListener("pointerdown", e => {
  origin = [e.clientX, e.clientY];
  dragged = false;
});
portrait.addEventListener("pointermove", e => {
  const { clientX: x, clientY: y } = e;
  if (origin && e.buttons && Math.hypot(x - origin[0], y - origin[1]) > 12)
    dragged = true;
  if (reduced.matches || e.timeStamp - lastSpark < 22 || e.target.closest("button")) return;
  lastSpark = e.timeStamp;
  const spark = document.createElement("i");
  spark.className = "goldDust";
  spark.style.left = x + "px";
  spark.style.top = y + "px";
  portrait.append(spark);
  spark.animate([
    { transform: "scale(1)", opacity: 1 },
    { transform: `translate(${Math.random() * 32 - 16}px, 28px) scale(.1)`, opacity: 0 },
  ], { duration: 520 + Math.random() * 360 }).onfinish = () => spark.remove();
});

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
  ["You have bewitched me, body and soul", "Pride & Prejudice (2005)"],
  ["I think I’d miss you even if we never met.", "The Wedding Date (2005)"],
  ["You pierce my soul. I am half agony, half hope.", "Jane Austen, Persuasion"],
  ["I would rather share one lifetime with you than face all the ages of this world alone.", "The Fellowship of the Ring (2001)"],
  ["How do I love thee? Let me count the ways.", "Elizabeth Barrett Browning, Sonnet 43"],
  ["To me, you are perfect", "Love Actually (2003)"],
];
let wishIndex = 0, wishTimer;
function makeWish() {
  const note = by("wish");
  const [line, source] = wishes[wishIndex++ % wishes.length];
  const credit = document.createElement("cite");
  credit.textContent = source;
  note.replaceChildren("“" + line + "”", credit);
  clearTimeout(wishTimer);
  wishTimer = setTimeout(() => note.textContent = "", 7000);
  if (!reduced.matches)
    note.animate([{ opacity: 0, translate: "0 12px" }, { opacity: 1, translate: "0" }],
      { duration: 450, easing: "ease-out" });
}
by("wishStar").onclick = makeWish;
// Only visible stars outside the portrait mask should intercept a tap.
document.querySelector("main").addEventListener("click", (event) => {
  if (dragged && event.detail && event.target.closest("#stage")) {
    event.stopPropagation();
    return;
  }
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
