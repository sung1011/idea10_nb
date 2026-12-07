<script setup lang="ts">
import roundComplete from '../components/roundComplete.vue'

defineProps<{
  stickerId: string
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
