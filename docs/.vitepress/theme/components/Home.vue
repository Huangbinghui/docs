<script setup>
import { computed } from "vue";
import { data as articleData } from "../article.data.js";
import { data as categoriesData } from "../categories.data.js";
import Column from "./Column.vue";
import Post from "./Post.vue";
import CategoryCard from "./CategoryCard.vue";

/** 分类元数据：与侧边栏、归档页共用同一份来源（config/categories.js） */
const CATEGORY_META = (Array.isArray(categoriesData) ? categoriesData : []).map(
  (meta) => ({
    name: meta.key,
    link: meta.link,
    icon: meta.icon,
    description: meta.description,
  })
);

const articles = Array.isArray(articleData) ? articleData : [];

/** 时间戳可能是 Date 数字，也可能是 VitePress 序列化后的 ISO 字符串 */
function toTime(value) {
  const time = new Date(value).getTime();
  return Number.isNaN(time) ? 0 : time;
}

const categories = computed(() =>
  CATEGORY_META.map((meta) => ({
    ...meta,
    count: articles.filter((article) => article.category === meta.name).length,
  })),
);

/** 每个分类取最近更新的一篇，保证首页能看到不同方向的内容 */
const latestPosts = computed(() => {
  const picked = [];
  for (const meta of CATEGORY_META) {
    const latest = articles
      .filter((article) => article.category === meta.name)
      .sort((a, b) => toTime(b.mtime ?? b.timestamp) - toTime(a.mtime ?? a.timestamp))[0];
    if (latest) picked.push(latest);
  }
  return picked
    .sort((a, b) => toTime(b.mtime ?? b.timestamp) - toTime(a.mtime ?? a.timestamp))
    .map((article) => ({
      title: article.heading || article.title,
      link: "/" + article.path + ".html",
      category: article.category,
      date: formatDate(toTime(article.mtime ?? article.timestamp)),
      summary: article.summary,
    }));
});

function formatDate(timestamp) {
  const date = new Date(timestamp);
  const pad = (value) => String(value).padStart(2, "0");
  return date.getFullYear() + "-" + pad(date.getMonth() + 1) + "-" + pad(date.getDate());
}
</script>

<template>
  <div class="mx-auto w-full max-w-[1152px] px-6 pb-16 sm:px-12 min-[960px]:px-16">
    <div class="space-y-12 sm:space-y-16">
      <Column
        title="分类速览"
        subtitle="按主题进入笔记库，每个分类都会显示文章数量"
      >
        <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <CategoryCard
            v-for="category in categories"
            :key="category.name"
            v-bind="category"
          />
        </div>
      </Column>

      <Column
        title="最近更新"
        subtitle="每个分类各取最近更新的一篇"
        link="/归档/Archive.html"
        link-text="查看全部文章"
      >
        <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Post v-for="post in latestPosts" :key="post.link" v-bind="post" />
        </div>
      </Column>
    </div>
  </div>
</template>
