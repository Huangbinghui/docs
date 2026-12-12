<script setup>
import { computed } from "vue";
import { withBase } from "vitepress";
import { data as categoriesData } from "../categories.data.js";

const props = defineProps({
  category: { type: String, required: true },
});

/** 把目录树里的文章按所在子目录收集 */
function collectFiles(node, group, out) {
  for (const file of node.files) {
    out.push({ ...file, group });
  }
  for (const dir of node.dirs) {
    collectFiles(dir, dir.title, out);
  }
}

const groups = computed(() => {
  const category = (Array.isArray(categoriesData) ? categoriesData : []).find(
    (item) => item.key === props.category
  );
  if (!category?.tree) return [];

  const flat = [];
  collectFiles(category.tree, "", flat);

  const buckets = new Map();
  for (const item of flat) {
    const key = item.group || "";
    if (!buckets.has(key)) buckets.set(key, []);
    buckets.get(key).push(item);
  }

  return [...buckets.entries()].map(([key, items]) => ({
    key: key || "文章",
    items,
  }));
});
</script>

<template>
  <div class="category-articles">
    <div v-for="group in groups" :key="group.key" class="category-group">
      <h3 class="category-group-title">{{ group.key }}</h3>
      <ul class="category-list">
        <li v-for="item in group.items" :key="item.path" class="category-item">
          <a :href="withBase(item.url)" class="category-link">{{ item.title }}</a>
          <span v-if="item.description" class="category-desc">
            {{ item.description }}
          </span>
        </li>
      </ul>
    </div>
  </div>
</template>

<style scoped>
.category-group {
  margin-top: 1.5rem;
}

.category-group-title {
  font-size: 1.05rem;
  font-weight: 600;
  border-bottom: 1px solid var(--vp-c-divider);
  padding-bottom: 0.35rem;
}

.category-list {
  margin-top: 0.75rem;
}

.category-item {
  position: relative;
  padding-left: 1rem;
  line-height: 1.9;
}

.category-item::before {
  position: absolute;
  left: 0;
  top: 0.95em;
  width: 0.35rem;
  height: 0.35rem;
  border-radius: 50%;
  background-color: var(--vp-c-brand-1);
  content: "";
}

.category-link {
  font-weight: 500;
}

.category-desc {
  color: var(--vp-c-text-2);
  font-size: 0.9rem;
}
</style>
