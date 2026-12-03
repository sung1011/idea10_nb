<script setup lang="ts">
import { computed } from 'vue'
import type { AnimalKind, AnimalTint } from '../logic/busRoute'

const props = defineProps<{
  kind: AnimalKind
  tint: AnimalTint
  size?: number
}>()

const palettes: Record<AnimalKind, Record<AnimalTint, { fur: string; accent: string }>> = {
  cat: {
    gold: { fur: '#f4ae66', accent: '#d97f34' },
    coral: { fur: '#f29379', accent: '#cf644a' },
    cream: { fur: '#f9ecd6', accent: '#d6b68d' },
    teal: { fur: '#a8ccd4', accent: '#6d98a3' },
  },
  rabbit: {
    cream: { fur: '#fff6ea', accent: '#f5b8b4' },
    coral: { fur: '#fbd6cf', accent: '#ef958d' },
    gold: { fur: '#fae2b6', accent: '#f0a698' },
    teal: { fur: '#eef5f3', accent: '#f2a7a3' },
  },
  bear: {
    gold: { fur: '#d89b62', accent: '#fff2df' },
    coral: { fur: '#c97e5d', accent: '#ffefe0' },
    cream: { fur: '#ecd2b0', accent: '#fff9ef' },
    teal: { fur: '#b88f6a', accent: '#fff4e4' },
  },
  bird: {
    gold: { fur: '#ffd166', accent: '#f48c36' },
    coral: { fur: '#f48b72', accent: '#ffd166' },
    teal: { fur: '#68c3ba', accent: '#f4a261' },
    cream: { fur: '#fbe8b2', accent: '#f08c42' },
  },
  frog: {
    teal: { fur: '#7dce7a', accent: '#d9f5c8' },
    gold: { fur: '#97d96c', accent: '#e7f9cf' },
    coral: { fur: '#74c686', accent: '#dcf5d4' },
    cream: { fur: '#8fd682', accent: '#e6f8d5' },
  },
}

const color = computed(() => palettes[props.kind]?.[props.tint] ?? { fur: '#f4ae66', accent: '#fff4e4' })
</script>

<template>
  <svg
    class="face"
    :width="props.size ?? 40"
    :height="props.size ?? 40"
    viewBox="0 0 40 40"
    aria-hidden="true"
  >
    <g v-if="kind === 'cat'">
      <path d="M7 18 L5 5 L16 11 Z" :fill="color.fur" stroke="#3b2a1a" stroke-width="2.1" stroke-linejoin="round" />
      <path d="M33 18 L35 5 L24 11 Z" :fill="color.fur" stroke="#3b2a1a" stroke-width="2.1" stroke-linejoin="round" />
      <polygon points="8.5,15 7.2,8 13.5,11.5" fill="#f5a9a4" />
      <polygon points="31.5,15 32.8,8 26.5,11.5" fill="#f5a9a4" />
      <ellipse cx="20" cy="23" rx="14" ry="12.5" :fill="color.fur" stroke="#3b2a1a" stroke-width="2.3" />
      <path d="M17 11.5 v3.2 M20 11 v3.8 M23 11.5 v3.2" :stroke="color.accent" stroke-width="2" stroke-linecap="round" />
      <ellipse cx="20" cy="26" rx="6.2" ry="4.5" fill="#fffaf2" />
      <circle cx="11.2" cy="25.5" r="2.4" fill="#f28b82" opacity="0.55" />
      <circle cx="28.8" cy="25.5" r="2.4" fill="#f28b82" opacity="0.55" />
      <circle cx="14.5" cy="22" r="2.2" fill="#3b2a1a" />
      <circle cx="25.5" cy="22" r="2.2" fill="#3b2a1a" />
      <circle cx="15.1" cy="21.3" r="0.7" fill="#fff" />
      <circle cx="26.1" cy="21.3" r="0.7" fill="#fff" />
      <ellipse cx="20" cy="24.5" rx="1.6" ry="1.1" fill="#e76f51" />
      <path d="M17.2 27 q1.4 2 2.8 0 q1.4 2 2.8 0" fill="none" stroke="#3b2a1a" stroke-width="1.6" stroke-linecap="round" />
    </g>

    <g v-else-if="kind === 'rabbit'">
      <ellipse cx="13.5" cy="9.5" rx="4.2" ry="8.5" transform="rotate(-6 13.5 9.5)" :fill="color.fur" stroke="#3b2a1a" stroke-width="2.1" />
      <ellipse cx="26.5" cy="9.5" rx="4.2" ry="8.5" transform="rotate(6 26.5 9.5)" :fill="color.fur" stroke="#3b2a1a" stroke-width="2.1" />
      <ellipse cx="13.5" cy="10" rx="2" ry="5.2" transform="rotate(-6 13.5 10)" :fill="color.accent" />
      <ellipse cx="26.5" cy="10" rx="2" ry="5.2" transform="rotate(6 26.5 10)" :fill="color.accent" />
      <ellipse cx="20" cy="25" rx="13" ry="11.5" :fill="color.fur" stroke="#3b2a1a" stroke-width="2.3" />
      <circle cx="11.8" cy="26.8" r="2.5" fill="#f28b82" opacity="0.55" />
      <circle cx="28.2" cy="26.8" r="2.5" fill="#f28b82" opacity="0.55" />
      <circle cx="15.2" cy="23.5" r="2.1" fill="#3b2a1a" />
      <circle cx="24.8" cy="23.5" r="2.1" fill="#3b2a1a" />
      <circle cx="15.8" cy="22.8" r="0.7" fill="#fff" />
      <circle cx="25.4" cy="22.8" r="0.7" fill="#fff" />
      <ellipse cx="20" cy="26" rx="1.9" ry="1.3" fill="#e76f51" />
      <path d="M17.5 28.4 q2.5 2.2 5 0" fill="none" stroke="#3b2a1a" stroke-width="1.6" stroke-linecap="round" />
    </g>

    <g v-else-if="kind === 'bear'">
      <circle cx="9.5" cy="12" r="5.6" :fill="color.fur" stroke="#3b2a1a" stroke-width="2.1" />
      <circle cx="30.5" cy="12" r="5.6" :fill="color.fur" stroke="#3b2a1a" stroke-width="2.1" />
      <circle cx="9.5" cy="12" r="2.7" :fill="color.accent" />
      <circle cx="30.5" cy="12" r="2.7" :fill="color.accent" />
      <ellipse cx="20" cy="23" rx="13.8" ry="12.5" :fill="color.fur" stroke="#3b2a1a" stroke-width="2.3" />
      <ellipse cx="20" cy="26.5" rx="5.6" ry="4.4" :fill="color.accent" stroke="#3b2a1a" stroke-width="1.5" />
      <circle cx="11.2" cy="25" r="2.3" fill="#f28b82" opacity="0.5" />
      <circle cx="28.8" cy="25" r="2.3" fill="#f28b82" opacity="0.5" />
      <circle cx="14.6" cy="21" r="2.1" fill="#3b2a1a" />
      <circle cx="25.4" cy="21" r="2.1" fill="#3b2a1a" />
      <circle cx="15.2" cy="20.3" r="0.7" fill="#fff" />
      <circle cx="26" cy="20.3" r="0.7" fill="#fff" />
      <ellipse cx="20" cy="25.2" rx="2.2" ry="1.5" fill="#3b2a1a" />
      <path d="M17.8 28 q2.2 2 4.4 0" fill="none" stroke="#3b2a1a" stroke-width="1.5" stroke-linecap="round" />
    </g>

    <g v-else-if="kind === 'bird'">
      <path d="M18 9 q2 -5 5 -2 q2 -3 3 2" fill="none" stroke="#3b2a1a" stroke-width="2" stroke-linecap="round" />
      <ellipse cx="20" cy="23" rx="13.2" ry="11.8" :fill="color.fur" stroke="#3b2a1a" stroke-width="2.3" />
      <ellipse cx="20" cy="27.5" rx="8" ry="5.5" fill="#fff8eb" opacity="0.75" />
      <circle cx="12.5" cy="24.8" r="2.3" fill="#f28b82" opacity="0.5" />
      <circle cx="27.5" cy="24.8" r="2.3" fill="#f28b82" opacity="0.5" />
      <circle cx="14.8" cy="21" r="2.1" fill="#3b2a1a" />
      <circle cx="25.2" cy="21" r="2.1" fill="#3b2a1a" />
      <circle cx="15.4" cy="20.3" r="0.7" fill="#fff" />
      <circle cx="25.8" cy="20.3" r="0.7" fill="#fff" />
      <polygon points="20,21.5 23.6,24.5 20,27.2 16.4,24.5" :fill="color.accent" stroke="#3b2a1a" stroke-width="1.6" stroke-linejoin="round" />
    </g>

    <g v-else>
      <circle cx="12.5" cy="12.5" r="5.5" :fill="color.fur" stroke="#3b2a1a" stroke-width="2.1" />
      <circle cx="27.5" cy="12.5" r="5.5" :fill="color.fur" stroke="#3b2a1a" stroke-width="2.1" />
      <ellipse cx="20" cy="24.5" rx="13.8" ry="11" :fill="color.fur" stroke="#3b2a1a" stroke-width="2.3" />
      <ellipse cx="20" cy="28" rx="9" ry="5.5" :fill="color.accent" />
      <circle cx="12.5" cy="12.5" r="3" fill="#fffdf8" stroke="#3b2a1a" stroke-width="1.4" />
      <circle cx="27.5" cy="12.5" r="3" fill="#fffdf8" stroke="#3b2a1a" stroke-width="1.4" />
      <circle cx="12.5" cy="12.5" r="1.5" fill="#3b2a1a" />
      <circle cx="27.5" cy="12.5" r="1.5" fill="#3b2a1a" />
      <circle cx="11.5" cy="25.5" r="2.2" fill="#f28b82" opacity="0.5" />
      <circle cx="28.5" cy="25.5" r="2.2" fill="#f28b82" opacity="0.5" />
      <path d="M15.2 26.2 q4.8 3.8 9.6 0" fill="none" stroke="#3b2a1a" stroke-width="1.8" stroke-linecap="round" />
    </g>
  </svg>
</template>
