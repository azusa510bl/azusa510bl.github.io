# 我的博客

基于 **Astro** 的纯静态个人博客：Markdown 写作，无需服务器和数据库，也带一个可视化管理后台。

## 功能

| 功能 | 实现 |
| --- | --- |
| Markdown 写作、代码高亮 | Astro Content Collections + Shiki（浅色/深色双主题） |
| 管理后台（登录、编辑器、预览、上传图片） | Decap CMS（`/admin`） |
| 分类、标签、归档、关于页 | 静态页面生成 |
| 全文搜索 | Pagefind（构建时生成索引，支持中文） |
| 评论 | Giscus（GitHub Discussions） |
| 深色模式 | 跟随系统 + 手动切换，不闪烁 |
| RSS / Sitemap | `/rss.xml`、`/sitemap-index.xml` |
| 文章目录（TOC）、上一篇/下一篇、阅读时长、分页 | 内置 |

## 快速开始

```bash
npm install
npm run dev        # 开发服务器 http://localhost:4321
npm run build      # 构建到 dist/（含搜索索引）
npm run preview    # 预览构建结果（搜索功能在此模式下可用）
```

## 写文章

**方式一：直接写 Markdown**，在 `src/content/posts/` 新建 `xxx.md`：

```markdown
---
title: 文章标题
description: 摘要
pubDate: 2026-12-17
category: 技术
tags: [Astro, 博客]
cover: /images/cover.jpg   # 可选
draft: false               # true 时生产环境不显示
---

正文……
```

文件名即文章 URL：`/posts/xxx/`。

**方式二：使用管理后台（本地）**

```bash
npm run dev        # 终端 1
npm run cms        # 终端 2：启动 decap-server 本地代理
```

浏览器打开 http://localhost:4321/admin/ ，无需登录即可可视化编辑，保存后直接写入本地文件。

## 配置

- 站点信息：`src/site.config.ts`（标题、作者、域名、每页数量、社交链接）
- 关于页：`src/pages/about.astro`
- 样式/配色：`src/styles/global.css` 顶部 CSS 变量

### 启用评论（Giscus）

1. 把博客推送到一个**公开**的 GitHub 仓库，并在仓库 Settings 中开启 Discussions
2. 安装 [giscus app](https://github.com/apps/giscus) 到该仓库
3. 打开 https://giscus.app ，填写仓库，复制生成的 `data-repo-id`、`data-category-id`
4. 填入 `src/site.config.ts` 中的 `GISCUS`

## 部署

构建产物 `dist/` 是纯静态文件，可部署到 Netlify、Vercel、Cloudflare Pages、GitHub Pages 等：

- 构建命令：`npm run build`
- 输出目录：`dist`

部署后记得修改 `src/site.config.ts` 中的 `url`。

### 线上后台登录

编辑 `public/admin/config.yml` 中的 `backend.repo` 为你的仓库，然后按托管平台选择：

- **Netlify**：最简单。把 `backend.name` 改为 `git-gateway`，在 Netlify 后台开启 Identity 与 Git Gateway，邀请自己为用户。
- **其他平台**：保留 `name: github`，需要一个 GitHub OAuth 代理（如 [decap-proxy](https://github.com/sterlingwes/decap-proxy) 部署到 Cloudflare Workers），并在 config 中添加 `base_url` 指向该代理。

登录后在 `/admin` 发布文章 → 自动 commit 到仓库 → 平台自动重新构建上线。

## 目录结构

```
public/admin/          管理后台（Decap CMS）
src/
  content/posts/       文章 Markdown
  components/          Header / Footer / PostCard / Comments / Pagination
  layouts/             BaseLayout
  pages/               首页、文章、分类、标签、归档、搜索、关于、RSS
  styles/global.css    全局样式
  utils/posts.ts       文章工具函数
  site.config.ts       站点配置
```
