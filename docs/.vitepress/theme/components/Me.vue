<template>
  <VPTeamMembers size="small" :members="members" />
</template>
<script setup>
import { VPTeamMembers } from "vitepress/theme";

const members = [
  {
    avatar: "/docs/logo.svg",
    name: "Herberth",
    title: "Creator",
    links: [
      { icon: "github", link: "https://github.com/Huangbinghui" },
    ],
  },
];
</script>
