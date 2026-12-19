import { words, names, indianCount } from "./phrases.js";
import { clamp, reduced } from "./shared.js";
// Inspired by @arpita_techai's Love Letter Portrait starter.
const stage = document.querySelector("#stage"),
  view = stage.querySelector("canvas");
function surface(w, h) {
  const el = document.createElement("canvas");
  el.width = w;
  el.height = h;
  return el;
}
view.width = 1080;
view.height = 1404;
const g = view.getContext("2d"),
  c = surface(2600, 3380),
  ctx = c.getContext("2d");
g.scale(1080 / 780, 1080 / 780);
const color = surface(780, 1014),
  pic = new Image();
const ease = (v) => v * v * (3 - 2 * v);
// Each group of five starts with Bengali, then alternates Indian and world phrases.
function language(r, k) {
  const i = (r * 68 + k) * 17 + r * r * 13 + r * 29;
  const slot = i % 5;
  if (!slot) return 0;
  const offset = Math.floor(i / 5) * 2 + (slot > 2 ? 1 : 0);
  return slot % 2
    ? 1 + offset % (indianCount - 1)
    : indianCount + offset % (words.length - indianCount);
}
const indianBag = [], worldBag = [];
let slot = 0;
let mode = "loading",
  start = 0,
  frame,
  chosen = 0,
  x = 0.44,
  y = 0.24,
  queued = false;
const smooth = (v) => ease(clamp(v));
const glitter = Array.from({ length: 70 }, (_, i) => [
  Math.sin(i * 812) * 370,
  Math.cos(i * 91) * 465,
  i * 2.34,
]);
function select(n, a = 0.45, b = 0.245) {
  chosen = n;
  let best = Infinity;
  for (let r = 38; r < 460; r++) {
    for (let k = 5; k < 63; k++) {
      if (language(r, k) !== n) continue;
      const X = (k + 0.5) / 68,
        Y = (r + 0.5) / 500,
        d = (X - a) ** 2 + (Y - b) ** 2;
      if (d < best) {
        x = X;
        y = Y;
        best = d;
      }
    }
  }
}
// Zoom around a phrase while preserving its position in the portrait.
function paint(t, z) {
  g.fillStyle = "#080609";
  g.fillRect(0, 0, 780, 1014);
  const scale = Math.exp(z * 3.9),
    f = smooth((z - 0.42) / 0.5);
  g.save();
  g.globalAlpha = 1 - 0.94 * f;
  const crop = (img) =>
    g.drawImage(
      img,
      (img.width - img.width / scale) * x,
      (img.height - img.height / scale) * y,
      img.width / scale,
      img.height / scale,
      0,
      0,
      780,
      1014,
    );
  crop(color);
  if (z > 0) {
    g.globalAlpha = smooth(z * 4) * (1 - 0.96 * f);
    crop(c);
  }
  g.restore();
  if (z === 0) return;
  g.save();
  g.translate(390, 507);
  const glow = g.createRadialGradient(0, 0, 5, 0, 0, 420);
  glow.addColorStop(0, "#8c294f80");
  glow.addColorStop(0.6, "#54152d40");
  glow.addColorStop(1, "#230c1900");
  g.globalAlpha = f;
  g.fillStyle = glow;
  g.fillRect(-390, -507, 780, 1014);
  for (const [a, b, i] of glitter) {
    let u = Math.sin(i + t * 0.002);
    g.globalAlpha = f * (0.45 + 0.4 * u);
    g.fillStyle = i % 2 < 1 ? "#ffb497" : "#ffe3b8";
    g.beginPath();
    g.arc(
      a * (0.4 + 0.65 * z) + 6 * u,
      b * (0.4 + 0.65 * z) - Math.sin(i + t * 0.0008) * 21,
      1.5 + u,
      0,
      Math.PI * 2,
    );
    g.fill();
  }
  g.translate(
    (x - 0.5) * 780 * (1 - smooth(z * 1.35)),
    (y - 0.5) * 1014 * (1 - smooth(z * 1.35)),
  );
  const size = 0.08 + 0.92 * smooth((z - 0.37) / 0.63);
  g.scale(size, size);
  g.textAlign = "center";
  g.globalAlpha = smooth((z - 0.28) / 0.45);
  g.font = "italic 108px Georgia,serif";
  const text = words[chosen];
  const ratio = Math.min(1, 626 / g.measureText(text).width);
  g.font = "italic " + 108 * ratio + "px Georgia,serif";
  const shine = g.createLinearGradient(-300, 0, 300, 0);
  shine.addColorStop(0, "#ffa2af");
  shine.addColorStop(0.5, "#fff7e8");
  shine.addColorStop(1, "#ffbf94");
  g.fillStyle = shine;
  g.shadowColor = "#ff5377";
  g.shadowBlur = 21;
  g.fillText(text, 0, 27 * ratio);
  g.shadowBlur = 0;
  g.globalAlpha = smooth((z - 0.78) / 0.2);
  g.font = "500 21px Arial";
  g.fillStyle = "#ffd2c4";
  g.fillText(names[chosen].toUpperCase().split("").join(" "), 0, 135);
  g.font = "32px Georgia";
  g.fillStyle = "#ff8fa7";
  g.fillText("♥", 0, -100);
  for (let side of [-1, 1]) {
    const line = g.createLinearGradient(22 * side, 0, 145 * side, 0);
    line.addColorStop(0, "#ffaba9");
    line.addColorStop(1, "#ffaba900");
    g.fillStyle = line;
    g.fillRect(22 * side, -111, 123 * side, 1.6);
  }
  g.restore();
}
function draw(ms) {
  let z = 0;
  if (mode === "intro") {
    z = 1 - smooth((ms - 1080) / 3800);
  } else if (mode === "phrase")
    z = smooth(ms / 1350) * (1 - smooth((ms - 3250) / 1550));
  else if (mode === "read") z = 1;
  paint(ms, z);
}
function tick(now) {
  const ms = now - start;
  draw(ms);
  if (ms < (mode === "intro" ? 4880 : 4800))
    frame = requestAnimationFrame(tick);
  else {
    mode = "idle";
    if (queued) {
      queued = false;
      next();
    }
  }
}
function play(m) {
  cancelAnimationFrame(frame);
  mode = m;
  start = performance.now();
  draw(0);
  if (m === "intro" || m === "phrase") frame = requestAnimationFrame(tick);
}
function replay() {
  queued = false;
  slot = 0;
  select(0);
  play(reduced.matches ? "idle" : "intro");
}
function next(a = 0.45, b = 0.245) {
  if (mode === "loading") return;
  if (mode === "phrase" || mode === "intro") {
    queued = true;
    return;
  }
  select(nextLanguage(), a, b);
  play(reduced.matches ? "read" : "phrase");
}
function nextLanguage() {
  slot = (slot + 1) % 5;
  if (!slot) return 0;
  const indian = slot % 2 === 1;
  const bag = indian ? indianBag : worldBag;
  if (!bag.length) {
    const first = indian ? 1 : indianCount;
    const end = indian ? indianCount : words.length;
    for (let i = first; i < end; i++) bag.push(i);
    for (let i = bag.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [bag[i], bag[j]] = [bag[j], bag[i]];
    }
  }
  return bag.pop();
}
// Build the text mask once, then downsample for a steady full view.
pic.onload = () => {
  ctx.fillStyle = "white";
  ctx.font = "bold 7px Arial";
  ctx.textAlign = "center";
  for (let row = 0; row < 500; row++) {
    for (let col = 0; col < 68; col++) {
      ctx.fillText(
        words[language(row, col)],
        ((col + 0.5) * 2600) / 68,
        (row + 0.85) * 6.76,
        37,
      );
    }
  }
  ctx.globalCompositeOperation = "source-in";
  ctx.filter = "brightness(1.6) saturate(1.16) contrast(1.12)";
  ctx.drawImage(pic, -80, 0, 2840, 3380);
  const mid = document.createElement("canvas");
  mid.width = 1300;
  mid.height = 1690;
  mid.getContext("2d").drawImage(c, 0, 0, 1300, 1690);
  const oc = color.getContext("2d");
  oc.drawImage(mid, 0, 0, 780, 1014);
  oc.globalCompositeOperation = "screen";
  oc.globalAlpha = 0.95;
  oc.drawImage(mid, 0, 0, 780, 1014);
  oc.globalAlpha = 0.66;
  oc.drawImage(mid, 0, 0, 780, 1014);
  oc.globalCompositeOperation = "destination-over";
  oc.globalAlpha = 0.22;
  oc.drawImage(pic, -24, 0, 852, 1014);
  mid.width = 0;

  replay();
};

pic.onerror = () => {
  stage.textContent =
    "The portrait could not load. Check assets/images/portrait.webp.";
};
pic.src = "assets/images/portrait.webp";
export function pausePortrait() {
  cancelAnimationFrame(frame);
}
export function resetPortrait() {
  queued = false;
  if (mode !== "loading") play("idle");
}
stage.onkeydown = (e) => {
  if (e.key === "Enter" || e.key === " ") {
    e.preventDefault();
    next();
  }
};
stage.onclick = (e) => {
  const r = stage.getBoundingClientRect();
  next((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height);
};
