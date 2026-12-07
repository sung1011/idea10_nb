<script setup lang="ts">
import roundComplete from '../components/roundComplete.vue'
import type { StickerId } from '../logic/stickerPool'

defineProps<{
  stickerId: StickerId | ''
  unlockedCount?: number
}>()

const emit = defineEmits<{
  again: []
  album: []
}>()
</script>

<template>
  <round-complete
    :sticker-id="stickerId"
    :unlocked-count="unlockedCount"
    @again="emit('again')"
    @album="emit('album')"
  />
</template>
