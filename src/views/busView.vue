<script setup lang="ts">
import { computed, onBeforeUnmount, watch } from 'vue'
import busCabin from '../components/busCabin.vue'
import animalFace from '../components/animalFace.vue'
import countHelp from '../components/countHelp.vue'
import progressLabel from '../components/progressLabel.vue'
import {
  currentStation,
  errorCue,
  helpSlots,
  seatKind,
  type BusPlay,
} from '../logic/busMove'

const props = defineProps<{
  play: BusPlay
  reducedMotion: boolean
}>()

const emit = defineEmits<{
  wait: [id: string]
  seat: [index: number]
  off: [id: string]
  depart: []
  helper: []
}>()

const station = computed(() => currentStation(props.play))
const cue = computed(() => errorCue(props.play))
const kinds = computed(() => props.play.seats.map((_, index) => seatKind(props.play, index)))
const showBoardGesture = computed(
  () => !props.reducedMotion && station.value.kind === 'board' && !props.play.shownBoardGesture,
)
const showAlightGesture = computed(
  () => !props.reducedMotion && station.value.kind === 'alight' && !props.play.shownAlightGesture,
)
const arrowDown = computed(() => cue.value !== 'board-back' && cue.value !== 'alight-back')

let gestureTimer = 0
watch(
  () => station.value.kind,
  (kind) => {
    if (gestureTimer) window.clearTimeout(gestureTimer)
    if (props.reducedMotion) {
      if (kind === 'board') props.play.shownBoardGesture = true
      else props.play.shownAlightGesture = true
      return
    }
    gestureTimer = window.setTimeout(() => {
      if (kind === 'board') props.play.shownBoardGesture = true
      else props.play.shownAlightGesture = true
    }, 800)
  },
  { immediate: true },
)
onBeforeUnmount(() => {
  if (gestureTimer) window.clearTimeout(gestureTimer)
})
</script>

<template>
  <section class="bus" :data-cue="cue" :data-kind="station.kind">
    <progress-label :index="play.stationIndex" :total="play.trip.stations.length" />

    <div v-if="station.kind === 'board'" class="yard" data-yard="wait">
      <button
        v-for="animal in play.waiting"
        :key="animal.id"
        type="button"
        class="critter"
        :class="{ pulse: cue === 'board-more' }"
        :data-waiting="animal.id"
        aria-label="候车小动物"
        @click="emit('wait', animal.id)"
      >
        <animal-face :kind="animal.kind" :tint="animal.tint" />
      </button>
    </div>

    <div
      v-if="station.kind === 'board'"
      class="arrow"
      :class="{ down: arrowDown, up: !arrowDown, pulse: cue === 'board-more' || cue === 'board-back' }"
      :data-arrow="arrowDown ? 'down' : 'up'"
      aria-hidden="true"
    >
      <svg class="arrow-wood" viewBox="0 0 40 30">
        <path
          d="M14 3 H26 Q28 3 28 5 V14 H34 Q36 14 34.5 16.5 L21.5 27.5 Q20 29 18.5 27.5 L5.5 16.5 Q4 14 6 14 H12 V5 Q12 3 14 3 Z"
          fill="#e8b278"
          stroke="#3b2a1a"
          stroke-width="2.4"
          stroke-linejoin="round"
        />
      </svg>
      <span v-if="showBoardGesture" class="ghost">
        <animal-face kind="cat" tint="gold" :size="28" />
      </span>
    </div>

    <div class="lane">
      <bus-cabin
        :seats="play.seats"
        :kinds="kinds"
        :moving="play.moving"
        :motion="play.motion"
        :target="station.target"
        :cue="cue"
        @seat="emit('seat', $event)"
        @target="emit('helper')"
      />
    </div>

    <count-help v-if="play.helperOpen" :slots="helpSlots(play)" :target="station.target" />

    <div
      v-if="station.kind === 'alight'"
      class="arrow"
      :class="{ down: arrowDown, up: !arrowDown, pulse: cue === 'alight-more' || cue === 'alight-back' }"
      :data-arrow="arrowDown ? 'down' : 'up'"
      aria-hidden="true"
    >
      <svg class="arrow-wood" viewBox="0 0 40 30">
        <path
          d="M14 3 H26 Q28 3 28 5 V14 H34 Q36 14 34.5 16.5 L21.5 27.5 Q20 29 18.5 27.5 L5.5 16.5 Q4 14 6 14 H12 V5 Q12 3 14 3 Z"
          fill="#e8b278"
          stroke="#3b2a1a"
          stroke-width="2.4"
          stroke-linejoin="round"
        />
      </svg>
      <span v-if="showAlightGesture" class="ghost down">
        <animal-face kind="rabbit" tint="coral" :size="28" />
      </span>
    </div>

    <div v-if="station.kind === 'alight'" class="pad" data-yard="off" aria-label="下车处">
      <button
        v-for="animal in play.offArea"
        :key="animal.id"
        type="button"
        class="critter"
        :class="{ pulse: cue === 'alight-back' }"
        :data-off="animal.id"
        aria-label="刚下车的小动物"
        @click="emit('off', animal.id)"
      >
        <animal-face :kind="animal.kind" :tint="animal.tint" />
      </button>
    </div>

    <button
      type="button"
      class="wheel"
      :disabled="play.moving || play.departLocked"
      aria-label="发车"
      data-depart
      @click="emit('depart')"
    >
      <svg viewBox="0 0 84 84" aria-hidden="true">
        <circle cx="42" cy="44" r="36" fill="#185e55" />
        <circle cx="42" cy="41" r="36" fill="#35b2a2" stroke="#3b2a1a" stroke-width="3.4" />
        <path d="M18 22 A30 30 0 0 1 66 22" fill="none" stroke="#85e3d7" stroke-width="3.5" stroke-linecap="round" opacity="0.75" />
        <circle cx="42" cy="41" r="23" fill="#fff4e4" stroke="#3b2a1a" stroke-width="3.2" />
        <path
          d="M19 39 H65 M42 41 V64"
          stroke="#2a9d8f"
          stroke-width="11"
          stroke-linecap="round"
        />
        <path
          d="M19 39 H65 M42 41 V64"
          stroke="#3b2a1a"
          stroke-width="3"
          stroke-linecap="round"
        />
        <circle cx="42" cy="41" r="11" fill="#f7e2c1" stroke="#3b2a1a" stroke-width="3" />
        <circle cx="40" cy="39" r="3.5" fill="#fffdf8" opacity="0.8" />
      </svg>
    </button>
  </section>
</template>

<style scoped>
.bus {
  display: grid;
  gap: 8px;
  justify-items: stretch;
}

.lane {
  width: 100%;
  overflow: hidden;
  padding: 2px 0;
}

.yard,
.pad {
  min-height: 68px;
  display: flex;
  flex-wrap: wrap;
  gap: 7px;
  align-items: center;
  justify-content: center;
  padding: 8px 10px;
  border: 3px solid #724924;
  border-radius: 22px;
}

.yard {
  background:
    radial-gradient(circle at 18% 78%, rgba(132, 184, 72, 0.35) 0 8px, transparent 9px),
    radial-gradient(circle at 84% 26%, rgba(132, 184, 72, 0.35) 0 7px, transparent 8px),
    linear-gradient(180deg, #cde59b 0%, #b3d476 100%);
  box-shadow:
    inset 0 3px 0 rgba(255, 255, 255, 0.45),
    inset 0 -3px 0 rgba(95, 135, 42, 0.3),
    0 4px 0 #8a592e,
    0 7px 14px rgba(59, 42, 26, 0.1);
}

.pad {
  background: linear-gradient(180deg, #fff5df 0%, #f1d8b0 100%);
  box-shadow:
    inset 0 2px 0 #ffffff,
    inset 0 -3px 0 #dfc093,
    0 4px 0 #9b7146,
    0 7px 14px rgba(59, 42, 26, 0.1);
}

.critter {
  min-width: 56px;
  min-height: 56px;
  display: grid;
  place-items: center;
  padding: 4px;
  border: 2.5px solid var(--line);
  border-radius: 16px;
  background: linear-gradient(180deg, #fffefb 0%, #f7e7cd 100%);
  box-shadow:
    inset 0 2px 0 #ffffff,
    0 3px 0 rgba(59, 42, 26, 0.32);
}

.critter:active {
  transform: translateY(2px);
}

.arrow {
  position: relative;
  height: 30px;
  display: grid;
  place-items: center;
  justify-self: center;
}

.arrow-wood {
  width: 38px;
  height: 28px;
  display: block;
  filter: drop-shadow(0 2px 2px rgba(59, 42, 26, 0.18));
}

.arrow.up .arrow-wood {
  transform: rotate(180deg);
}

.ghost {
  position: absolute;
  left: 50%;
  top: -8px;
  pointer-events: none;
  animation: slide 0.8s ease 1;
}

.ghost.down {
  animation: drop 0.8s ease 1;
}

.pulse,
.critter.pulse {
  animation: pulse 0.5s ease infinite;
}

.wheel {
  width: 82px;
  height: 82px;
  min-width: 82px;
  min-height: 82px;
  justify-self: center;
  margin-top: 2px;
  padding: 0;
  border: 0;
  background: transparent;
  filter: drop-shadow(0 5px 10px rgba(24, 94, 85, 0.22));
}

.wheel svg {
  width: 82px;
  height: 82px;
  display: block;
}

.wheel:active:not(:disabled) {
  transform: translateY(3px) rotate(8deg);
}

.wheel:disabled {
  opacity: 0.45;
  filter: none;
}

@keyframes slide {
  from {
    transform: translate(-50%, -18px);
    opacity: 0.85;
  }
  to {
    transform: translate(-50%, 18px);
    opacity: 0;
  }
}

@keyframes drop {
  from {
    transform: translate(-50%, -12px);
    opacity: 0.85;
  }
  to {
    transform: translate(-50%, 16px);
    opacity: 0;
  }
}

@keyframes pulse {
  50% {
    transform: translateY(-4px);
  }
}
</style>
