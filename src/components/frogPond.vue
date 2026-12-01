<script setup lang="ts">
import { computed, ref } from 'vue'
import { frogFacesRight, frogStart, padAnchor, padSlot } from '../logic/frogProblem'
import type { FrogPlay } from '../logic/frogMove'

const props = defineProps<{
  play: FrogPlay
}>()

const emit = defineEmits<{
  pick: [pad: number]
}>()

const pads = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]
const pond = ref<HTMLElement | null>(null)
let dragging = false

const problem = computed(() => props.play.problems[props.play.index])
const start = computed(() => (problem.value ? frogStart(problem.value) : 1))
const frogAt = computed(() => props.play.pad || start.value)
const faceTo = computed(() => (props.play.picked > 0 ? props.play.picked : frogAt.value))
const anchor = computed(() => padAnchor(frogAt.value))
const pose = computed(() =>
  props.play.motion === 'idle' && props.play.picked > 0 && !props.play.moving ? 'ready' : 'sit',
)

function padFromPoint(x: number, y: number): number | null {
  const frog = pond.value?.querySelector('[data-frog]') as HTMLElement | null
  const prev = frog?.style.pointerEvents ?? ''
  if (frog) frog.style.pointerEvents = 'none'
  const hit = document.elementFromPoint(x, y)
  if (frog) frog.style.pointerEvents = prev
  const pad = hit?.closest?.('[data-pad]')
  const value = Number(pad?.getAttribute('data-pad'))
  if (!Number.isInteger(value) || value < 1 || value > 10) return null
  return value
}

function onPointerDown(event: PointerEvent) {
  if (props.play.moving || props.play.locked || props.play.settled) return
  dragging = true
  const host = event.currentTarget as HTMLElement
  host.setPointerCapture?.(event.pointerId)
  const pad = padFromPoint(event.clientX, event.clientY)
  if (pad) emit('pick', pad)
}

function onPointerMove(event: PointerEvent) {
  if (!dragging || props.play.moving || props.play.locked) return
  if (event.buttons === 0 && event.pointerType === 'mouse') return
  const pad = padFromPoint(event.clientX, event.clientY)
  if (pad) emit('pick', pad)
}

function onPointerUp() {
  dragging = false
}
</script>

<template>
  <div
    ref="pond"
    class="pond"
    data-pond
    :data-motion="play.motion"
    @pointerdown="onPointerDown"
    @pointermove="onPointerMove"
    @pointerup="onPointerUp"
    @pointercancel="onPointerUp"
  >
    <button
      v-for="pad in pads"
      :key="pad"
      type="button"
      class="pad"
      :data-pad="pad"
      :data-start="pad === start ? 'true' : 'false'"
      :data-picked="play.picked === pad ? 'true' : 'false'"
      :data-splash="play.motion === 'splash' && play.pad === pad ? 'true' : 'false'"
      :aria-label="`荷叶 ${pad}`"
      :aria-pressed="play.picked === pad"
      :disabled="play.moving || play.locked || play.settled"
      :style="{ gridColumn: padSlot(pad).col + 1, gridRow: padSlot(pad).row + 1 }"
      @click="emit('pick', pad)"
    >
      {{ pad }}
    </button>
    <div
      class="frog"
      data-frog
      :data-at="frogAt"
      :data-pose="pose"
      :data-face="frogFacesRight(frogAt, faceTo) ? 'right' : 'left'"
      :data-motion="play.motion"
      :style="{ left: `${anchor.x}%`, top: `${anchor.y}%` }"
    >
      <svg viewBox="0 0 72 64" aria-hidden="true">
        <ellipse cx="18" cy="18" rx="12" ry="11" fill="#8fd18a" stroke="#3b2a1a" stroke-width="2.4" />
        <ellipse cx="54" cy="18" rx="12" ry="11" fill="#8fd18a" stroke="#3b2a1a" stroke-width="2.4" />
        <circle cx="18" cy="18" r="5.2" fill="#fffdf8" stroke="#3b2a1a" stroke-width="1.6" />
        <circle cx="54" cy="18" r="5.2" fill="#fffdf8" stroke="#3b2a1a" stroke-width="1.6" />
        <circle cx="18" cy="18.4" r="2.3" fill="#3b2a1a" />
        <circle cx="54" cy="18.4" r="2.3" fill="#3b2a1a" />
        <ellipse cx="36" cy="40" rx="20" ry="16" fill="#6fbf6a" stroke="#3b2a1a" stroke-width="2.6" />
        <ellipse cx="36" cy="44" rx="11" ry="8" fill="#d8f5c8" stroke="#3b2a1a" stroke-width="1.6" />
        <path
          d="M30 46 q6 4 12 0"
          fill="none"
          stroke="#3b2a1a"
          stroke-width="1.8"
          stroke-linecap="round"
        />
        <ellipse cx="16" cy="54" rx="8" ry="4.2" fill="#8fd18a" stroke="#3b2a1a" stroke-width="2" />
        <ellipse cx="56" cy="54" rx="8" ry="4.2" fill="#8fd18a" stroke="#3b2a1a" stroke-width="2" />
      </svg>
      <span v-if="play.motion === 'splash'" class="splash" data-splash aria-hidden="true" />
    </div>
  </div>
</template>

<style scoped>
.pond {
  position: relative;
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  grid-template-rows: repeat(2, minmax(64px, 1fr));
  gap: 40px 8px;
  min-height: 214px;
  padding: 40px 6px 10px;
  overflow: visible;
  border: 3px solid var(--line);
  border-radius: 28px;
  background:
    radial-gradient(circle at 20% 30%, #e8fff8 0 8%, transparent 9%),
    radial-gradient(circle at 70% 60%, #c8f3ea 0 10%, transparent 11%),
    #b7eadf;
  touch-action: none;
}

.pad {
  min-height: 64px;
  border: 3px solid var(--line);
  border-radius: 50%;
  background: #7dce7a;
  font-size: 1.55rem;
  font-weight: 800;
  box-shadow: 0 4px 0 #3f8f48;
  display: grid;
  place-items: center;
}

.pad[data-picked='true'] {
  background: #f4a261;
  box-shadow:
    0 0 0 3px #fffdf8,
    0 0 0 6px #e76f51;
}

.pad[data-splash='true'] {
  animation: wobble 0.35s ease-in-out 2;
}

.pad:disabled {
  opacity: 1;
}

.frog {
  position: absolute;
  z-index: 2;
  width: 36px;
  height: 34px;
  margin-left: 0;
  transform: translate(-50%, -168%);
  transition: left 260ms ease, top 260ms ease;
  pointer-events: none;
}

.frog svg {
  width: 100%;
  height: 100%;
  display: block;
}

.frog[data-face='left'] svg {
  transform: scaleX(-1);
}

.frog[data-pose='ready'] {
  transform: translate(-50%, -148%) scale(0.92);
}

.frog[data-motion='cheer'] {
  animation: joy 0.45s ease-in-out 2;
}

.splash {
  position: absolute;
  left: 50%;
  top: 78%;
  width: 34px;
  height: 14px;
  border: 3px solid #3b2a1a;
  border-radius: 50%;
  background: #7ec8e3;
  transform: translate(-50%, -20%);
}

@keyframes wobble {
  0%,
  100% {
    transform: rotate(0deg);
  }
  25% {
    transform: rotate(-6deg);
  }
  75% {
    transform: rotate(6deg);
  }
}

@keyframes joy {
  0%,
  100% {
    transform: translate(-50%, -168%);
  }
  50% {
    transform: translate(-50%, -196%);
  }
}
</style>
