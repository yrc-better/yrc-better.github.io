# SYNN 的个人博客

[打开主页](https://yrc-better.github.io/) · [论文笔记](https://yrc-better.github.io/papers/) · [个人项目](https://yrc-better.github.io/projects/) · [博客随笔](https://yrc-better.github.io/posts/)

这是用 Astro 和 TypeScript 搭建的中文博客。页面从域名根路径发布。旧版 SYNN'S SPACE 的头像、配色、论文笔记、博文和配图都保留在本仓库中。

## 在线管理

打开 [SYNN Studio](https://yrc-better.github.io/admin/)。无需登录即可试改和预览，只有具备本仓库写入权限的人才能发布。未提交的修改只保留在当前页面。

- 在「页面文案」中点预览里的文字直接编辑。切换右侧分组可以修改按钮、导航、个人名片、各栏目标题与介绍、页脚，也能切换手机预览。
- 在「文章管理」中选已有文章，或新建博客随笔、论文笔记。可导入 Markdown，也可和配图一起多选或拖入。点「上传图片」、拖图或粘贴截图都会插入图片引用。单张上限 12 MB，每批合计 32 MB，支持 PNG、JPG、WebP 和 GIF。
- 点「连接 GitHub」，在 GitHub 创建细粒度个人访问令牌。选 Only select repositories，仅勾选 yrc-better.github.io，设置 Contents 为 Read and write，选较短的有效期。只在自己的后台输入令牌，不要写进文件或发送给他人。刷新或断开后需重新输入。
- 「发布到 GitHub」只提交当前编辑区的内容。文章和引用的新图片会一起提交到 main。点击发布回执中的「查看部署」跟踪更新。若提示版本变化，先复制未发布的文字，等部署完成后刷新并重新编辑。

## 在 GitHub 上更新内容

- [编辑文案](https://github.com/yrc-better/yrc-better.github.io/edit/main/src/shared/copy.json)可以修改个人介绍、联系方式、导航和首页文字。
- 在[内容目录](https://github.com/yrc-better/yrc-better.github.io/tree/main/src/content)中，论文放在 `papers`，个人项目放在 `projects`，随笔放在 `posts`。每篇文章底部也可以直接跳到 GitHub 编辑器。
- 新建文章时，在相应栏目下新建 `文章短名/index.md`，按同类文章的格式填写文件开头的元数据。短名会出现在网址中，支持中文、小写英文、数字和连字符。配图放在同级的 `images` 目录，正文中使用 `![图片说明](./images/示例.jpg)`。

示例博文

```markdown
---
title: 上海的第一场雪
description: 冬天的校园散步记。
date: 2026-01-01
category: life
tags: [上海, 校园]
---

在这里写正文。
```

博文分类支持 `life` 和 `notes`。保存到 `main` 后，[GitHub Actions](https://github.com/yrc-better/yrc-better.github.io/actions) 会自动检查、构建并发布。站点使用 GitHub Pages 的 GitHub Actions 发布模式。构建失败时可在工作流日志里查看原因。

## 本地开发

推荐使用 Node.js 22.18 或更高版本。

```sh
npm ci
npm run dev
```

默认预览地址为 <http://localhost:4321/>。`npm run check` 检查目录、类型和代码规则。`npm run ci` 还会构建站点，用浏览器检查链接、图片、公式、搜索和多种屏幕宽度。查看 `proof/index.html` 可以核对截图。

[乐队模拟器](https://github.com/yrc-better/stay-for-the-encore) 单独维护。发布流程会将固定版本构建到 `/projects/band-simulator/`。本地独立预览博客时，该路径是占位页。如需同时预览游戏，可按 [部署流程](.github/workflows/deploy.yml) 中的环境变量构建游戏，将其 `dist/client/` 内容复制到本站 `dist/projects/band-simulator/` 后运行 `npm run site -- serve`。
