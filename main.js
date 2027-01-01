const menu = document.querySelector("#menu");
const nav = document.querySelector("nav");
function toggleMenu(open) {
  nav.classList.toggle("open", open);
  menu.setAttribute("aria-expanded", open);
  menu.textContent = open ? "×" : "☰";
}
menu.hidden = false;
menu.onclick = () => toggleMenu(!nav.classList.contains("open"));
nav.onclick = () => toggleMenu(false);
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && nav.classList.contains("open")) {
    toggleMenu(false);
    menu.focus();
  }
});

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
