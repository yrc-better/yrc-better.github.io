import { unified } from "unified";
import parse from "remark-parse";
import math from "remark-math";
import gfm from "remark-gfm";
import html from "remark-rehype";
import katex from "rehype-katex";
import { toHtml } from "hast-util-to-html";
const processor = unified().use(parse).use(gfm).use(math).use(html).use(katex);

export function render(body: string, source: (url: string) => string, publishing = false) {
  const tree = processor.parse(body);
  function walk(node: { type: string; url?: string; children?: typeof node[] }) {
    if (node.type === "html" && publishing) throw new Error("请用 Markdown 替代正文中的原始 HTML。代码示例可放在代码块里。");
    if (node.type === "image" && node.url) node.url = source(node.url);
    if (["link", "definition"].includes(node.type) && node.url && !/^(?:https?:|mailto:|#|\/|\.)/i.test(node.url) && node.url.includes(":")) {
      if (publishing) throw new Error("请检查正文中的链接协议。");
      node.url = "#";
    }
    node.children?.forEach(walk);
  }
  walk(tree);
  return toHtml(processor.runSync(tree));
}
