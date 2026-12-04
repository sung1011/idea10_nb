<script setup lang="ts">
import type { Animal } from '../logic/busRoute'
import {
  BUS_ENTER_MS,
  BUS_FLASH_MS,
  BUS_LEAVE_MS,
  type BusMotion,
  type ErrorCue,
  type SeatKind,
} from '../logic/busMove'
import animalFace from './animalFace.vue'

const props = defineProps<{
  seats: (Animal | null)[]
  kinds: SeatKind[]
  moving: boolean
  motion: BusMotion
  target: number
  cue: ErrorCue
  inviteAlight?: boolean
}>()

const emit = defineEmits<{
  seat: [index: number]
  target: []
}>()

function motionMs() {
  if (props.motion === 'enter') return BUS_ENTER_MS
  if (props.motion === 'flash') return BUS_FLASH_MS
  return BUS_LEAVE_MS
}
</script>

<template>
  <div
    class="cabin"
    :class="[motion, { moving }]"
    :data-cabin="motion"
    :data-motion="motion"
    :style="{ animationDuration: `${motionMs()}ms` }"
  >
    <div class="road" aria-hidden="true" />
    <div class="body">
      <div class="roof">
        <button
          type="button"
          class="target"
          :data-target="target"
          :aria-label="`车上要有 ${target} 只`"
          @click="emit('target')"
        >
          <span class="num">{{ target }}</span>
        </button>
        <div class="cab" data-cab aria-hidden="true">
          <svg viewBox="0 0 54 56" width="52" height="54">
            <path
              d="M5 8 H31 Q42 8 47 22 L50 46 Q50 50 45 50 H5 Z"
              fill="#bfece6"
              stroke="#3b2a1a"
              stroke-width="2.8"
              stroke-linejoin="round"
            />
            <path d="M12 14 L24 44" stroke="#ffffff" stroke-width="4" stroke-linecap="round" opacity="0.65" />
            <path d="M22 14 L31 38" stroke="#ffffff" stroke-width="2.5" stroke-linecap="round" opacity="0.5" />
            <line x1="34" y1="48" x2="41" y2="35" stroke="#3b2a1a" stroke-width="2.8" stroke-linecap="round" />
            <ellipse cx="41" cy="34" rx="5.5" ry="2.5" transform="rotate(-24 41 34)" fill="#f4a261" stroke="#3b2a1a" stroke-width="2" />
          </svg>
        </div>
      </div>

      <div class="glass" data-glass aria-hidden="true">
        <span /><span /><span /><span />
      </div>

      <div class="grid" role="group" aria-label="车上座位">
        <button
          v-for="(seat, index) in seats"
          :key="index"
          type="button"
          class="seat"
          :class="[kinds[index], cue, { invite: inviteAlight && kinds[index] === 'offable' }]"
          :data-seat="index"
          :data-animal="seat?.id ?? ''"
          :data-kind="kinds[index]"
          :aria-label="seat ? '车上小动物' : '空座位'"
          @click="emit('seat', index)"
        >
          <animal-face v-if="seat" :kind="seat.kind" :tint="seat.tint" :size="36" />
        </button>
      </div>

      <div class="bumper" data-bumper aria-hidden="true">
        <span class="rear-cap" />
        <span class="grill" />
        <span class="lamp" data-lamp />
        <span class="lamp" data-lamp />
      </div>
    </div>

    <div class="wheels">
      <span class="tire" data-tire><i class="hub" /></span>
      <span class="tire" data-tire><i class="hub" /></span>
    </div>
  </div>
</template>

<style scoped>
.cabin {
  position: relative;
  width: 100%;
  padding-bottom: 18px;
}

.road {
  position: absolute;
  left: 4px;
  right: 4px;
  bottom: 2px;
  height: 9px;
  border: 2px solid var(--line);
  border-radius: 999px;
  background:
    repeating-linear-gradient(
      90deg,
      rgba(59, 42, 26, 0.16) 0px,
      rgba(59, 42, 26, 0.16) 2px,
      transparent 2px,
      transparent 28px
    ),
    linear-gradient(180deg, #d7c7b2 0%, #bda88e 100%);
  pointer-events: none;
}

.body {
  position: relative;
  display: grid;
  gap: 7px;
  padding: 10px 10px 18px;
  border: 3px solid var(--line);
  border-radius: 26px 38px 18px 18px;
  background: linear-gradient(180deg, #43bfb0 0%, #2a9d8f 58%, #208074 100%);
  box-shadow:
    inset 0 3px 0 rgba(255, 255, 255, 0.38),
    inset 0 -5px 0 rgba(16, 68, 61, 0.32),
    0 5px 10px rgba(59, 42, 26, 0.16);
}

.roof {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 56px;
  gap: 8px;
  align-items: stretch;
}

.target {
  min-height: 58px;
  display: grid;
  place-items: center;
  padding: 4px 10px 6px;
  border: 2.8px solid var(--line);
  border-radius: 20px;
  background: linear-gradient(180deg, #fffefb 0%, #f7e4c4 100%);
  box-shadow:
    inset 0 2px 0 #ffffff,
    inset 0 -3px 0 #e4c598,
    0 4px 0 #185e55;
}

.target:active {
  transform: translateY(2px);
}

.num {
  font-size: clamp(2.25rem, 11vw, 3.15rem);
  font-weight: 800;
  line-height: 1;
  font-variant-numeric: tabular-nums;
}

.cab {
  display: grid;
  place-items: center;
  min-height: 58px;
  border: 2.5px solid var(--line);
  border-radius: 14px 24px 12px 12px;
  background: linear-gradient(180deg, #238377 0%, #19645a 100%);
  box-shadow: inset 0 2px 3px rgba(0, 0, 0, 0.2);
}

.cab svg {
  display: block;
}

.glass {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 6px;
  padding: 0 2px;
}

.glass span {
  height: 10px;
  border: 2px solid var(--line);
  border-radius: 999px;
  background: linear-gradient(180deg, #e7fbf7 0%, #bde8e0 100%);
  box-shadow: inset 0 1.5px 0 #ffffff;
}

.grid {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 6px;
  padding: 6px;
  border: 2.5px solid var(--line);
  border-radius: 18px;
  background: rgba(20, 82, 74, 0.34);
  box-shadow: inset 0 2px 5px rgba(17, 56, 50, 0.35);
}

.seat {
  min-height: 54px;
  min-width: 0;
  display: grid;
  place-items: center;
  padding: 2px;
  border: 2.5px solid var(--line);
  border-radius: 14px;
  background: linear-gradient(180deg, #fffdf9 0%, #f5e2c3 100%);
  box-shadow:
    inset 0 2px 0 #ffffff,
    0 2px 0 #15534b;
}

.seat.kept {
  box-shadow:
    inset 0 2px 0 #ffffff,
    0 2.5px 0 #15534b;
}

.seat.fresh {
  border-width: 3px;
  border-color: #c96f22;
  background: linear-gradient(180deg, #fffdf6 0%, #ffe6b8 100%);
  box-shadow:
    0 0 0 2px rgba(244, 162, 97, 0.45),
    0 2.5px 0 #15534b;
}

.seat.offable {
  border-width: 3px;
  border-color: var(--ink);
}

.seat.invite {
  border-color: #d97925;
  background: linear-gradient(180deg, #fffefb 0%, #ffebbf 100%);
  box-shadow:
    0 0 0 2.5px rgba(244, 162, 97, 0.55),
    0 2.5px 0 #15534b;
}

.seat.invite :deep(.face) {
  animation: nudge 1.15s ease-in-out infinite;
}

.seat.empty {
  border-style: dashed;
  border-color: rgba(59, 42, 26, 0.55);
  background: rgba(255, 250, 240, 0.72);
  box-shadow: inset 0 2px 4px rgba(59, 42, 26, 0.12);
}

.seat.fresh.board-back {
  animation: nudge 0.45s ease infinite;
}

.seat.offable.alight-more {
  animation: nudge 0.45s ease infinite;
}

.bumper {
  display: grid;
  grid-template-columns: 18px minmax(0, 1fr) 16px 16px;
  gap: 6px;
  align-items: center;
}

.rear-cap {
  height: 12px;
  border: 2px solid var(--line);
  border-radius: 6px;
  background: #f2886d;
}

.grill {
  height: 9px;
  border: 2px solid var(--line);
  border-radius: 999px;
  background: repeating-linear-gradient(
    90deg,
    #3b2a1a 0 5px,
    #f3dfc1 5px 10px
  );
}

.lamp {
  width: 16px;
  height: 16px;
  border-radius: 50%;
  border: 2.2px solid var(--line);
  background: radial-gradient(circle at 35% 35%, #fffbe0 0%, #ffd452 70%, #e69d24 100%);
  box-shadow: 0 0 6px rgba(255, 224, 130, 0.55);
  justify-self: end;
}

.wheels {
  position: absolute;
  left: 26px;
  right: 34px;
  bottom: 2px;
  display: flex;
  justify-content: space-between;
  pointer-events: none;
}

.tire {
  width: 36px;
  height: 36px;
  display: grid;
  place-items: center;
  border-radius: 50%;
  border: 3px solid var(--ink);
  background: radial-gradient(circle at 35% 30%, #5c4b3c 0%, #362a20 75%);
  box-shadow: 0 3px 4px rgba(59, 42, 26, 0.25);
}

.hub {
  width: 15px;
  height: 15px;
  border-radius: 50%;
  background: linear-gradient(180deg, #fffdf8 0%, #e2cbb0 100%);
  border: 2.2px solid var(--ink);
}

.leave {
  animation-name: bus-leave;
  animation-timing-function: ease-in;
  animation-fill-mode: forwards;
}

.enter {
  animation-name: bus-enter;
  animation-timing-function: ease-out;
  animation-fill-mode: forwards;
}

.flash {
  animation-name: bus-flash;
  animation-timing-function: ease;
}

.leave .tire,
.enter .tire {
  animation: spin 0.42s linear;
}

.flash .lamp {
  animation: blink 0.18s ease-in-out 2;
}

@keyframes bus-leave {
  from {
    transform: translateX(0);
  }
  to {
    transform: translateX(110%);
  }
}

@keyframes bus-enter {
  from {
    transform: translateX(-110%);
  }
  to {
    transform: translateX(0);
  }
}

@keyframes bus-flash {
  0%,
  100% {
    filter: none;
  }
  40% {
    filter: brightness(1.18);
  }
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

@keyframes blink {
  50% {
    background: #fff8c4;
    box-shadow: 0 0 10px #fff3a8;
  }
}

@keyframes nudge {
  50% {
    transform: translateY(-4px);
  }
}

@media (prefers-reduced-motion: reduce) {
  .leave,
  .enter {
    animation: none;
  }

  .leave .tire,
  .enter .tire {
    animation: none;
  }
}
</style>
