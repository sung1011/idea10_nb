<script setup lang="ts">
import stickerCard from '../components/stickerCard.vue'

defineProps<{
  stickerId: string
}>()

const emit = defineEmits<{
  again: []
}>()
</script>

<template>
  <section class="complete">
    <sticker-card :sticker-id="stickerId" />
    <button type="button" class="again" aria-label="再玩一局" data-again @click="emit('again')">
      <svg viewBox="0 0 84 84" aria-hidden="true">
        <circle cx="42" cy="45" r="35" fill="#185e55" />
        <circle cx="42" cy="41" r="35" fill="#35b2a2" stroke="#3b2a1a" stroke-width="3.2" />
        <path d="M20 22 A28 28 0 0 1 64 22" fill="none" stroke="#85e3d7" stroke-width="3.2" stroke-linecap="round" opacity="0.7" />
        <path
          d="M55 42 A14 14 0 1 1 46 28"
          fill="none"
          stroke="#fffdf8"
          stroke-width="6.5"
          stroke-linecap="round"
        />
        <polygon points="43,19 57,24 46,34" fill="#fffdf8" stroke="#3b2a1a" stroke-width="2" stroke-linejoin="round" />
      </svg>
    </button>
  </section>
</template>

<style scoped>
.complete {
  display: grid;
  justify-items: center;
  padding-top: 14px;
  gap: 10px;
}

.again {
  width: 82px;
  height: 82px;
  min-width: 82px;
  min-height: 82px;
  padding: 0;
  border: 0;
  background: transparent;
  filter: drop-shadow(0 5px 10px rgba(24, 94, 85, 0.22));
}

.again:active {
  transform: translateY(3px);
}

.again svg {
  width: 82px;
  height: 82px;
  display: block;
}
</style>
