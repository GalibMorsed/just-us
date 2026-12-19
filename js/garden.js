import { by, reduced, clamp } from "./shared.js";

const garden = by("garden"), canvas = by("meadow");
const ctx = canvas.getContext("2d");
const landscape = document.createElement("canvas");
const flowers = [];
for (let i = 0; i < 26; i++) {
  const light = document.createElement("i");
  light.className = "firefly";
  light.style.left = ((i * 37) % 97) + "%";
  light.style.top = 32 + ((i * 19) % 63) + "%";
  light.style.animationDelay = -i * .73 + "s";
  garden.append(light);
}
const varieties = [lotus, rose, lily];
let w, h, frame;

function ellipse(g, x, y, rx, ry, fill, angle = 0) {
  g.fillStyle = fill;
  g.beginPath();
  g.ellipse(x, y, rx, ry, angle, 0, 2 * Math.PI);
  g.fill();
}

// All three blooms are drawn in a 200-unit square around the stem tip.
function silk(g, base, middle, tip) {
  const fill = g.createLinearGradient(0, 0, 0, -100);
  fill.addColorStop(0, base);
  fill.addColorStop(.62, middle);
  fill.addColorStop(1, tip);
  return fill;
}

function lotus(g) {
  const petal = new Path2D("M0 0 C-45 -32 -22 -73 0 -100 C12 -69 48 -38 0 0");
  function fan(angles, height, base) {
    for (const angle of angles) {
      g.save();
      g.rotate(angle);
      g.scale(1, height);
      g.fillStyle = silk(g, base, "#ff93be", "#fff3ef");
      g.fill(petal);
      g.lineWidth = 1.6;
      g.strokeStyle = "#fff4ecbb";
      g.stroke(petal);
      g.stroke(new Path2D("M0 -8 Q-9 -52 0 -96"));
      g.restore();
    }
  }
  g.translate(0, 26);
  fan([-.93, .93, -.48, .48, 0], 1.08, "#9d185f");
  fan([-1.41, 1.41, -.78, .78], .95, "#d62b79");
  for (let i = -4; i <= 4; i++)
    ellipse(g, i * 5, -37 + i * i * .6, 3, 8, "#ffdf70", i * .15);
  g.translate(0, 13);
  fan([-1.74, 1.74], .82, "#ae1457");
  fan([-1, 1, 0], .55, "#cc226e");
}

function rose(g) {
  const fold = new Path2D("M-72 10 C-95 -24 -61 -87 -31 -84 C8 -100 76 -76 77 -33 Q17 -70 -18 -21 Q-45 15 -72 10");
  ellipse(g, 0, 0, 72, 72, "#82072f");
  for (let i = 0; i < 18; i++) {
    g.save();
    g.rotate(i * 2.38);
    const scale = 1 - i * .05;
    g.scale(scale, scale);
    g.fillStyle = silk(g, "#68032d", i < 7 ? "#e41546" : "#b6083c", "#ff98a1");
    g.fill(fold);
    g.lineWidth = 2;
    g.strokeStyle = "#ffadc177";
    g.stroke(fold);
    g.restore();
  }
}

function lily(g) {
  const petal = new Path2D("M0 4 C-28 -14 -33 -58 -12 -78 Q-3 -88 3 -100 C45 -70 25 -19 0 4");
  for (let i = 0; i < 6; i++) {
    g.save();
    g.rotate(i * Math.PI * 2 / 3 + (i >= 3 ? Math.PI / 3 : 0));
    if (i < 3) g.scale(.78, 1);
    g.fillStyle = silk(g, "#c7cc54", i < 3 ? "#ffe2d7" : "#fffaf0", "#ffffff");
    g.fill(petal);
    ellipse(g, 1, -42, 3, 40, "#fab19270");
    for (let j = 0; j < 6; j++)
      ellipse(g, (j % 2 ? -1 : 1) * (6 + j), -23 - j * 5, 1.6, 2.7, "#bb593a");
    g.restore();
  }
  for (let i = 0; i < 6; i++) {
    g.rotate(Math.PI / 3);
    g.strokeStyle = "#9e8e35";
    g.lineWidth = 2;
    g.stroke(new Path2D("M0 0 Q0 -20 9 -38"));
    ellipse(g, 9, -38, 9, 4, "#983614", .3);
  }
}

function plant(g, x, y, size, index, progress) {
  const bloom = varieties[index % varieties.length];
  const lean = Math.sin(index * 17) * size * 1.7;
  const reach = Math.min(h - y, Math.max(h * .86 - y, size * 6));
  g.save();
  g.translate(x, y + reach);
  g.scale(1, Math.min(1, progress * 2.6));
  g.translate(0, -reach);
  const stem = g.createLinearGradient(0, 0, 0, reach);
  stem.addColorStop(0, "#a3cd92");
  stem.addColorStop(1, "#26505100");
  g.lineWidth = Math.max(1, size * .075);
  g.strokeStyle = stem;
  g.beginPath();
  g.moveTo(0, 0);
  g.quadraticCurveTo(lean, reach * .45, 0, reach);
  g.stroke();
  if (bloom === lotus) {
    ellipse(g, 0, size * .56, size, size * .26, "#38857b");
    ellipse(g, -size * .28, size * .52, size * .58, size * .14, "#7fb88a");
  }
  for (let j = 1; bloom !== lotus && j <= 3; j++) {
    const t = j / 5;
    g.save();
    g.translate(2 * lean * t * (1 - t), reach * (.9 * t + .1 * t * t));
    g.scale(j % 2 ? size : -size, size);
    if (bloom === lily) {
      g.rotate(-.4);
      g.scale(1.3, .5);
    }
    g.fillStyle = j === 1 ? "#5b9c89" : "#336c68";
    g.fill(new Path2D("M0 0 Q.1 -.75 1.2 -.8 Q.88 -.03 0 0"));
    g.fillStyle = "#b1d79577";
    g.fill(new Path2D("M0 0 Q.1 -.75 1.2 -.8 Q.55 -.56 0 0"));
    g.restore();
  }
  g.restore();
  const t = clamp((progress - .31) / .69);
  if (t <= 0) return;
  const scale = size / 100 * (1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2);
  g.save();
  g.translate(x, y);
  g.scale(scale, scale);
  if (bloom !== lotus) g.rotate(index * 2.4);
  bloom(g);
  g.restore();
}

// Keep the trailing foliage clear of the title and navigation.
function vines(g) {
  for (let side = 0; side < 2; side++) {
    g.save();
    if (side) {
      g.translate(w, 0);
      g.scale(-1, 1);
    }
    const width = Math.min(w * .18, 230);
    for (let i = 0; i < width / 9; i++) {
      const length = Math.min(h * .46, 380) * (1 - i * 9 / width) ** 2 * (.82 + .18 * Math.cos(i * 15 + side));
      for (let j = 0; j < length; j += 6) {
        const x = 2 + i * 9 + Math.sin(j * .04 + i) * 5;
        const size = (1.12 - j / length) * 7;
        const shade = (i + j + side) % 5;
        ellipse(g, x, j, size * .69, size * 1.5,
          ["#87b699aa","#284953cc","#487c72aa","#204050aa","#59887599"][shade],
          Math.sin(i + j * .8));
      }
    }
    g.restore();
  }
}

let settled = 0;
function resize() {
  if (!garden.open) return;
  w = canvas.clientWidth;
  h = canvas.clientHeight;
  const ratio = Math.min(devicePixelRatio, 2);
  canvas.width = landscape.width = w * ratio;
  canvas.height = landscape.height = h * ratio;
  const g = landscape.getContext("2d");
  g.setTransform(ratio, 0, 0, ratio, 0, 0);
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  vines(g);
  // Distant hills and grasses only need painting on resize.
  for (let i = 0; i < 4; i++) {
    g.beginPath();
    g.moveTo(0, h);
    for (let x = 0; x <= w + 4; x += 4)
      g.lineTo(x, h * (.68 + i * .07 + .055 * Math.sin(x / w * 5 + i * 2)));
    g.lineTo(w, h);
    g.fillStyle = ["#6a456b88", "#402c59aa", "#203651", "#102c3c"][i];
    g.fill();
  }
  let seed = 47;
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  for (let i = 0; i < w * 1.4; i++) {
    const x = random() * w, y = h * (.78 + random() * .25);
    ellipse(g, x, y + 55, 1 + random() * 3, 60, i % 2 ? "#12324099" : "#517b7866", Math.sin(i) * .55);
  }
  const count = Math.ceil(w / 42);
  for (let i = 0; i < count; i++) {
    const x = (i + .45) / count;
    const y = .72 + .16 * Math.sin(x * Math.PI) + .085 * Math.sin(i * 8);
    plant(g, w * x, h * y, Math.min(30, h * .038) * (.8 + .26 * Math.cos(i * 3)), i, 1);
  }
  settled = 0;
  render();
}

function render() {
  cancelAnimationFrame(frame);
  const now = performance.now();
  // Bake finished blooms into the scenery so only new ones animate.
  while (settled < flowers.length && (reduced.matches || now - flowers[settled].start >= 970)) {
    const f = flowers[settled++];
    plant(landscape.getContext("2d"), f.x * w, f.y * h, f.size, f.index, 1);
  }
  ctx.clearRect(0, 0, w, h);
  ctx.drawImage(landscape, 0, 0, w, h);
  for (let i = settled; i < flowers.length; i++) {
    const f = flowers[i];
    plant(ctx, f.x * w, f.y * h, f.size, f.index, (now - f.start) / 970);
  }
  if (settled < flowers.length && garden.open) frame = requestAnimationFrame(render);
}

function grow(x, y) {
  const size = clamp(w * .085, 24, 40) * (.75 + Math.random() * .45);
  flowers.push({
    x: clamp(x, size, w - size) / w, y: clamp(y, size, h - size) / h,
    size, index: flowers.length, start: performance.now(),
  });
  by("undo").hidden = false;
  render();
}
canvas.onclick = e => grow(e.offsetX, e.offsetY);
canvas.onkeydown = e => {
  if (e.key === "Enter" || e.key === " ") {
    e.preventDefault();
    grow(w * (.1 + Math.random() * .8), h * (.38 + Math.random() * .4));
  }
};
by("undo").onclick = () => {
  flowers.pop();
  by("undo").hidden = !flowers.length;
  if (settled > flowers.length) resize();
  else render();
};
by("gardenBack").onclick = () => garden.close();
window.addEventListener("resize", resize);

export function openGarden() {
  garden.showModal();
  resize();
}
