<script setup lang="ts">
import { computed } from 'vue'
import { isStickerId, stickerUrl } from '../logic/stickerPool'

const props = defineProps<{
  stickerId?: string
  emoji?: string
}>()

const src = computed(() => (isStickerId(props.stickerId) ? stickerUrl(props.stickerId) : ''))
const mark = computed(() => (isStickerId(props.stickerId) ? props.stickerId : props.emoji ?? ''))
</script>

<template>
  <div class="showcase">
    <svg class="confetti" viewBox="0 0 280 220" aria-hidden="true">
      <path d="M24 30 L28 39 L38 40 L30 47 L32 56 L24 51 L16 56 L18 47 L10 40 L20 39 Z" fill="#f6c453" stroke="#c98a24" stroke-width="1.4" stroke-linejoin="round" />
      <path d="M256 36 L259 43 L267 44 L261 49 L263 56 L256 52 L249 56 L251 49 L245 44 L253 43 Z" fill="#f6c453" stroke="#c98a24" stroke-width="1.4" stroke-linejoin="round" />
      <rect x="12" y="110" width="13" height="7" rx="2.5" transform="rotate(-24 12 110)" fill="#f2957b" opacity="0.85" />
      <rect x="254" y="118" width="13" height="7" rx="2.5" transform="rotate(28 254 118)" fill="#6bc9bd" opacity="0.85" />
      <circle cx="26" cy="176" r="5" fill="#f4a261" opacity="0.8" />
      <circle cx="252" cy="178" r="5.5" fill="#f6c453" opacity="0.85" />
    </svg>
    <div class="sticker" aria-label="贴纸" :data-sticker="mark">
      <div class="mat">
        <img v-if="src" class="art" :src="src" alt="" width="118" height="118" />
        <span v-else class="face">{{ emoji }}</span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.showcase {
  position: relative;
  display: grid;
  place-items: center;
  width: 280px;
  height: 214px;
  margin: 2px auto 8px;
}

.confetti {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
}

.sticker {
  position: relative;
  z-index: 1;
  display: grid;
  place-items: center;
  width: 178px;
  height: 178px;
  padding: 13px;
  border-radius: 38px;
  border: 3px solid var(--line);
  background: linear-gradient(180deg, #fffdf6 0%, #f5deb4 100%);
  box-shadow:
    inset 0 3px 0 #ffffff,
    inset 0 -4px 0 #e3c088,
    0 6px 0 #b88b4a,
    0 14px 28px rgba(217, 159, 67, 0.34);
  animation: pop 0.45s cubic-bezier(0.22, 1.25, 0.36, 1);
}

.mat {
  width: 100%;
  height: 100%;
  display: grid;
  place-items: center;
  border-radius: 26px;
  border: 2.2px solid #7d572e;
  background: radial-gradient(circle at 50% 38%, #fff8e6 0%, #f4cf8e 100%);
  box-shadow: inset 0 3px 7px rgba(138, 92, 36, 0.2);
}

.art {
  display: block;
  width: 116px;
  height: 116px;
  filter: drop-shadow(0 4px 6px rgba(59, 42, 26, 0.16));
}

.face {
  font-size: 76px;
  line-height: 1;
}

@keyframes pop {
  from {
    transform: scale(0.72);
    opacity: 0.3;
  }
  to {
    transform: scale(1);
    opacity: 1;
  }
}
</style>
