import { by, reduced } from "./shared.js";
import { pausePortrait, resetPortrait } from "./portrait.js";
import { ready, shuffle, hasPhotos } from "./booth.js";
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

function addButterflies(parent, count) {
  const flock = document.createElement("div");
  flock.className = "butterflies";
  flock.ariaHidden = "true";
  for (let i = 0; i < count; i++) flock.append(document.createElement("i"));
  parent.append(flock);
}
addButterflies(document.querySelector("main"), 4);
addButterflies(by("rack"), 3);
addButterflies(by("light"), 2);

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
