import { mountSkyline } from "./skyline.client.ts";

const skyline = document.querySelector<HTMLElement>("[data-skyline]");
if (skyline) mountSkyline(skyline);

const about = document.querySelector<HTMLDialogElement>("#about-me");
document.querySelector("[data-about-open]")?.addEventListener("click", () => about?.showModal());
about?.addEventListener("click", (event) => {
  if (event.target === about) about.close();
});

const filters = document.querySelectorAll<HTMLButtonElement>("[data-filter]");
const updates = document.querySelectorAll<HTMLElement>("[data-kind]");
filters.forEach((button) => {
  button.addEventListener("click", () => {
    filters.forEach((control) => control.setAttribute("aria-pressed", String(control === button)));
    const key = button.dataset["filter"];
    updates.forEach((item) => {
      item.hidden = key !== "all" && key !== item.dataset["kind"];
    });
  });
});
