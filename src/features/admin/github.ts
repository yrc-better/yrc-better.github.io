import { COPY } from "../../shared/site.ts";
import { slugPattern } from "../../shared/slug.ts";
import { formats, type Collection, type ImageFile } from "./fields.ts";

const repository = "yrc-better/yrc-better.github.io";
const api = "https://api.github.com/repos/" + repository;
export const copyFile = "src/shared/copy.json";
export const rawBase = "https://raw.githubusercontent.com/" + repository + "/main/";
let token = "";

type FileData = { sha: string; content: string; encoding: string };
type FileChange = { path: string; revision: string; text: string; images: ImageFile[]; message: string };
type TreeEntry = { path: string; sha: string };
type Ref = { sha: string };

async function github<T>(url: string, method = "GET", data?: unknown, key = token): Promise<T> {
  if (method !== "GET" && !key) throw new Error("请先连接 GitHub。");
  const response = await fetch(api + url, {
    method, credentials: "omit", redirect: "error", cache: "no-store", referrerPolicy: "no-referrer",
    headers: {
      Accept: "application/vnd.github+json",
      ...(key ? { Authorization: "Bearer " + key } : {}),
      ...(data ? { "Content-Type": "application/json" } : {}),
    },
    ...(data ? { body: JSON.stringify(data) } : {}),
  });
  if (response.status === 401) {
    if (key === token) disconnect();
    throw new Error("令牌无效或已过期，请重新连接 GitHub。");
  }
  if (response.status === 403) throw new Error("GitHub 拒绝操作，请检查该仓库的 Contents 读写权限或请求额度。");
  if (response.status === 404) throw new Error("未找到文章或仓库，请检查访问权限并刷新。");
  if ([409, 422].includes(response.status)) throw new Error("提交未被接受，请检查 main 分支上的新修改或分支保护。");
  if (!response.ok) throw new Error("GitHub 请求失败（" + response.status + "），请稍后重试。");
  return response.json();
}

export async function connect(value: string) {
  if (!value) throw new Error("请输入 GitHub 细粒度令牌。");
  const repo = await github<{ permissions?: { push?: boolean } }>("", "GET", undefined, value);
  if (!repo.permissions?.push) throw new Error("该账号没有博客仓库的写入权限。");
  token = value;
}

export function connected() {
  return Boolean(token);
}

export function disconnect() {
  token = "";
}

export function articlePath(kind: Collection, slug: string) {
  if (!["posts", "papers"].includes(kind) || slug.length > 75 || !slugPattern.test(slug)) {
    throw new Error("文章短名请使用中文、小写字母、数字或单个连字符。");
  }
  return "src/content/" + kind + "/" + slug + "/index.md";
}

function decode(file: FileData) {
  if (file.encoding !== "base64") throw new Error("无法读取这篇文章，请检查文件大小及编码。");
  return new TextDecoder().decode(Uint8Array.from(atob(file.content), c => c.charCodeAt(0)));
}

export async function loadArticle(kind: Collection, slug: string) {
  const path = articlePath(kind, slug).split("/").map(encodeURIComponent).join("/");
  if (!connected()) {
    const response = await fetch(rawBase + path, { credentials: "omit", referrerPolicy: "no-referrer", redirect: "error" });
    if (!response.ok) throw new Error("暂时无法从公开仓库读取，请连接 GitHub 后重试。");
    const text = await response.text();
    const size = new TextEncoder().encode(text).length;
    const blob = new TextEncoder().encode("blob " + size + "\0" + text);
    const id = new Uint8Array(await crypto.subtle.digest("SHA-1", blob));
    return { text, revision: Array.from(id, n => n.toString(16).padStart(2, "0")).join("") };
  }
  const file = await github<FileData>("/contents/" + path + "?ref=main");
  return { text: decode(file), revision: file.sha };
}

export async function publish(change: FileChange) {
  if (!connected()) throw new Error("请先连接 GitHub。");
  const { path, text, revision, images, message } = change;
  const [, , kind, slug] = path.split("/");
  if (path === copyFile ? images.length : !slug || articlePath(kind as Collection, slug) !== path) {
    throw new Error("文件不在允许的发布范围内。");
  }
  const head = await github<Ref & { commit: { tree: Ref } }>("/commits/main");
  const base = head.commit.tree.sha;
  const index = await github<{ tree: TreeEntry[]; truncated: boolean }>("/git/trees/" + base + "?recursive=1");
  if (index.truncated) throw new Error("无法核对完整文件列表，请稍后重试。");
  const files = new Map(index.tree.map(file => [file.path, file.sha]));
  const current = files.get(path);
  if (path === copyFile && !revision && current) {
    const original = decode(await github<FileData>("/git/blobs/" + current));
    if (JSON.stringify(JSON.parse(original)) !== JSON.stringify(COPY)) {
      throw new Error("线上文案已更新。请保留当前修改，等网站部署完成后刷新再编辑。");
    }
  } else if ((current ?? "") !== revision || (path === copyFile && !current)) {
    throw new Error(revision || path === copyFile ? "文件版本已变化，请保留当前修改，刷新后再发布。" : "文章短名已存在，请更换。");
  }
  const dir = path.slice(0, path.lastIndexOf("/") + 1);
  const names = new Set<string>();
  for (const { name } of images) {
    if (!/^[\p{L}\p{N}_-]{1,70}\.[a-z]+$/u.test(name) || !formats.includes(name.split(".")[1] ?? "")) throw new Error("图片文件名无效。");
    if (names.has(name) || files.has(dir + "images/" + name)) throw new Error("已有同名配图，请重命名后重试。");
    names.add(name);
  }
  const tree = [];
  for (const image of images) {
    const blob = await github<Ref>("/git/blobs", "POST", { content: image.data, encoding: "base64" });
    tree.push({ path: dir + "images/" + image.name, mode: "100644", type: "blob", sha: blob.sha });
  }
  tree.push({ path, mode: "100644", type: "blob", content: text });
  const next = await github<Ref & { tree: TreeEntry[] }>("/git/trees", "POST", { base_tree: base, tree });
  const updated = next.tree.find(item => item.path === path) ??
    (await github<{ tree: TreeEntry[] }>("/git/trees/" + next.sha + "?recursive=1")).tree.find(item => item.path === path);
  if (!updated) throw new Error("未能核对提交内容，已中止发布。");
  const commit = await github<Ref>("/git/commits", "POST", { message, tree: next.sha, parents: [head.sha] });
  await github("/git/refs/heads/main", "PATCH", { sha: commit.sha, force: false });
  return { commit: commit.sha, revision: updated.sha };
}
