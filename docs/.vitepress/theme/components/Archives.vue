<template>
  <div class="archive">
    <!-- 顶部标题与统计 -->
    <header class="archive-header">
      <div class="archive-heading">
        <img class="archive-logo" :src="archiveLogo" alt="归档" />
        <div class="archive-heading-text">
          <h1 class="archive-title">{{ pageTitle }}</h1>
          <p class="archive-desc">{{ pageDesc }}</p>
        </div>
      </div>
      <dl class="archive-stats">
        <div class="stat">
          <dt>文章</dt>
          <dd>{{ filteredArticles.length }}</dd>
        </div>
        <div class="stat">
          <dt>分类</dt>
          <dd>{{ categoryStats.length }}</dd>
        </div>
        <div class="stat">
          <dt>年份</dt>
          <dd>{{ yearStats.length }}</dd>
        </div>
      </dl>
    </header>

    <!-- 分类快捷筛选 -->
    <nav class="archive-categories">
      <button
        class="cat-chip"
        :class="{ active: !filter.category }"
        @click="setFilter({ category: '' })"
      >
        <span class="cat-chip-name">全部分类</span>
        <span class="cat-chip-count">{{ allArticles.length }}</span>
      </button>
      <button
        v-for="item in categoryStats"
        :key="item.key"
        class="cat-chip"
        :class="{ active: filter.category === item.key }"
        @click="setFilter({ category: item.key })"
      >
        <CategoryIcon :name="item.icon" class="cat-chip-icon" />
        <span class="cat-chip-name">{{ item.key }}</span>
        <span class="cat-chip-count">{{ item.count }}</span>
      </button>
    </nav>

    <!-- 主体：左侧时间轴 + 右侧导航 -->
    <div class="archive-body">
      <main class="timeline">
        <section v-for="group in groupedYears" :key="group.year" class="year-block">
          <header class="year-head">
            <button
              class="year-title"
              :class="{ active: filter.year === String(group.year) }"
              @click="toggleYear(group.year)"
            >
              <img
                class="year-zodiac"
                :src="zodiacSrc(group.year)"
                :alt="group.year + ' 年生肖：' + getChineseZodiacAlias(group.year)"
              />
              <span class="year-number">{{ group.year }}</span>
              <span class="year-zodiac-text">{{ getChineseZodiacAlias(group.year) }}</span>
            </button>
            <span class="year-count">{{ group.articles.length }} 篇</span>
          </header>

          <div v-for="month in group.months" :key="month.month" class="month-block">
            <div class="month-label">
              <span class="month-dot" aria-hidden="true"></span>
              {{ month.month }} 月
            </div>
            <ul class="entry-list">
              <li v-for="article in month.articles" :key="article.path" class="entry">
                <span class="entry-icon">
                  <CategoryIcon :name="categoryIcon(article)" />
                </span>
                <div class="entry-main">
                  <a class="entry-title" :href="articleLink(article)">
                    {{ article.heading || article.title }}
                  </a>
                  <p v-if="article.summary" class="entry-summary">{{ article.summary }}</p>
                </div>
                <div class="entry-meta">
                  <time class="entry-date" :datetime="formatDate(article.timestamp)">
                    {{ formatDate(article.timestamp) }}
                  </time>
                  <button class="entry-category" @click="setFilter({ category: categoryName(article) })">
                    {{ categoryName(article) }}
                  </button>
                </div>
              </li>
            </ul>
          </div>
        </section>

        <p v-if="!filteredArticles.length" class="archive-empty">没有符合条件的文章</p>
      </main>

      <aside class="archive-side">
        <div class="side-card">
          <h3 class="side-title">按年份</h3>
          <ul class="side-list">
            <li v-for="item in yearStats" :key="item.year">
              <button
                class="side-link"
                :class="{ active: filter.year === String(item.year) }"
                @click="toggleYear(item.year)"
              >
                <span>{{ item.year }} 年</span>
                <span class="side-count">{{ item.count }}</span>
              </button>
            </li>
          </ul>
        </div>

        <div class="side-card">
          <h3 class="side-title">按分类</h3>
          <ul class="side-list">
            <li v-for="item in categoryStats" :key="item.key">
              <button
                class="side-link"
                :class="{ active: filter.category === item.key }"
                @click="setFilter({ category: item.key })"
              >
                <span class="side-link-label">
                  <CategoryIcon :name="item.icon" class="side-icon" />
                  {{ item.key }}
                </span>
                <span class="side-count">{{ item.count }}</span>
              </button>
            </li>
          </ul>
        </div>

        <button v-if="filter.category || filter.year" class="side-reset" @click="resetFilter">
          清除筛选
        </button>
      </aside>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { computed, onBeforeUnmount, onMounted, reactive } from "vue";
import { withBase } from "vitepress";
import { data as articleData } from "../article.data.js";
import { data as categoriesData } from "../categories.data.js";
import CategoryIcon from "./CategoryIcon.vue";
import { zodiacSrc, getChineseZodiacAlias } from "../utils/utils";

/** 时间戳可能是数字，也可能是被序列化后的 ISO 字符串 */
function toTime(value: unknown) {
  const time = new Date(value as string).getTime();
  return Number.isNaN(time) ? 0 : time;
}

/** 文章详情地址 */
function articleLink(article: any) {
  return withBase("/" + article.path + ".html");
}

/** 文章分类：优先用 frontmatter 里的分类，否则用所在目录 */
function categoryName(article: any) {
  return article.categories?.[0] ?? article.category ?? "";
}

/** 分类图标：与首页、侧边栏共用同一份分类元数据 */
function categoryIcon(article: any) {
  const key = categoryName(article);
  const category = (Array.isArray(categoriesData) ? categoriesData : []).find(
    (item: any) => item.key === key
  );
  return category?.icon || "book";
}

/** 日期格式化 */
function formatDate(value: unknown) {
  const date = new Date(toTime(value));
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/* ---------------- 筛选状态与地址栏同步 ---------------- */

const filter = reactive({ category: "", year: "" });

function readUrl() {
  const params = new URLSearchParams(window.location.search);
  filter.category = params.get("category") || "";
  filter.year = params.get("year") || "";
}

function syncUrl() {
  const params = new URLSearchParams();
  if (filter.category) params.set("category", filter.category);
  if (filter.year) params.set("year", filter.year);
  const query = params.toString();
  const url = window.location.pathname + (query ? "?" + query : "");
  window.history.replaceState(window.history.state, "", url);
}

function setFilter(patch: { category?: string; year?: string }) {
  Object.assign(filter, patch);
  syncUrl();
}

function toggleYear(year: number) {
  setFilter({ year: filter.year === String(year) ? "" : String(year) });
}

function resetFilter() {
  setFilter({ category: "", year: "" });
}

onMounted(() => {
  readUrl();
  window.addEventListener("popstate", readUrl);
});

onBeforeUnmount(() => {
  window.removeEventListener("popstate", readUrl);
});

/* ---------------- 数据派生 ---------------- */

const archiveLogo = withBase("/archive.svg");

const allArticles = computed(() =>
  [...(articleData as any[])].sort((a: any, b: any) => toTime(b.timestamp) - toTime(a.timestamp))
);

const filteredArticles = computed(() =>
  allArticles.value.filter((article: any) => {
    if (filter.category && categoryName(article) !== filter.category) return false;
    if (filter.year) {
      const year = new Date(toTime(article.timestamp)).getFullYear();
      if (String(year) !== filter.year) return false;
    }
    return true;
  })
);

/** 按年 → 月分组 */
const groupedYears = computed(() => {
  const years = new Map<number, Map<number, any[]>>();
  for (const article of filteredArticles.value) {
    const date = new Date(toTime(article.timestamp));
    const year = date.getFullYear();
    const month = date.getMonth() + 1;
    if (!years.has(year)) years.set(year, new Map());
    const months = years.get(year)!;
    if (!months.has(month)) months.set(month, []);
    months.get(month)!.push(article);
  }
  return [...years.entries()]
    .sort((a, b) => b[0] - a[0])
    .map(([year, months]) => {
      const list = [...months.entries()]
        .sort((a, b) => b[0] - a[0])
        .map(([month, articles]) => ({ month, articles }));
      return {
        year,
        months: list,
        articles: list.flatMap((item) => item.articles),
      };
    });
});

/** 年份统计（基于全部文章，不受筛选影响） */
const yearStats = computed(() => {
  const counts = new Map<number, number>();
  for (const article of allArticles.value) {
    const year = new Date(toTime(article.timestamp)).getFullYear();
    counts.set(year, (counts.get(year) || 0) + 1);
  }
  return [...counts.entries()]
    .sort((a, b) => b[0] - a[0])
    .map(([year, count]) => ({ year, count }));
});

/** 分类统计（基于全部文章，不受筛选影响） */
const categoryStats = computed(() => {
  const counts = new Map<string, number>();
  for (const article of allArticles.value) {
    const key = categoryName(article);
    counts.set(key, (counts.get(key) || 0) + 1);
  }
  const meta = Array.isArray(categoriesData) ? (categoriesData as any[]) : [];
  return [...counts.entries()]
    .map(([key, count]) => ({
      key,
      count,
      icon: meta.find((item: any) => item.key === key)?.icon || "book",
    }))
    .sort((a, b) => b.count - a.count);
});

const pageTitle = computed(() => {
  if (filter.category) return filter.category + " · 归档";
  if (filter.year) return filter.year + " 年 · 归档";
  return "归档";
});

const pageDesc = computed(() => {
  if (filter.category || filter.year) {
    return `筛选出 ${filteredArticles.value.length} 篇 / 共 ${allArticles.value.length} 篇`;
  }
  return `共 ${allArticles.value.length} 篇笔记，按写作时间倒序`;
});
</script>

<style scoped>
.archive {
  max-width: 1200px;
  margin: 0 auto;
  padding: 40px 24px 96px;
  color: var(--vp-c-text-1);
  word-break: normal;
}

/* ---------- 顶部 ---------- */

.archive-header {
  display: flex;
  flex-wrap: wrap;
  gap: 24px;
  align-items: flex-end;
  justify-content: space-between;
  padding-bottom: 22px;
  border-bottom: 1px solid var(--vp-c-divider);
}

.archive-heading {
  display: flex;
  align-items: center;
  gap: 14px;
}

.archive-logo {
  width: 30px;
  height: 30px;
  fill: var(--vp-c-brand-1);
}

.archive-title {
  margin: 0;
  font-size: 28px;
  font-weight: 700;
  line-height: 1.2;
  letter-spacing: 0.5px;
}

.archive-desc {
  margin: 6px 0 0;
  font-size: 14px;
  color: var(--vp-c-text-2);
}

.archive-stats {
  display: flex;
  gap: 30px;
  margin: 0;
}

.archive-stats .stat dt {
  font-size: 12px;
  color: var(--vp-c-text-3);
}

.archive-stats .stat dd {
  margin: 4px 0 0;
  font-size: 22px;
  font-weight: 600;
  line-height: 1;
  font-variant-numeric: tabular-nums;
}

/* ---------- 分类筛选 ---------- */

.archive-categories {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  padding: 22px 0 4px;
}

.cat-chip {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 6px 13px;
  border-radius: 999px;
  border: 1px solid var(--vp-c-divider);
  background: var(--vp-c-bg-soft);
  color: var(--vp-c-text-2);
  font-size: 13px;
  line-height: 1.4;
  cursor: pointer;
  transition: color 0.2s, border-color 0.2s, background-color 0.2s;
}

.cat-chip:hover {
  border-color: var(--vp-c-brand-1);
  color: var(--vp-c-text-1);
}

.cat-chip.active {
  background: var(--vp-c-brand-1);
  border-color: var(--vp-c-brand-1);
  color: var(--vp-c-white);
}

.cat-chip-icon {
  width: 15px;
  height: 15px;
}

.cat-chip-count {
  font-size: 11px;
  padding: 0 6px;
  border-radius: 999px;
  background: var(--vp-c-default-soft);
  color: var(--vp-c-text-3);
  font-variant-numeric: tabular-nums;
}

.cat-chip.active .cat-chip-count {
  background: rgba(255, 255, 255, 0.22);
  color: var(--vp-c-white);
}

/* ---------- 主体布局 ---------- */

.archive-body {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 240px;
  gap: 40px;
  align-items: start;
  margin-top: 26px;
}

/* ---------- 时间轴 ---------- */

.timeline {
  min-width: 0;
}

.year-block {
  padding-bottom: 14px;
}

.year-head {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 8px 0 12px;
  margin-bottom: 10px;
  border-bottom: 1px dashed var(--vp-c-divider);
}

.year-title {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  padding: 0;
  border: none;
  background: none;
  color: var(--vp-c-text-1);
  font-size: 24px;
  font-weight: 700;
  cursor: pointer;
  transition: color 0.2s;
}

.year-title:hover,
.year-title.active {
  color: var(--vp-c-brand-1);
}

.year-zodiac {
  width: 26px;
  height: 26px;
}

.year-zodiac-text {
  font-size: 13px;
  font-weight: 400;
  color: var(--vp-c-text-3);
}

.year-count {
  margin-left: auto;
  font-size: 13px;
  color: var(--vp-c-text-3);
  font-variant-numeric: tabular-nums;
}

.month-block {
  display: grid;
  grid-template-columns: 78px minmax(0, 1fr);
  gap: 18px;
  padding-bottom: 16px;
}

.month-label {
  position: relative;
  font-size: 13px;
  color: var(--vp-c-text-2);
  padding-top: 13px;
  padding-left: 14px;
}

.month-dot {
  position: absolute;
  left: 0;
  top: 19px;
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--vp-c-brand-1);
  opacity: 0.6;
}

.entry-list {
  list-style: none;
  margin: 0;
  padding: 0;
}

.entry {
  display: grid;
  grid-template-columns: 30px minmax(0, 1fr) auto;
  gap: 12px;
  align-items: start;
  padding: 10px 12px;
  border: 1px solid transparent;
  border-radius: 10px;
  transition: background-color 0.2s, border-color 0.2s;
}

.entry:hover {
  background: var(--vp-c-bg-soft);
  border-color: var(--vp-c-divider);
}

.entry-icon {
  display: grid;
  place-items: center;
  width: 30px;
  height: 30px;
  border-radius: 8px;
  background: var(--vp-c-default-soft);
  color: var(--vp-c-brand-1);
}

.entry-icon :deep(svg) {
  width: 16px;
  height: 16px;
}

.entry-main {
  min-width: 0;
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

.entry-summary {
  margin: 4px 0 0;
  font-size: 13px;
  line-height: 1.65;
  color: var(--vp-c-text-2);
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.entry-meta {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 6px;
  padding-top: 2px;
}

.entry-date {
  font-size: 12px;
  color: var(--vp-c-text-3);
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}

.entry-category {
  padding: 2px 10px;
  border: none;
  border-radius: 999px;
  background: var(--vp-c-default-soft);
  color: var(--vp-c-text-2);
  font-size: 12px;
  cursor: pointer;
  transition: color 0.2s;
}

.entry-category:hover {
  color: var(--vp-c-brand-1);
}

.archive-empty {
  padding: 40px 0;
  text-align: center;
  color: var(--vp-c-text-3);
}

/* ---------- 右侧导航 ---------- */

.archive-side {
  position: sticky;
  top: 84px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.side-card {
  border: 1px solid var(--vp-c-divider);
  border-radius: 12px;
  padding: 14px 14px 12px;
  background: var(--vp-c-bg-soft);
}

.side-title {
  margin: 0 0 8px;
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.6px;
  color: var(--vp-c-text-3);
}

.side-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 1px;
  max-height: 260px;
  overflow-y: auto;
}

.side-link {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 5px 8px;
  border: none;
  border-radius: 8px;
  background: none;
  color: var(--vp-c-text-2);
  font-size: 13px;
  text-align: left;
  cursor: pointer;
  transition: background-color 0.2s, color 0.2s;
}

.side-link:hover {
  background: var(--vp-c-default-soft);
  color: var(--vp-c-text-1);
}

.side-link.active {
  background: var(--vp-c-brand-soft);
  color: var(--vp-c-brand-1);
  font-weight: 600;
}

.side-link-label {
  display: inline-flex;
  align-items: center;
  gap: 7px;
}

.side-icon {
  width: 14px;
  height: 14px;
}

.side-count {
  font-size: 11px;
  color: var(--vp-c-text-3);
  font-variant-numeric: tabular-nums;
}

.side-reset {
  padding: 7px 12px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 10px;
  background: none;
  color: var(--vp-c-text-2);
  font-size: 13px;
  cursor: pointer;
  transition: color 0.2s, border-color 0.2s;
}

.side-reset:hover {
  color: var(--vp-c-brand-1);
  border-color: var(--vp-c-brand-1);
}

/* ---------- 响应式 ---------- */

@media (max-width: 960px) {
  .archive-body {
    grid-template-columns: minmax(0, 1fr);
  }

  .archive-side {
    position: static;
    flex-direction: row;
    flex-wrap: wrap;
  }

  .side-card {
    flex: 1 1 220px;
  }

  .side-list {
    max-height: none;
  }
}

@media (max-width: 640px) {
  .archive {
    padding: 28px 16px 72px;
  }

  .archive-title {
    font-size: 24px;
  }

  .month-block {
    grid-template-columns: minmax(0, 1fr);
    gap: 4px;
  }

  .month-label {
    padding-top: 4px;
    padding-left: 0;
  }

  .month-dot {
    display: none;
  }

  .entry {
    grid-template-columns: 26px minmax(0, 1fr);
  }

  .entry-icon {
    width: 26px;
    height: 26px;
  }

  .entry-meta {
    grid-column: 2;
    flex-direction: row;
    align-items: center;
    gap: 10px;
  }
}
</style>
