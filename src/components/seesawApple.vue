<script setup lang="ts">
defineProps<{
  size?: number
}>()
</script>

<template>
  <svg class="apple" :width="size ?? 26" :height="size ?? 26" viewBox="0 0 28 28" aria-hidden="true">
    <path
      d="M14 7.5 C13.8 4.4 15.2 2.6 17.2 2.2"
      fill="none"
      stroke="#5c3d24"
      stroke-width="2.1"
      stroke-linecap="round"
    />
    <path
      d="M15 5.6 C17.6 3.2 22.2 3.8 22.6 6.8 C19.8 8.4 16.8 8.1 15 5.6 Z"
      fill="#6cc267"
      stroke="#3b2a1a"
      stroke-width="1.6"
      stroke-linejoin="round"
    />
    <path
      d="M14 8.2 C10.2 6 4.4 8.4 4.6 14.8 C4.8 21 9.4 25 14 24 C18.6 25 23.2 21 23.4 14.8 C23.6 8.4 17.8 6 14 8.2 Z"
      fill="#ea5b47"
      stroke="#3b2a1a"
      stroke-width="2"
      stroke-linejoin="round"
    />
    <path
      d="M18.6 10.5 C21 13.2 20.8 19.2 16.5 22.2"
      fill="none"
      stroke="#c83e2b"
      stroke-width="2.2"
      stroke-linecap="round"
      opacity="0.55"
    />
    <ellipse cx="9.6" cy="12.8" rx="2.1" ry="3.4" transform="rotate(18 9.6 12.8)" fill="#fff7ec" opacity="0.72" />
  </svg>
</template>
