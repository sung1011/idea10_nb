<script setup lang="ts">
import { computed } from 'vue'
import frogPond from '../components/frogPond.vue'
import progressLabel from '../components/progressLabel.vue'
import type { FrogPlay } from '../logic/frogMove'

const props = defineProps<{
  play: FrogPlay
}>()

const emit = defineEmits<{
  pick: [pad: number]
  jump: []
}>()

const problem = computed(() => props.play.problems[props.play.index])
const cardLabel = computed(() => {
  if (!problem.value) return ''
  return problem.value.op === '+' ? `向前 ${problem.value.b} 步` : `往回 ${problem.value.b} 步`
})
const canJump = computed(
  () => props.play.picked > 0 && !props.play.moving && !props.play.locked && !props.play.settled,
)
</script>

<template>
  <section class="frog" v-if="problem">
    <progress-label :index="play.index" :total="play.problems.length" />
    <p class="card" data-frog-card :data-op="problem.op" :aria-label="cardLabel">
      <span class="step" aria-hidden="true">{{ problem.op }}{{ problem.b }}</span>
    </p>
    <frog-pond :play="play" @pick="emit('pick', $event)" />
    <button type="button" class="jump" data-frog-jump :disabled="!canJump" @click="emit('jump')">
      跳！
    </button>
  </section>
</template>

<style scoped>
.frog {
  display: grid;
  gap: 11px;
}

.card {
  display: flex;
  align-items: center;
  justify-content: center;
  justify-self: center;
  min-width: 168px;
  min-height: 78px;
  margin: 0;
  padding: 10px 28px 12px;
  border: 2.8px solid var(--line);
  border-radius: 22px;
  background:
    repeating-linear-gradient(
      180deg,
      rgba(166, 110, 56, 0.1) 0px,
      rgba(166, 110, 56, 0.1) 2px,
      transparent 2px,
      transparent 14px
    ),
    linear-gradient(180deg, #f3d2a4 0%, #dfa96c 100%);
  box-shadow:
    inset 0 2px 0 rgba(255, 252, 242, 0.8),
    inset 0 -3px 0 rgba(145, 91, 38, 0.3),
    0 4px 0 #8a5b2e,
    0 7px 14px rgba(59, 42, 26, 0.12);
}

.step {
  font-size: 2.65rem;
  font-weight: 800;
  line-height: 1;
  letter-spacing: 0.03em;
  color: var(--ink);
  text-shadow: 0 1px 0 rgba(255, 250, 240, 0.65);
  font-variant-numeric: tabular-nums;
}

.jump {
  min-height: 70px;
  padding: 8px 20px 10px;
  border: 2.8px solid var(--line);
  border-radius: 22px;
  background: linear-gradient(180deg, #3bb8a8 0%, #269284 100%);
  color: #fffdf8;
  font-size: 1.95rem;
  font-weight: 800;
  letter-spacing: 0.05em;
  text-shadow: 0 2px 0 rgba(20, 82, 74, 0.45);
  box-shadow: var(--bevel-teal);
}

.jump:active:not(:disabled) {
  transform: translateY(3px);
  box-shadow:
    inset 0 2px 0 rgba(255, 255, 255, 0.35),
    0 1px 0 #185e55;
}

.jump:disabled {
  background: linear-gradient(180deg, #a2d4cd 0%, #89bfb7 100%);
  color: rgba(255, 253, 248, 0.88);
  border-color: rgba(59, 42, 26, 0.55);
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.35),
    0 3px 0 rgba(59, 42, 26, 0.28);
}

@media (max-height: 680px) {
  .frog {
    gap: 7px;
  }

  .card {
    min-height: 60px;
    padding: 6px 22px 8px;
  }

  .step {
    font-size: 2.2rem;
  }

  .jump {
    min-height: 54px;
    font-size: 1.65rem;
  }
}

@media (min-width: 760px) and (orientation: landscape) {
  .frog {
    grid-template-columns: minmax(0, 1.35fr) minmax(0, 0.75fr);
    align-items: center;
    gap: 12px 22px;
  }

  .frog > :first-child {
    grid-column: 1 / -1;
  }

  .frog > :deep(.pond) {
    grid-column: 1;
    grid-row: 2 / span 2;
  }

  .card,
  .jump {
    grid-column: 2;
    width: 100%;
    justify-self: stretch;
  }
}
</style>
