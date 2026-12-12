<template>
  <div class="mistakes">
    <!-- 统计 -->
    <div class="mistake-stats">
      <div class="stat">
        <span class="stat-value">{{ entries.length }}</span>
        <span class="stat-label">全部条目</span>
      </div>
      <div class="stat accent">
        <span class="stat-value">{{ unmasteredCount }}</span>
        <span class="stat-label">未掌握</span>
      </div>
      <div class="stat">
        <span class="stat-value">{{ masteredCount }}</span>
        <span class="stat-label">已掌握</span>
      </div>
      <div class="stat">
        <span class="stat-value">{{ causes.length }}</span>
        <span class="stat-label">根因类型</span>
      </div>
    </div>

    <!-- 状态筛选 -->
    <div class="mistake-filters">
      <button
        class="filter-chip"
        :class="{ active: statusFilter === '' }"
        @click="setStatus('')"
      >
        全部状态
      </button>
      <button
        class="filter-chip"
        :class="{ active: statusFilter === '未掌握' }"
        @click="setStatus('未掌握')"
      >
        未掌握 · {{ unmasteredCount }}
      </button>
      <button
        class="filter-chip"
        :class="{ active: statusFilter === '已掌握' }"
        @click="setStatus('已掌握')"
      >
        已掌握 · {{ masteredCount }}
      </button>
    </div>

    <!-- 根因筛选 -->
    <div class="mistake-filters">
      <button
        class="filter-chip"
        :class="{ active: causeFilter === '' }"
        @click="setCause('')"
      >
        全部根因
      </button>
      <button
        v-for="cause in causes"
        :key="cause.name"
        class="filter-chip"
        :class="{ active: causeFilter === cause.name }"
        @click="setCause(cause.name)"
      >
        {{ cause.name }}
        <span class="chip-count">{{ cause.unmastered }}</span>
      </button>
    </div>

    <!-- 按根因类型分组 -->
    <section v-for="group in groups" :key="group.name" class="cause-group">
      <header class="cause-head">
        <h2 class="cause-name">{{ group.name }}</h2>
        <span class="cause-count">{{ group.entries.length }} 条</span>
        <span v-if="group.unmastered" class="cause-unmastered">
          未掌握 {{ group.unmastered }}
        </span>
      </header>

      <ul class="cause-list">
        <li v-for="entry in group.entries" :key="entry.link" class="mistake-entry">
          <div class="entry-top">
            <a class="entry-title" :href="entryLink(entry.link)">{{ entry.title }}</a>
            <span class="entry-status" :class="{ done: entry.status === '已掌握' }">
              {{ entry.status }}
            </span>
          </div>
          <p v-if="entry.description" class="entry-desc">{{ entry.description }}</p>
          <div class="entry-foot">
            <time v-if="entry.date" class="entry-date">{{ entry.date }}</time>
            <span v-for="tag in entry.tags" :key="tag" class="entry-tag">{{ tag }}</span>
          </div>
        </li>
      </ul>
    </section>

    <p v-if="!groups.length" class="mistake-empty">
      还没有条目。用 <code>_模板.md</code> 复制一份，一条一文件地记。
    </p>
  </div>
</template>

<script lang="ts" setup>
import { computed, onBeforeUnmount, onMounted, reactive } from "vue";
import { withBase } from "vitepress";
import { data as mistakesData } from "../mistakes.data.js";

const entries = Array.isArray(mistakesData) ? (mistakesData as any[]) : [];

const statusFilter = reactive({ value: "" });
const causeFilter = reactive({ value: "" });

function readUrl() {
  const params = new URLSearchParams(window.location.search);
  statusFilter.value = params.get("status") || "";
  causeFilter.value = params.get("cause") || "";
}

function syncUrl() {
  const params = new URLSearchParams();
  if (statusFilter.value) params.set("status", statusFilter.value);
  if (causeFilter.value) params.set("cause", causeFilter.value);
  const query = params.toString();
  window.history.replaceState(
    window.history.state,
    "",
    window.location.pathname + (query ? "?" + query : "")
  );
}

function setStatus(value: string) {
  statusFilter.value = value;
  syncUrl();
}

function setCause(value: string) {
  causeFilter.value = causeFilter.value === value ? "" : value;
  syncUrl();
}

onMounted(() => {
  readUrl();
  window.addEventListener("popstate", readUrl);
});

onBeforeUnmount(() => {
  window.removeEventListener("popstate", readUrl);
});

const filtered = computed(() =>
  entries.filter((entry) => {
    if (statusFilter.value && entry.status !== statusFilter.value) return false;
    if (causeFilter.value && entry.rootCause !== causeFilter.value) return false;
    return true;
  })
);

const unmasteredCount = computed(
  () => entries.filter((entry) => entry.status !== "已掌握").length
);

const masteredCount = computed(
  () => entries.filter((entry) => entry.status === "已掌握").length
);

/** 根因类型及其未掌握数量 */
const causes = computed(() => {
  const groups = new Map<string, { name: string; unmastered: number }>();
  for (const entry of entries) {
    if (!groups.has(entry.rootCause)) {
      groups.set(entry.rootCause, { name: entry.rootCause, unmastered: 0 });
    }
    if (entry.status !== "已掌握") groups.get(entry.rootCause)!.unmastered += 1;
  }
  return [...groups.values()].sort((a, b) => b.unmastered - a.unmastered);
});

/** 按根因类型分组，组内按日期倒序 */
const groups = computed(() => {
  const map = new Map<string, any[]>();
  for (const entry of filtered.value) {
    if (!map.has(entry.rootCause)) map.set(entry.rootCause, []);
    map.get(entry.rootCause)!.push(entry);
  }
  return [...map.entries()]
    .map(([name, list]) => ({
      name,
      entries: list,
      unmastered: list.filter((entry) => entry.status !== "已掌握").length,
    }))
    .sort((a, b) => b.unmastered - a.unmastered || a.name.localeCompare(b.name, "zh-Hans-CN"));
});

/** 条目链接补上站点 base */
function entryLink(link: string) {
  return withBase(link);
}
</script>

<style scoped>
.mistakes {
  margin-top: 8px;
}

/* ---------- 统计 ---------- */

.mistake-stats {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
  gap: 12px;
  margin-bottom: 20px;
}

.mistake-stats .stat {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 14px 16px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 12px;
  background: var(--vp-c-bg-soft);
}

.mistake-stats .stat.accent {
  border-color: var(--vp-c-brand-1);
}

.stat-value {
  font-size: 24px;
  font-weight: 700;
  line-height: 1;
  font-variant-numeric: tabular-nums;
}

.mistake-stats .stat.accent .stat-value {
  color: var(--vp-c-brand-1);
}

.stat-label {
  font-size: 12px;
  color: var(--vp-c-text-3);
}

/* ---------- 筛选 ---------- */

.mistake-filters {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 10px;
}

.filter-chip {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 12px;
  border-radius: 999px;
  border: 1px solid var(--vp-c-divider);
  background: var(--vp-c-bg-soft);
  color: var(--vp-c-text-2);
  font-size: 13px;
  line-height: 1.5;
  cursor: pointer;
  transition: color 0.2s, border-color 0.2s, background-color 0.2s;
}

.filter-chip:hover {
  border-color: var(--vp-c-brand-1);
  color: var(--vp-c-text-1);
}

.filter-chip.active {
  background: var(--vp-c-brand-1);
  border-color: var(--vp-c-brand-1);
  color: var(--vp-c-white);
}

.chip-count {
  font-size: 11px;
  padding: 0 6px;
  border-radius: 999px;
  background: var(--vp-c-default-soft);
  color: var(--vp-c-text-3);
  font-variant-numeric: tabular-nums;
}

.filter-chip.active .chip-count {
  background: rgba(255, 255, 255, 0.22);
  color: var(--vp-c-white);
}

/* ---------- 分组 ---------- */

.cause-group {
  margin-top: 28px;
}

.cause-head {
  display: flex;
  align-items: center;
  gap: 10px;
  padding-bottom: 8px;
  margin-bottom: 12px;
  border-bottom: 1px dashed var(--vp-c-divider);
}

.cause-name {
  margin: 0;
  font-size: 18px;
  font-weight: 700;
  border: none;
  padding: 0;
}

.cause-count {
  font-size: 12px;
  color: var(--vp-c-text-3);
}

.cause-unmastered {
  margin-left: auto;
  font-size: 12px;
  color: var(--vp-c-brand-1);
  background: var(--vp-c-brand-soft);
  padding: 2px 10px;
  border-radius: 999px;
}

.cause-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.mistake-entry {
  padding: 14px 16px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 12px;
  background: var(--vp-c-bg-soft);
  transition: border-color 0.2s;
}

.mistake-entry:hover {
  border-color: var(--vp-c-brand-1);
}

.entry-top {
  display: flex;
  align-items: center;
  gap: 10px;
}

.entry-title {
  font-size: 15px;
  font-weight: 600;
  color: var(--vp-c-text-1);
  text-decoration: none;
}

.entry-title:hover {
  color: var(--vp-c-brand-1);
}

.entry-status {
  margin-left: auto;
  font-size: 12px;
  padding: 2px 10px;
  border-radius: 999px;
  background: var(--vp-c-default-soft);
  color: var(--vp-c-text-2);
  white-space: nowrap;
}

.entry-status.done {
  background: var(--vp-c-brand-soft);
  color: var(--vp-c-brand-1);
}

.entry-desc {
  margin: 8px 0 0;
  font-size: 13px;
  line-height: 1.7;
  color: var(--vp-c-text-2);
}

.entry-foot {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  margin-top: 10px;
}

.entry-date {
  font-size: 12px;
  color: var(--vp-c-text-3);
  font-variant-numeric: tabular-nums;
}

.entry-tag {
  font-size: 12px;
  padding: 1px 8px;
  border-radius: 999px;
  background: var(--vp-c-default-soft);
  color: var(--vp-c-text-3);
}

.mistake-empty {
  margin-top: 24px;
  padding: 24px;
  text-align: center;
  color: var(--vp-c-text-3);
  border: 1px dashed var(--vp-c-divider);
  border-radius: 12px;
}
</style>
