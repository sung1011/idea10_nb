<script setup lang="ts">
import { computed, ref } from 'vue'
import { frogFacesRight, frogStart, padAnchor } from '../logic/frogProblem'
import type { FrogPlay } from '../logic/frogMove'

const props = defineProps<{
  play: FrogPlay
}>()

const emit = defineEmits<{
  pick: [pad: number]
}>()

const pads = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]
const trailPoints = pads
  .map((pad) => {
    const pt = padAnchor(pad)
    return `${pt.x},${pt.y}`
  })
  .join(' ')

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

function padStyle(pad: number) {
  const pt = padAnchor(pad)
  return {
    left: `${pt.x}%`,
    top: `${pt.y}%`,
  }
}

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
      <path d="M26 42 q22 -6 44 0 t44 0" fill="none" stroke="#d8fbf5" stroke-width="2.4" stroke-linecap="round" opacity="0.62" />
      <path d="M224 48 q24 -6 48 0 t44 0" fill="none" stroke="#d8fbf5" stroke-width="2.4" stroke-linecap="round" opacity="0.62" />
      <path d="M116 208 q20 -5 40 0 t40 0" fill="none" stroke="#d8fbf5" stroke-width="2.2" stroke-linecap="round" opacity="0.52" />
    </svg>

    <svg class="pond-trail" data-pond-trail viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
      <polyline
        :points="trailPoints"
        fill="none"
        stroke="rgba(255, 252, 240, 0.88)"
        stroke-width="8.5"
        stroke-linecap="round"
        stroke-linejoin="round"
        vector-effect="non-scaling-stroke"
      />
      <polyline
        :points="trailPoints"
        fill="none"
        stroke="#2a7c66"
        stroke-width="3.6"
        stroke-linecap="round"
        stroke-linejoin="round"
        vector-effect="non-scaling-stroke"
      />
    </svg>

    <button
      v-for="pad in pads"
      :key="pad"
      type="button"
      class="pad"
      :class="{ current: frogAt === pad }"
      :data-pad="pad"
      :data-start="pad === start ? 'true' : 'false'"
      :data-picked="play.picked === pad ? 'true' : 'false'"
      :data-splash="play.motion === 'splash' && play.pad === pad ? 'true' : 'false'"
      :aria-label="`荷叶 ${pad}`"
      :aria-pressed="play.picked === pad"
      :disabled="play.moving || play.locked || play.settled"
      :style="padStyle(pad)"
      @click="emit('pick', pad)"
    >
      <svg class="leaf-art" viewBox="0 0 72 72" aria-hidden="true">
        <circle
          v-if="frogAt === pad && play.picked !== pad"
          cx="36"
          cy="38"
          r="32"
          fill="rgba(255, 250, 224, 0.35)"
          stroke="#fffdf8"
          stroke-width="2.5"
          stroke-dasharray="5 4"
        />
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
        <ellipse cx="36" cy="39" rx="28" ry="25" fill="rgba(18, 78, 66, 0.28)" />
        <path
          class="blade"
          d="M36 37 L22 58 A27 25 0 1 1 31 61 Z"
          fill="#2f9469"
          stroke="#274235"
          stroke-width="2.6"
          stroke-linejoin="round"
        />
        <path
          d="M36 37 L36 14 M36 37 L56 25 M36 37 L57 47 M36 37 L16 26 M36 37 L15 44"
          stroke="rgba(18, 66, 44, 0.42)"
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
      <svg class="frog-art" viewBox="0 0 88 82" aria-hidden="true">
        <defs>
          <g id="frog-silhouette">
            <path d="M33 17 L35 6 L41 13 L44 4 L47 13 L53 6 L55 17 Z" />
            <ellipse cx="20" cy="63" rx="12" ry="7" transform="rotate(-14 20 63)" />
            <ellipse cx="68" cy="63" rx="12" ry="7" transform="rotate(14 68 63)" />
            <ellipse cx="44" cy="50" rx="24" ry="19" />
            <circle cx="26" cy="27" r="11.5" />
            <circle cx="62" cy="27" r="11.5" />
            <ellipse cx="29" cy="69" rx="7" ry="4.2" />
            <ellipse cx="59" cy="69" rx="7" ry="4.2" />
          </g>
        </defs>
        <use
          href="#frog-silhouette"
          fill="#fffdf8"
          stroke="#fffdf8"
          stroke-width="9"
          stroke-linejoin="round"
        />
        <path
          d="M33 17 L35 6 L41 13 L44 4 L47 13 L53 6 L55 17 Z"
          fill="#ffc436"
          stroke="#3b2a1a"
          stroke-width="2.4"
          stroke-linejoin="round"
        />
        <circle cx="44" cy="12" r="2.2" fill="#e76f51" />
        <ellipse cx="20" cy="63" rx="12" ry="7" transform="rotate(-14 20 63)" fill="#a6dc38" stroke="#3b2a1a" stroke-width="2.5" />
        <ellipse cx="68" cy="63" rx="12" ry="7" transform="rotate(14 68 63)" fill="#a6dc38" stroke="#3b2a1a" stroke-width="2.5" />
        <ellipse cx="44" cy="50" rx="24" ry="19" fill="#c2f04c" stroke="#3b2a1a" stroke-width="2.7" />
        <ellipse cx="44" cy="54" rx="15" ry="11.5" fill="#fff7bf" stroke="#3b2a1a" stroke-width="1.7" />
        <path
          d="M25 57 Q44 63 63 57"
          fill="none"
          stroke="#e76f51"
          stroke-width="4.2"
          stroke-linecap="round"
        />
        <circle cx="26" cy="27" r="11.5" fill="#c2f04c" stroke="#3b2a1a" stroke-width="2.6" />
        <circle cx="62" cy="27" r="11.5" fill="#c2f04c" stroke="#3b2a1a" stroke-width="2.6" />
        <circle cx="26" cy="27" r="7.2" fill="#fffdf8" stroke="#3b2a1a" stroke-width="2" />
        <circle cx="62" cy="27" r="7.2" fill="#fffdf8" stroke="#3b2a1a" stroke-width="2" />
        <circle cx="27.2" cy="27" r="3.6" fill="#2b1e12" />
        <circle cx="63.2" cy="27" r="3.6" fill="#2b1e12" />
        <circle cx="28.5" cy="25.5" r="1.3" fill="#ffffff" />
        <circle cx="64.5" cy="25.5" r="1.3" fill="#ffffff" />
        <circle cx="23" cy="44" r="4" fill="#ff6f59" opacity="0.78" />
        <circle cx="65" cy="44" r="4" fill="#ff6f59" opacity="0.78" />
        <path
          d="M35 42 q9 6.5 18 0"
          fill="none"
          stroke="#3b2a1a"
          stroke-width="2.4"
          stroke-linecap="round"
        />
        <ellipse cx="29" cy="69" rx="7" ry="4.2" fill="#d4f768" stroke="#3b2a1a" stroke-width="2.2" />
        <ellipse cx="59" cy="69" rx="7" ry="4.2" fill="#d4f768" stroke="#3b2a1a" stroke-width="2.2" />
      </svg>
      <span v-if="play.motion === 'splash'" class="splash" data-splash aria-hidden="true" />
    </div>
  </div>
</template>

<style scoped>
.pond {
  position: relative;
  min-height: 236px;
  overflow: visible;
  border: 3px solid var(--line);
  border-radius: 30px;
  background:
    radial-gradient(ellipse 52% 36% at 28% 28%, rgba(226, 255, 249, 0.65) 0%, transparent 70%),
    linear-gradient(180deg, #a8ece1 0%, #85dbd0 58%, #6ecbc0 100%);
  box-shadow:
    inset 0 4px 0 rgba(255, 255, 255, 0.55),
    inset 0 -5px 8px rgba(32, 118, 106, 0.22),
    0 5px 0 #7f6b56,
    0 10px 18px rgba(59, 42, 26, 0.13);
  touch-action: none;
}

.water-art,
.pond-trail {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  border-radius: 27px;
  pointer-events: none;
}

.pond-trail {
  z-index: 0;
}

.pad {
  position: absolute;
  z-index: 1;
  width: clamp(50px, 13.8vw, 62px);
  height: clamp(50px, 13.8vw, 62px);
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: transparent;
  display: grid;
  place-items: center;
  transform: translate(-50%, -50%);
}

.leaf-art {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  margin: auto;
  pointer-events: none;
  transition: transform 0.15s ease;
}

.pad.current:not([data-picked='true']) .blade {
  fill: #3ca978;
}

.pad-num {
  position: relative;
  z-index: 1;
  margin-top: 2px;
  padding: 1px 5px;
  border-radius: 999px;
  font-size: clamp(1.22rem, 3.8vw, 1.44rem);
  font-weight: 800;
  line-height: 1;
  color: #fffdf8;
  text-shadow:
    0 2px 0 #1b4f35,
    -1.5px 0 0 #263b30,
    1.5px 0 0 #263b30,
    0 -1.5px 0 #263b30,
    0 1.5px 0 #263b30;
  font-variant-numeric: tabular-nums;
}

.pad[data-picked='true'] .blade {
  fill: #f6b352;
  stroke: #3b2a1a;
}

.pad[data-picked='true'] .leaf-art {
  filter: drop-shadow(0 0 8px rgba(231, 111, 81, 0.6));
  transform: scale(1.07);
}

.pad[data-splash='true'] {
  animation: wobble 0.35s ease-in-out 2;
}

.pad:disabled {
  opacity: 1;
}

.frog {
  position: absolute;
  z-index: 3;
  width: 54px;
  height: 50px;
  margin-left: 0;
  transform: translate(-50%, -122%);
  transition: left 250ms ease, top 250ms ease;
  pointer-events: none;
  filter: drop-shadow(0 5px 6px rgba(24, 58, 42, 0.36));
}

.frog-art {
  width: 100%;
  height: 100%;
  display: block;
}

.frog[data-motion='idle'][data-pose='sit'] .frog-art {
  animation: frog-breathe 1.6s ease-in-out infinite;
}

.frog[data-face='left'] .frog-art {
  transform: scaleX(-1);
}

.frog[data-face='left'][data-motion='idle'][data-pose='sit'] .frog-art {
  animation: frog-breathe-left 1.6s ease-in-out infinite;
}

.frog[data-pose='ready'] {
  transform: translate(-50%, -115%) scale(1.05, 0.92);
}

.frog[data-motion='cheer'] {
  animation: joy 0.45s ease-in-out 2;
}

.splash {
  position: absolute;
  left: 50%;
  top: 80%;
  width: 46px;
  height: 17px;
  border: 2.5px solid #3b2a1a;
  border-radius: 50%;
  background: radial-gradient(circle at 50% 40%, #ffffff 0%, #9ee7f5 65%, #5ebcd4 100%);
  box-shadow: 0 0 0 3px rgba(255, 255, 255, 0.55);
  transform: translate(-50%, -20%);
}

@media (max-height: 680px) {
  .pond {
    min-height: 196px;
  }

  .pad {
    width: clamp(46px, 12.6vw, 54px);
    height: clamp(46px, 12.6vw, 54px);
  }

  .frog {
    width: 46px;
    height: 43px;
  }
}

@keyframes frog-breathe {
  0%,
  100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(-3px);
  }
}

@keyframes frog-breathe-left {
  0%,
  100% {
    transform: scaleX(-1) translateY(0);
  }
  50% {
    transform: scaleX(-1) translateY(-3px);
  }
}

@keyframes wobble {
  0%,
  100% {
    transform: translate(-50%, -50%) rotate(0deg);
  }
  25% {
    transform: translate(-50%, -50%) rotate(-6deg);
  }
  75% {
    transform: translate(-50%, -50%) rotate(6deg);
  }
}

@keyframes joy {
  0%,
  100% {
    transform: translate(-50%, -122%);
  }
  50% {
    transform: translate(-50%, -156%);
  }
}
</style>
