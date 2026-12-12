---
title: Git 分支管理手册
categories:
  - 工具
date: '2026-03-26'
---
# Git 分支管理手册

**适用场景**：多需求并行开发，支持在回归阶段选择部分需求投产

## 1. 分支模型架构

```text
main/master (生产)
    │
    ├────── hotfix/* ───────┐
    │                       │
develop (开发/集成)          │
    │                       │
    ├──── feature/A ────────┤
    ├──── feature/B ────────┤
    ├──── feature/C ────────┤  [选择性投产流程]
    ├──── feature/D ────────┤
    │                       │
    ▼                       │
release/v1.2.0-full (全量)   │
    │                       │
    ├───── (cherry-pick) ───┼────► release/v1.2.0-partial (部分投产)
    │                       │
   UAT/Regression           │
    │                       │
    ▼                       ▼
[全部投产]              [部分投产 + 剩余继续测试]
```

## 2. 分支定义与保护策略

| 分支类型            | 命名规范                       | 作用                   | 保护级别                         | 生命周期          |
| ------------------- | ------------------------------ | ---------------------- | -------------------------------- | ----------------- |
| **main**            | `main`                         | 生产代码               | **极严格**：仅 Maintainer 可合并 | 永久              |
| **develop**         | `develop`                      | 日常开发集成           | **严格**：需 MR + 1 人审批       | 永久              |
| **feature**         | `feature/模块-简短描述-JIRA号` | 功能开发               | 无保护                           | 合并后删除        |
| **release/full**    | `release/v版本号-full`         | 全量测试（含全部需求） | **严格**：仅 Maintainer 可推送   | 发版后保留或删除  |
| **release/partial** | `release/v版本号-partial-n`    | 部分投产（选择性上线） | **极严格**：双重审批             | 发版后打 tag 保留 |
| **hotfix**          | `hotfix/问题描述-日期-JIRA号`  | 生产热修               | **极严格**：快速通道审批         | 合并后删除        |

## 3. 标准工作流（含选择性投产）

### 阶段一：开发阶段（Development）

```bash
# 1. 基于 develop 创建功能分支（必须使用规范命名）
git checkout develop
git pull origin develop
git checkout -b feature/user-login-0326-JIRA-1234

# 2. 开发过程中遵循提交规范（见第 6 节）
git commit -m "feat(user): 实现手机号登录功能

- 添加登录表单验证
- 集成短信验证码接口
- 错误重试机制限制

Closes JIRA-1234"

# 3. 每日同步 develop（避免集成冲突）
git fetch origin
git rebase origin/develop

# 4. 推送到远程并创建 MR 到 develop
git push origin feature/user-login-0326-JIRA-1234
# 在 GitLab 创建 MR: feature/* → develop
```

**规范检查点**：
- [ ] 分支名包含 JIRA 号或需求编号
- [ ] 提交信息符合 Conventional Commits 规范
- [ ] MR 描述中关联需求文档链接

---

### 阶段二：集成与 FAT 测试（Integration & FAT）

```bash
# 1. 从 develop 创建全量 release 分支（包含本次计划的所有需求）
git checkout develop
git pull origin develop
git checkout -b release/v1.2.0-full

# 2. 部署到 FAT 环境
git push origin release/v1.2.0-full

# 3. FAT 修复（如有问题直接在此分支修复）
git commit -m "fix(auth): FAT 环境短信网关超时处理
Refs JIRA-1234"
git push origin release/v1.2.0-full
```

---

### 阶段三：UAT 与回归测试（UAT & Regression）

#### 场景 A：全量投产（所有需求一起上线）
继续测试 `release/v1.2.0-full`，通过后直接投产。

#### 场景 B：选择性投产（只上部分需求，如 8 选 3）

**决策点**：产品经理在 Regression 阶段确认：需求 A、B、C 上线，需求 D、E、F、G、H 暂缓。

**方案一（Cherry-pick）适用场景**：3 个需求代码相对独立，commit 清晰

```bash
# 1. 基于 main 创建部分投产分支（注意不是基于 release）
git checkout main
git pull origin main
git checkout -b release/v1.2.0-partial-1

# 2. 从 release/v1.2.0-full 精准提取 3 个需求的 commit
# 假设通过 git log 找到这 3 个需求的 commit hash：
# 需求 A: a1b2c3d (feat: 登录功能)
# 需求 B: e4f5g6h (feat: 支付优化)  
# 需求 C: i7j8k9l (fix: 订单查询)

git cherry-pick a1b2c3d
# 如遇冲突，解决后：git add . && git cherry-pick --continue
git cherry-pick e4f5g6h
git cherry-pick i7j8k9l

# 3. 处理数据库脚本（关键步骤）
# 检查 release/v1.2.0-full 中的 db/migration/
# 只保留 A/B/C 相关的脚本，删除 D/E/F/G/H 的脚本
git add db/migration/
git commit -m "chore(db): 剔除未上线需求的数据库变更
- 保留：V1.2.0_001__user_login.sql, V1.2.0_002__payment_opt.sql
- 移除：V1.2.0_003__new_report.sql (需求 D 相关)"

# 4. 部署到回归环境进行冒烟测试（验证 3 个需求功能正常）
git push origin release/v1.2.0-partial-1

# 5. 投产流程（见阶段四）
```

**方案二（独立 Release）适用场景**：3 个需求在开发阶段就与其他需求物理隔离

```bash
# 前提：A/B/C 的 feature 分支从未合并过 D/E/F/G/H 的代码
# 直接从 develop 创建新 release，只合并 A/B/C

git checkout develop
git checkout -b release/v1.2.0-partial-1

# 逐个合并功能分支（使用 --no-ff 保留历史）
git merge --no-ff feature/user-login-0326-JIRA-1234 -m "feat: 合并登录功能到部分投产分支"
git merge --no-ff feature/payment-opt-0325-JIRA-1235 -m "feat: 合并支付优化到部分投产分支"
git merge --no-ff feature/order-fix-0324-JIRA-1236 -m "fix: 合并订单查询修复到部分投产分支"

# 后续步骤同方案二（部署测试、投产）
```

**剩余需求管理**：
```bash
# 原 release/v1.2.0-full 保留，重命名为下期版本继续测试
git checkout release/v1.2.0-full
git branch -m release/v1.3.0-full
git push origin release/v1.3.0-full
# 删除远程旧分支：git push origin --delete release/v1.2.0-full
```

---

### 阶段四：投产（Production）

#### 标准投产（全量）
```bash
# 1. 回归通过后合并到 main
git checkout main
git merge --no-ff release/v1.2.0-full -m "release: v1.2.0 全量投产"

# 2. 打 Tag（包含日期便于追溯）
git tag -a v1.2.0-20260326 -m "Release v1.2.0 - 全量上线：登录优化、支付通道、订单查询等 8 个需求"
git push origin v1.2.0-20260326
```

#### 部分投产（选择性上线）
```bash
# 1. 确保 release/v1.2.0-partial-1 已通过回归测试
git checkout main
git merge --no-ff release/v1.2.0-partial-1 -m "release: v1.2.0-partial-1 部分投产
上线内容：用户登录、支付优化、订单查询（3/8 需求）
未上线：报表系统、优惠券升级等 5 个需求延期至 v1.3.0"

# 2. 打 Tag（标记为部分投产）
git tag -a v1.2.0-partial-1-20260326 -m "Partial Release v1.2.0-partial-1
上线需求：JIRA-1234, JIRA-1235, JIRA-1236
备注：v1.2.0 剩余需求在 release/v1.3.0-full 继续测试"
git push origin v1.2.0-partial-1-20260326

# 3. 同步到 develop（关键！确保 main 的修复不丢失）
git checkout develop
git merge --no-ff release/v1.2.0-partial-1
git push origin develop

# 4. 保留或删除分支策略
# 保留：release/v1.2.0-partial-1 保留至下个版本发版后（用于追溯）
# 或删除：git push origin --delete release/v1.2.0-partial-1（Tag 已保留历史）
```

---

## 4. 紧急热修复流程（Hotfix）

生产问题需**绕过常规流程**：

```bash
# 1. 基于 main 创建热修分支
git checkout main
git pull origin main
git checkout -b hotfix/fix-payment-fail-0326-JIRA-9999

# 2. 修复并提交（遵循提交规范）
git commit -m "fix(payment): 修复支付超时未回调问题

- 增加定时任务轮询补偿机制
- 超时时间从 30s 调整为 60s
BREAKING CHANGE: 无

Fixes JIRA-9999"

# 3. 发起 MR 到 main（标注为 Hotfix，走快速审批）
# 4. 同步到 develop（关键！）
git checkout develop
git cherry-pick <hotfix-commit-hash>
# 或创建 MR: hotfix/* → develop
```

---

## 5. 版本号管理策略（适配部分投产）

采用 **SemVer + 后缀标记**：

| 场景         | 版本号示例         | 说明                                     |
| ------------ | ------------------ | ---------------------------------------- |
| 全量投产     | `v1.2.0`           | 标准版本                                 |
| 部分投产     | `v1.2.0-partial-1` | 第 1 次部分投产                          |
| 再次部分投产 | `v1.2.0-partial-2` | 第 2 次部分投产（上次剩余中的 2 个需求） |
| 热修复       | `v1.2.1`           | 修订号递增                               |
| 候选版本     | `v1.2.0-rc.1`      | Regression 测试阶段                      |

**Tag 命名规范**：
- 全量：`v{主版本}.{次版本}.{修订号}-{YYYYMMDD}`
- 部分：`v{主版本}.{次版本}.{修订号}-partial-{序号}-{YYYYMMDD}`
- 热修：`v{主版本}.{次版本}.{修订号+1}-{YYYYMMDD}`

---

## 6. Git 提交规范（Conventional Commits）

### 提交信息格式
```
<type>(<scope>): <subject>

<body>

<footer>
```

### Type 类型（必须）

| 类型         | 说明      | 使用场景                                   |
| ------------ | --------- | ------------------------------------------ |
| **feat**     | 新功能    | 新增需求、功能模块                         |
| **fix**      | 修复      | Bug 修复、问题处理                         |
| **docs**     | 文档      | 修改文档、注释（不含代码变更）             |
| **style**    | 格式      | 代码格式化、分号缺失等（不影响功能）       |
| **refactor** | 重构      | 代码重构（既不修复 bug 也不添加功能）      |
| **perf**     | 性能      | 性能优化、提升                             |
| **test**     | 测试      | 添加或修正测试用例                         |
| **chore**    | 构建/工具 | 构建过程、辅助工具、依赖升级（如 pom.xml） |
| **ci**       | 持续集成  | CI/CD 配置修改（.gitlab-ci.yml）           |
| **revert**   | 回滚      | 回退到某个 commit                          |
| **db**       | 数据库    | 数据库脚本变更（ Flyway/Liquibase）        |

### Scope 范围（建议）
标识修改的模块，用括号包裹：
- `feat(user):` 用户模块
- `fix(payment):` 支付模块  
- `docs(api):` API 文档
- `chore(db):` 数据库脚本

### Subject 主题（必须）
- 不超过 50 个字符
- 使用**动词开头**，**现在时态**：change 而不是 changed/changes
- 首字母小写（专有名词除外）
- 结尾不加句号

**示例**：
```
feat(auth): 添加 JWT Token 刷新机制
fix(order): 修复并发下订单重复创建问题
docs(readme): 更新部署步骤说明
```

### Body 正文（可选）
- 每行不超过 72 字符
- 说明**为什么修改**、**与之前行为的对比**、**副作用**
- 使用 `-` 列表说明多个修改点

### Footer 脚注（可选）
- **关联 Issue**：`Closes JIRA-1234, JIRA-1235`
- **破坏性变更**：`BREAKING CHANGE: 接口参数从 userId 改为 userCode`
- **Co-authors**：`Co-authored-by: 张三 <zhangsan@company.com>`

### 完整示例

```bash
# 标准功能提交
git commit -m "feat(payment): 集成支付宝刷脸支付

- 新增 AlipayFacePayService 处理刷脸流程
- 支持超时自动取消订单
- 增加刷脸失败 3 次锁定机制

Closes JIRA-1234"

# Bug 修复提交
git commit -m "fix(order): 修复订单列表查询慢的问题

- 为 order_create_time 字段添加索引
- 优化 SQL 避免全表扫描

Refs JIRA-5678"

# 数据库脚本提交
git commit -m "chore(db): 添加用户表手机号字段

- V1.2.0_001__add_user_phone.sql
- 填充历史数据（默认值为空）

注意：需在生产低峰期执行"

# 部分投产时的剔除脚本提交
git commit -m "chore(db): 剔除未上线需求的 DDL 变更

- 移除 V1.2.0_005__report_table.sql（需求延期）
- 保留其他 3 个需求的表结构变更"

# 热修复提交
git commit -m "fix(auth): 修复 Token 过期后无限重定向问题

- 增加 expiresAt 字段校验
- 过期后清除本地缓存强制重新登录

Fixes JIRA-9999"
```

### GitLab MR 描述规范

创建 MR 时，描述模板：

```markdown
## 变更类型
- [ ] feat: 新功能
- [ ] fix: 修复
- [ ] docs: 文档
- [ ] refactor: 重构

## 关联需求
- JIRA: [JIRA-1234](link)
- 需求文档: [Confluence](link)

## 变更摘要
简要说明做了什么，为什么做

## 测试情况
- [ ] 单元测试通过
- [ ] 本地手动测试通过
- [ ] FAT 环境验证通过

## 破坏性变更
- [ ] 无
- [ ] 有（请说明）：_____

## 数据库变更
- [ ] 无
- [ ] 有（脚本编号）：_____
```

---

## 7. 日常命令速查

```bash
# ===== 开发阶段 =====
# 开始新需求（必须带 JIRA 号）
git checkout -b feature/模块名-描述-JIRA号 develop

# 保持分支同步（rebase 推荐）
git fetch origin
git rebase origin/develop
# 如遇冲突解决后
git rebase --continue

# ===== 选择性投产（Cherry-pick）=====
# 查看提交历史（找 commit hash）
git log --oneline --graph release/v1.2.0-full

# 只查看某个文件的修改历史
git log --oneline -- db/migration/

# 精准提取（单个 commit）
git cherry-pick <commit-hash>

# 提取一段范围（从 A 到 B 的所有 commit）
git cherry-pick A^..B

# 中止 cherry-pick
git cherry-pick --abort

# ===== 版本管理 =====
# 查看版本树
git log --oneline --graph --decorate --all

# 打标签（带注释）
git tag -a v1.2.0 -m "Release v1.2.0 全量投产"

# 推送标签到远程
git push origin v1.2.0

# 推送所有本地标签
git push origin --tags

# ===== 清理维护 =====
# 查看已合并到 main 的分支
git branch --merged main

# 删除本地已合并分支（保留含 partial/release/hotfix 关键字的）
git branch --merged main | grep -v "^\*" | grep -v "partial\|release\|hotfix" | xargs -n 1 -r git branch -d

# 删除远程已合并分支
git push origin --delete <branch-name>

# ===== 撤销与回退 =====
# 撤销最后一次提交（保留修改）
git reset --soft HEAD~1

# 撤销最后一次提交（丢弃修改）⚠️ 危险
git reset --hard HEAD~1

# 查看某 commit 详情
git show <commit-hash>

# 查看某 commit 改了哪些文件
git show --stat <commit-hash>
```

---

## 8. 内网 GitLab 配置清单

请在 GitLab 项目设置中配置以下规则：

### 受保护分支（Settings → Repository → Protected Branches）

| 分支        | 允许推送 | 允许合并                 | 允许合并到  | 允许删除 |
| ----------- | -------- | ------------------------ | ----------- | -------- |
| `main`      | No one   | Maintainers              | Maintainers | No       |
| `develop`   | No one   | Developers + Maintainers | Maintainers | No       |
| `release/*` | No one   | Maintainers              | Maintainers | No       |
| `hotfix/*`  | No one   | Maintainers              | Maintainers | Yes      |

### 合并请求设置（Settings → General → Merge Requests）

- [x] **删除源分支**（合并后自动删除 feature 分支）
- [x] **压缩提交**（Squash commits）建议关闭（保留历史）
- [x] **只允许流水线成功时合并**（如果已配置 CI）
- [x] **只允许所有讨论解决后合并**

### 提交信息检查（可选 CI 配置）
在 `.gitlab-ci.yml` 中添加：

```yaml
commit-lint:
  script:
    - echo "检查提交信息规范..."
    - git log --format=%s origin/develop..HEAD | grep -E '^(feat|fix|docs|style|refactor|perf|test|chore|ci|revert|db)(\(.+\))?: .+' || exit 1
```

---

## 9. 部分投产决策检查表

当产品经理决定"只上部分需求"时，技术负责人必须确认：

- [ ] **代码独立性**：3 个需求的代码是否依赖那 5 个需求的代码？
- [ ] **数据库兼容性**：不上线的需求是否有数据库变更？如有，脚本是否已剔除？
- [ ] **接口兼容性**：API 接口变更是否影响已上线的功能？
- [ ] **配置独立性**：3 个需求是否有独立的配置项，不会触发那 5 个需求的逻辑？
- [ ] **回归范围**：重新部署后，是否需要对这 3 个需求做全量回归？
- [ ] **剩余需求状态**：那 5 个需求的代码留在哪个分支？是否已标记为 v1.3.0？

**确认无误后方可执行 cherry-pick 或新建 release 操作！**

---

这份手册现在完整支持你的"选择性投产"场景，并且通过严格的提交规范确保代码历史可追溯。建议将此文档保存为团队 Wiki，并在 Sprint 计划会议中与全体成员对齐规范。
