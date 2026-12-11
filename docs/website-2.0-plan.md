# 个人网站 1.0 分析与 2.0 开发计划

本文只描述现状和后续开发方向，不修改网站程序。分析对象是目前这份手写静态站，暂定为 1.0。

## 1. 1.0 是什么

这是一个单页个人作品集。访客在同一份 [index.html](../index.html) 里用锚点浏览区块，没有独立网址的文章页或项目页，也没有构建流程、包管理或说明文件。

访客现在实际能做的事：

- 从顶部导航跳到首页、简介、技能、项目、博客、时间轴、联系。
- 看首页三个数字（浏览量、项目量、文章量）、一张头像，以及「近期活动」列表。
- 看一段自我介绍、教育与工作经历，并看到「下载 CV」按钮。
- 用轮播看技能分组，用 All / Main / Side / Hobby / Other 筛选项目卡片。
- 看博客列表，切换英文／中文界面文案，用表单把消息送到 EmailJS。
- 点页脚的 GitHub、Stack Overflow、LinkedIn，或回到页面顶端。

访客现在做不到、但界面上已经露出入口的事：站内搜索、登录、主题切换、时间轴内容、下载简历、打开某一篇项目或文章。

### 页面地图

| 区块 | 锚点 | 数据从哪里来 | 现状 |
| --- | --- | --- | --- |
| 导航／搜索／设置 | 页首 | 文案在语言文件 | 导航与语言可用；搜索、用户、主题只有外壳 |
| 首页 | `#home` | `article.json` 的标题、数字；活动列表经 `sessionStorage` | 数字是手填的；活动列表与数据加载不同步 |
| 简介 | `#introduce` | 介绍文、`educationList`、`jobList` | 有内容；CV 链接是空的 |
| 技能 | `#skills` | `skillList`（5 组） | 有轮播；等级文案没有双语 |
| 项目 | `#projects` | `projectList`（8 条） | 可筛选；卡片没有详情网址 |
| 博客 | `#blogs` | `blogList`（1 条占位） | 列表能画出来；「阅读文章」没有网址 |
| 时间轴 | `#timeline` | 无 | 区块是空的，导航仍保留 |
| 联系 | `#contact` | 表单直接送 EmailJS | 可送出；成功／失败文案写死英文 |
| 页脚 | — | 链接写在 HTML | 三个社交链接可用；JSON 里另有一组未使用的网址 |

### 数据怎么走到画面上

静态文案和动态内容走两条路，而且都会各自请求 `data/article.json`。

```mermaid
flowchart TD
  html[index.html]
  json[data/article.json]
  lang[assets/language/en或zh.json]
  tpl[templates.html]
  pageData[mainPageData.js]
  i18n[change-lan.js]
  main[main.js]
  dom[页面 DOM]

  html --> pageData
  html --> i18n
  html --> main
  pageData --> json
  pageData --> tpl
  pageData --> dom
  pageData --> session[sessionStorage.activityList]
  i18n --> json
  i18n --> lang
  i18n --> dom
  main --> session
  main --> dom
```

[assets/js/mainPageData.js](../assets/js/mainPageData.js) 在模块加载时拉取 JSON，再用 [templates.html](../templates.html) 里的 `<template>` 克隆教育、工作、技能、项目、博客。活动列表不走这条模板，而是先写进 `sessionStorage`，交给 [assets/js/main.js](../assets/js/main.js) 用 `createElement` 画出来。

[assets/js/change-lan.js](../assets/js/change-lan.js) 另拉一次 JSON，只把姓名、角色、首页三段文字和自我介绍并进内存中的语言对象，再写回所有带 `data-key` 的节点。函数名叫 `updateLanguageFiles`，实际上不会改语言文件。

脚本加载顺序造成竞态：`mainPageData.js` 与 `change-lan.js` 是 `type="module"`，会延后到文档解析完才执行；`main.js` 是普通脚本，排在它们后面，却会先执行。因此第一次打开分页时，`main.js` 读到的 `activityList` 是空数组。重新整理后才看得到上一轮留下的 `sessionStorage`，内容可能比这一次的 JSON 旧。`mainPageData.js` 会派发 `dataLoaded`，`main.js` 没有听这个事件。

## 2. 产品功能

### 已经能用

- 单页导航、平滑滚动、滚动时高亮当前区块、窄屏抽屉菜单。
- 首页介绍文、三项统计的展示、教育 1 条、工作 1 条。
- 技能 5 组：软件设计、编程语言、前端开发、后端开发、管理部署，以轮播呈现。
- 项目 8 条，分类为 main / side / hobby / other，MixItUp 可筛。
- 中英界面切换，范围限于导航、按钮、区段标题和少数首页／介绍字段。
- 联系表单有必填，送出后调用 EmailJS。
- 页脚三个对外链接、回到顶端。

### 只做了外壳

这些入口在 [index.html](../index.html) 里看得到，注释也写明「暂时不写」：

- 搜索：有面板和输入框，`form` 的 `action` 是空的，没有查询逻辑。近期活动、项目、博客都搜不到。
- 用户图标：`id` 是 `uesr-button`，没有点击处理。注释写登录以后再做。
- 主题：Night / Light 两个按钮没有 `id`、没有事件。CSS 里主题过渡被注释掉，全站只有一套深色变量。
- 时间轴：`<section id="timeline">` 是空的，导航仍可滚到这块空白。
- 下载 CV：按钮 `href=""`，没有 PDF。
- 项目卡片、博客「阅读文章」、分类链接：`href` 为空或指回 `#home` / `#`，没有详情。
- 浏览量：JSON 手填 `"views": 14`，没有统计。点下去的链接也是空的。
- 博客年份筛选：模板 `blogs_box-filters` 是空的，页面注释写文章太少先不做。

### 数据和画面不一致

[data/article.json](../data/article.json) 里：

- `projects` 写 6，`projectList` 有 8 条。首页「项目量」显示 6。
- `articles` 写 8，`blogList` 只有 1 条，`activityList` 有 3 条。首页「文章量」显示 8。
- 那 1 条博客标题是占位句：「标题要全显示：（以后可以可以考虑在上传端添加限制条件保证标题不会过长）」，标签还重复了两轮 HTML / CSS / JavaScript / PHP / MySQL。
- `activityList` 第 3 条用了同一句占位标题。
- `userContent()` 会填 Facebook、抖音、B 站，但没有人调用它；这三个网址在 JSON 里是各站首页，不是个人页。页脚用的 GitHub / Stack Overflow / LinkedIn 写死在 HTML，JSON 里同名的 `githubURL` 等字段没有被读取。
- `contactEmail`、`copyright` 在 JSON 里，页面版权与表单都没用它们。页脚写的是 “All right reserved”。

### 内容语言是混的

切到英文时，导航和首页介绍会变成英文；技能名称与等级（「精通」「熟练」）、多数项目说明、工作学校以外的动态列表仍是原文。中英内容没有成对字段，只有 `userName`、`userRole`、首页三句和 `introduceDescription` 有 `_en` / `_zh`。

## 3. 设计与交互

### 视觉

- 色彩集中在 [assets/css/styles.css](../assets/css/styles.css) 的 `:root`：主色相 41、辅色相 20，深色底 `hsl(264, 3%, 28%)`，标题近白。用 HSL 变量换主题是做得到的，现在没有第二套变量。
- 字体是 Google Fonts 的 Poppins 400/500/600，用 CSS `@import` 载入，会挡住第一屏。中文内容没有指定中文字体，会落到系统默认。
- 版心最大约 1120px，区块上下留白用 `.section`。窄屏有 320、370、480、576、768、960、1023、1152 等多段断点，手机抽屉菜单在 1023px 以下出现。
- 头像用六边形 SVG mask，图档是 `/assets/img/about.png`。注释写明仍是暂用图，而且遮罩下方缺一块。项目图则是相对路径 `assets/img/...`。
- 图标来自 jsDelivr 上的 Remix Icon。没有网络时，菜单和页脚图标会空掉。

### 交互行为

- 向下滚超过 50px，页首加 `blur-header`；超过 350px 显示回到顶端。这两个和区块高亮都直接听 `scroll`，没有节流。
- 技能用 Swiper，断点约 136 / 562 / 1020px 时分别 1 / 2 / 3 张。初始化写在 `main.js`，执行时技能卡片还没克隆进来，也没有在数据加载后调用 `update()`。轮播有机会停在空列表上。
- 项目筛选在卡片插入后才 `mixitup(...)`，这条时序是对的。分类按钮另外用 `active-project` 改样式，和 MixItUp 的筛选是两套逻辑。
- 近期活动用 `setInterval` 每 20ms 把滚动加 1px，鼠标移入暂停。项目多于 1 时会复制列表制造循环，并删掉已经滚过的节点。这段依赖过早读取的 `sessionStorage`，所以第一次进站常常是空的；只有 0 条时才去抓「这个月什么也没写」模板。月份文字会依语言文件换成「一月」这类名称，但列表内容没有按「当月」过滤，注释里的设想没有做完。
- 设置面板和搜索面板共用 `show-search`。关闭方式是再点关闭图标。没有 Esc、没有焦点移动。
- 语言按钮会加上 `active-select` 并 `disabled` 当前语言。默认在 `DOMContentLoaded` 时切到 `en`，和 `<html lang="en">` 一致。重新整理不会记住用户上次选的中文。

### 无障碍与结构问题

- 搜索、用户、设置、菜单开关都是 `<div>` 加图标，不是按钮，没有 `aria-label`。
- 表单输入只有 placeholder，没有对应的 `<label>`。
- 全站几乎没有自己写的 ARIA。Swiper 库内部有一些，不等于页面控件可用键盘完成。
- 重复 id：`introduce_experience-scrollbox` 出现两次，`blogs_scrollbox` 出现两次（第一个其实包的是项目列表）。`getElementById` 只会拿到第一个。项目区和博客区还共用了简介区的滚动容器 class。
- 模板里的 `#category-name`、`#project-name` 等会被克隆出多份相同 id。之后若用 id 查询，只会命中第一个。现有程序多数先找到该张卡片再 `querySelector`，所以列表还画得出来，但 HTML 是无效的。

## 4. 程序架构

### 文件职责

| 文件 | 职责 |
| --- | --- |
| [index.html](../index.html) | 区块骨架、导航、表单、第三方样式与脚本 |
| [templates.html](../templates.html) | 博客、教育、工作、技能、项目筛选与卡片的 HTML 模板 |
| [data/article.json](../data/article.json) | 全部个人内容、统计、社交网址、联系邮箱 |
| [assets/language/en.json](../assets/language/en.json)、[zh.json](../assets/language/zh.json) | 界面固定文案与月份名 |
| [assets/js/fetchData.js](../assets/js/fetchData.js) | 只导出 `fetch('data/article.json')`；注释里留过 `localhost:8080/test.php` |
| [assets/js/mainPageData.js](../assets/js/mainPageData.js) | 拉数据、克隆模板、初始化筛选 |
| [assets/js/change-lan.js](../assets/js/change-lan.js) | 语言切换 |
| [assets/js/main.js](../assets/js/main.js) | 面板、菜单、滚动、Swiper、EmailJS、活动列表动画 |
| [assets/js/globalData.js](../assets/js/globalData.js) | 只设 `window.isDataLoaded = false` |
| [assets/css/styles.css](../assets/css/styles.css) | 全部版面，约 1700 行 |

没有 `package.json`、打包器、路由或测试。Swiper、MixItUp、EmailJS 以压缩文件放在 `assets/js/tool/`。Remix Icon 与字体走 CDN。

### 模板与请求

每插入一张卡片，`addTemplate` / `addTemplateListValue` 都会重新 `fetch('templates.html')`，再 `DOMParser` 解析整份文件。技能是「组」里面再插「单项」，请求次数大致是：筛选器 1 次 + 每个项目 1 次 + 每个博客 1 次 + 每段教育／工作 1 次 + 每个技能组 1 次 + 每个技能项 1 次。模板本可以直接放在 `index.html` 里用一次，或至少缓存第一次的 `Document`。

`userContent()` 写好了但没有接到启动流程。`homeContent` 的注释写活动列表要和滚动逻辑合在一起，暂时搁置，所以首页活动没有和 `blogList` 共用同一套渲染。

### 国际化是两套数据

- 固定 UI：`data-key` + `data-section`，对应语言文件的 `header` / `main` / `footer`。
- 个人内容：大多只有一份字符串，直接 `textContent` 写进节点，不经语言文件。
- 少数字段两边都写：例如 `#home-title` 既有 `data-key`，又被 `updateItem` 覆盖。两个模块各请求一次 JSON，谁后完成谁覆盖这几个字段。英文下结果碰巧相同；它不是稳定的单一数据源。

动态节点上的「阅读文章」带有 `data-key`。语言切换时 `mappingPage` 会改这些节点的文字，这部分是有效的。教育、技能、项目标题则完全不跟着语言走。

### 路径与部署

头像写成根路径 `/assets/img/about.png`。网站若不是挂在域名根目录，或用文件协议打开，图会消失。项目缩略图用相对路径，两种写法并存。

注释里的 PHP、MySQL、MVC 出现在项目标签和被注释掉的 `fetch`，执行路径上没有后端。表单不经过自己的服务器。

### 第三方

- EmailJS：`service_rlixuu7`、`template_jt886hn`、公钥写在 [assets/js/main.js](../assets/js/main.js)。公钥本来就会进浏览器，这不是私钥泄露；任何人仍能用这组标识对你的邮箱灌信。
- 成功与失败消息写死英文，不看当前语言，表单送出后也不清空、不禁止连点。
- Swiper 在数据进来之前启动。MixItUp 在项目卡片进来之后启动。

## 5. 质量与维护

### 正确性

- 活动列表与 `dataLoaded` 脱节，第一次进站为空，之后用上一轮 `sessionStorage`。
- Swiper 可能在空的 `.skills__boxList` 上完成初始化。
- 首页统计与数组长度不一致，而且是手改数字，加一篇文章不会自动变。
- 语言切换不持久，动态内容没有对应译文。
- 空链接：CV、项目、文章、浏览量、多个标签。
- 重复 id 让「用 id 找第二个滚动区」这类写法不可靠。

### 命名

程序能跑，但错字会让下一次修改找错节点：`sitting`（设置层）、`uesr-button`、`silder`、`concent`（content）、`Persional`、`change-lan.js`。CSS class 与这些 id 绑在一起，改名要 HTML、CSS、JS 一起改。

### 前端质量

- 没有 `<meta name="description">`、Open Graph、结构化数据。标题是 “Xin Shang Website”。
- 图片多数没有有意义的替代文字（项目图的 `alt` 固定是 “project image”）。
- `console.log(storedArray)` 留在正式脚本里。
- 三个滚动监听没有合并，活动区用计时器做动画，低端设备上会一直触发布局。
- 大 CSS 单文件、样式与区块耦合（博客区沿用 `introduce__experience-scrollbox`），没有设计变量以外的组件边界。
- 没有自动化测试。回归目前只能靠手动点：语言、筛选、表单、窄屏菜单。

### 安全与隐私

- 不要把 EmailJS 公钥当成密码来藏，但 2.0 应加上发送频率限制或改走自己的转发，避免模板被拿来寄垃圾信。
- 表单没有隐私说明。信会送到 EmailJS 账号所绑的邮箱（JSON 里的 `contactEmail` 并未参与这条流程）。
- 没有登录与用户数据，用户图标不应暗示已有账号系统。

## 6. 2.0 目标与原则

2.0 仍是个人展示站：让别人看懂你是谁、做过什么、怎么联系。不把「登录会员」或「自建后台」当成默认范围。

原则：

1. 先让现有区块说的和做的一致，再加新页。
2. 一份内容只维护一次。统计由列表长度算出，社交链接只留一处，中英成对或明确标成单语。
3. 继续用静态文件部署。PHP / MySQL 目前只存在标签和注释，不在这阶段引入后端或 React。若以后文章多到需要后台，再单独评估。
4. 每个阶段都能单独上线，不依赖后面的阶段。

建议的内容模型（仍是 JSON 或 Markdown，二选一在 P1 开始时定案）：

- `profile`：姓名、角色、简介、头像、CV 文件、社交链接。每种语言各一份字符串。
- `experience`：教育、工作。
- `skills`：分组与项目，等级用稳定代码（如 `basic` / `proficient`），显示文字走语言文件。
- `projects`：分类、时间、摘要、封面、标签、正文、外部链接。
- `posts`：分类、日期、标题、标签、正文。首页「近期活动」从这里取最近几条，不再用另一份 `activityList`。
- 界面字符串继续放语言文件，不再把正文拷进语言文件。

## 7. 分阶段开发计划

### P0 正确性

目标：现有页面上的数字、列表和按钮与数据一致，重新整理后不必靠上一轮的 `sessionStorage`。

完成定义：

- 活动列表在 `fetch` 完成后渲染，并听 `dataLoaded`（或直接把渲染放进同一个模块）。删掉对过期 `sessionStorage` 的依赖。
- `templates.html` 只请求并解析一次；技能轮播在卡片进入 DOM 之后再创建或 `update()`。
- 去掉重复 id；克隆出来的节点用 class 或加索引，不再复制同一组 id。
- 首页项目量、文章量改为 `projectList.length`、文章列表长度。浏览量若仍没有统计，就先从首页拿掉，避免假数字。
- CV、项目、文章至少有一个真实目标：站内锚点、外部网址或文件。没有目标的按钮不要显示。
- 语言切换写入 `localStorage`。所有当前可见的动态字段都有英文与中文，或在画面上固定为一种语言并在文案里说清楚。
- 空的时间轴、搜索、用户图标、主题按钮：要么接上 P2 的行为，要么 P0 先从导航和顶栏移除，避免空区块。

主要会动到：[assets/js/main.js](../assets/js/main.js)、[assets/js/mainPageData.js](../assets/js/mainPageData.js)、[assets/js/change-lan.js](../assets/js/change-lan.js)、[index.html](../index.html)、[templates.html](../templates.html)、[data/article.json](../data/article.json)、两份语言文件。

### P1 内容结构

目标：项目和文章可以读完，搜索和筛选使用同一份数据。

完成定义：

- 每则项目、每篇文章有稳定 id，以及可分享的网址（独立 HTML，或同一页用查询参数／hash 打开详情，二选一）。列表上的「阅读」进入该页，而不是空 `href`。
- 详情至少包含标题、日期、摘要、正文、标签；项目再加封面与外部链接。
- 顶栏搜索比对标题、摘要、标签，结果能跳到对应卡片或详情。没有结果时有一句说明。
- 博客筛选若仍需要，按年份或分类接在同一份 `posts` 上，不再留空模板。
- 首页近期活动改为最近 N 篇，月份标题与筛选规则一致（要么真的只显示本月，要么标题改成「近期」）。
- 页脚链接、版权、邮箱改读 `profile`，删掉 JSON 里未使用的占位网址，或换成真实链接。
- 头像改为相对路径，并补上遮罩缺角或换一张符合注释尺寸的图。

### P2 体验

目标：主题、时间轴和基本可发现性补齐，键盘能完成主要操作。

完成定义：

- 主题使用第二套 CSS 变量（浅色），选择写入 `localStorage`，并设置 `color-scheme`。按钮是真正的 `<button>`。
- 时间轴用教育、工作、项目、文章的日期排出一条可读的经历，不再是空的 `section`。
- 补上 description、社交分享用的标题与摘要、语言声明。主要图片有具体的 `alt`。
- 菜单、搜索、设置可用键盘打开和关闭（含 Esc），焦点不会掉到面板后面。图标按钮有名称。
- 表单成功、失败消息走语言文件；送出中禁止连点；成功后清空字段。评估是否要限制 EmailJS 被滥用。
- 字体改为非阻塞的加载方式，并为中文指定系统字体栈。滚动高亮合并成一个监听。

### P3 可选，不列入默认排期

只有在 P0–P2 已上线、而且内容更新变频繁时才做：

- 真实浏览统计（隐私友好的计数，或干脆不做）。
- 用 Markdown 文件或轻量 CMS 取代手改 JSON。
- 改写成框架。条件是详情页、搜索和双语已经稳定，而且静态文件已经明显难维护。在那之前不上 React，也不为标签里的 PHP / MySQL 单开后端。

### 建议顺序

```mermaid
flowchart LR
  p0[P0 正确性]
  p1[P1 内容与详情]
  p2[P2 主题时间轴与可访问性]
  p3[P3 统计或框架 可选]
  p0 --> p1 --> p2 --> p3
```

P0 可以在不改视觉的前提下先修。P1 决定详情页形式后，P2 的时间轴直接复用同一批日期字段。

## 8. 验收

每一阶段用浏览器走完，不靠只看版面截图。

共通路径：

- 桌面与约 375px 宽各走一次：打开菜单、点每个导航项、确认高亮与标题对得上区块。
- 重新整理两次。第一次与第二次的近期活动内容相同，且与 JSON 里的文章一致。
- 切换中文后再重新整理，语言保持；技能、项目、简介不会有一半还是另一种语言（除非该则内容本来就指定单语）。
- 项目筛选 All / Main / Side / Hobby / Other 后，卡片数量与 `projectCategory` 一致，地址栏或画面能看出当前筛选。
- 联系表单：空白无法送出；填写后看到当前语言的成功或失败；连点不会连送多封。

P1 追加：

- 从项目卡片和博客进入详情，重新整理详情仍在，返回回到列表位置或列表页。
- 搜索一个已知标签、一个不存在的词，分别看到结果与空状态。
- CV 按钮下载或打开实际文件；没有文件时按钮不出现。

P2 追加：

- 切换浅色后重新整理仍是浅色；正文与背景对比可读。
- 时间轴含教育、工作与至少一则项目，顺序与日期一致。
- 只用键盘完成：打开菜单、关闭搜索、送出表单。

P0 若选择先隐藏未完成入口，验收时改为确认顶栏与导航里已经没有搜索、用户、主题、时间轴，而不是确认它们「能打开但没功能」。
