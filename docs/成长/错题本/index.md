---
title: 错题本
description: 一条一文件记录踩过的坑，按根因类型分组，并统计还没掌握的条目
date: '2026-12-12'
categories:
  - 成长
tags:
  - 错题本
---

# 错题本

复利只发生在最后一层：**下次遇到同样的信号，我先做什么**。

所以每条记录都写四层——现象（L1 信号）、弯路（L2 当时的绕法）、根因（L3 Root Cause）、动作（L4 下次先做什么）。
只写到「我懂了」不算写完，能写出一条可验证的动作，这条记录才会开始复利。

- 模板：复制 [_模板.md](./_模板.md) 新建文件，命名为 `YYYY-MM-DD-一句话标题.md`
- 字段：frontmatter 里写 `date / categories / tags`，再加 `root_cause`（根因类型）与 `status`（未掌握 / 已掌握）；`title` 可选，留空就用正文的一级标题

<script setup>
  import MistakeBook from '../../.vitepress/theme/components/MistakeBook.vue';
</script>

<ClientOnly>
  <MistakeBook />
</ClientOnly>
