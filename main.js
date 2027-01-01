const filters = document.querySelector(".filters");
const projects = document.querySelectorAll(".projects article");
filters.hidden = false;
filters.addEventListener("click", (event) => {
  const selected = event.target.closest("button");
  if (!selected) return;
  const field = selected.dataset.filter;
  for (const button of filters.children) {
    button.setAttribute("aria-pressed", button === selected);
  }
  for (const project of projects) {
    project.hidden =
      field !== "all" && !project.dataset.fields.split(" ").includes(field);
  }
});

const viewer = document.querySelector("#experiences dialog");
const picture = viewer.querySelector("img");
for (const preview of document.querySelectorAll(".preview")) {
  preview.addEventListener("click", (event) => {
    if (
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      !viewer.showModal
    )
      return;
    event.preventDefault();
    picture.src = preview.href;
    viewer.querySelector("strong").textContent =
      preview.querySelector("img").alt;
    viewer.showModal();
  });
}
viewer.addEventListener("click", (event) => {
  if (event.target === viewer) viewer.close();
});
