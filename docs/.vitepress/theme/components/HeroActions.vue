<script setup>
import { VPButton } from "vitepress/theme";

// VPButton 内部会走 normalizeLink，自动补上 base 与 .html 后缀
const actions = [
  { text: "开始阅读", link: "/后端/", theme: "brand" },
  { text: "看最新笔记", link: "/归档/Archive", theme: "alt" },
];
</script>

<template>
  <div class="mt-6 flex flex-wrap justify-center gap-3 min-[960px]:justify-start">
    <VPButton
      v-for="action in actions"
      :key="action.link"
      tag="a"
      size="medium"
      :theme="action.theme"
      :text="action.text"
      :href="action.link"
    />
  </div>
</template>
