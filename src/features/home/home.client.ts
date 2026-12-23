import { daysBetween } from "../../shared/dates.ts";
import { typeOut } from "../../primitives/motion/schedule.client.ts";

document.querySelectorAll<HTMLElement>("[data-typeout]").forEach((element) => {
  typeOut(element, element.dataset["typeout"] ?? element.textContent);
});

const days = document.querySelector<HTMLElement>("[data-days-since]");
if (days?.dataset["daysSince"]) {
  const start = new Date(days.dataset["daysSince"]);
  const shanghaiTime = new Date(Date.now() + 8 * 3600000);
  days.textContent = String(daysBetween(start, shanghaiTime)).padStart(2, "0");
}
