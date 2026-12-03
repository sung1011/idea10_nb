<script setup lang="ts">
import stickerCard from '../components/stickerCard.vue'

defineProps<{
  stickerId?: string
  emoji?: string
}>()

const emit = defineEmits<{
  again: []
}>()
</script>

<template>
  <section class="complete">
    <h1>做完啦</h1>
    <p class="copy">送你一张贴纸</p>
    <sticker-card :sticker-id="stickerId" :emoji="emoji" />
    <button type="button" class="again" @click="emit('again')">再来一轮</button>
  </section>
</template>

<style scoped>
.complete {
  display: grid;
  justify-items: center;
  text-align: center;
  padding-top: 10px;
  gap: 4px;
}

h1 {
  margin: 0;
  font-size: 2.35rem;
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
  margin-top: 8px;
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
</style>
