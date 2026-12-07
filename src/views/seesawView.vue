<script setup lang="ts">
import { computed } from 'vue'
import numberKeypad from '../components/numberKeypad.vue'
import progressLabel from '../components/progressLabel.vue'
import seesawBeam from '../components/seesawBeam.vue'
import { tiltDeg, type SeesawPlay } from '../logic/seesawMove'
import { seesawTarget } from '../logic/seesawProblem'

const props = defineProps<{
  play: SeesawPlay
}>()

const emit = defineEmits<{
  digit: [value: string]
  del: []
  confirm: []
  help: []
}>()

const problem = computed(() => props.play.problems[props.play.index])
const target = computed(() => (problem.value ? seesawTarget(problem.value) : 0))
</script>

<template>
  <section class="seesaw" v-if="problem">
    <progress-label :index="play.index" :total="play.problems.length" />
    <seesaw-beam
      :left="play.right"
      :right="target"
      :tilt="tiltDeg(play.right, target)"
      :motion="play.motion"
      @help="emit('help')"
    />
    <p class="eq" aria-live="polite">
      <span>{{ problem.a }}</span>
      <span class="op">{{ problem.op }}</span>
      <span class="blank" :class="{ filled: play.input !== '' }">{{ play.input || '?' }}</span>
      <span class="op">=</span>
      <span>{{ problem.answer }}</span>
    </p>
    <number-keypad
      :confirm-disabled="play.locked || play.moving || play.input === ''"
      @digit="emit('digit', $event)"
      @del="emit('del')"
      @confirm="emit('confirm')"
    />
  </section>
</template>

<style scoped>
.seesaw {
  display: grid;
  gap: 10px;
}

.eq {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 10px;
  margin: 0;
  padding: 8px 14px;
  border: 2.5px solid var(--line);
  border-radius: 20px;
  background: linear-gradient(180deg, #fffdf8 0%, #f6e4c8 100%);
  box-shadow:
    inset 0 2px 0 #ffffff,
    0 3px 0 #a88056;
  font-size: clamp(1.95rem, 9.5vw, 2.75rem);
  font-weight: 800;
  line-height: 1.1;
  font-variant-numeric: tabular-nums;
}

.op {
  color: #6b4c30;
}

.blank {
  display: inline-grid;
  place-items: center;
  min-width: 1.48em;
  min-height: 1.28em;
  padding: 2px 10px;
  border: 2.5px solid var(--line);
  border-radius: 15px;
  background: linear-gradient(180deg, #e2be8b 0%, #f1d7b0 100%);
  box-shadow:
    inset 0 3px 5px rgba(59, 42, 26, 0.2),
    0 1px 0 rgba(255, 253, 248, 0.85);
  color: rgba(59, 42, 26, 0.65);
  text-align: center;
}

.blank.filled {
  background: linear-gradient(180deg, #fffdf8 0%, #ffeac4 100%);
  color: var(--ink);
  box-shadow:
    inset 0 2px 0 #ffffff,
    0 2px 0 #c9995a;
}

@media (max-height: 680px) {
  .seesaw {
    gap: 7px;
  }
}

@media (min-width: 760px) and (orientation: landscape) {
  .seesaw {
    grid-template-columns: minmax(0, 1.15fr) minmax(0, 0.95fr);
    align-items: center;
    gap: 12px 22px;
  }

  .seesaw > :first-child {
    grid-column: 1 / -1;
  }

  .seesaw > :deep(.keypad) {
    grid-column: 2;
    grid-row: 2 / span 2;
    align-self: center;
  }
}
</style>
