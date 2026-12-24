import { fields, groups, type Copy, type Document, type Field } from "./fields.ts";
import { profileBreaks } from "../../shared/site.ts";
import { buttons, byId, shortcut } from "./ui.client.ts";
import { publish, copyFile } from "./github.ts";

type Input = HTMLInputElement | HTMLTextAreaElement;
const keys = Object.keys(fields) as Field[];
const intro = "intro";
const tabs = "[data-group]";
const frame = byId<HTMLIFrameElement>("site");
const canvas = byId("canvas");
const labels = byId<HTMLFormElement>("labels");
const input = (key: Field) => labels.elements.namedItem(key) as Input;
const editable = (key: Field) => frame.contentDocument?.querySelector<HTMLElement>('[data-copy="' + key + '"]');

export function copyEditor(initial: Document<Copy>, notify: () => void) {
  let saved = initial;
  let group = 0;
  let active: Field = intro;
  let mobile = window.innerWidth < 631;

  function size() {
    if (!canvas.clientWidth) return;
    const width = mobile ? 390 : Math.max(1260, canvas.clientWidth);
    const zoom = Math.min(1, canvas.clientWidth / width);
    frame.style.width = width + "px";
    frame.style.height = Math.ceil(canvas.clientHeight / zoom) + "px";
    frame.style.transform = "scale(" + zoom + ") translateX(-50%)";
    buttons("[data-size]", b => b.dataset["size"] === (mobile ? "phone" : "wide"));
  }

  function reflect(key: Field) {
    const field = input(key);
    const value = field.value;
    const meter = labels.querySelector('[data-meter="' + key + '"]');
    if (meter) meter.textContent = value.length + "/" + field.maxLength;
    field.closest("label")?.classList.toggle("changed", value !== saved.value[key]);
    const node = editable(key);
    if (!node) return;
    if ((key === "focus" || key === "bio") && node !== node.ownerDocument.activeElement) {
      node.replaceChildren(...value.split(profileBreaks[key]).map(part => {
        const span = document.createElement("span");
        span.textContent = part;
        return span;
      }));
    } else if (node.textContent !== value) node.textContent = value;
    if (node.hasAttribute("data-text")) node.dataset["text"] = value;
  }

  function highlight(scroll: boolean) {
    const doc = frame.contentDocument;
    if (!doc) return;
    doc.querySelector("[data-selected]")?.removeAttribute("data-selected");
    const node = editable(active);
    node?.setAttribute("data-selected", "");
    if (scroll) node?.scrollIntoView({ block: "nearest" });
  }

  function select(key: Field, fromPreview = false) {
    active = key;
    const oldGroup = group;
    group = groups.findIndex(g => g.keys.some(k => k === key));
    buttons(tabs, b => Number(b.dataset["group"]) === group);
    labels.querySelectorAll<HTMLElement>(".fields").forEach((part, i) => { part.hidden = i !== group; });
    if (oldGroup !== group) labels.scrollTop = 0;
    if (fromPreview) {
      highlight(false);
      input(key).closest("label")?.scrollIntoView({ block: "nearest" });
      return;
    }
    let page = "";
    if (group === 3) page = key.startsWith("post") ? "posts/" : key.startsWith("project") ? "projects/" : "papers/";
    const url = new URL("../" + page, location.href).href;
    byId("route").textContent = "yrc-better.github.io/" + page;
    if (frame.src !== url) frame.src = url;
    else highlight(true);
  }

  function reset() {
    keys.forEach(key => {
      input(key).value = saved.value[key];
      reflect(key);
    });
  }

  function changed() {
    return keys.some(key => input(key).value !== saved.value[key]);
  }

  async function save() {
    const value = { ...saved.value };
    for (const key of keys) {
      value[key] = input(key).value.trim();
      if (!value[key] || !input(key).checkValidity() || value[key].length > fields[key][1] || /[\r\n]/.test(value[key])) {
        select(key);
        input(key).focus();
        throw new Error("请检查「" + fields[key][0] + "」，需要 1 至 " + fields[key][1] + " 个字符，不能换行。");
      }
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.email)) throw new Error("请检查邮箱。");
    if (!/^https:\/\/github\.com\/[a-z\d-]+\/?$/i.test(value.github)) throw new Error("请填写 GitHub 个人主页。");
    const result = await publish({ path: copyFile, revision: saved.revision, text: JSON.stringify(value, null, 2) + "\n", images: [], message: "更新网站文案" });
    saved = { value, revision: result.revision };
    reset();
    return result.commit;
  }

  frame.addEventListener("load", () => {
    const doc = frame.contentDocument;
    if (!doc) return;
    const style = doc.createElement("style");
    style.textContent = `
      html { scroll-behavior: auto !important; scroll-padding-top: 84px; }
      [data-copy] { cursor: text; outline-offset: 4px; min-width: 1em; }
      [data-copy]:empty { display: inline-block; min-height: 1em; }
      [data-copy]:hover, [data-copy][data-selected] { outline: 1px dashed var(--cy-cyan); }
      [data-copy]:focus { outline: 2px solid var(--cy-cyan); background: var(--cy-cyan-soft); }
      [data-copy="read"]:is(:hover,:focus) { outline-color: var(--cy-ink); }
    `;
    doc.head.append(style);
    doc.addEventListener("keydown", event => {
      shortcut(event);
      if (event.key === "Enter" && !event.isComposing) event.preventDefault();
    }, true);
    doc.addEventListener("click", event => {
      const target = event.target as HTMLElement;
      const text = target.closest<HTMLElement>("[data-copy]") ?? target.closest("a,button")?.querySelector<HTMLElement>("[data-copy]");
      event.preventDefault();
      event.stopPropagation();
      if (text && doc.activeElement !== text) text.focus();
    }, true);
    keys.forEach(key => {
      reflect(key);
      const text = editable(key);
      if (!text) return;
      text.contentEditable = "plaintext-only";
      text.setAttribute("aria-label", fields[key][0]);
      if (key === "focus" || key === "bio") {
        text.addEventListener("focus", () => { text.textContent = input(key).value; });
        text.addEventListener("blur", () => reflect(key));
      }
      text.addEventListener("focus", () => select(key, true));
      text.addEventListener("input", () => {
        input(key).value = text.textContent ?? "";
        reflect(key);
        notify();
      });
    });
    highlight(!mobile || active !== intro);
  });

  for (const key of keys) {
    input(key).addEventListener("focus", () => select(key));
    input(key).addEventListener("input", () => { reflect(key); notify(); });
  }
  document.querySelectorAll<HTMLButtonElement>(tabs).forEach(button => {
    button.onclick = () => select(groups[Number(button.dataset["group"])]?.keys[0] ?? intro);
  });
  document.querySelectorAll<HTMLButtonElement>("[data-size]").forEach(button => {
    button.onclick = () => {
      mobile = button.dataset["size"] === "phone";
      size();
      highlight(true);
    };
  });
  labels.onsubmit = event => event.preventDefault();
  new ResizeObserver(size).observe(canvas);
  size();
  reset();
  select(intro);
  return { reset, changed, save };
}
