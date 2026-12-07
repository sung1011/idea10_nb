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
const needFirstMove = computed(
  () => props.play.stack.length === 0 && !props.play.departLocked && !props.play.moving && !props.play.settled,
)
const readyToDepart = computed(
  () => props.play.stack.length > 0 && !props.play.departLocked && !props.play.moving && !props.play.settled,
)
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
  <section
    class="bus"
    :data-cue="cue"
    :data-kind="station.kind"
    :data-invite="needFirstMove ? 'true' : 'false'"
  >
    <progress-label :index="play.stationIndex" :total="play.trip.stations.length" />

    <div v-if="station.kind === 'board'" class="yard" :class="{ invite: needFirstMove }" data-yard="wait">
      <button
        v-for="animal in play.waiting"
        :key="animal.id"
        type="button"
        class="critter"
        :class="{ pulse: cue === 'board-more', invite: needFirstMove }"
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
      :class="{
        down: arrowDown,
        up: !arrowDown,
        pulse: cue === 'board-more' || cue === 'board-back',
        invite: needFirstMove,
      }"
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
        :invite-alight="station.kind === 'alight' && needFirstMove"
        @seat="emit('seat', $event)"
        @target="emit('helper')"
      />
    </div>

    <count-help v-if="play.helperOpen" :slots="helpSlots(play)" :target="station.target" />

    <div
      v-if="station.kind === 'alight'"
      class="arrow"
      :class="{
        down: arrowDown,
        up: !arrowDown,
        pulse: cue === 'alight-more' || cue === 'alight-back',
        invite: needFirstMove,
      }"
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
      <div v-if="play.offArea.length === 0" class="pad-slots" aria-hidden="true">
        <span class="slot-ghost" />
        <span class="slot-ghost" />
      </div>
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

    <div class="depart-wrap">
      <button
        type="button"
        class="depart-btn"
        :class="{ ready: readyToDepart }"
        :data-ready="readyToDepart ? 'true' : 'false'"
        :disabled="play.moving || play.departLocked"
        aria-label="发车"
        data-depart
        @click="emit('depart')"
      >
        <svg class="wheel-icon" viewBox="0 0 44 44" aria-hidden="true">
          <circle cx="22" cy="22" r="18.5" fill="#fffdf8" stroke="#3b2a1a" stroke-width="2.6" />
          <circle cx="22" cy="22" r="12" fill="#2a9d8f" stroke="#3b2a1a" stroke-width="2.2" />
          <path d="M10 21 H34 M22 22 V34" stroke="#fffdf8" stroke-width="4.8" stroke-linecap="round" />
          <path d="M10 21 H34 M22 22 V34" stroke="#3b2a1a" stroke-width="1.8" stroke-linecap="round" />
          <circle cx="22" cy="22" r="5.5" fill="#f6c453" stroke="#3b2a1a" stroke-width="2.2" />
        </svg>
        <span class="depart-label">出发！</span>
        <svg class="go-arrow" viewBox="0 0 28 28" aria-hidden="true">
          <path
            d="M6 14 H21 M15 7.5 L22 14 L15 20.5"
            fill="none"
            stroke="currentColor"
            stroke-width="3.6"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
      </button>
    </div>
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

.yard.invite {
  box-shadow:
    inset 0 3px 0 rgba(255, 255, 255, 0.55),
    0 0 0 3px rgba(244, 162, 97, 0.42),
    0 4px 0 #8a592e;
}

.pad {
  background: linear-gradient(180deg, #fff5df 0%, #f1d8b0 100%);
  box-shadow:
    inset 0 2px 0 #ffffff,
    inset 0 -3px 0 #dfc093,
    0 4px 0 #9b7146,
    0 7px 14px rgba(59, 42, 26, 0.1);
}

.pad-slots {
  display: flex;
  gap: 10px;
  align-items: center;
  justify-content: center;
}

.slot-ghost {
  width: 50px;
  height: 50px;
  border-radius: 14px;
  border: 2.5px dashed rgba(125, 98, 73, 0.4);
  background: rgba(255, 253, 248, 0.45);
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

.critter.invite {
  border-color: #c96f22;
  background: linear-gradient(180deg, #fffefb 0%, #ffecbf 100%);
  box-shadow:
    inset 0 2px 0 #ffffff,
    0 0 0 2.5px rgba(244, 162, 97, 0.58),
    0 3px 0 rgba(59, 42, 26, 0.32);
}

.critter.invite :deep(.face) {
  animation: invite-bob 1.15s ease-in-out infinite;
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

.arrow.invite .arrow-wood {
  animation: arrow-bob 1.1s ease-in-out infinite;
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
.critter.pulse :deep(.face) {
  animation: pulse 0.5s ease infinite;
}

.depart-wrap {
  display: grid;
  place-items: center;
  padding: 6px 0 4px;
}

.depart-btn {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  width: min(17.5rem, 100%);
  min-height: 68px;
  padding: 8px 24px 10px;
  border: 2.8px solid var(--line);
  border-radius: 999px;
  background: linear-gradient(180deg, #dcece8 0%, #c1dad4 100%);
  color: #2c5f58;
  box-shadow:
    inset 0 2px 0 rgba(255, 255, 255, 0.65),
    0 4px 0 #7b9c95;
}

.depart-btn.ready {
  background: linear-gradient(180deg, #3ec4b3 0%, #249183 100%);
  color: #fffdf8;
  text-shadow: 0 2px 0 rgba(20, 82, 74, 0.45);
  box-shadow:
    inset 0 2.5px 0 rgba(255, 255, 255, 0.48),
    inset 0 -3px 0 rgba(16, 68, 61, 0.3),
    0 5px 0 #165950,
    0 0 0 4px #fffdf8,
    0 0 0 8px #f4a261,
    0 10px 22px rgba(244, 162, 97, 0.42);
}

.depart-btn.ready::after {
  content: '';
  position: absolute;
  inset: -6px;
  border-radius: 999px;
  border: 3px solid rgba(244, 162, 97, 0.82);
  pointer-events: none;
  animation: halo-ripple 1.3s ease-out infinite;
}

.wheel-icon {
  width: 36px;
  height: 36px;
  flex-shrink: 0;
}

.depart-btn.ready .wheel-icon {
  animation: wheel-rock 1.15s ease-in-out infinite;
}

.depart-label {
  font-size: 1.68rem;
  font-weight: 800;
  line-height: 1;
  letter-spacing: 0.04em;
}

.go-arrow {
  width: 26px;
  height: 26px;
  flex-shrink: 0;
}

.depart-btn.ready .go-arrow {
  animation: go-nudge 0.9s ease-in-out infinite;
}

.depart-btn:active:not(:disabled) {
  transform: translateY(3px);
  box-shadow:
    inset 0 2px 0 rgba(255, 255, 255, 0.35),
    0 1px 0 #165950;
}

.depart-btn:disabled {
  opacity: 0.48;
  background: linear-gradient(180deg, #d7dfdd 0%, #bfc9c7 100%);
  color: rgba(59, 42, 26, 0.55);
  box-shadow: 0 3px 0 rgba(59, 42, 26, 0.25);
}

@keyframes invite-bob {
  0%,
  100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(-3px);
  }
}

@keyframes arrow-bob {
  0%,
  100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(4px);
  }
}

@keyframes halo-ripple {
  0% {
    transform: scale(0.98);
    opacity: 0.92;
  }
  100% {
    transform: scale(1.08, 1.24);
    opacity: 0;
  }
}

@keyframes wheel-rock {
  0%,
  100% {
    transform: rotate(0deg);
  }
  25% {
    transform: rotate(-10deg);
  }
  75% {
    transform: rotate(10deg);
  }
}

@keyframes go-nudge {
  0%,
  100% {
    transform: translateX(0);
  }
  50% {
    transform: translateX(4px);
  }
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

@media (max-height: 680px) {
  .bus {
    gap: 5px;
  }

  .yard,
  .pad {
    min-height: 54px;
    padding: 5px 8px;
  }

  .critter {
    min-width: 48px;
    min-height: 48px;
  }

  .arrow {
    height: 22px;
  }

  .arrow-wood {
    width: 32px;
    height: 22px;
  }

  .depart-wrap {
    padding: 2px 0;
  }

  .depart-btn {
    min-height: 54px;
    padding: 6px 20px 8px;
  }

  .depart-label {
    font-size: 1.45rem;
  }
}

@media (min-width: 760px) and (orientation: landscape) {
  .bus {
    max-width: 34rem;
    width: 100%;
    margin: 0 auto;
    gap: 6px;
  }
}
</style>
