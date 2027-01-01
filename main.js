const menu = document.querySelector("#menu");
const nav = document.querySelector("nav");
function toggleMenu(open) {
  nav.classList.toggle("open", open);
  menu.setAttribute("aria-expanded", open);
  menu.textContent = open ? "×" : "☰";
}
menu.onclick = () => toggleMenu(!nav.classList.contains("open"));
nav.onclick = () => toggleMenu(false);
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && nav.classList.contains("open")) {
    toggleMenu(false);
    menu.focus();
  }
});

// Dessins paramétriques des couvertures
document.querySelectorAll(".cover").forEach((cover, index) => {
  let shapes = "";
  for (let i = 0; i < 65; i++) {
    const angle = i * (1.5 + index * 0.4);
    const radius = 90 + i * 2;
    shapes +=
      '<rect x="' +
      -radius +
      '" y="-140" width="' +
      radius * 2 +
      '" height="280" rx="' +
      [140, 8, 55, 110, 24, 84][index] +
      '" transform="rotate(' +
      angle +
      ')"/>';
  }
  cover.insertAdjacentHTML(
    "afterbegin",
    '<svg aria-hidden="true" viewBox="-300 -135 600 270" preserveAspectRatio="xMidYMid slice" fill="none" stroke="currentColor" stroke-width=".65"><g transform="translate(245,-70)">' +
      shapes +
      '</g><g transform="translate(-245,70) rotate(180)">' +
      shapes +
      "</g></svg>",
  );
});

// Projection du nœud de trèfle, des anneaux éloignés vers les plus proches.
const canvas = document.querySelector("canvas");
const ctx = canvas.getContext("2d");
const play = document.querySelector("#play");
const { sin, cos, PI } = Math;
const points = Array.from({ length: 320 }, (_, i) => {
  const t = (i * 2 * PI) / 320;
  return [sin(t) + 2 * sin(2 * t), cos(t) - 2 * cos(2 * t), -1.2 * sin(3 * t)];
});
function draw(time) {
  const a = 0.38 + 0.37 * sin(time);
  const b = 0.3 * cos(time);
  const rings = points.map(([x, y, z]) => {
    const u = x * cos(b) + z * sin(b);
    return [
      u * cos(a) - y * sin(a),
      u * sin(a) + y * cos(a),
      z * cos(b) - x * sin(b),
    ];
  });
  const scale = canvas.width / 8.15;
  ctx.setTransform(scale, 0, 0, scale, canvas.width / 2, canvas.height / 2);
  ctx.clearRect(-4, -4, 8, 8);
  ctx.beginPath();
  for (const [x, y] of rings) ctx.lineTo(x, y);
  ctx.closePath();
  ctx.strokeStyle = "#211644";
  ctx.lineWidth = 1.45;
  ctx.stroke();
  ctx.lineWidth = 0.015;
  const order = rings
    .map((_, i) => i)
    .sort((i, j) => rings[i][2] - rings[j][2]);
  for (const i of order) {
    const [x, y, z] = rings[i];
    const prev = rings[(i + rings.length - 1) % rings.length];
    const next = rings[(i + 1) % rings.length];
    const [dx, dy, dz] = next.map((v, k) => v - prev[k]);
    const depth = Math.abs(dz) / Math.hypot(dx, dy, dz);
    ctx.beginPath();
    ctx.ellipse(x, y, 0.74 * depth, 0.74, Math.atan2(dy, dx), 0, 2 * PI);
    ctx.fillStyle = "hsl(252 58% " + (18 + 6 * z) + "%)";
    ctx.fill();
    ctx.strokeStyle = "hsl(256 100% " + (74 + 14 * z) + "%)";
    ctx.stroke();
  }
}
let paused = matchMedia("(prefers-reduced-motion: reduce)").matches;
let visible = false;
let elapsed = 0;
let last = 0;
let frame;
function animate(now) {
  if (now - last > 32) {
    elapsed += Math.min(now - last, 50);
    last = now;
    draw(elapsed / 4400);
  }
  frame = requestAnimationFrame(animate);
}
function refresh() {
  play.classList.toggle("paused", paused);
  play.setAttribute(
    "aria-label",
    paused ? "Lancer l’animation" : "Suspendre l’animation",
  );
  cancelAnimationFrame(frame);
  if (visible && !paused) frame = requestAnimationFrame(animate);
}
play.onclick = () => {
  paused = !paused;
  refresh();
};
new ResizeObserver(() => {
  canvas.width = Math.round(canvas.clientWidth * Math.min(devicePixelRatio, 2));
  canvas.height = Math.round(canvas.width / 1.06);
  draw(elapsed / 4400);
}).observe(canvas);
new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting;
  refresh();
}).observe(canvas);

// Chaque filtre conserve les fiches que le visiteur a ouvertes.
const filters = document.querySelector(".filters");
const projects = document.querySelectorAll(".projects details");
filters.hidden = false;
filters.addEventListener("click", (event) => {
  const selected = event.target.closest("button");
  if (!selected) return;
  const field = selected.dataset.filter;
  for (const button of filters.children) {
    button.setAttribute("aria-pressed", button === selected);
  }
  for (const project of projects) {
    project.hidden = field !== "all" && !project.dataset.fields.split(" ").includes(field);
  }
});

// Trois dessins en coordonnées locales, indépendants de l’animation du bandeau.
function drawSkill(container) {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", "-175 -100 350 200");
  const line = (points, opacity, closed = false) => {
    const path = document.createElementNS(svg.namespaceURI, "path");
    const pairs = points.map(([x,y]) => x.toFixed(1) + "," + y.toFixed(1));
    path.setAttribute("d", "M" + pairs.join(" ") + (closed ? "Z" : ""));
    path.setAttribute("opacity", opacity);
    svg.append(path);
  };
  const series = (count, fn) => Array.from({length:count}, (_, i) => fn(i / (count - 1)));
  switch (container.dataset.art) {
    case "layers":
      for (const level of [-45, 0, 45]) {
        for (let i = 0; i < 11; i++) {
          const half = 106 - i * 1.6;
          const y = level + i * 1.8 - 9;
          line([[0,y-38],[half,y],[0,y+38],[-half,y]], 1 - i / 16, true);
        }
      }
      break;
    case "wave": {
      const point = (u,v) => [
        218 * (u - .5) + 54 * (v - .5),
        85 * (v - .5) + 40 * sin(2 * PI * (u + .4 * v)) * cos(PI * (v - .2))
      ];
      for (let i = 0; i <= 40; i++) {
        line(series(80, u => point(u, i / 40)), .85);
        line(series(45, v => point(i / 40, v)), .5);
      }
      break;
    }
    case "network":
      for (let i = 0; i < 48; i++) {
        const a = i * PI / 48;
        line(series(100, t => {
          const x = 87 * cos(2 * PI * t);
          const y = (30 + 13 * sin(a * 6)) * sin(2 * PI * t);
          return [x * cos(a) - y * sin(a), x * sin(a) + y * cos(a)];
        }), .75, true);
      }
      break;
  }
  container.append(svg);
}
document.querySelectorAll(".diagram").forEach(drawSkill);
