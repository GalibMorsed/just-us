import { by, reduced } from "./shared.js";
import { pausePortrait, resetPortrait } from "./portrait.js";
import { ready, shuffle, hasPhotos } from "./booth.js";
const booth = by("booth");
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
