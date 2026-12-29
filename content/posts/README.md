# 文章文稿接口

每篇文章预留中英两份 Markdown 文稿。详情页按当前语言读取对应文件，解析 front matter 后渲染正文。

路径约定：

- `content/posts/<slug>.zh.md`
- `content/posts/<slug>.en.md`

`data/article.json` 里每篇文章用 `article.zh` / `article.en` 指向上述文件。详情页路径为 `posts/<slug>.html`。

文稿格式与站主提供的标准 Markdown 一致：

```markdown
---
title: Block利器 -- Markdown教程（3）
date: 2020-12-02 00:36:40
categories: 工具
tags: Markdown
---

# Block利器 -- Markdown教程（3）

## 前言

这次教程 -- Markdown的基础语法
```

日后把写好的 Markdown 转换后提交到服务器，覆盖对应文件即可。没有正文的文章不会出现在首页近期、博客列表和文章量里。

当前中文稿来自站主提供的 5 篇原文。英文稿是对照译文，标题后方标注了“（案例）”，站主可再改。`draft-without-body` 只有 front matter，用来确认无正文文章不会发布。
