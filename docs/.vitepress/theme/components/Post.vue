<script setup>
import { computed } from "vue";
import { withBase } from "vitepress";

const props = defineProps({
  title: { type: String, required: true },
  link: { type: String, required: true },
  category: { type: String, default: "" },
  date: { type: String, default: "" },
  summary: { type: String, default: "" },
});

const href = computed(() => withBase(props.link));
</script>

<template>
  <a
    :href="href"
    class="group flex h-full flex-col rounded-xl border border-[var(--vp-c-divider)] bg-[var(--vp-c-bg-soft)] p-5 transition duration-200 hover:-translate-y-0.5 hover:border-[var(--vp-c-brand-1)] hover:shadow-lg"
  >
    <div class="flex items-center gap-2 text-xs">
      <span
        v-if="category"
        class="rounded-full bg-[var(--vp-c-brand-soft)] px-2 py-0.5 font-medium text-[var(--vp-c-brand-1)]"
      >
        {{ category }}
      </span>
      <time v-if="date" class="text-[var(--vp-c-text-2)]">{{ date }}</time>
    </div>

    <h3
      class="mt-3 line-clamp-2 text-base font-semibold leading-snug text-[var(--vp-c-text-1)] transition group-hover:text-[var(--vp-c-brand-1)]"
    >
      {{ title }}
    </h3>

    <p
      v-if="summary"
      class="mt-2 line-clamp-2 text-sm leading-relaxed text-[var(--vp-c-text-2)]"
    >
      {{ summary }}
    </p>

    <span
      class="mt-auto pt-4 text-sm font-medium text-[var(--vp-c-text-2)] transition group-hover:text-[var(--vp-c-brand-1)]"
    >
      阅读全文 →
    </span>
  </a>
</template>
