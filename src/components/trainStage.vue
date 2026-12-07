<script setup lang="ts">
import { computed } from 'vue'
import { coupledCars, coupledSum, currentTrainProblem, type TrainPlay } from '../logic/trainMove'

const props = defineProps<{
  play: TrainPlay
}>()

const emit = defineEmits<{
  uncouple: [carId: string]
  help: []
}>()

const problem = computed(() => currentTrainProblem(props.play))
const coupled = computed(() => coupledCars(props.play))
const firstCar = computed(() => coupled.value[0] ?? null)
const secondCar = computed(() => coupled.value[1] ?? null)
const sum = computed(() => coupledSum(props.play))
const revealing = computed(() => props.play.motion !== 'idle')
const gaugeSlots = computed(() => {
  const max = Math.max(problem.value.target, revealing.value ? sum.value : 0)
  const firstCount = firstCar.value?.value ?? 0
  return Array.from({ length: max }, (_, idx) => {
    const unit = idx + 1
    if (!revealing.value) {
      return { unit, state: 'idle' as const }
    }
    if (unit <= problem.value.target && unit <= sum.value) {
      return {
        unit,
        state: unit <= firstCount ? ('car1' as const) : ('car2' as const),
      }
    }
    if (unit <= problem.value.target) {
      return { unit, state: 'missing' as const }
    }
    return { unit, state: 'over' as const }
  })
})
</script>

<template>
  <div class="train-stage" data-train-stage :data-motion="play.motion">
    <div class="sky-decor" aria-hidden="true">
      <span class="cloud c1" />
      <span class="cloud c2" />
    </div>

    <div class="consist" :class="play.motion">
      <div class="loco">
        <svg class="loco-art" viewBox="0 0 124 96" aria-hidden="true">
          <!-- 蒸汽云朵 -->
          <g class="steam">
            <circle cx="92" cy="14" r="7" fill="#fffdf8" opacity="0.88" />
            <circle cx="80" cy="10" r="5.5" fill="#fffdf8" opacity="0.72" />
            <circle v-if="play.motion === 'depart'" cx="66" cy="8" r="5" fill="#ffe169" />
          </g>
          <!-- 驾驶室与锅炉（车头朝右开，右侧为烟囱车鼻，左侧挂车厢） -->
          <rect x="14" y="24" width="46" height="46" rx="10" fill="#e76f51" stroke="#3b2a1a" stroke-width="2.8" />
          <rect x="10" y="20" width="54" height="9" rx="4.5" fill="#f6c453" stroke="#3b2a1a" stroke-width="2.5" />
          <rect x="22" y="33" width="24" height="17" rx="5" fill="#d9f5f0" stroke="#3b2a1a" stroke-width="2.2" />
          <!-- 锅炉 -->
          <rect x="56" y="38" width="48" height="32" rx="11" fill="#d65438" stroke="#3b2a1a" stroke-width="2.8" />
          <rect x="70" y="38" width="7" height="32" fill="#f6c453" stroke="#3b2a1a" stroke-width="2" />
          <!-- 烟囱 -->
          <path d="M85 38 L83 21 H99 L97 38 Z" fill="#4f5d6b" stroke="#3b2a1a" stroke-width="2.6" stroke-linejoin="round" />
          <rect x="80" y="17" width="22" height="6" rx="3" fill="#f6c453" stroke="#3b2a1a" stroke-width="2.3" />
          <!-- 车头排障器与大灯 -->
          <path d="M104 56 L116 70 H104 Z" fill="#f6c453" stroke="#3b2a1a" stroke-width="2.5" stroke-linejoin="round" />
          <circle cx="106" cy="48" r="5.5" fill="#fff6bd" stroke="#3b2a1a" stroke-width="2.3" />
          <!-- 底盘与挂钩 -->
          <rect x="6" y="67" width="104" height="7" rx="3.5" fill="#5e432b" stroke="#3b2a1a" stroke-width="2.4" />
          <circle cx="6" cy="70.5" r="4" fill="#f6c453" stroke="#3b2a1a" stroke-width="2.2" />
          <!-- 车轮 -->
          <circle cx="32" cy="78" r="12.5" fill="#4a3728" stroke="#3b2a1a" stroke-width="2.6" />
          <circle cx="32" cy="78" r="5.5" fill="#f6c453" stroke="#3b2a1a" stroke-width="2" />
          <circle cx="82" cy="78" r="12.5" fill="#4a3728" stroke="#3b2a1a" stroke-width="2.6" />
          <circle cx="82" cy="78" r="5.5" fill="#f6c453" stroke="#3b2a1a" stroke-width="2" />
        </svg>

        <button
          type="button"
          class="target-badge"
          data-train-target
          :aria-label="`目标数字 ${problem.target}，点按朗读`"
          @click="emit('help')"
        >
          <span>{{ problem.target }}</span>
        </button>
      </div>

      <span class="hook" aria-hidden="true">=</span>

      <!-- 第 1 节挂钩位 -->
      <button
        v-if="firstCar"
        type="button"
        class="coupled-car"
        :data-tint="firstCar.tint"
        :data-coupled-slot="0"
        :aria-label="`已挂车厢 ${firstCar.value}，点击取下`"
        :disabled="play.moving || play.locked"
        @click="emit('uncouple', firstCar.id)"
      >
        <span class="car-num">{{ firstCar.value }}</span>
        <span class="wheels" aria-hidden="true"><i /><i /></span>
      </button>
      <div v-else class="empty-slot" data-coupled-slot="0" aria-label="第一节空挂钩">
        <span>?</span>
      </div>

      <span class="hook plus" aria-hidden="true">+</span>

      <!-- 第 2 节挂钩位 -->
      <button
        v-if="secondCar"
        type="button"
        class="coupled-car"
        :data-tint="secondCar.tint"
        :data-coupled-slot="1"
        :aria-label="`已挂车厢 ${secondCar.value}，点击取下`"
        :disabled="play.moving || play.locked"
        @click="emit('uncouple', secondCar.id)"
      >
        <span class="car-num">{{ secondCar.value }}</span>
        <span class="wheels" aria-hidden="true"><i /><i /></span>
      </button>
      <div v-else class="empty-slot" data-coupled-slot="1" aria-label="第二节空挂钩">
        <span>?</span>
      </div>
    </div>

    <!-- 铁轨与零文字长度对照标尺 -->
    <div class="track-bed">
      <div class="rail-line" aria-hidden="true" />
      <div class="gauge" data-train-gauge>
        <div
          v-for="slot in gaugeSlots"
          :key="slot.unit"
          class="sleeper"
          :class="slot.state"
          :data-sleeper="slot.unit"
        >
          <span v-if="slot.unit === problem.target" class="flag" aria-hidden="true">🚩</span>
        </div>
      </div>
    </div>

    <!-- 中央非交互式对错反馈徽章 -->
    <div v-if="play.motion === 'depart'" class="badge ok" data-train-feedback="correct" aria-hidden="true">
      <svg viewBox="0 0 48 48">
        <circle cx="24" cy="24" r="21" fill="#2a9d8f" stroke="#3b2a1a" stroke-width="3" />
        <path d="M14 24.5 L21 31.5 L34.5 17.5" fill="none" stroke="#fffdf8" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round" />
      </svg>
    </div>
    <div
      v-else-if="play.motion === 'short' || play.motion === 'over'"
      class="badge retry"
      :data-train-feedback="play.motion"
      aria-hidden="true"
    >
      <svg viewBox="0 0 48 48">
        <circle cx="24" cy="24" r="21" fill="#f4a261" stroke="#3b2a1a" stroke-width="3" />
        <path d="M31 18 A10 10 0 1 0 33 27 M31 12 V19 H24" fill="none" stroke="#3b2a1a" stroke-width="3.8" stroke-linecap="round" stroke-linejoin="round" />
      </svg>
    </div>
  </div>
</template>

<style scoped>
.train-stage {
  position: relative;
  display: grid;
  gap: 10px;
  padding: 14px 10px 12px;
  border: 3px solid var(--line);
  border-radius: 28px;
  overflow: hidden;
  background:
    linear-gradient(180deg, #dff5f2 0%, #effaf5 54%, #cbe39b 54%, #b5d47b 100%);
  box-shadow:
    inset 0 3px 0 rgba(255, 255, 255, 0.7),
    0 5px 0 #8a643b,
    0 9px 18px rgba(59, 42, 26, 0.12);
}

.sky-decor {
  position: absolute;
  inset: 0 0 auto;
  height: 50%;
  pointer-events: none;
}

.cloud {
  position: absolute;
  border-radius: 999px;
  background: rgba(255, 253, 248, 0.75);
}

.cloud.c1 {
  top: 10px;
  left: 16px;
  width: 52px;
  height: 16px;
}

.cloud.c2 {
  top: 16px;
  right: 22px;
  width: 42px;
  height: 14px;
}

.consist {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: row-reverse;
  align-items: flex-end;
  justify-content: center;
  gap: 5px;
  min-height: 92px;
  padding-top: 4px;
}

.consist.depart {
  animation: chug-out 0.92s cubic-bezier(0.36, 0, 0.66, 1) forwards;
}

.consist.short,
.consist.over {
  animation: train-shake 0.36s ease 2;
}

.loco {
  position: relative;
  width: 112px;
  height: 88px;
  flex-shrink: 0;
}

.loco-art {
  width: 100%;
  height: 100%;
  display: block;
}

.target-badge {
  position: absolute;
  left: 44px;
  top: 32px;
  min-width: 44px;
  height: 40px;
  padding: 0 8px;
  border: 2.6px solid var(--line);
  border-radius: 999px;
  background: radial-gradient(circle at 50% 30%, #fffdf6 0%, #ffd166 100%);
  box-shadow:
    inset 0 2px 0 #ffffff,
    0 3px 0 #8f5c1e;
  font-size: 1.48rem;
  font-weight: 900;
  line-height: 1;
  color: var(--ink);
  font-variant-numeric: tabular-nums;
}

.target-badge:active {
  transform: translateY(2px);
}

.hook {
  align-self: center;
  margin-top: 16px;
  font-size: 1.35rem;
  font-weight: 900;
  color: #4f3822;
}

.empty-slot,
.coupled-car {
  position: relative;
  width: 68px;
  height: 62px;
  border-radius: 16px;
  display: grid;
  place-items: center;
  flex-shrink: 0;
}

.empty-slot {
  margin-bottom: 8px;
  border: 2.6px dashed rgba(94, 68, 44, 0.55);
  background: rgba(255, 253, 246, 0.62);
  color: rgba(94, 68, 44, 0.65);
  font-size: 1.45rem;
  font-weight: 800;
}

.coupled-car {
  margin-bottom: 8px;
  padding: 0 0 4px;
  border: 2.6px solid var(--line);
  background: linear-gradient(180deg, #ffd89c 0%, #f4a261 100%);
  box-shadow:
    inset 0 2px 0 rgba(255, 255, 255, 0.65),
    0 3px 0 #8a5628;
}

.coupled-car[data-tint='teal'] {
  background: linear-gradient(180deg, #8ee3d8 0%, #3bb8a8 100%);
}

.coupled-car[data-tint='coral'] {
  background: linear-gradient(180deg, #ffb49e 0%, #e76f51 100%);
}

.coupled-car[data-tint='berry'] {
  background: linear-gradient(180deg, #f5b3d1 0%, #d96b9c 100%);
}

.coupled-car[data-tint='mint'] {
  background: linear-gradient(180deg, #bce995 0%, #7cb855 100%);
}

.car-num {
  font-size: 1.72rem;
  font-weight: 900;
  color: #fffdf8;
  text-shadow:
    0 2px 0 rgba(59, 42, 26, 0.55),
    -1.2px 0 0 #3b2a1a,
    1.2px 0 0 #3b2a1a,
    0 -1.2px 0 #3b2a1a;
  font-variant-numeric: tabular-nums;
}

.wheels {
  position: absolute;
  left: 8px;
  right: 8px;
  bottom: -9px;
  display: flex;
  justify-content: space-between;
  pointer-events: none;
}

.wheels i {
  width: 15px;
  height: 15px;
  border-radius: 50%;
  border: 2.4px solid #3b2a1a;
  background: radial-gradient(circle, #f6c453 0 38%, #4a3728 42% 100%);
}

.track-bed {
  position: relative;
  display: grid;
  gap: 4px;
  padding: 6px 8px 4px;
  border-radius: 16px;
  background: rgba(94, 66, 38, 0.2);
}

.rail-line {
  height: 4px;
  border-radius: 999px;
  background: #6c5846;
  box-shadow: 0 1px 0 rgba(255, 255, 255, 0.45);
}

.gauge {
  display: grid;
  grid-auto-flow: column;
  grid-auto-columns: minmax(14px, 1fr);
  gap: 4px;
  align-items: center;
  min-height: 24px;
}

.sleeper {
  position: relative;
  height: 16px;
  border-radius: 5px;
  border: 1.8px solid rgba(59, 42, 26, 0.55);
  background: rgba(255, 250, 238, 0.58);
}

.sleeper.car1 {
  background: #2a9d8f;
  border-color: #3b2a1a;
}

.sleeper.car2 {
  background: #f6c453;
  border-color: #3b2a1a;
}

.sleeper.missing {
  border-style: dashed;
  border-color: #c94e31;
  background: rgba(255, 235, 224, 0.82);
}

.sleeper.over {
  background: #e76f51;
  border-color: #3b2a1a;
}

.flag {
  position: absolute;
  right: -5px;
  top: -15px;
  font-size: 0.9rem;
  line-height: 1;
  pointer-events: none;
}

.badge {
  position: absolute;
  left: 50%;
  top: 44%;
  width: 54px;
  height: 54px;
  transform: translate(-50%, -50%);
  pointer-events: none;
  z-index: 5;
  filter: drop-shadow(0 4px 8px rgba(59, 42, 26, 0.25));
}

@media (max-height: 680px) {
  .train-stage {
    padding: 8px 8px 8px;
    gap: 6px;
  }

  .consist {
    min-height: 78px;
  }

  .loco {
    width: 98px;
    height: 76px;
  }

  .empty-slot,
  .coupled-car {
    width: 58px;
    height: 52px;
  }
}

@keyframes chug-out {
  0% {
    transform: translateX(0);
  }
  20% {
    transform: translateX(-6px);
  }
  100% {
    transform: translateX(115%);
  }
}

@keyframes train-shake {
  25% {
    transform: translateX(-6px);
  }
  75% {
    transform: translateX(6px);
  }
}
</style>
