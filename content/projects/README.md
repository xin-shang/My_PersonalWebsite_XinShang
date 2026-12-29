# 项目文稿接口

每个项目预留中英两份 Markdown 文稿。详情页按当前语言读取对应文件，解析 front matter 后渲染正文。

路径约定：

- `content/projects/<slug>.zh.md`
- `content/projects/<slug>.en.md`

`data/article.json` 里每条项目用 `article.zh` / `article.en` 指向上述文件。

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

当前 16 份文件只有 front matter，正文留空。日后把写好的 Markdown 转换后提交到服务器，覆盖对应文件即可。详情页会显示转换后的正文。

列表卡片继续进入 `projects/<slug>.html`。
