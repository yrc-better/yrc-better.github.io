import { parseDocument, stringify } from "yaml";
import { papersSchema, postsSchema } from "../../shared/article.ts";
import { slugPattern } from "../../shared/slug.ts";
import type { Article } from "./fields.ts";

const headerPattern = /^\uFEFF?---[ \t]*\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n(?:\r?\n)?|$)/;

export function splitArticle(raw: string) {
  const match = raw.match(headerPattern);
  const header = parseDocument(match?.[1] ?? "");
  if (header.errors.length) throw new Error("文章开头的 YAML 无法识别，请检查缩进和标点。");
  const data = header.toJS({ maxAliasCount: 20 }) ?? {};
  if (typeof data !== "object" || Array.isArray(data)) throw new Error("请检查文章头部格式。");
  const { tags, ...fields } = data;
  if (tags !== undefined && (!Array.isArray(tags) || tags.some(tag => typeof tag !== "string"))) throw new Error("请检查 Markdown 开头的标签列表。");
  for (const key of ["title", "date", "description", "subtitle", "paper", "code", "affiliations"]) {
    if (fields[key] !== undefined && typeof fields[key] !== "string") throw new Error("请检查 Markdown 开头的 " + key + " 字段。");
  }
  const body = raw.slice(match?.[0].length ?? 0);
  return { header, data: data as Partial<Article>, body };
}

export function serialize(article: Article, original: string) {
  const { kind, slug, body, ...data } = article;
  if (!slugPattern.test(slug)) throw new Error("请填写有效的文章短名。");
  if (!body.trim()) throw new Error("请先填写正文。");
  const schema = kind === "papers" ? papersSchema : postsSchema;
  if (!schema.safeParse(data).success) throw new Error("请检查标题、摘要、日期、标签或论文链接。");
  for (const url of [data.paper, data.code]) {
    if (url && !/^https?:\/\//i.test(url)) throw new Error("论文和代码链接应以 https:// 或 http:// 开头。");
  }
  const old = splitArticle(original);
  if (!original || !old.header.contents) return "---\n" + stringify(data, { lineWidth: 0 }) + "---\n\n" + body;
  let changed = false;
  for (const [key, value] of Object.entries(data)) {
    if (JSON.stringify(old.data[key as keyof Article]) === JSON.stringify(value)) continue;
    if (value === undefined) old.header.delete(key);
    else old.header.set(key, value);
    changed = true;
  }
  return changed ? "---\n" + old.header.toString({ lineWidth: 0 }) + "---\n\n" + body : original.slice(0, original.length - old.body.length) + body;
}
