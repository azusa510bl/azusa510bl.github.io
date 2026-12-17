---
title: Markdown 写作语法速查
description: 博客支持的 Markdown 语法示例，包括代码块、表格、引用和列表。
pubDate: 2026-12-16
category: 教程
tags: [Markdown, 写作]
---

本文演示博客支持的常用 Markdown 语法，写文章时可以参考。

## 文本样式

**加粗**、*斜体*、~~删除线~~、`行内代码`，以及 [链接](https://astro.build)。

## 代码块

支持语法高亮，并会自动适配深色模式：

```ts
interface Post {
  title: string;
  pubDate: Date;
  tags: string[];
}

function greet(name: string): string {
  return `Hello, ${name}!`;
}
```

```python
def fib(n: int) -> int:
    return n if n < 2 else fib(n - 1) + fib(n - 2)
```

## 表格

| 功能 | 实现方式 | 是否需要服务器 |
| --- | --- | --- |
| 搜索 | Pagefind | 否 |
| 评论 | Giscus | 否 |
| 后台 | Decap CMS | 否 |

## 列表

1. 第一项
2. 第二项
   - 嵌套项 A
   - 嵌套项 B

### 任务列表

- [x] 搭建博客
- [ ] 写满 100 篇文章

## 引用

> 简单是可靠的先决条件。—— Edsger W. Dijkstra
