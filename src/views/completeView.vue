<script setup lang="ts">
import { STICKER_POOL_SIZE } from '../logic/stickerPool'
import stickerCard from '../components/stickerCard.vue'

defineProps<{
  stickerId?: string
  emoji?: string
  unlockedCount?: number
}>()

const emit = defineEmits<{
  again: []
  album: []
}>()
</script>

<template>
  <section class="complete">
    <h1>做完啦</h1>
    <p class="copy">送你一张贴纸</p>
    <sticker-card :sticker-id="stickerId" :emoji="emoji" />
    <button type="button" class="again" @click="emit('again')">再来一轮</button>
    <button
      v-if="unlockedCount !== undefined"
      type="button"
      class="album-btn"
      data-open-album
      @click="emit('album')"
    >
      贴纸册 {{ unlockedCount }} / {{ STICKER_POOL_SIZE }}
    </button>
  </section>
</template>

<style scoped>
.complete {
  display: grid;
  justify-items: center;
  text-align: center;
  padding-top: 8px;
  gap: 4px;
}

h1 {
  margin: 0;
  font-size: 2.3rem;
  font-weight: 800;
  letter-spacing: 0.03em;
  text-shadow: 0 2px 0 rgba(255, 255, 255, 0.8);
}

.copy {
  margin: 2px 0 4px;
  color: var(--muted);
  font-size: 1.05rem;
  font-weight: 800;
}

.again {
  min-height: 62px;
  min-width: 236px;
  margin-top: 6px;
  padding: 12px 28px 14px;
  border: 2.8px solid var(--line);
  border-radius: 22px;
  background: linear-gradient(180deg, #3bb8a8 0%, #269284 100%);
  color: #fffdf8;
  font-size: 1.32rem;
  font-weight: 800;
  letter-spacing: 0.04em;
  text-shadow: 0 1.5px 0 rgba(20, 82, 74, 0.45);
  box-shadow: var(--bevel-teal);
}

.again:active {
  transform: translateY(3px);
  box-shadow:
    inset 0 2px 0 rgba(255, 255, 255, 0.35),
    0 1px 0 #185e55;
}

.album-btn {
  min-height: 44px;
  margin-top: 6px;
  padding: 6px 18px 8px;
  border: 2.5px solid var(--line);
  border-radius: 999px;
  background: linear-gradient(180deg, #fffdf9 0%, #f6e4c8 100%);
  box-shadow: inset 0 2px 0 #ffffff, 0 3px 0 #9f7952;
  font-size: 0.96rem;
  font-weight: 800;
  font-variant-numeric: tabular-nums;
}

.album-btn:active {
  transform: translateY(2px);
}
</style>
