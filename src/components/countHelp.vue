<script setup lang="ts">
import type { HelpSlot } from '../logic/busMove'
import animalFace from './animalFace.vue'

defineProps<{
  slots: HelpSlot[]
  target: number
}>()
</script>

<template>
  <div class="help" data-help role="group" :aria-label="`对照 ${target} 个座位`">
    <div class="row">
      <span
        v-for="(slot, index) in slots"
        :key="index"
        class="cell"
        :class="slot.kind"
        :data-help-slot="slot.kind"
      >
        <animal-face v-if="slot.animal" :kind="slot.animal.kind" :tint="slot.animal.tint" :size="28" />
      </span>
    </div>
  </div>
</template>

<style scoped>
.help {
  padding: 9px 10px;
  border: 2.5px solid var(--line);
  border-radius: 18px;
  background: linear-gradient(180deg, #fffdf9 0%, #f6e4c8 100%);
  box-shadow:
    inset 0 2px 0 #ffffff,
    0 3px 0 #9f7952;
}

.row {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  justify-content: center;
}

.cell {
  width: 38px;
  height: 38px;
  display: grid;
  place-items: center;
  border: 2.5px solid var(--line);
  border-radius: 11px;
  background: #fffdf8;
}

.cell.missing {
  border-style: dashed;
  background: repeating-linear-gradient(45deg, #fffdf8, #fffdf8 4px, #ffe6bc 4px, #ffe6bc 8px);
}

.cell.extra {
  border-color: var(--coral);
  background: #ffe5dc;
}
</style>
