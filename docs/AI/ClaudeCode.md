---
title: ClaudeCode
categories:
  - AI
date: '2024-08-16'
description: Claude Code 使用指南
---
# Claude Code 工程化实战

## Claude Code 5 分钟快速上手

安装

```shell
# macOS / Linux / WSL（推荐，自动更新）
curl -fsSL https://claude.ai/install.sh | bash

# Windows PowerShell
irm https://claude.ai/install.ps1 | iex

# 或使用 Homebrew（需手动更新）
brew install --cask claude-code
```

进入操作系统的命令行，输入 claude 这个命令开始使用。

```shell
claude              # 首次运行会提示登录
```

推荐社区工具  CC Switch（github.com/farion1231/cc-switch）

它做了三件事：**模型切换、MCP 管理和  Skills 管理**。

常用的使用步骤：用户 → 输入问题 → Claude 回答 → 完成

进阶使用：用户 → 配置 Agent → Agent 自主工作 → 自动完成任务

![img](https://static001.geekbang.org/resource/image/4b/9c/4b2f74d224498bfc75faea1c22c32b9c.jpg?wh=3926x1802)

### Claude Code 底层技术全景图

Claude Code 的底层能力从技术上拆解可以分为四个层次：基础层、扩展层、集成层和编程接口层。

![img](https://static001.geekbang.org/resource/image/97/91/97f666c51958b16be8910a4139ff0891.jpg?wh=4280x2214)

#### 基础层：Memory（记忆系统）

基础层也可以称为是 Claude Code 的长期记忆系统，它的核心文件是 CLAUDE.md。

例如，当我们要开始一个新的电商项目，我创建了下面的 CLAUDE.md 文件。

```markdown
# Project: E-commerce Platform

## Tech Stack
- Frontend: React + TypeScript
- Backend: Node.js + Express
- Database: PostgreSQL

## Code Style
- Use functional components
- Prefer async/await over .then()
- Maximum line length: 100 characters

## Important Rules
- NEVER commit to main directly
- Always run tests before pushing
```

Claude 每次开始对话时，都会读取这个文件。这样它就“记住”了你的项目规范，不需要每次重复说明。

Claude Code 并不是只有一个CLAUDE.md记忆文件，全局、项目和项目的特定模块都可以拥有属于自己的记忆文件（或者也可以叫配置文件）。

```
~/.claude/CLAUDE.md           # 全局（所有项目共用）
    ↓
项目根目录/CLAUDE.md          # 项目级（当前项目）
    ↓
项目根目录/.claude/rules/*.md # 模块级（特定目录）
```

#### 扩展层：四大核心组件

这一层是 Claude Code 的能力中心，包含 Commands（斜杠命令）、Skills（技能）、SubAgents（子代理）、Hooks（钩子）四个核心组件。

##### Commands（斜杠命令）

斜杠命令是 Claude Code 内置或用户自定义的一系列核心能力，其触发方式是用户手动输入  /command

```
用户输入: /review

Claude 执行: 根据 .claude/commands/review.md 的指令审查代码
```

Commands 适合标准化操作——团队统一的 commit 格式、固定的部署流程等。

##### Skills（技能）

技能则代表着 AI 的一系列专属能力组合，其触发方式是 Claude 自动判断（语义推理）是否激活相应技能。Skills 可以是 Claude Code 内置的，也可以由用户自己设定。

```
用户说: "帮我看看这段代码有没有安全问题"

Claude 思考: 这是代码安全审查任务 → 激活 security-review Skill

Claude 执行: 按照 Skill 中定义的流程审查代码
```

Skills 和 Tools 并不等价。原因在于 Tools 是外部能力接口，Skills 是模型内部的“行为模式 + 触发逻辑”。如果 Tool 是函数调用，Skill 就是把 if-else、prompt、策略和调用顺序，全部折叠进一个文档的整体封装，是对一个专有能力集的全面定义。

如果说 Tool 解决的是**我能不能做**；而 Skill 解决的是我**该不该做、怎么做、做到什么程度**。那么又一个问题来了：什么时候该用 Skill？什么时候该用 Commands？

##### SubAgents（子代理）

子代理是除了 Skills 之外的另一个大杀器，用于独立完成专项任务。其触发方式可以由 Claude 决定或用户指定。

```
主 Claude: 这个任务需要跑大量测试，让我创建一个子代理来处理。

子代理（test-runner）: 执行测试，只把结果汇报给主 Claude
```

SubAgents 适合隔离执行——高噪声任务（比如在大量日志中寻找出错信息，在大量文档中检索相关资源）、需要特定权限的任务。

![img](https://static001.geekbang.org/resource/image/2b/48/2bc37afc780319697e9a3733e0a0c748.jpg?wh=3456x2037)

##### Hooks（钩子）

钩子是在特定事件触发时自动执行的脚本，其触发方式是事件自动触发。

```
事件: Claude 即将执行 Edit 工具

Hook: 自动检查是否有安全敏感内容

结果: 如果发现问题，阻止执行并警告
```

Hooks 适合自动化检查——格式化、安全检查、日志记录等。

#### 集成层：连接外部世界

上面这四大核心组件之上，是集成层，负责链接外部世界。集成层包含 Headless（无头模式）和 MCP（Model Context Protocol）两大技术。

##### Headless（无头模式）

无头模式让 Claude Code 在没有人工交互的情况下运行，适合  CI/CD 集成——自动代码审查、自动修复、自动生成变更日志等。

```ci
# GitHub Actions 中
- name: Auto-fix code issues
  run: claude --headless "Fix all linting errors in src/"
```

##### MCP（Model Context Protocol）

MCP 让 Claude 连接外部工具和服务，适合工具连接——可以把任何外部系统变成 Claude 可调用的工具。

```
Claude → MCP → 数据库
Claude → MCP → Jira
Claude → MCP → 自定义 API
```

#### 编程接口层：Agent SDK

当配置式的扩展不够用时，你可以用代码来驱动 Claude。这种方式适合构建自定义 Agent——完全控制执行流程、自定义工具、复杂工作流。

```python
from claude_sdk import ClaudeSDKClient

client = ClaudeSDKClient()

# 执行任务
result = client.query(
    prompt="Review this code for security issues",
    tools=["Read", "Grep"],
    max_turns=10
)
```

#### 触发方式

首先看触发方式，也就是这些组件是怎么被激活的？不同组件的触发方式决定了它们的使用场景。

![img](https://static001.geekbang.org/resource/image/5e/1b/5e4c6e3408de80c964d3ba910366db1b.jpg?wh=3423x1677)

![img](https://static001.geekbang.org/resource/image/3a/9f/3a10cf15bb6f0bc0a1b7bceea17c9e9f.jpg?wh=4992x2073)
