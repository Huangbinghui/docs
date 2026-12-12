# CLAUDE.md

## 项目概述

这是一个使用 VitePress 构建的个人技术博客项目。

## 技术栈

- **框架**: VitePress 1.6.3
- **包管理器**: pnpm
- **样式**: Tailwind CSS 4.0
- **主题**: VitePress 默认主题 + 自定义增强插件

### 主要依赖插件

- `@nolebase/vitepress-plugin-enhanced-mark` - Markdown 增强
- `@nolebase/vitepress-plugin-enhanced-readabilities` - 阅读增强
- `@nolebase/vitepress-plugin-highlight-targeted-heading` - 标题高亮
- `vitepress-plugin-group-icons` - 图标支持
- `vitepress-plugin-mermaid` - Mermaid 图表支持

## 项目结构

```
.
├── docs/                      # 文档根目录
│   ├── .vitepress/            # VitePress 配置
│   │   ├── config.mjs         # 主配置文件
│   │   ├── config/            # 配置模块
│   │   │   ├── theme.js      # 主题配置
│   │   │   ├── head.js       # head 配置
│   │   │   ├── markdown.js   # Markdown 配置
│   │   │   ├── vite.js       # Vite 配置
│   │   │   └── router.js     # 路由配置
│   │   └── theme/             # 主题组件
│   ├── public/                # 静态资源目录
│   ├── AI/                   # AI 相关文档
│   ├── 前端/                  # 前端技术文档
│   │   ├── 编程语言/          # TypeScript 等
│   │   └── 样式/              # SCSS 等
│   ├── 后端/                  # 后端技术文档
│   │   ├── Linux/
│   │   │   ├── 命令/          # less, sed, xargs, pgrep
│   │   │   └── 运维/          # 运维笔记
│   │   ├── 操作系统/          # GDB
│   │   ├── 数据库/
│   │   │   └── oracle/       # Oracle 相关
│   │   ├── 框架/
│   │   │   ├── Spring Boot/  # Spring Boot 相关
│   │   │   └── Netty/        # Netty 相关
│   │   └── 设计模式/
│   │       ├── 原则/          # SOLID 原则
│   │       ├── 模式/          # 设计模式
│   │       └── UML/           # UML 类图
│   ├── 工具/                  # 工具相关文档
│   │   ├── 开发工具/          # IDEA, Vim
│   │   ├── 效率工具/          # dd, openssl, rclone
│   │   ├── 文档工具/          # VitePress, Typora
│   │   └── 创意工具/          # Manim, Sketch
│   ├── 兴趣/                  # 个人兴趣
│   │   └── 经管/             # 经管类书籍
│   ├── 成长/                  # 成长类
│   │   ├── 阅读笔记/         # 读书/文章笔记
│   │   ├── 错题本/           # 一条一文件的错题本（见下）
│   │   └── 项目/             # 项目相关
│   ├── 归档/                  # 归档页面（Archive.md，layout: page）
│   ├── 关于/                  # 关于页面
│   └── index.md              # 首页
├── docs/.vitepress/
│   ├── config.mjs            # 主配置
│   ├── config/
│   │   ├── base.js            # base 常量（/docs/）
│   │   ├── categories.js      # 全站唯一的分类元数据（key/icon/description）
│   │   ├── tree.js            # 扫描 docs/ 生成侧边栏与分类树
│   │   ├── router.js          # nav / sidebar（sidebar 由 tree.js 生成）
│   │   ├── head.js  markdown.js  theme.js  vite.js
│   ├── theme/
│   │   ├── article.data.js    # 文章数据（title/heading/summary/date/category）
│   │   ├── categories.data.js # 分类数据（读 config/categories.js）
│   │   ├── mistakes.data.js   # 错题本数据（读 docs/成长/错题本/）
│   │   ├── components/        # Home.vue、Archives.vue、MistakeBook.vue 等
│   │   └── utils/utils.js     # archiveLink / zodiacSrc 等
├── scripts/
│   └── normalize-frontmatter.mjs   # frontmatter 归一化脚本
├── package.json
└── pnpm-lock.yaml
```

## 可用命令

```bash
# 开发服务器（热更新）
pnpm docs:dev

# 构建静态站点
pnpm docs:build

# 预览构建结果
pnpm docs:preview

# 归一化 frontmatter（补 title/categories/date，保留 typora-* 字段）
node scripts/normalize-frontmatter.mjs
node scripts/normalize-frontmatter.mjs --refresh-dates   # 强制按 git 历史重算 date
```

> 本机 `pnpm docs:build` 会因 corepack 需要写 `~/.cache/node/corepack` 而被沙箱拒绝（EPERM），
> 遇到这种情况直接用 `./node_modules/.bin/vitepress build docs`。

## 内容组织约定

- **分类即目录**：`docs/` 下的一级目录就是一个分类（后端/前端/AI/工具/兴趣/成长）。
  分类元数据（名称、图标、描述）唯一写在 `docs/.vitepress/config/categories.js`，
  侧边栏由 `docs/.vitepress/config/tree.js` 扫描文件系统自动生成——**不要手写侧边栏或分类列表**。
- **分类落地页**：每个分类目录下的 `index.md` 是落地页，不计入文章数。
  落地页正文用 `<CategoryArticles category="X" />` 渲染该分类的文章列表。
- **文件名前缀 `_`**：模板/草稿，不进侧边栏、不进归档、不计入文章数。
- **frontmatter**：新文章至少写 `title / date / categories / tags`；
  `date` 由脚本按 git 历史补齐（`YYYY-MM-DD`），Typora 导出的 `typora-*` 字段保留不要删。
- **归档页**（`docs/归档/Archive.md`）是 `layout: page` 的自定义全宽页面，
  数据来自 `article.data.js`，筛选走 `<button> + history.replaceState`。

## 错题本（docs/成长/错题本/）

- 一条一文件，命名 `YYYY-MM-DD-一句话标题.md`；`_模板.md` 是空白模板。
- frontmatter：`date / categories / tags / root_cause / status（未掌握|已掌握）`。
- 正文固定四层：**L1 现象（信号）/ L2 弯路 / L3 根因（Root Cause）/ L4 动作（下次先做什么）**。
  复利只发生在 L4，写不出可执行动作就等于没复盘。
- 索引页用 `<MistakeBook />` 渲染，数据来自 `docs/.vitepress/theme/mistakes.data.js`。

## 侧边栏折叠（阅读模式）

- 桌面端可收起侧边栏，状态存 `localStorage` 键 `docs:sidebar-collapsed`，
  折叠时给 `<html>` 加 class `vp-sidebar-collapsed`。
- 三处要一起改，缺一不可：
  1. `docs/.vitepress/theme/components/SidebarToggle.vue`——按钮组件（挂在 `Layout.vue` 的 `#layout-top` 插槽）；
  2. `docs/.vitepress/theme/style/style.css` 末尾「Component: 侧边栏折叠」样式段——隐藏 `.VPSidebar`、
     清 `.VPContent.has-sidebar` 左内边距、把正文恢复成「无侧边栏」版式（752px / ≥1440px 时 784px）；
  3. `docs/.vitepress/config/head.js` 的内联脚本——首屏前恢复折叠态，避免刷新闪烁。
- 移动端（<960px）不显示按钮，继续用 VitePress 自带的抽屉菜单。

## 注意事项

- 项目使用 pnpm 作为包管理器，请勿使用 npm 或 yarn
- 站点部署在 `/docs/` 路径下 (`base: "/docs/"`)
- 主要语言为中文 (`lang: "zh-CN"`)
- 死链检查只忽略两个已知示例：`ignoreDeadLinks: ["/^\\/foo\\//", "/\\/blog\\/img\\/test\\.png$/"]`
- Tailwind v4 为 CSS-first：没有 `tailwind.config.js`，样式在 `docs/.vitepress/theme/style/style.css`
  里用 `@import "tailwindcss"` + `@plugin "@iconify/tailwind4"`；改样式不要去建 JS 配置。
- 组件里手写链接必须自己处理 base 与 `.html`（`withBase("/成长/错题本/x.html")`）；
  `layout: page` 的页面没有 `.vp-doc` 容器，组件要自带样式。
