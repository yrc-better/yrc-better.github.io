import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import type { Page } from "playwright";
import { COPY } from "../../src/shared/site.ts";

export async function verifyEditor(page: Page) {
  const button = (name: string) => page.getByRole("button", { name, exact: true });
  const file = "src/shared/copy.json";
  const article = "src/content/posts/测试图文/";
  const changes: { path: string; sha?: string; content?: string }[][] = [];
  const patches: unknown[] = [];
  const uploads: string[] = [];
  const responses: Record<string, unknown> = {
    "": { permissions: { push: true } },
    "/commits/main": { sha: "parent", commit: { tree: { sha: "base" } } },
    "/git/trees/base": { tree: [{ path: file, sha: "old" }], truncated: false },
    "/git/blobs/old": { encoding: "base64", content: Buffer.from(JSON.stringify(COPY)).toString("base64") },
    "/git/blobs": { sha: "image" },
    "/git/commits": { sha: "commit-id" },
    "/git/refs/heads/main": {},
  };
  const api = "https://api.github.com/repos/yrc-better/yrc-better.github.io";
  await page.route("https://api.github.com/**", async route => {
    const req = route.request();
    const url = req.url().split("?")[0]?.slice(api.length) ?? "";
    if (url === "/git/trees") {
      const data = req.postDataJSON();
      changes.push(data.tree);
      return route.fulfill({ json: { sha: "next", tree: data.tree.map(({ path }: { path: string }) => ({ path, sha: "updated" })) } });
    }
    if (url === "/git/refs/heads/main") patches.push(req.postDataJSON());
    if (url === "/git/blobs") uploads.push(req.postDataJSON().content);
    return route.fulfill({ json: responses[url] ?? {}, status: url in responses ? 200 : 404 });
  });
  page.on("dialog", dialog => dialog.accept());
  const intro = page.frameLocator("#site").locator('[data-copy="intro"]');
  await intro.fill("在真实页面编辑文字");
  assert.equal(await page.getByLabel("首页介绍", { exact: true }).inputValue(), "在真实页面编辑文字");
  await button("发布到 GitHub").click();
  await page.getByLabel("GitHub 令牌", { exact: true }).fill("offline-fixture");
  await button("验证并连接").click();
  await button("断开 GitHub").waitFor();
  assert.equal(changes.length, 0);
  await button("发布到 GitHub").click();
  await page.locator("#receipt").waitFor();
  assert.equal(changes[0]?.[0]?.path, file);
  assert.equal(JSON.parse(changes[0]?.[0]?.content ?? "{}").intro, "在真实页面编辑文字");
  await button("文章管理").click();
  await page.getByLabel("文章标题").fill("测试图文");
  await page.getByLabel("文章摘要").fill("测试在文章中添加本地配图。");
  await page.getByLabel("文章正文").fill("## 测试配图");
  const image = readFileSync("public/art/huangpu.webp");
  await page.locator("#files").setInputFiles({ name: "上海.webp", mimeType: "image/webp", buffer: image });
  await page.frameLocator("#markdown").locator("img").first().waitFor({ state: "visible" });
  await button("发布到 GitHub").click();
  await page.locator("#receipt").waitFor();
  assert.deepEqual(uploads, [image.toString("base64")]);
  assert.deepEqual(changes[1]?.map(entry => entry.path), [article + "images/上海.webp", article + "index.md"]);
  assert.ok(changes[1]?.[1]?.content?.includes("![上海](./images/上海.webp)"));
  assert.deepEqual(patches, Array(2).fill({ sha: "commit-id", force: false }));
  await button("页面文案").click();
  await page.getByLabel("首页介绍", { exact: true }).fill("冲突时不覆盖远端");
  await button("发布到 GitHub").click();
  await page.locator("#error").filter({ hasText: "文件版本已变化" }).waitFor();
  assert.equal(changes.length, 2);
  await button("断开 GitHub").click();
  return { label: "edit copy, publish article with image in one commit, prevent overwrite (mock GitHub)", ok: true };
}
