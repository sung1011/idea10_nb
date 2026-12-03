<script setup lang="ts">
withDefaults(
  defineProps<{
    size?: number
    tone?: 0 | 1 | 2
  }>(),
  { size: 28, tone: 0 },
)

const fills = ['#eb9b38', '#ea6650', '#b75377'] as const
const shades = ['#c9781b', '#c64632', '#913657'] as const
</script>

<template>
  <svg class="bean" :width="size" :height="size" viewBox="0 0 28 28" aria-hidden="true">
    <path
      d="M7 10.5 C4.2 13.8 5 20.5 10.2 22.4 C14.5 24 19.8 23.2 22.4 19.2 C24.8 15.4 23.5 9.2 19.2 7.8 C16.2 6.8 14.8 9.2 12.6 9.2 C10.4 9.2 9.2 7.8 7 10.5 Z"
      :fill="fills[tone]"
      stroke="#3b2a1a"
      stroke-width="2"
      stroke-linejoin="round"
    />
    <path
      d="M11 21.2 C15.2 22.4 19.4 21.2 21.2 17.8"
      fill="none"
      :stroke="shades[tone]"
      stroke-width="2.2"
      stroke-linecap="round"
      opacity="0.55"
    />
    <ellipse cx="9.2" cy="12.2" rx="2.5" ry="1.4" transform="rotate(-24 9.2 12.2)" fill="#fff9ef" opacity="0.7" />
    <circle cx="9.4" cy="16.4" r="1.4" fill="#f7a8a0" opacity="0.65" />
    <circle cx="18.6" cy="16.4" r="1.4" fill="#f7a8a0" opacity="0.65" />
    <circle cx="11.2" cy="14.6" r="1.3" fill="#3b2a1a" />
    <circle cx="16.8" cy="14.6" r="1.3" fill="#3b2a1a" />
    <circle cx="11.6" cy="14.2" r="0.45" fill="#fff" />
    <circle cx="17.2" cy="14.2" r="0.45" fill="#fff" />
    <path
      d="M12.2 17.2 q1.8 1.8 3.6 0"
      fill="none"
      stroke="#3b2a1a"
      stroke-width="1.4"
      stroke-linecap="round"
    />
  </svg>
</template>

<style scoped>
.bean {
  display: block;
  filter: drop-shadow(0 1.5px 1px rgba(59, 42, 26, 0.16));
}
</style>
