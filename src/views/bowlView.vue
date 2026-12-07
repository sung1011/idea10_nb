<script setup lang="ts">
import { computed } from 'vue'
import bowlStage from '../components/bowlStage.vue'
import numberKeypad from '../components/numberKeypad.vue'
import progressLabel from '../components/progressLabel.vue'
import { bowlIntroPlaying, bowlLidOpen, type BowlPlay } from '../logic/bowlMove'
import { bowlHiddenCount, bowlTotal, bowlVisibleCount } from '../logic/bowlProblem'

const props = defineProps<{
  play: BowlPlay
}>()

const emit = defineEmits<{
  digit: [value: string]
  del: []
  confirm: []
  help: []
}>()

const problem = computed(() => props.play.problems[props.play.index])
const visible = computed(() => (problem.value ? bowlVisibleCount(problem.value) : 0))
const total = computed(() => (problem.value ? bowlTotal(problem.value) : 0))
const hidden = computed(() => (problem.value ? bowlHiddenCount(problem.value) : 0))
const open = computed(() => bowlLidOpen(props.play))
const intro = computed(() => props.play.intro)
const confirmDisabled = computed(
  () => props.play.locked || props.play.moving || props.play.input === '' || bowlIntroPlaying(props.play),
)
</script>

<template>
  <section class="bowl" v-if="problem">
    <progress-label :index="play.index" :total="play.problems.length" />
    <bowl-stage
      :visible="visible"
      :total="total"
      :hidden="hidden"
      :open="open"
      :motion="play.motion"
      :intro="intro"
      :input="play.input"
      @help="emit('help')"
    />
    <number-keypad
      :confirm-disabled="confirmDisabled"
      @digit="emit('digit', $event)"
      @del="emit('del')"
      @confirm="emit('confirm')"
    />
  </section>
</template>

<style scoped>
.bowl {
  display: grid;
  gap: 10px;
}

@media (max-height: 680px) {
  .bowl {
    gap: 7px;
  }
}

@media (min-width: 760px) and (orientation: landscape) {
  .bowl {
    grid-template-columns: minmax(0, 1.15fr) minmax(0, 0.95fr);
    align-items: center;
    gap: 12px 22px;
  }

  .bowl > :first-child {
    grid-column: 1 / -1;
  }
}
</style>
