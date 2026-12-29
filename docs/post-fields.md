# 文章字段确认（SCRUM-15 / SCRUM-44 至 SCRUM-47）

文章列表、近期、筛选和详情都读 `data/article.json` 的 `posts`。正文不写在 JSON 里，而走 Markdown 文稿接口。

| slug | 日期 | 分类 | 中文标题 | 文稿 |
| --- | --- | --- | --- | --- |
| markdown-tutorial-4 | 2020-12-02 | tools | Block利器 -- Markdown教程（4）-- Markdown高级技巧 | content/posts/markdown-tutorial-4.zh.md / .en.md |
| markdown-tutorial-3 | 2020-12-02 | tools | Block利器 -- Markdown教程（3） | content/posts/markdown-tutorial-3.zh.md / .en.md |
| markdown-tutorial-2 | 2020-11-29 | tools | Block利器 -- Markdown教程（2） | content/posts/markdown-tutorial-2.zh.md / .en.md |
| markdown-tutorial-1 | 2020-11-29 | tools | Block利器 -- Markdown教程（1） | content/posts/markdown-tutorial-1.zh.md / .en.md |
| git-intro | 2020-11-27 | tools | Git笔记(1) -- Git简介 | content/posts/git-intro.zh.md / .en.md |
| draft-without-body | 2020-12-03 | tools | 无正文草稿 | 只有 front matter，不进入列表 |

详情页路径：`posts/<slug>.html`。点击文章标题或「阅读文章」进入该页。

中文正文来自站主提供的原文。英文标题、摘要、标签和英文文稿后方标注了“（案例）”，需要站主确认或改写。

## 需要你补充的内容

- 英文译文是否采用当前案例，或改回只发布中文。
- 以后新增文章时，同时提供 `slug`、日期、分类、中英标题/摘要/标签，以及两份 Markdown。
- 若某篇文章只有一种语言，在对应字段加 `lang`，并说明另一种语言是否隐藏该文。
