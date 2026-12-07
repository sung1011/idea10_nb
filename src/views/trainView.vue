<script setup lang="ts">
import { computed } from 'vue'
import progressLabel from '../components/progressLabel.vue'
import trainStage from '../components/trainStage.vue'
import { currentTrainProblem, type TrainPlay } from '../logic/trainMove'

const props = defineProps<{
  play: TrainPlay
}>()

const emit = defineEmits<{
  car: [carId: string]
  confirm: []
  help: []
}>()

const problem = computed(() => currentTrainProblem(props.play))
const pickedSet = computed(() => new Set(props.play.picked))
const needCars = computed(
  () => props.play.picked.length < 2 && !props.play.moving && !props.play.locked && !props.play.settled,
)
const readyToDepart = computed(
  () => props.play.picked.length === 2 && !props.play.moving && !props.play.locked && !props.play.settled,
)

function pipList(count: number) {
  return Array.from({ length: count }, (_, idx) => idx)
}
</script>

<template>
  <section class="train-view" data-train-view>
    <progress-label :index="play.index" :total="play.problems.length" />

    <train-stage
      :play="play"
      @uncouple="emit('car', $event)"
      @help="emit('help')"
    />

    <div class="depot" data-train-depot :class="{ invite: needCars }">
      <button
        v-for="car in problem.cars"
        :key="car.id"
        type="button"
        class="depot-car"
        :class="{
          coupled: pickedSet.has(car.id),
          invite: needCars && !pickedSet.has(car.id),
        }"
        :data-train-car="car.id"
        :data-car-value="car.value"
        :data-coupled="pickedSet.has(car.id) ? 'true' : 'false'"
        :data-tint="car.tint"
        :disabled="play.moving || play.locked || play.settled"
        :aria-label="`车厢 ${car.value}`"
        @click="emit('car', car.id)"
      >
        <span class="depot-num">{{ car.value }}</span>
        <span class="pips" aria-hidden="true">
          <i v-for="pip in pipList(car.value)" :key="pip" />
        </span>
      </button>
    </div>

    <button
      type="button"
      class="depart-btn"
      :class="{ ready: readyToDepart }"
      data-train-depart
      :data-ready="readyToDepart ? 'true' : 'false'"
      :disabled="!readyToDepart"
      @click="emit('confirm')"
    >
      <span>出发！</span>
    </button>
  </section>
</template>

<style scoped>
.train-view {
  display: grid;
  gap: 11px;
}

.depot {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 8px;
  padding: 12px 10px 14px;
  border: 2.8px solid var(--line);
  border-radius: 24px;
  background: linear-gradient(180deg, #fdf1de 0%, #eed3ab 100%);
  box-shadow: var(--bevel-wood);
}

.depot-car {
  position: relative;
  min-height: 78px;
  padding: 8px 4px 10px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: space-between;
  gap: 5px;
  border: 2.5px solid var(--line);
  border-radius: 18px;
  background: linear-gradient(180deg, #ffe2ae 0%, #f4a261 100%);
  box-shadow:
    inset 0 2px 0 rgba(255, 255, 255, 0.7),
    0 4px 0 #8f5b29;
}

.depot-car[data-tint='teal'] {
  background: linear-gradient(180deg, #9be8de 0%, #3bb8a8 100%);
}

.depot-car[data-tint='coral'] {
  background: linear-gradient(180deg, #ffbeab 0%, #e76f51 100%);
}

.depot-car[data-tint='berry'] {
  background: linear-gradient(180deg, #f8c1da 0%, #d96b9c 100%);
}

.depot-car[data-tint='mint'] {
  background: linear-gradient(180deg, #c7ee9f 0%, #7cb855 100%);
}

.depot-car:active:not(:disabled) {
  transform: translateY(2px);
}

.depot-car.coupled {
  opacity: 0.36;
  border-style: dashed;
  box-shadow: none;
}

.depot-num {
  font-size: 1.72rem;
  font-weight: 900;
  line-height: 1;
  color: #fffdf8;
  text-shadow:
    0 2px 0 rgba(59, 42, 26, 0.55),
    -1.2px 0 0 #3b2a1a,
    1.2px 0 0 #3b2a1a,
    0 -1.2px 0 #3b2a1a;
  font-variant-numeric: tabular-nums;
}

.pips {
  display: grid;
  grid-template-columns: repeat(5, 6px);
  justify-content: center;
  gap: 2.5px;
  min-height: 15px;
}

.pips i {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #fffdf8;
  box-shadow: 0 1px 0 rgba(59, 42, 26, 0.65);
}

.depart-btn {
  position: relative;
  min-height: 68px;
  padding: 8px 24px 10px;
  border: 2.8px solid var(--line);
  border-radius: 999px;
  background: linear-gradient(180deg, #a2d4cd 0%, #89bfb7 100%);
  color: rgba(255, 253, 248, 0.9);
  font-size: 1.85rem;
  font-weight: 800;
  letter-spacing: 0.05em;
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.35),
    0 3px 0 rgba(59, 42, 26, 0.28);
}

.depart-btn.ready {
  background: linear-gradient(180deg, #3ec4b3 0%, #249183 100%);
  color: #fffdf8;
  text-shadow: 0 2px 0 rgba(20, 82, 74, 0.45);
  box-shadow:
    inset 0 2.5px 0 rgba(255, 255, 255, 0.48),
    0 5px 0 #165950,
    0 0 0 4px #fffdf8,
    0 0 0 8px #f4a261,
    0 10px 20px rgba(244, 162, 97, 0.38);
}

.depart-btn.ready::after {
  content: '';
  position: absolute;
  inset: -6px;
  border-radius: 999px;
  border: 3px solid rgba(244, 162, 97, 0.8);
  pointer-events: none;
  animation: halo-ripple 1.3s ease-out infinite;
}

.depart-btn:active:not(:disabled) {
  transform: translateY(3px);
}

@keyframes halo-ripple {
  0% {
    transform: scale(0.98);
    opacity: 0.9;
  }
  100% {
    transform: scale(1.06, 1.2);
    opacity: 0;
  }
}

@media (max-height: 680px) {
  .train-view {
    gap: 7px;
  }

  .depot {
    padding: 8px 8px 10px;
  }

  .depot-car {
    min-height: 64px;
    padding: 6px 3px 8px;
  }

  .depart-btn {
    min-height: 54px;
    font-size: 1.55rem;
  }
}

@media (min-width: 760px) and (orientation: landscape) {
  .train-view {
    grid-template-columns: minmax(0, 1.2fr) minmax(0, 0.9fr);
    align-items: center;
    gap: 12px 22px;
  }

  .train-view > :first-child {
    grid-column: 1 / -1;
  }

  .train-view > :deep(.train-stage) {
    grid-column: 1;
    grid-row: 2 / span 2;
  }

  .depot,
  .depart-btn {
    grid-column: 2;
  }
}
</style>
