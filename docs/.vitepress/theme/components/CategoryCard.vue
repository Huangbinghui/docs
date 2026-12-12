<script setup>
import { computed } from "vue";
import { withBase } from "vitepress";
import CategoryIcon from "./CategoryIcon.vue";

const props = defineProps({
  name: { type: String, required: true },
  link: { type: String, required: true },
  description: { type: String, default: "" },
  icon: { type: String, default: "book" },
  count: { type: Number, default: 0 },
});

const href = computed(() => withBase(props.link));
</script>

<template>
  <a
    :href="href"
    class="group flex h-full items-start gap-4 rounded-xl border border-[var(--vp-c-divider)] bg-[var(--vp-c-bg-soft)] p-5 transition duration-200 hover:-translate-y-0.5 hover:border-[var(--vp-c-brand-1)] hover:shadow-lg"
  >
    <span
      class="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[var(--vp-c-brand-soft)] text-[var(--vp-c-brand-1)]"
    >
      <CategoryIcon :name="icon" />
    </span>
    <span class="min-w-0 flex-1">
      <span class="flex items-center gap-2">
        <span
          class="text-base font-semibold text-[var(--vp-c-text-1)] transition group-hover:text-[var(--vp-c-brand-1)]"
        >
          {{ name }}
        </span>
        <span
          class="rounded-full bg-[var(--vp-c-default-soft)] px-2 py-0.5 text-xs text-[var(--vp-c-text-2)]"
        >
          {{ count }} 篇
        </span>
      </span>
      <span
        class="mt-2 block line-clamp-2 text-sm leading-relaxed text-[var(--vp-c-text-2)]"
      >
        {{ description }}
      </span>
    </span>
  </a>
</template>
