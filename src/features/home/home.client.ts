import { daysBetween } from "../../shared/dates.ts";

const days = document.querySelector<HTMLElement>("[data-days-since]");
if (days?.dataset["daysSince"]) {
  const start = new Date(days.dataset["daysSince"]);
  const shanghaiTime = new Date(Date.now() + 8 * 3600000);
  days.textContent = String(daysBetween(start, shanghaiTime)).padStart(2, "0");
}

const about = document.querySelector<HTMLDialogElement>("#about-me");
document.querySelector("[data-about-open]")?.addEventListener("click", () => about?.showModal());
about?.addEventListener("click", (event) => {
  if (event.target === about) about.close();
});

const sky = document.querySelector<HTMLElement>("[data-sky]");
if (sky && "IntersectionObserver" in window) {
  const observer = new IntersectionObserver(([entry]) => {
    sky.toggleAttribute("data-asleep", !entry?.isIntersecting);
  });
  observer.observe(sky);
}

const filters = document.querySelectorAll<HTMLButtonElement>("[data-filter]");
const updates = document.querySelectorAll<HTMLElement>("[data-kind]");
filters.forEach((button) => {
  button.addEventListener("click", () => {
    filters.forEach((control) => control.setAttribute("aria-pressed", String(control === button)));
    const key = button.dataset["filter"];
    updates.forEach((item) => { item.hidden = key !== "all" && key !== item.dataset["kind"]; });
  });
});
