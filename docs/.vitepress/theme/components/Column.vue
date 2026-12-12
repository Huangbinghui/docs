<script setup>
import { computed } from "vue";
import { withBase } from "vitepress";

const props = defineProps({
  title: { type: String, required: true },
  subtitle: { type: String, default: "" },
  link: { type: String, default: "" },
  linkText: { type: String, default: "查看全部" },
});

const href = computed(() => (props.link ? withBase(props.link) : ""));
</script>

<template>
  <section>
    <div class="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h2 class="text-xl font-bold tracking-tight sm:text-2xl">{{ title }}</h2>
        <p v-if="subtitle" class="mt-2 text-sm text-[var(--vp-c-text-2)]">
          {{ subtitle }}
        </p>
      </div>
      <a
        v-if="href"
        :href="href"
        class="text-sm font-medium text-[var(--vp-c-brand-1)] transition hover:opacity-75"
      >
        {{ linkText }} →
      </a>
    </div>
    <slot />
  </section>
</template>
