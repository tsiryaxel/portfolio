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
