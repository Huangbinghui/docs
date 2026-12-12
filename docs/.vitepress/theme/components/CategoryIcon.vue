<script setup>
defineProps({
  name: { type: String, default: "book" },
});
</script>

<template>
  <svg
    class="h-5 w-5"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="1.6"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
  >
    <template v-if="name === 'server'">
      <rect x="3" y="4" width="18" height="6" rx="2" />
      <rect x="3" y="14" width="18" height="6" rx="2" />
      <path d="M7 7h.01M7 17h.01" />
    </template>
    <template v-else-if="name === 'code'">
      <path d="m9 18-6-6 6-6" />
      <path d="m15 6 6 6-6 6" />
    </template>
    <template v-else-if="name === 'sparkles'">
      <path
        d="M12 3.5 13.4 8a3 3 0 0 0 2.1 2.1L20 11.5 15.5 13A3 3 0 0 0 13.4 15L12 19.5 10.6 15A3 3 0 0 0 8.5 13L4 11.5 8.5 10A3 3 0 0 0 10.6 8Z"
      />
      <path d="M18.5 3v3M20 4.5h-3M6 17v2.5M7.2 18.2H4.8" />
    </template>
    <template v-else-if="name === 'tool'">
      <path d="M4 6h9M17 6h3M4 12h3M11 12h9M4 18h9M17 18h3" />
      <circle cx="15" cy="6" r="2" />
      <circle cx="9" cy="12" r="2" />
      <circle cx="15" cy="18" r="2" />
    </template>
    <template v-else-if="name === 'book'">
      <path d="M12 7v13" />
      <path d="M12 7a3 3 0 0 0-3-3H4v13h5a3 3 0 0 1 3 3" />
      <path d="M12 7a3 3 0 0 1 3-3h5v13h-5a3 3 0 0 0-3 3" />
    </template>
    <template v-else>
      <path d="m3 17 6-6 4 4 8-8" />
      <path d="M15 7h6v6" />
    </template>
  </svg>
</template>
