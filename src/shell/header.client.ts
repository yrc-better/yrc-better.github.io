import { every } from "../primitives/motion/schedule.client.ts";

const clock = document.querySelector<HTMLElement>("[data-clock]");
if (clock) {
  const format = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Shanghai", hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false,
  });
  every(1000, () => { clock.textContent = format.format(new Date()); });
}

const shortcut = document.querySelector<HTMLElement>("[data-shortcut]");
if (shortcut && !/Mac|iPhone|iPad/.test(navigator.platform)) shortcut.textContent = "Ctrl K";

const fx = document.querySelector<HTMLButtonElement>("[data-fx]");
if (fx) {
  const key = "synn.motion";
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  let preference: string | null = null;
  try { preference = localStorage.getItem(key); } catch { preference = null; }

  const sync = (): void => {
    const enabled = preference === null ? !reduce.matches : preference === "on";
    document.documentElement.dataset["motion"] = enabled ? "on" : "off";
    fx.setAttribute("aria-pressed", String(enabled));
    fx.title = enabled ? "关闭页面动效" : "开启页面动效";
  };
  sync();
  reduce.addEventListener("change", () => {
    preference = null;
    try { localStorage.removeItem(key); } catch { preference = null; }
    sync();
  });
  fx.addEventListener("click", () => {
    preference = fx.getAttribute("aria-pressed") === "true" ? "off" : "on";
    sync();
    try { localStorage.setItem(key, preference); } catch { return; }
  });
}
