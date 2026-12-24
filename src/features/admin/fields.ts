import type copy from "../../shared/copy.json";

export type Copy = typeof copy;
export type Field = keyof Copy;
export const fields = {
  tagline: ["博客名称", 28],
  intro: ["首页介绍", 80],
  read: ["主按钮", 6],
  about: ["名片标题", 6],
  updates: ["动态标题", 12],
  description: ["网站摘要", 160],
  author: ["昵称", 20],
  identity: ["身份", 28],
  grade: ["年级", 20],
  focus: ["关注方向（用顿号分隔）", 64],
  bio: ["个人简介", 200],
  city: ["所在城市", 12],
  invite: ["交流邀请", 40],
  email: ["邮箱", 100],
  github: ["GitHub 主页", 160],
  home: ["首页", 4],
  papers: ["论文", 4],
  projects: ["项目", 4],
  posts: ["博客", 4],
  search: ["搜索按钮", 6],
  paperTitle: ["论文栏目", 10],
  paperCaption: ["论文介绍", 100],
  projectTitle: ["项目栏目", 10],
  projectCaption: ["项目介绍", 100],
  postTitle: ["博客栏目", 10],
  postCaption: ["博客介绍", 100],
  credit: ["技术说明", 40],
  source: ["源码链接文字", 18],
  contact: ["联系链接文字", 18],
} as const satisfies Record<Field, [string, number]>;

export const groups = [
  { name: "首页", keys: ["tagline", "intro", "read", "about", "updates", "description"] },
  { name: "导航", keys: ["home", "papers", "projects", "posts", "search"] },
  { name: "名片", keys: ["author", "identity", "grade", "city", "focus", "bio", "invite", "email", "github"] },
  { name: "栏目", keys: ["paperTitle", "paperCaption", "projectTitle", "projectCaption", "postTitle", "postCaption"] },
  { name: "页脚", keys: ["credit", "source", "contact"] },
] as const satisfies ReadonlyArray<{ name: string; keys: Field[] }>;

export const maxImage = 12 * 1024 * 1024;
export const maxBatch = 32 * 1024 * 1024;
export const formats = ["png", "jpg", "jpeg", "webp", "gif"];
export type Collection = "posts" | "papers";
export type Summary = { kind: Collection; slug: string; title: string; date: string };
export type Article = Summary & {
  description: string;
  tags: string[];
  category?: "life" | "notes";
  subtitle?: string | undefined;
  paper?: string | undefined;
  code?: string | undefined;
  affiliations?: string | undefined;
  body: string;
};
export type ImageFile = { name: string; data: string };
export type Document<T> = { value: T; revision: string };
