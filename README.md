# Mojave Companion · 莫哈维旅行手册

《辐射：新维加斯》非官方中文互动攻略。适合边玩边查，覆盖原版本篇、四部剧情 DLC 和 Gun Runners’ Arsenal。

![莫哈维旅行手册](public/cover.png)

## v1.0

- 按路线读 36 章，勾选 172 个任务步骤、81 处技能书与 8 位同伴。步骤包含分支、回访与隐藏事件，不能用来计算独立任务总数。
- 建角推荐、25 个 Perk 与植入体顺序。存档图标记 23 组手动存档时机，点击分线可跳转。
- 普通模式按 74 项追踪，切换含硬核目标后按 75 项追踪。游戏设置仍需在游戏里选择。成就页可筛选及跳到路线或外部视频章节。
- 中文与英文关键词搜索、章节链接、防剧透阅读、默认废土琥珀、终端绿和旧纸张三种配色和大字模式。按 / 或 Ctrl/⌘ + K 打开搜索。
- 多角色、自动保存、本地 JSON 备份和离线访问。无需注册，无后台，不读取游戏。
- 适用范围与参考资料见手册末章。任务名、成就名和存档提示可能包含剧透。攻略经过资料比对，尚未完成所有路线的实机复跑。

## 部署到 GitHub Pages

选择以下一种方法。请把这个项目单独放在仓库根目录，不要上传同级的个人文件、游戏目录或进度备份。

### A · 发布现成静态版

1. 在 GitHub 新建空白公共仓库，推荐仓库名 `Mojave-Companion`。使用 `main` 分支。
2. 解压静态发布包。通过 **Add file → Upload files** 上传解压目录里面的全部文件，提交到 main。确保仓库根目录直接看到 `index.html`、`sw.js` 和 `mojave.webp`。请勿只上传 ZIP，也不要把它们放进 dist 子目录。若网页上传时遗漏隐藏的 .nojekyll，可在仓库根目录新建同名空文件。
3. 在 **Settings → Pages → Build and deployment** 将 Source 设为 **Deploy from a branch**，选 **main** 和 **/(root)**，保存。
4. 等待 Pages 的工作流成功，在 **Settings → Pages → Visit site** 打开实际网址。通常形如 `https://用户名.github.io/Mojave-Companion/`。仓库名大小写须与实际一致。
5. 后续更新请连同 `sw.js` 一起替换整套文件，刷新后检查版本。静态版没有内置构建步骤。

### B · 通过 GitHub Actions 发布源码版

1. 新建空白公共仓库，先在 **Settings → Pages** 选择 **GitHub Actions** 作为 Source。若空仓库没有设置入口，推送后再设置并重跑工作流即可。
2. 在单独解压的源码目录打开终端。先确认该目录不在其他 Git 仓库内，将下方示例的 YOUR_NAME 换成你的 GitHub 用户名。不要对静态发布包执行本节命令。

```sh
git init -b main
git add .
git commit -m "Release Mojave Companion v1.0"
git remote add origin https://github.com/YOUR_NAME/Mojave-Companion.git
git push -u origin main
```

3. 检查仓库里有 `.github/workflows/pages.yml`。在 **Actions → Publish Mojave Companion** 查看构建和发布。部署成功后点击部署网址。如需手动重发，选 Run workflow。
4. 保持 Issues 开启以接收勘误。发布时工作流会从仓库和 Pages 设置生成反馈链接与分享图片地址。自定义域名可在 Pages 设置中配置。

[GitHub Pages 发布源说明](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site) · [自定义工作流](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)

## 进度与迁移

右上角角色菜单可以切换、重命名、新建、导出或导入角色。旧版 Mojave Explorer 在原文件打开后选「导出进度」，在本站选「导入为新角色」。每个 JSON 只包含一个角色。每次导入新建一份记录，不合并，不覆盖。表格里记录的是游戏存档编号，不包含游戏存档本身。

记录只留在当前浏览器、域名和站点路径下。B 站内置浏览器、系统浏览器、电脑与手机之间不能自动同步。建议在常用浏览器收藏，定期备份。清除站点数据、隐私模式、域名变更都可能丢失记录。同一角色尽量只开一个编辑标签页。首次用 HTTPS 打开，阅读设置显示离线手册已就绪后可断网刷新。外部参考资料和视频需联网。

## 开发

使用 Node.js 24 和 npm。运行 `npm ci`，然后 `npm run dev`。生产版用 `npm run build`、`npm test`、`npm run preview`。静态产物位于 dist。页面直接使用相对路径，不需要修改仓库前缀。

- `src/content/*.md` 每个文件一章。标题行格式为 `# id|目录名|编号|导语`。内容是 Markdown 加手册行指令，由 `src/guide.ts` 解析。正文仅使用项目维护者审核过的内容，其中可含 HTML。
- `##` 小标题，`%task编号|类别|名称|说明` 任务，`!` 提醒，`^` 离区提示与书号，`@` 表头，`:` 表行，`?` 勾选组，`>` 笔记，`$` 初始属性。按既有格式每项单独一行。不要重用或调整旧任务编号。存档表、勾选组、成就和技能书的数组顺序会影响已有进度。
- `src/data/` 包含章节顺序、成就和技能书。更新数量时同步调整首页、手册文字和 scripts/check.mjs 的断言。
- `src/app.ts` 控制导航、筛选和本地进度。章节定位用稳定的 #start、#save、#build、#all 等锚点。请优先分享章节链接。
- `scripts/finalize.mjs` 根据产物哈希生成离线缓存版本。测试脚本检查站内锚点、计数、静态资源与部署路径。

## 声明与反馈

本项目为非官方玩家攻略，与游戏发行方、开发商及平台无隶属或赞助关系。游戏名称、商标及相关权利归各权利人。站点主图为 AI 生成的原创插画。界面使用 Lucide 图标，许可文本见 [lucide-license.txt](public/lucide-license.txt)。视频链接跳转原作者页面。

发现遗漏请在 Issues 提供章节、版本、前置选择与实际日志，避免公开个人存档。
