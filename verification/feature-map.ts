export type Role =
  | "link"
  | "button"
  | "heading"
  | "img"
  | "navigation"
  | "region"
  | "dialog"
  | "option"
  | "banner"
  | "contentinfo"
  | "main"
  | "combobox"
  | "status";

export type Target = { role: Role; copy?: "paperTitle" | "projectTitle" | "postTitle" | "author" | "read" | "search"; name?: string | RegExp; level?: 1 | 2 | 3; within?: { role: Role; name?: string } };

export type Step =
  | { press: string }
  | { type: string }
  | { click: Target }
  | { expectVisible: Target }
  | { expectPath: string };

export type Proof =
  | { kind: "visible"; target: Target }
  | { kind: "resolves"; target: Target }
  | { kind: "count"; selector: string; min: number; max?: number; what: string }
  | { kind: "images-loaded"; min: number }
  | { kind: "river-flow" }
  | { kind: "studio-publish" }
  | { kind: "flow"; name: string; steps: Step[] };

export type Feature = {
  id: string;
  title: string;
  page: string;
  path: string;
  status?: 200 | 404;
  reach: string;
  proves: Proof[];
};

const PAPER = "papers/latent-on-policy-self-distillation/";

export const EMBEDDED_APPS: readonly string[] = ["projects/band-simulator/"];

export const VIEWPORTS = {
  desktop: { width: 1440, height: 900 },
  mobile: { width: 390, height: 844 },
} as const;

export const LAYOUT_WIDTHS: readonly number[] = [320, 360, 414, 600, 768, 900, 1024, 1280];

export const FEATURES: readonly Feature[] = [
  {
    id: "admin",
    title: "SYNN Studio: edit site copy and prepare illustrated posts",
    page: "src/pages/admin/index.astro",
    path: "admin/",
    reach: "Open /admin/ directly. Publishing requires GitHub write access to this repository.",
    proves: [
      { kind: "visible", target: { role: "button", name: "连接 GitHub" } },
      { kind: "visible", target: { role: "region", name: "编辑页面文案" } },
      { kind: "studio-publish" },
      { kind: "count", selector: "#save:disabled", min: 1, max: 1, what: "publish initially disabled" },
      {
        kind: "flow", name: "open article editor and prepare images", steps: [
          { click: { role: "button", name: "文章管理" } },
          { expectVisible: { role: "button", name: "上传图片" } },
          { expectVisible: { role: "button", name: "导入 Markdown" } },
        ],
      },
      {
        kind: "flow", name: "enter personal card editor", steps: [
          { click: { role: "button", name: "名片" } },
          { expectVisible: { role: "button", name: "手机预览" } },
          { click: { role: "button", name: "手机预览" } },
        ],
      },
    ],
  },
  {
    id: "home",
    title: "Home: rainy Shanghai skyline, author profile, section portals and feed filters",
    page: "src/pages/index.astro",
    path: "",
    reach: "Open the site root, or click the SYNN//SPACE logo in the header from any page.",
    proves: [
      { kind: "visible", target: { role: "heading", level: 1, copy: "author" } },
      { kind: "visible", target: { role: "img", name: /的头像$/ } },
      { kind: "count", selector: ".hero [data-copy='bio']:visible", min: 1, max: 1, what: "inline author bio" },
      { kind: "visible", target: { role: "link", name: "邮箱" } },
      { kind: "visible", target: { role: "link", name: "GitHub", within: { role: "main" } } },
      { kind: "visible", target: { role: "link", copy: "read" } },
      {
        kind: "count",
        selector: ".hero a[href='https://scholar.google.com/citations?user=VC9IyakAAAAJ&hl=zh-CN'][target='_blank']:visible",
        min: 1, max: 1, what: "Google Scholar profile opens in a new tab",
      },
      { kind: "visible", target: { role: "navigation", name: "主导航" } },
      { kind: "resolves", target: { role: "link", copy: "paperTitle", within: { role: "region", name: "内容分区" } } },
      { kind: "resolves", target: { role: "link", copy: "projectTitle", within: { role: "region", name: "内容分区" } } },
      { kind: "resolves", target: { role: "link", copy: "postTitle", within: { role: "region", name: "内容分区" } } },
      { kind: "count", selector: "section[aria-labelledby='feed-title'] li a", min: 3, what: "feed entries" },
      { kind: "images-loaded", min: 2 },
      { kind: "count", selector: "[data-skyline] img[src$='art/huangpu.webp?v=cel']", min: 1, max: 1, what: "Shanghai animation background" },
      { kind: "count", selector: "[data-skyline] canvas[data-rain]", min: 1, max: 1, what: "rain and tower lights" },
      { kind: "river-flow" },
      { kind: "count", selector: ".hero [data-walker]", min: 0, max: 0, what: "no foreground character" },
      { kind: "count", selector: ".hero .eyebrow > [data-copy='about']:first-child + .rule:empty:last-child", min: 1, max: 1, what: "profile heading and divider only" },
      {
        kind: "flow",
        name: "filter recent updates then show all",
        steps: [
          { click: { role: "button", name: "项目" } },
          { expectVisible: { role: "link", name: "乐队模拟器" } },
          { click: { role: "button", name: "全部" } },
          { expectVisible: { role: "link", name: "AI助手还在一问一答？做了一个边听边说、边干活的全双工模型，讲一讲背后的技术 — 个人笔记" } },
        ],
      },
    ],
  },
  {
    id: "command-palette",
    title: "Command palette: jump to any page or entry by keyboard",
    page: "src/pages/index.astro",
    path: "",
    reach: "Press ⌘K / Ctrl+K or '/' on any page, or click the Search button in the header.",
    proves: [
      {
        kind: "flow",
        name: "keyboard search opens the LOPD paper",
        steps: [
          { press: "Control+k" },
          { expectVisible: { role: "dialog", name: "搜索与跳转" } },
          { type: "lopd" },
          { expectVisible: { role: "option", name: /潜在同策略蒸馏/ } },
          { press: "Enter" },
          { expectPath: PAPER },
        ],
      },
      {
        kind: "flow",
        name: "Chinese search finds the housing post",
        steps: [
          { press: "/" },
          { type: "租房" },
          { expectVisible: { role: "option", name: /复旦江湾研0租房经验/ } },
          { press: "Enter" },
          { expectPath: "posts/复旦江湾研0租房经验/" },
        ],
      },
      {
        kind: "flow",
        name: "header button opens the palette and escape closes it",
        steps: [
          { click: { role: "button", copy: "search", within: { role: "banner" } } },
          { expectVisible: { role: "combobox", name: "搜索全站" } },
          { type: "zzzz-no-such-node" },
          { expectVisible: { role: "status" } },
          { press: "Escape" },
          { expectPath: "" },
        ],
      },
    ],
  },
  {
    id: "papers-index",
    title: "Papers index",
    page: "src/pages/papers/index.astro",
    path: "papers/",
    reach: "Header nav → 01 Papers, or the Papers portal on the home page.",
    proves: [
      { kind: "visible", target: { role: "heading", level: 1, copy: "paperTitle" } },
      { kind: "resolves", target: { role: "link", name: "潜在同策略蒸馏" } },
    ],
  },
  {
    id: "paper-article",
    title: "Paper reading notes with math, figures and table of contents",
    page: "src/pages/papers/[slug].astro",
    path: PAPER,
    reach: "Papers index → click a paper card; or the home feed; or the command palette.",
    proves: [
      { kind: "visible", target: { role: "heading", level: 1, name: "潜在同策略蒸馏" } },
      { kind: "visible", target: { role: "navigation", name: "当前位置" } },
      { kind: "visible", target: { role: "navigation", name: "文章目录" } },
      { kind: "count", selector: ".prose .katex", min: 50, what: "rendered KaTeX formulas" },
      { kind: "count", selector: ".prose .katex-error", min: 0, max: 0, what: "KaTeX errors" },
      { kind: "images-loaded", min: 7 },
      { kind: "count", selector: ".prose table tr", min: 5, what: "table rows" },
    ],
  },
  {
    id: "posts-index",
    title: "Blog index grouped by category",
    page: "src/pages/posts/index.astro",
    path: "posts/",
    reach: "Header nav → 03 Blog, or the Blog portal on the home page.",
    proves: [
      { kind: "visible", target: { role: "heading", level: 1, copy: "postTitle" } },
      { kind: "resolves", target: { role: "link", name: "复旦江湾研0租房经验（芳草寓）" } },
      { kind: "resolves", target: { role: "link", name: "AI助手还在一问一答？做了一个边听边说、边干活的全双工模型，讲一讲背后的技术 — 个人笔记" } },
    ],
  },
  {
    id: "post-article",
    title: "Life post with photo gallery",
    page: "src/pages/posts/[slug].astro",
    path: "posts/复旦江湾研0租房经验/",
    reach: "Blog index → Life → click the post.",
    proves: [
      { kind: "visible", target: { role: "heading", level: 1, name: "复旦江湾研0租房经验（芳草寓）" } },
      { kind: "images-loaded", min: 5 },
      { kind: "resolves", target: { role: "link", name: /上一篇|下一篇/ } },
    ],
  },
  {
    id: "post-notes",
    title: "Notes post with source callout and architecture diagrams",
    page: "src/pages/posts/[slug].astro",
    path: "posts/higgs-realtime-duplex-notes/",
    reach: "Blog index → Notes → Higgs Realtime Duplex 个人笔记.",
    proves: [
      { kind: "visible", target: { role: "heading", level: 1, name: "AI助手还在一问一答？做了一个边听边说、边干活的全双工模型，讲一讲背后的技术 — 个人笔记" } },
      { kind: "images-loaded", min: 14 },
      { kind: "resolves", target: { role: "link", name: /上一篇|下一篇/ } },
    ],
  },
  {
    id: "projects-index",
    title: "Projects with live status and play link",
    page: "src/pages/projects/index.astro",
    path: "projects/",
    reach: "Header nav → 02 Projects, or the Projects portal on the home page.",
    proves: [
      { kind: "visible", target: { role: "heading", level: 1, copy: "projectTitle" } },
      { kind: "resolves", target: { role: "link", name: "立即游玩：乐队模拟器" } },
    ],
  },
  {
    id: "not-found",
    title: "404 page for unknown routes",
    page: "src/pages/404.astro",
    path: "this-route-does-not-exist/",
    status: 404,
    reach: "Follow any broken or mistyped link.",
    proves: [
      { kind: "visible", target: { role: "heading", level: 1, name: "信号中断" } },
      { kind: "resolves", target: { role: "link", name: "返回首页" } },
    ],
  },
];
