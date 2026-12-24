import { formats, maxBatch, maxImage, type Article, type Summary } from "./fields.ts";
import { articlePath, loadArticle, publish, rawBase } from "./github.ts";
import { render } from "./markdown.ts";
import { byId, report } from "./ui.client.ts";
import previewCss from "./preview.css?inline";

const form = byId<HTMLFormElement>("editor");
const body = byId<HTMLTextAreaElement>("body");
const preview = byId<HTMLIFrameElement>("markdown");
const kind = byId<HTMLSelectElement>("kind");
const more = byId<HTMLDetailsElement>("more");
const field = (name: keyof Article) => form.elements.namedItem(name) as HTMLInputElement;
const slugify = (text: string) => text.toLowerCase().replace(/[^a-z0-9\p{Script=Han}]+/gu, "-").replace(/^-|-$/g, "").slice(0, 70).replace(/-$/, "");
const today = () => new Date(Date.now() + 8 * 3600000).toISOString().slice(0, 10);
const clean = (name: keyof Article) => field(name).value.trim();
const paperKeys = ["paper", "affiliations", "code"] as const;

function blank(): Article {
  return { kind: "posts", title: "", description: "", date: today(), slug: "", tags: [], category: "life", body: "" };
}

function values(): Article {
  const common = {
    title: clean("title"), description: clean("description"), date: clean("date"), slug: clean("slug"),
    body: body.value, tags: clean("tags").split(/[,，]/).map(tag => tag.trim()).filter(Boolean),
  };
  if (kind.value === "papers") {
    return { ...common, kind: "papers", subtitle: clean("subtitle"), paper: clean("paper") || undefined,
      affiliations: clean("affiliations") || undefined, code: clean("code") || undefined };
  }
  return { ...common, kind: "posts", category: clean("category") === "notes" ? "notes" : "life" };
}

function base64(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result).split(",")[1] ?? "");
    reader.onerror = () => reject(new Error("无法读取图片，请重新选择。"));
    reader.readAsDataURL(file);
  });
}

export function articleEditor(entries: Summary[], notify: () => void) {
  let initial = blank();
  let original = "";
  let revision = "";
  let baseline = "";
  let customSlug = false;
  let lastPreview = "";
  let loading = false;
  const published: Record<string, string> = JSON.parse(byId("list").dataset["illustrations"] ?? "{}");
  const images = new Map<string, { file: File; url: string }>();

  function changed() {
    return JSON.stringify(values()) !== baseline;
  }

  function confirmSwitch() {
    return !loading && (!changed() || confirm("放弃当前文章未发布的修改和配图？"));
  }

  function library() {
    byId("count").textContent = entries.length + " 篇";
    byId("list").replaceChildren(...entries.map(item => {
      const button = document.createElement("button");
      const meta = document.createElement("small");
      meta.textContent = (item.kind === "papers" ? "论文" : "博客") + " / " + item.date;
      button.append(meta, document.createTextNode(item.title));
      button.setAttribute("aria-pressed", String(Boolean(revision && initial.kind === item.kind && initial.slug === item.slug)));
      button.onclick = async () => {
        if (!confirmSwitch()) return;
        try {
          loading = true;
          byId("article").inert = true;
          const current = await loadArticle(item.kind, item.slug);
          const { splitArticle } = await import("./frontmatter.ts");
          const doc = splitArticle(current.text);
          const value = { ...blank(), ...doc.data, kind: item.kind, slug: item.slug, body: doc.body };
          if (!Array.isArray(value.tags)) throw new Error("请检查文章头部的标签格式。");
          initial = value;
          original = current.text;
          revision = current.revision;
          reset();
          notify();
        } catch (error) {
          report(error);
        } finally {
          loading = false;
          byId("article").inert = false;
        }
      };
      return button;
    }));
  }

  function schema() {
    const paper = kind.value === "papers";
    byId("category").hidden = paper;
    for (const id of ["subtitle", "references", "extra"]) byId(id).hidden = !paper;
    field("subtitle").required = paper;
    for (const key of paperKeys) field(key).disabled = !paper;
    field("description").minLength = paper ? 20 : 10;
    field("description").placeholder = "摘要，至少 " + field("description").minLength + " 个字";
  }

  function clearImages() {
    for (const image of images.values()) URL.revokeObjectURL(image.url);
    images.clear();
    byId("pending").replaceChildren();
    byId("pending").hidden = true;
  }

  function paint() {
    const data = values();
    byId("preview-title").textContent = data.title || "未命名文章";
    byId("byline").textContent = [data.date, data.kind === "papers" ? data.subtitle : data.category === "life" ? "生活" : "笔记", ...data.tags].filter(Boolean).join("  /  ");
    byId("length").textContent = data.body.replace(/\s/g, "").length + " 字";
    if (lastPreview === data.body && preview.hasAttribute("srcdoc")) return;
    lastPreview = data.body;
    const scroll = preview.contentWindow?.scrollY ?? 0;
    const content = render(data.body, url => {
      const name = decodeURIComponent(url).replace(/^(?:\.\/)?images\//, "");
      const staged = images.get(name);
      if (staged) return staged.url;
      if (revision && !name.includes("/") && name !== "..") {
        const folder = initial.kind + "/" + initial.slug + "/images/";
        return published[folder + name] ?? rawBase + "src/content/" + folder + encodeURIComponent(name);
      }
      return url.startsWith("https://raw.githubusercontent.com/") ? url : "";
    });
    preview.onload = () => {
      preview.contentDocument?.addEventListener("click", event => event.preventDefault());
      preview.contentWindow?.scrollTo(0, scroll);
    };
    preview.srcdoc = '<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="referrer" content="no-referrer"><style>' + previewCss +
      '</style></head><body>' + (content || '<p class="empty">在编辑区写下正文或导入 Markdown，<br>这里会显示文字、图片和公式。</p>') + '</body></html>';
  }

  function populate(value: Article) {
    kind.value = value.kind;
    kind.disabled = Boolean(revision);
    field("slug").readOnly = Boolean(revision);
    customSlug = Boolean(value.slug);
    for (const key of ["title", "description", "slug", "date", "subtitle", ...paperKeys] as const) field(key).value = value[key] ?? "";
    field("category").value = value.category ?? "life";
    field("tags").value = value.tags.join(", ");
    body.value = value.body;
    const read = byId<HTMLAnchorElement>("read");
    read.hidden = !revision;
    if (revision) read.href = "../" + value.kind + "/" + encodeURIComponent(value.slug) + "/";
    more.open = false;
    form.scrollTop = body.scrollTop = 0;
    lastPreview = "\u0000";
    schema();
    paint();
  }

  function reset() {
    clearImages();
    populate(initial);
    baseline = JSON.stringify(values());
    library();
  }

  function edit() {
    notify();
    try { paint(); } catch (error) { report(error); }
  }

  function insert(text: string) {
    body.setRangeText(text, body.selectionStart, body.selectionEnd, "end");
    body.focus();
    edit();
  }

  function addPicture(name: string) {
    const alt = name.replace(/\.[^.]+$/, "");
    insert((body.selectionStart ? "\n\n" : "") + "![" + alt + "](./images/" + name + ")\n\n");
  }

  async function receive(files: File[]) {
    if (!files.length || loading) return;
    const markdown = files.filter(f => /\.(?:md|markdown)$/i.test(f.name));
    const md = markdown[0];
    if (md && !confirmSwitch()) return;
    loading = true;
    const staged = new Map<string, { file: File; url: string }>();
    try {
      if (markdown.length > 1 || (md && md.size > 1_000_000)) throw new Error("一次请导入一篇小于 1 MB 的 Markdown。");
      const total = files.reduce((sum, f) => sum + f.size, 0) + (md ? 0 : [...images.values()].reduce((sum, i) => sum + i.file.size, 0));
      if (total > maxBatch) throw new Error("单次上传不能超过 32 MB。");
      const doc = md ? (await import("./frontmatter.ts")).splitArticle(await md.text()) : undefined;

      const links: string[] = [];
      let text = doc?.body ?? body.value;
      for (const file of files) {
        if (file === md) continue;
        const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
        if (!formats.includes(ext) || file.size > maxImage || !file.size) throw new Error("请选择不超过 12 MB 的 PNG、JPG、WebP 或 GIF 图片。");
        const stem = file.name.replace(/\.[^.]*$/, "").normalize().replace(/[^\p{L}\p{N}_-]+/gu, "-").slice(0, 52) || "photo";
        let name = stem + "." + ext;
        const picture = /(!\[[^\]\n]*\]\()<?([^)>\n]+)>?\)/g;
        const matches = (url: string) => !/^(?:[a-z]+:|\/\/)/i.test(url) && decodeURIComponent(url.split("/").pop() ?? "").normalize() === file.name.normalize();
        const isCurrent = [...initial.body.matchAll(picture)].some(match => matches(match[2] ?? ""));
        const alreadyUsed = (!md && images.has(name)) || staged.has(name) || (!md && isCurrent);
        if (alreadyUsed) name = stem + "-" + crypto.randomUUID().slice(0, 8) + "." + ext;
        const url = URL.createObjectURL(file);
        staged.set(name, { file, url });
        const img = new Image();
        img.src = url;
        try { await img.decode(); } catch { throw new Error("图片无法解码，请检查 " + file.name); }
        let referenced = false;
        if (!alreadyUsed) {
          text = text.replace(picture, (match, prefix: string, url: string) => {
            if (!matches(url)) return match;
            referenced = true;
            return prefix + "./images/" + name + ")";
          });
        }
        if (!referenced) links.push("![" + stem + "](./images/" + name + ")");
      }
      if (doc && md) {
        const heading = /^#\s+(.+)$/m.exec(doc.body)?.[1];
        const title = doc.data.title || heading || md.name.replace(/\.[^.]+$/, "");
        initial = blank();
        revision = original = "";
        reset();
        populate({ ...blank(), ...doc.data, kind: doc.data.subtitle ? "papers" : "posts", title, slug: slugify(title), body: text });
        body.setSelectionRange(text.length, text.length);
      } else if (text !== body.value) body.value = text;
      for (const [name, image] of staged) {
        images.set(name, image);
        const thumb = document.createElement("img");
        thumb.src = image.url;
        thumb.alt = name;
        const button = document.createElement("button");
        button.type = "button";
        button.title = "再次插入 " + name;
        button.append(thumb);
        button.onclick = () => addPicture(name);
        byId("pending").append(button);
      }
      byId("pending").hidden = !images.size;
      lastPreview = "\u0000";
      if (links.length) insert((body.selectionStart ? "\n\n" : "") + links.join("\n\n") + "\n\n");
      else edit();
    } catch (error) {
      for (const image of staged.values()) URL.revokeObjectURL(image.url);
      report(error);
    } finally {
      loading = false;
    }
  }

  async function save() {
    if (loading) throw new Error("正在处理文件，请稍后再发布。");
    const data = values();
    if (!data.title || !data.date || data.description.length < field("description").minLength) throw new Error("请填写标题、日期及足够长度的摘要。");
    if (data.tags.length > 8) throw new Error("标签最多填写 8 个。");
    const path = articlePath(data.kind, data.slug);
    const { serialize } = await import("./frontmatter.ts");
    const text = serialize(data, original);
    if (new Blob([text]).size > 1_000_000) throw new Error("请将文章正文控制在 1 MB 以内。");
    const used = new Set<string>();
    render(data.body, url => {
      if (/^https?:\/\//i.test(url)) return url;
      const name = /^(?:\.\/)?images\/([^/]+)$/.exec(decodeURIComponent(url))?.[1];
      if (!name || ["..", "."].includes(name)) throw new Error("请使用上传图片按钮插图。");
      if (images.has(name)) used.add(name);
      else if (!revision || !initial.body.includes(url)) throw new Error("请先选择缺少的配图 " + name);
      return url;
    }, true);
    const uploads = await Promise.all([...used].map(async name => {
      const file = images.get(name)?.file;
      if (!file) throw new Error("请重新选择配图。");
      return { name, data: await base64(file) };
    }));
    const result = await publish({ path, text, images: uploads, revision, message: (revision ? "更新" : "发布") + "文章《" + data.title + "》" });
    original = text;
    initial = data;
    revision = result.revision;
    entries = [data, ...entries.filter(e => e.slug !== data.slug || e.kind !== data.kind)].sort((a,b) => b.date.localeCompare(a.date));
    reset();
    return result.commit;
  }

  byId("new").onclick = () => {
    if (!confirmSwitch()) return;
    original = revision = "";
    initial = blank();
    reset();
    notify();
    field("title").focus();
  };
  form.onsubmit = event => event.preventDefault();
  form.oninput = event => {
    if (event.target === kind) schema();
    if (event.target === field("slug")) customSlug = true;
    if (event.target === field("title") && !customSlug) field("slug").value = slugify(clean("title"));
    edit();
  };
  for (const [id, trigger] of [["files", "image"], ["md", "import"]] as const) {
    const picker = byId<HTMLInputElement>(id);
    byId(trigger).onclick = () => picker.click();
    picker.onchange = () => {
      void receive(Array.from(picker.files ?? []));
      picker.value = "";
    };
  }
  form.ondragover = event => { event.preventDefault(); byId("drop").classList.add("dragging"); };
  form.ondragleave = () => byId("drop").classList.remove("dragging");
  form.ondrop = event => {
    event.preventDefault();
    byId("drop").classList.remove("dragging");
    void receive(Array.from(event.dataTransfer?.files ?? []));
  };
  body.onpaste = event => {
    const files = Array.from(event.clipboardData?.files ?? []);
    if (files.length) { event.preventDefault(); void receive(files); }
  };
  const formatsByKey: Record<string, [string, string, string]> = {
    heading: ["## ", "小标题", ""], bold: ["**", "加粗文字", "**"], quote: ["> ", "引用", ""],
    list: ["- ", "列表项", ""], code: ["`", "代码", "`"],
  };
  document.querySelectorAll<HTMLButtonElement>("[data-format]").forEach(button => {
    button.onclick = () => {
      const format = formatsByKey[button.dataset["format"] ?? ""];
      if (!format) return;
      const start = body.selectionStart;
      const text = body.value.slice(start, body.selectionEnd) || format[1];
      insert(format[0] + text + format[2]);
      body.setSelectionRange(start + format[0].length, start + format[0].length + text.length);
    };
  });
  reset();
  return { reset, changed, save };
}
