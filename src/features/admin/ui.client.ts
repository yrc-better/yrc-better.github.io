export const byId = <T extends HTMLElement = HTMLElement>(id: string) => {
  const node = document.getElementById(id);
  if (!node) throw new Error("找不到组件 " + id);
  return node as T;
};

export function report(error?: unknown) {
  const msg = byId("error");
  msg.hidden = !error;
  msg.textContent = error instanceof TypeError ? "连接失败，请检查网络后重试。" : error instanceof Error ? error.message : "";
  if (error) msg.scrollIntoView({ block: "nearest" });
}

export function buttons(selector: string, select: (button: HTMLButtonElement) => boolean) {
  document.querySelectorAll<HTMLButtonElement>(selector).forEach(button => {
    button.setAttribute("aria-pressed", String(select(button)));
  });
}

export function shortcut(event: KeyboardEvent) {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "s") {
    event.preventDefault();
    byId("save").click();
  }
}
