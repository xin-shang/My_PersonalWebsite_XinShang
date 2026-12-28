# 仍缺的中英文字段（SCRUM-38）

页面现在只取当前语言字段。缺的那一侧会显示空白，不会再拿另一种语言来填。

下面这些字段还缺译文。按 SRS，未补齐的条目不应进入发布数据。当前仍留在 `data/article.json` 工作稿里，等你确认后再写入。

项目 `body` 目前中英都空。这是正文缺失，留给详情页任务，不在本次用案例补写。

请直接改案例，或给出你自己的句子。确认前我不会把案例写进发布数据。

## 经历

| 字段 | 现有原文 | 缺 | 建议补文 |
| --- | --- | --- | --- |
| experiences.edu-1.org | University of South Australia | zh | 南澳大学（案例） |
| experiences.edu-1.title | Bachelor of Information Technology | zh | 信息技术学士（案例） |
| experiences.edu-1.detail | Mobile Application Development | zh | 移动应用开发（案例） |
| experiences.work-1.org | UNISA Wing Chun KunFu Club | zh | 南澳大学咏春拳社（案例） |
| experiences.work-1.title | Club Management Mobile Application Developer | zh | 社团管理移动应用开发者（案例） |
| experiences.work-1.detail | Led a three-person team to completely design and develop the mobile application of the club management system, and deployed it in the user's cloud server after testing. At present, the number of users reaches 100. | zh | 带领三人团队完成社团管理系统移动端的设计与开发，测试后部署到用户的云服务器。目前用户数达到 100。（案例） |

`location` 中英都是 `Adelaide, AU`，可保持原文。

## 技能分组与名称

| 字段 | 现有原文 | 缺 | 建议补文 |
| --- | --- | --- | --- |
| skillGroups.software-design.title | 软件设计 | en | Software Design（案例） |
| skillGroups.software-design.items[0].name | 项目需求文档 | en | Project Requirements Document（案例） |
| skillGroups.software-design.items[1].name | UI设计(pixso) | en | UI Design (Pixso)（案例） |
| skillGroups.software-design.items[2].name | 统一建模语言(UML) | en | Unified Modeling Language (UML)（案例） |
| skillGroups.software-design.items[3].name | 数据库设计 | en | Database Design（案例） |
| skillGroups.software-design.items[4].name | API文档 | en | API Documentation（案例） |
| skillGroups.programming-languages.title | 编程语言 | en | Programming Languages（案例） |
| skillGroups.frontend.title | 前端开发 | en | Frontend Development（案例） |
| skillGroups.backend.title | 后端开发 | en | Backend Development（案例） |
| skillGroups.devops.title | 管理部署 | en | Deployment and Operations（案例） |

编程语言组里的 C++、Java 等名称中英已相同，不列入。

## 项目

| 字段 | 现有原文 | 缺 | 建议补文 |
| --- | --- | --- | --- |
| projects.persional-website.name | Persional Website | zh | 个人网站（案例） |
| projects.persional-website.summary | This is my personal website. To show my basic information, articles and projects. | zh | 这是我的个人网站，用来展示基本信息、文章和项目。（案例） |
| projects.persional-website.alt | Persional Website | zh | 个人网站（案例） |
| projects.club-management-app.name | Club Management App | zh | 社团管理应用（案例） |
| projects.club-management-app.summary | 这是一款正在被使用的手机应用程序。设计开发俱乐部管理系统的移动端应用，经过测试后部署在用户云服务器上。 | en | This mobile app is currently in use. It is the mobile client of the club management system, deployed to the user's cloud server after testing.（案例） |
| projects.club-management-app.alt | Club Management App | zh | 社团管理应用（案例） |
| projects.tank-war-android-game.name | Tank War Android Game | zh | 坦克大战 Android 游戏（案例） |
| projects.tank-war-android-game.summary | This is an Android mobile game based on libGDX framework - Tank War. Items, hostile tanks, enemy turrets, and maze terrain were introduced. | zh | 这是一款基于 libGDX 的 Android 游戏《坦克大战》，加入了道具、敌方坦克、敌方炮塔和迷宫地形。（案例） |
| projects.tank-war-android-game.alt | Tank War Android Game | zh | 坦克大战 Android 游戏（案例） |
| projects.python-code-checker.name | Python Code Checker | zh | Python 代码检查器（案例） |
| projects.python-code-checker.summary | This is a Python Code Checker. Used when teachers assign Python exercises after class. Students will see the problems entered by the teacher. After the question is submitted, it will be automatically graded and the correct answer will be displayed. | zh | 这是一个 Python 代码检查器，供教师布置课后练习。学生会看到教师录入的题目，提交后自动评分并显示正确答案。（案例） |
| projects.python-code-checker.alt | Python Code Checker | zh | Python 代码检查器（案例） |
| projects.maoxuan-notes.name | 毛选摘抄解析 | en | Notes and Commentary on Selected Works of Mao（案例） |
| projects.maoxuan-notes.summary | 毛选摘抄解析旨在深入研究和讲解毛泽东思想精华，提供历史背景、思想内容及其现实意义的全面解析。 | en | This project studies and explains key ideas from Mao's selected works, covering historical background, content, and present-day relevance.（案例） |
| projects.maoxuan-notes.alt | 毛选摘抄解析 | en | Notes and Commentary on Selected Works of Mao（案例） |
| projects.maoxuan-notes.tags | 文章 / 毛共 | en | Article / Mao and the CPC（案例） |
| projects.china-history-periods.name | 中国历史阶段分割 | en | Periodization of Chinese History（案例） |
| projects.china-history-periods.summary | 中国历史阶段分割主要通过对中国全历史的生产力，生产关系和权利结构划分几个核心时期。并解释每个核心时期的主要内容。 | en | This project divides Chinese history into core periods by productive forces, relations of production, and power structure, and explains each period.（案例） |
| projects.china-history-periods.alt | 中国历史阶段分割 | en | Periodization of Chinese History（案例） |
| projects.china-history-periods.tags | 历史 / 生产 / 权利 | en | History / Production / Power（案例） |
| projects.nunchaku-training.name | 双节棍训练 | en | Nunchaku Training（案例） |
| projects.nunchaku-training.summary | 双节棍训练旨在通过系统化教学提升双节棍使用技巧，包括基础操作、进阶组合及实战应用，适合各级别爱好者。 | en | This project teaches nunchaku through structured lessons, from basic handling to combinations and practical use, for different skill levels.（案例） |
| projects.nunchaku-training.alt | 双节棍训练 | en | Nunchaku Training（案例） |
| projects.nunchaku-training.tags | 双节棍 / 武术 / 训练 | en | Nunchaku / Martial Arts / Training（案例） |
| projects.meeting-timer.name | Meeting Timer | zh | 会议计时器（案例） |
| projects.meeting-timer.summary | This is a meeting timer tool designed to schedule and monitor different segments of a meeting. It features functions to add, edit, and delete subtasks, along with options to import and export meetings. | zh | 这是一个会议计时工具，用来安排和监控会议的各个时段。可以新增、编辑、删除子任务，也可以导入和导出会议。（案例） |
| projects.meeting-timer.alt | Meeting Timer | zh | 会议计时器（案例） |

技术标签如 HTML、Android、Java Swing 中英已相同，不列入。

## 文章

`posts` 仍是空数组。1.0 占位博客没有可用标题和正文，已从 `blogList` 撤下，不进入发布数据。若要发布文章，需要你提供真实标题、摘要、正文和标签。

## 需要你补充、我这边不能代定的内容

- 上表所有（案例）是否采用，或改成你的原文
- 8 条项目的中英 `body`
- 若要上线文章：真实 `posts` 条目
