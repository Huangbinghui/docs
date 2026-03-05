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
│   ├── 归档/                  # 归档页面
│   ├── 关于/                  # 关于页面
│   └── index.md              # 首页
├── package.json
├── pnpm-lock.yaml
└── tailwind.config.js
```

## 可用命令

```bash
# 开发服务器（热更新）
pnpm docs:dev

# 构建静态站点
pnpm docs:build

# 预览构建结果
pnpm docs:preview
```

## 注意事项

- 项目使用 pnpm 作为包管理器，请勿使用 npm 或 yarn
- 站点部署在 `/docs/` 路径下 (`base: "/docs/"`)
- 主要语言为中文 (`lang: "zh-CN"`)
- 忽略死链检查已启用 (`ignoreDeadLinks: true`)
