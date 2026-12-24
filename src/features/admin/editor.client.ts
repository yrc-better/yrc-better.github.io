import { COPY, SITE } from "../../shared/site.ts";
import { copyEditor } from "./copy.client.ts";
import type { Summary } from "./fields.ts";
import { connect, connected, disconnect } from "./github.ts";
import { buttons, byId, report, shortcut } from "./ui.client.ts";

function start() {
  if (window.top !== window.self) {
    document.body.textContent = "请直接打开博客管理页。";
    return;
  }
  const save = byId<HTMLButtonElement>("save");
  const undo = byId<HTMLButtonElement>("undo");
  const status = byId("status");
  const auth = byId<HTMLDialogElement>("auth");
  const field = byId<HTMLInputElement>("token");
  const account = byId<HTMLButtonElement>("connect");
  const copy = copyEditor({ value: COPY, revision: "" }, update);
  let article: typeof copy | undefined;
  let current = copy;

  function update(message?: string) {
    const dirty = current.changed();
    status.textContent = message || (dirty ? "待发布" : connected() ? "GitHub 已连接" : "预览模式");
    status.classList.toggle("dirty", dirty);
    save.disabled = undo.disabled = !dirty;
    const label = connected() ? "断开 GitHub" : "连接 GitHub";
    account.textContent = label;
    account.setAttribute("aria-label", label);
    byId("receipt").hidden = true;
    report();
  }

  account.onclick = () => {
    if (connected()) {
      disconnect();
      update();
    } else {
      byId("auth-error").hidden = true;
      auth.showModal();
    }
  };
  byId("close-auth").onclick = () => auth.close();
  auth.onclose = () => { field.value = ""; };
  byId<HTMLFormElement>("signin").onsubmit = async event => {
    event.preventDefault();
    const failure = byId("auth-error");
    failure.hidden = true;
    auth.inert = true;
    try {
      const task = connect(field.value.trim());
      field.value = "";
      await task;
      if (!auth.open) disconnect();
      auth.close();
      update();
    } catch (error) {
      failure.hidden = false;
      failure.textContent = error instanceof TypeError ? "无法连接 GitHub，请检查网络。" : String((error as Error).message);
    } finally {
      auth.inert = false;
    }
  };
  document.querySelectorAll<HTMLButtonElement>("[data-view]").forEach(button => {
    button.onclick = async () => {
      const writing = button.dataset["view"] === "article";
      if (writing && !article) {
        try {
          const module = await import("./articles.client.ts");
          const entries: Summary[] = JSON.parse(byId("list").dataset["entries"] ?? "[]");
          article ??= module.articleEditor(entries, update);
        } catch (error) {
          report(error);
          return;
        }
      }
      current = writing && article ? article : copy;
      byId("title").textContent = writing ? "文章管理" : "页面文案";
      byId("copy").hidden = writing;
      byId("article").hidden = !writing;
      buttons("[data-view]", b => b === button);
      update();
    };
  });
  undo.onclick = () => {
    if (!confirm("还原当前编辑区未发布的修改？")) return;
    current.reset();
    update();
  };
  save.onclick = async () => {
    if (!connected()) {
      account.click();
      return;
    }
    if (!confirm((current === copy ? "将当前页面文案" : "将当前文章和引用的配图") + "公开发布到 yrc-better.github.io？将提交到 main 分支。")) return;
    document.body.inert = true;
    status.textContent = "正在提交";
    try {
      const commit = await current.save();
      update("已提交");
      const link = byId<HTMLAnchorElement>("commit");
      link.href = SITE.repo + "/commit/" + commit;
      link.textContent = commit.slice(0, 7);
      byId("receipt").hidden = false;
    } catch (error) {
      update();
      report(error);
    } finally {
      document.body.inert = false;
    }
  };
  window.addEventListener("beforeunload", event => {
    if (copy.changed() || article?.changed()) event.preventDefault();
  });
  window.addEventListener("pagehide", () => {
    disconnect();
    field.value = "";
  });
  window.addEventListener("pageshow", event => { if (event.persisted) update(); });
  window.addEventListener("keydown", shortcut);
  update();
}

start();
