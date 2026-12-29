# 内容接口标准

这份标准描述当前前端已经在读的内容形状。2.0 仍用静态文件模拟接口。以后接后端时，返回同样的 JSON 含义，页面不用改字段。

机器可读约束见 [content-api.schema.json](content-api.schema.json)。当前样例数据在 [data/article.json](../data/article.json)。

## 1. 读取方式

| 用途 | 现在 | 以后建议 |
| --- | --- | --- |
| 站点内容 | `GET data/article.json` | `GET /api/content` |
| 界面文案 | `GET assets/language/zh.json`、`GET assets/language/en.json` | `GET /api/language/zh`、`GET /api/language/en` |
| 项目正文 | `GET` `projects[].article.zh` / `.en` 给出的相对路径 | `GET /api/projects/{slug}/article?lang=zh` 或继续返回 Markdown 路径 |
| 文章正文 | `GET` `posts[].article.zh` / `.en` 给出的相对路径 | `GET /api/posts/{slug}/article?lang=zh` 或继续返回 Markdown 路径 |

约定：

- 内容接口返回 `application/json`。
- 路径一律相对站点根目录，例如 `assets/img/about.png`、`content/posts/git-intro.zh.md`。
- 双语字段使用 `{ "zh": "...", "en": "..." }`。若某段内容只有一种语言，加 `"lang": "zh"` 或 `"lang": "en"`，界面只显示该语言。
- 日期使用可排序字符串：经历和项目用 `YYYY-MM`，文章用 `YYYY-MM-DD`。
- 前端按当前界面语言取 `zh` 或 `en`，不把另一种语言拼在后面。

## 2. 内容根对象

`GET /api/content` 的根对象只保留下面这些键。`article.json` 里仍留着的 1.0 旧键（如 `educationList`、`jobList`、`skillList`、`userName_zh`）前端不再读取，新接口不要返回。

```json
{
  "profile": {},
  "experiences": [],
  "skillGroups": [],
  "projects": [],
  "posts": []
}
```

首页项目量等于 `projects.length`，文章量等于可发布 `posts` 的数量。时间轴不单独给一份列表，由 `experiences` 和 `projects` 现算。

## 3. `profile`

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| `name` | 双语字符串 | 姓名 |
| `role` | 双语字符串 | 身份 |
| `homeTitle` | 双语字符串 | 首页主标题 |
| `homeSubtitle` | 双语字符串 | 首页副标题 |
| `summary` | 双语字符串 | 首页简介 |
| `introduce` | 双语字符串 | 自我介绍 |
| `avatar` | 相对路径 | 头像 |
| `cv` | 双语相对路径 | 简历 PDF。某一语言为空则该语言不显示下载按钮 |
| `email` | 字符串 | 联系邮箱 |
| `copyright` | 双语字符串 | 页脚版权 |
| `links.github` | URL 或空字符串 | 空则不显示图标 |
| `links.stackOverflow` | URL 或空字符串 | 同上 |
| `links.linkedIn` | URL 或空字符串 | 同上 |

## 4. `experiences[]`

简介区和时间轴共用。

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| `id` | 字符串 | 稳定编号，如 `edu-1`、`work-1` |
| `type` | `education` 或 `work` | 经历类型 |
| `org` | 双语字符串 | 学校或公司。时间轴左侧大标题用这个字段 |
| `location` | 双语字符串 | 地点 |
| `title` | 双语字符串 | 学位或职位 |
| `detail` | 双语字符串 | 补充说明 |
| `start` | `YYYY-MM` | 开始时间。时间轴生成「教育开始」或「工作开始」 |
| `end` | `YYYY-MM` | 结束时间。时间轴生成「教育结束」或「工作结束」 |

时间轴左侧事件：

- `type = education`：`start` → 教育开始，`end` → 教育结束
- `type = work`：`start` → 工作开始，`end` → 工作结束

## 5. `skillGroups[]`

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| `id` | 字符串 | 分组编号 |
| `title` | 双语字符串 | 分组名 |
| `items[].name` | 双语字符串 | 技能名 |
| `items[].level` | `basic` \| `proficient` \| `expert` | 等级。界面句子来自语言文件 |

## 6. `projects[]`

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| `slug` | 字符串 | 稳定标识。详情页为 `projects/{slug}.html` |
| `category` | `main` \| `side` \| `hobby` \| `other` | 筛选分类 |
| `name` | 双语字符串 | 项目名。时间轴右侧大标题用这个字段 |
| `summary` | 双语字符串 | 摘要 |
| `body` | 双语字符串 | 可留空。正文以 Markdown 文稿为准 |
| `time` | `YYYY-MM` | 项目时间。时间轴右侧用这个字段排序 |
| `cover` | 相对路径 | 封面 |
| `alt` | 双语字符串 | 封面替代文字 |
| `tags[]` | 双语字符串 | 标签 |
| `url` | URL 或空字符串 | 站外地址。空则不显示外链 |
| `article.zh` | 相对路径 | 中文 Markdown |
| `article.en` | 相对路径 | 英文 Markdown |

时间轴右侧事件：每条有 `name` 和 `time` 的项目生成一条「项目」。

## 7. `posts[]`

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| `slug` | 字符串 | 稳定标识。详情页为 `posts/{slug}.html` |
| `category` | 字符串 | 当前使用 `tools` |
| `date` | `YYYY-MM-DD` | 发布日期 |
| `title` | 双语字符串 | 标题 |
| `summary` | 双语字符串 | 摘要 |
| `body` | 双语字符串 | 可留空。正文以 Markdown 文稿为准 |
| `tags[]` | 双语字符串 | 标签 |
| `article.zh` | 相对路径 | 中文 Markdown |
| `article.en` | 相对路径 | 英文 Markdown |

发布规则：中英标题至少有一个，且对应 Markdown 去掉 front matter 后仍有正文。只有标题、没有正文的草稿可以留在数据里，但不进入列表、近期、搜索。

## 8. Markdown 文稿

项目和文章正文都是 UTF-8 Markdown。文件开头可以有 front matter：

```md
---
title: Git笔记(1) -- Git简介
date: 2020-11-27
categories: tools
tags: git
---

正文从这里开始。
```

接口若直接返回正文，建议：

```json
{
  "slug": "git-intro",
  "lang": "zh",
  "markdown": "---\ntitle: Git笔记(1) -- Git简介\n---\n\n正文"
}
```

没有正文时返回空字符串，不要返回 404 以外的占位 HTML。前端会把空正文视为未发布。

## 9. 语言文件

语言文件只放界面句子，不放项目名、文章标题这类内容。根结构：

```json
{
  "months": ["一月", "二月", "三月", "四月", "五月", "六月", "七月", "八月", "九月", "十月", "十一月", "十二月"],
  "header": {},
  "main": {},
  "footer": {}
}
```

时间轴至少需要这些 `main` 键：

- `section_subtitle-timeline`
- `section_title-timeline`
- `timeline_education_start`
- `timeline_education_end`
- `timeline_work_start`
- `timeline_work_end`
- `timeline_project`
- `timeline_empty`

搜索至少需要这些 `header` 键：

- `search_placeholder`
- `search_empty`
- `search_type_project`
- `search_type_post`

完整键名以当前 `assets/language/zh.json` 与 `assets/language/en.json` 为准。

## 10. 时间轴如何从内容生成

后端不必单独提供 `/api/timeline`。前端按下面规则生成：

1. 每条教育经历拆成开始、结束两条，放在左侧。
2. 每条工作经历拆成开始、结束两条，放在左侧。
3. 每条项目用 `time` 生成一条，放在右侧。
4. 全部事件按日期从新到旧排序。
5. 卡片只显示日期、类型补充和标题，不提供跳转。

若以后改由后端直接返回时间轴，建议形状为：

```json
{
  "events": [
    {
      "side": "right",
      "kind": "project",
      "date": "2024-03",
      "title": { "zh": "个人网站", "en": "Persional Website" }
    },
    {
      "side": "left",
      "kind": "work_end",
      "date": "2023-12",
      "title": { "zh": "南澳大学咏春拳社", "en": "UNISA Wing Chun KunFu Club" }
    }
  ]
}
```

`kind` 只能是 `education_start`、`education_end`、`work_start`、`work_end`、`project`。

## 11. 以后写入接口预留

现在没有后台增删改。以后若做表单提交，建议仍按资源写入，字段与上文相同：

- `PUT /api/profile`
- `PUT /api/experiences`
- `PUT /api/skill-groups`
- `PUT /api/projects/{slug}`
- `PUT /api/posts/{slug}`
- `PUT /api/posts/{slug}/article?lang=zh`

新增文章时同时提交 `slug`、日期、分类、中英标题/摘要/标签，以及两份 Markdown。
