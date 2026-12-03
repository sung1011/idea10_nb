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
    <svg class="water-art" viewBox="0 0 360 230" preserveAspectRatio="none" aria-hidden="true">
      <path d="M36 96 q22 -6 44 0 t44 0" fill="none" stroke="#d8fbf5" stroke-width="2.6" stroke-linecap="round" opacity="0.65" />
      <path d="M210 112 q24 -6 48 0 t44 0" fill="none" stroke="#d8fbf5" stroke-width="2.6" stroke-linecap="round" opacity="0.65" />
      <path d="M62 204 q20 -5 40 0 t40 0" fill="none" stroke="#d8fbf5" stroke-width="2.4" stroke-linecap="round" opacity="0.55" />
      <ellipse cx="22" cy="14" rx="14" ry="8" fill="#c2b09b" stroke="#3b2a1a" stroke-width="2" />
      <ellipse cx="44" cy="11" rx="9" ry="5.5" fill="#d9cbb8" stroke="#3b2a1a" stroke-width="1.8" />
      <ellipse cx="334" cy="15" rx="15" ry="8.5" fill="#b7a48e" stroke="#3b2a1a" stroke-width="2" />
      <ellipse cx="310" cy="11" rx="8.5" ry="5" fill="#d7c8b4" stroke="#3b2a1a" stroke-width="1.8" />
      <ellipse cx="26" cy="218" rx="13" ry="7.5" fill="#cbb9a4" stroke="#3b2a1a" stroke-width="2" />
      <ellipse cx="332" cy="217" rx="14" ry="8" fill="#c2b09b" stroke="#3b2a1a" stroke-width="2" />
    </svg>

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
      <svg class="leaf-art" viewBox="0 0 72 72" aria-hidden="true">
        <circle
          v-if="play.picked === pad"
          cx="36"
          cy="37"
          r="33"
          fill="none"
          stroke="#fffdf8"
          stroke-width="5.5"
        />
        <circle
          v-if="play.picked === pad"
          cx="36"
          cy="37"
          r="33"
          fill="none"
          stroke="#e76f51"
          stroke-width="3"
        />
        <ellipse cx="36" cy="39" rx="28" ry="25" fill="rgba(26, 98, 88, 0.26)" />
        <path
          class="blade"
          d="M36 37 L22 58 A27 25 0 1 1 31 61 Z"
          fill="#77cb68"
          stroke="#3b2a1a"
          stroke-width="2.8"
          stroke-linejoin="round"
        />
        <path
          d="M36 37 L36 14 M36 37 L56 25 M36 37 L57 47 M36 37 L16 26 M36 37 L15 44"
          stroke="rgba(45, 102, 39, 0.35)"
          stroke-width="1.8"
          stroke-linecap="round"
        />
      </svg>
      <span class="pad-num">{{ pad }}</span>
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
      <svg viewBox="0 0 80 72" aria-hidden="true">
        <ellipse cx="18" cy="57" rx="11" ry="6.5" transform="rotate(-14 18 57)" fill="#62b85b" stroke="#3b2a1a" stroke-width="2.4" />
        <ellipse cx="62" cy="57" rx="11" ry="6.5" transform="rotate(14 62 57)" fill="#62b85b" stroke="#3b2a1a" stroke-width="2.4" />
        <ellipse cx="40" cy="44" rx="22" ry="18" fill="#7bd36f" stroke="#3b2a1a" stroke-width="2.6" />
        <ellipse cx="40" cy="48" rx="13.5" ry="10.5" fill="#e6f9cf" stroke="#3b2a1a" stroke-width="1.6" />
        <circle cx="24" cy="20" r="10.5" fill="#7bd36f" stroke="#3b2a1a" stroke-width="2.5" />
        <circle cx="56" cy="20" r="10.5" fill="#7bd36f" stroke="#3b2a1a" stroke-width="2.5" />
        <circle cx="24" cy="20" r="6.4" fill="#fffdf8" stroke="#3b2a1a" stroke-width="1.8" />
        <circle cx="56" cy="20" r="6.4" fill="#fffdf8" stroke="#3b2a1a" stroke-width="1.8" />
        <circle cx="25" cy="20" r="3.1" fill="#3b2a1a" />
        <circle cx="57" cy="20" r="3.1" fill="#3b2a1a" />
        <circle cx="26.1" cy="18.8" r="1.1" fill="#fff" />
        <circle cx="58.1" cy="18.8" r="1.1" fill="#fff" />
        <circle cx="22" cy="39" r="3.4" fill="#f48b7a" opacity="0.55" />
        <circle cx="58" cy="39" r="3.4" fill="#f48b7a" opacity="0.55" />
        <path
          d="M31 36 q9 6.5 18 0"
          fill="none"
          stroke="#3b2a1a"
          stroke-width="2.2"
          stroke-linecap="round"
        />
        <ellipse cx="26" cy="62" rx="6.5" ry="3.8" fill="#8be07e" stroke="#3b2a1a" stroke-width="2.1" />
        <ellipse cx="54" cy="62" rx="6.5" ry="3.8" fill="#8be07e" stroke="#3b2a1a" stroke-width="2.1" />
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
  grid-template-rows: repeat(2, minmax(68px, 1fr));
  gap: 40px 4px;
  min-height: 232px;
  padding: 46px 4px 14px;
  overflow: visible;
  border: 3px solid var(--line);
  border-radius: 30px;
  background:
    radial-gradient(ellipse 52% 36% at 28% 28%, rgba(226, 255, 249, 0.65) 0%, transparent 70%),
    linear-gradient(180deg, #a6ebe0 0%, #86dcd0 58%, #70cec1 100%);
  box-shadow:
    inset 0 4px 0 rgba(255, 255, 255, 0.55),
    inset 0 -5px 8px rgba(32, 118, 106, 0.22),
    0 5px 0 #7f6b56,
    0 10px 18px rgba(59, 42, 26, 0.13);
  touch-action: none;
}

.water-art {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  border-radius: 27px;
  pointer-events: none;
}

.pad {
  position: relative;
  z-index: 1;
  min-height: 68px;
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: transparent;
  display: grid;
  place-items: center;
}

.leaf-art {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  max-width: 70px;
  max-height: 70px;
  margin: auto;
  pointer-events: none;
  transition: transform 0.15s ease;
}

.pad-num {
  position: relative;
  z-index: 1;
  margin-top: 2px;
  padding: 1px 6px;
  border-radius: 999px;
  font-size: 1.48rem;
  font-weight: 800;
  line-height: 1;
  color: #fffdf8;
  text-shadow:
    0 2px 0 #2d5e27,
    -1.5px 0 0 #3b2a1a,
    1.5px 0 0 #3b2a1a,
    0 -1.5px 0 #3b2a1a,
    0 1.5px 0 #3b2a1a;
  font-variant-numeric: tabular-nums;
}

.pad[data-picked='true'] .blade {
  fill: #f6b352;
}

.pad[data-picked='true'] .leaf-art {
  filter: drop-shadow(0 0 8px rgba(231, 111, 81, 0.6));
  transform: scale(1.05);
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
  width: 48px;
  height: 44px;
  margin-left: 0;
  transform: translate(-50%, -146%);
  transition: left 260ms ease, top 260ms ease;
  pointer-events: none;
  filter: drop-shadow(0 3px 3px rgba(32, 78, 36, 0.28));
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
  transform: translate(-50%, -132%) scale(1.04, 0.9);
}

.frog[data-motion='cheer'] {
  animation: joy 0.45s ease-in-out 2;
}

.splash {
  position: absolute;
  left: 50%;
  top: 80%;
  width: 46px;
  height: 18px;
  border: 2.5px solid #3b2a1a;
  border-radius: 50%;
  background: radial-gradient(circle at 50% 40%, #ffffff 0%, #9ee7f5 65%, #5ebcd4 100%);
  box-shadow: 0 0 0 3px rgba(255, 255, 255, 0.55);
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
    transform: translate(-50%, -146%);
  }
  50% {
    transform: translate(-50%, -178%);
  }
}
</style>
