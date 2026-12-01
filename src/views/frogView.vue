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
      <span class="arrow" aria-hidden="true">{{ problem.op === '+' ? '→' : '←' }}</span>
      <span class="step" aria-hidden="true">{{ problem.op }}{{ problem.b }}</span>
      <span class="pips" aria-hidden="true">
        <i v-for="step in problem.b" :key="step" />
      </span>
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
  gap: 10px;
}

.card {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  min-height: 72px;
  margin: 0;
  padding: 8px 12px;
  border: 3px solid var(--line);
  border-radius: 22px;
  background: var(--paper);
}

.arrow,
.step {
  font-size: 2.4rem;
  font-weight: 800;
  line-height: 1;
}

.pips {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  max-width: 7.2rem;
}

.pips i {
  width: 12px;
  height: 12px;
  border: 2px solid var(--line);
  border-radius: 50%;
  background: var(--gold);
}

.jump {
  min-height: 72px;
  border: 3px solid var(--line);
  border-radius: 22px;
  background: var(--teal);
  color: #fff;
  font-size: 2rem;
  font-weight: 800;
  box-shadow: 0 4px 0 var(--teal-dark);
}

.jump:disabled {
  opacity: 0.45;
  box-shadow: 0 4px 0 var(--line);
}
</style>
