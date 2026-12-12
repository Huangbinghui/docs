<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useSidebar } from 'vitepress/theme'

// 折叠状态与 head.js 里的内联脚本共用同一个 key，避免刷新时闪烁
const STORAGE_KEY = 'docs:sidebar-collapsed'
const CLASS_NAME = 'vp-sidebar-collapsed'

const { hasSidebar } = useSidebar()

const collapsed = ref(false)

function apply(next: boolean) {
  collapsed.value = next
  document.documentElement.classList.toggle(CLASS_NAME, next)
  try {
    localStorage.setItem(STORAGE_KEY, next ? '1' : '0')
  } catch {
    // localStorage 不可用时忽略，仅本次会话生效
  }
}

function toggle() {
  apply(!collapsed.value)
}

onMounted(() => {
  let stored = '0'
  try {
    stored = localStorage.getItem(STORAGE_KEY) || '0'
  } catch {
    stored = '0'
  }
  apply(stored === '1')
})
</script>

<template>
  <button
    v-if="hasSidebar"
    type="button"
    class="SidebarToggle"
    :class="{ 'is-collapsed': collapsed }"
    :aria-label="collapsed ? '展开侧边栏' : '收起侧边栏'"
    :title="collapsed ? '展开侧边栏' : '收起侧边栏'"
    :aria-pressed="collapsed"
    @click="toggle"
  >
    <svg
      class="SidebarToggle-icon"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
    >
      <path d="M15 6l-6 6 6 6" />
    </svg>
  </button>
</template>

<style scoped>
.SidebarToggle {
  position: fixed;
  z-index: 40;
  top: calc(var(--vp-nav-height) + 12px);
  left: calc(var(--vp-sidebar-width) - 18px);
  display: flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  padding: 0;
  border: 1px solid var(--vp-c-divider);
  border-radius: 10px;
  background-color: var(--vp-c-bg-soft);
  color: var(--vp-c-text-2);
  cursor: pointer;
  transition:
    color 0.25s,
    background-color 0.25s,
    border-color 0.25s,
    left 0.25s,
    opacity 0.2s;
}

.SidebarToggle:hover {
  color: var(--vp-c-brand-1);
  border-color: var(--vp-c-brand-1);
  background-color: var(--vp-c-bg-elv);
}

.SidebarToggle:focus-visible {
  outline: 2px solid var(--vp-c-brand-1);
  outline-offset: 2px;
}

.SidebarToggle-icon {
  width: 18px;
  height: 18px;
  transition: transform 0.25s;
}

.SidebarToggle.is-collapsed .SidebarToggle-icon {
  transform: rotate(180deg);
}

@media (min-width: 1440px) {
  .SidebarToggle {
    left: calc((100vw - var(--vp-layout-max-width)) / 2 + var(--vp-sidebar-width) - 18px);
  }
}

/* 收起后按钮贴到内容左侧 */
:global(html.vp-sidebar-collapsed) .SidebarToggle {
  left: 12px;
}

/* 移动端由 VitePress 自带抽屉菜单负责 */
@media (max-width: 959px) {
  .SidebarToggle {
    display: none;
  }
}
</style>
