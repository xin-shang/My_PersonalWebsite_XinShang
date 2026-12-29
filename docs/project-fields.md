# 项目字段确认（SCRUM-40）

8 条项目已经具备稳定 `slug`、`category`、封面替代文字。`url` 目前都是空字符串，页面不显示外链按钮。按钮节点保留，后续有站外地址再显示。

| slug | 分类 | 封面 | 中文 alt | 英文 alt | 外链 | 文稿 |
| --- | --- | --- | --- | --- | --- | --- |
| persional-website | main | assets/img/PersionalWebsite.png | 个人网站 | Persional Website | 空 | content/projects/persional-website.zh.md / .en.md |
| club-management-app | main | assets/img/clubManagement.png | 社团管理应用 | Club Management App | 空 | content/projects/club-management-app.zh.md / .en.md |
| tank-war-android-game | main | assets/img/TankWar.png | 坦克大战 Android 游戏 | Tank War Android Game | 空 | content/projects/tank-war-android-game.zh.md / .en.md |
| python-code-checker | main | assets/img/pythonCodeChecker.png | Python 代码检查器 | Python Code Checker | 空 | content/projects/python-code-checker.zh.md / .en.md |
| maoxuan-notes | side | assets/img/maoxuan.jpeg | 毛选摘抄解析 | Notes and Commentary on Selected Works of Mao | 空 | content/projects/maoxuan-notes.zh.md / .en.md |
| china-history-periods | hobby | assets/img/zhongguo.jpeg | 中国历史阶段分割 | Periodization of Chinese History | 空 | content/projects/china-history-periods.zh.md / .en.md |
| nunchaku-training | other | assets/img/shuangjiegun.jpg | 双节棍训练 | Nunchaku Training | 空 | content/projects/nunchaku-training.zh.md / .en.md |
| meeting-timer | main | assets/img/MeetingTimer.png | 会议计时器 | Meeting Timer | 空 | content/projects/meeting-timer.zh.md / .en.md |

详情页路径：`projects/<slug>.html`。列表卡片点击后进入该页。

项目正文不再用 JSON `body` 或案例草稿。后续每篇文稿是标准 Markdown，转换后提交到 `content/projects/`。当前文稿只有 front matter，详情页先显示摘要。

## 需要你补充的内容

当前仓库和 JSON 里没有这 8 条项目的站外地址。若某条有演示或源码链接，请给出完整 URL。确认前 `url` 保持为空。
