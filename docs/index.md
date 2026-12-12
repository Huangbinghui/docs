---
layout: home
markdownStyles: false
hero:
  name: Herberth's Blog
  text: 笔记 & 生活
  tagline: 后端、前端、AI 工具与阅读笔记的长期记录 —— 把踩过的坑，写成能复用的经验。
  image:
    src: /logo.svg
    alt: Herberth's Blog
title: index
categories:
  - index.md
date: '2024-08-16'
---
<script setup>
  import Home from './.vitepress/theme/components/Home.vue';
</script>

<Home/>
<ClientOnly>
  <Confetti />
</ClientOnly>
