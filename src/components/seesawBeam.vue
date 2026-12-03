<script setup lang="ts">
import seesawApple from './seesawApple.vue'

defineProps<{
  left: number
  right: number
  tilt: number
  motion: string
}>()

const emit = defineEmits<{
  help: []
}>()

function dots(count: number) {
  return Array.from({ length: Math.max(0, count) }, (_, index) => index)
}
</script>

<template>
  <div class="stage" data-seesaw :data-motion="motion" :data-tilt="tilt">
    <svg class="meadow" viewBox="0 0 360 220" preserveAspectRatio="none" aria-hidden="true">
      <path d="M0 148 Q95 134 185 146 T360 142 L360 220 L0 220 Z" fill="#b7dc8e" />
      <path d="M0 170 Q120 158 240 172 T360 166 L360 220 L0 220 Z" fill="#98c76a" />
      <ellipse cx="180" cy="204" rx="58" ry="8" fill="rgba(68, 102, 38, 0.22)" />
      <circle cx="34" cy="184" r="5.5" fill="#f48b70" />
      <circle cx="34" cy="184" r="2.2" fill="#ffe699" />
      <circle cx="62" cy="194" r="4.2" fill="#ffd166" />
      <circle cx="324" cy="182" r="5.5" fill="#ffd166" />
      <circle cx="324" cy="182" r="2.2" fill="#e76f51" />
      <circle cx="296" cy="195" r="4.2" fill="#fffdf8" />
    </svg>

    <div class="beam-wrap" :style="{ transform: `rotate(${tilt}deg)` }">
      <div class="beam" data-beam>
        <div class="pan left" data-pan="left" :data-count="left">
          <p class="now" data-left-count>{{ left }}</p>
          <div class="basket">
            <div class="fruit">
              <seesaw-apple v-for="item in dots(left)" :key="`l${item}`" :size="22" />
            </div>
          </div>
        </div>
        <div class="pan right" data-pan="right" :data-count="right">
          <button type="button" class="goal" data-right-target :aria-label="`${right}`" @click="emit('help')">
            {{ right }}
          </button>
          <div class="basket">
            <div class="fruit">
              <seesaw-apple v-for="item in dots(right)" :key="`r${item}`" :size="22" />
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="fulcrum" data-fulcrum aria-hidden="true">
      <svg viewBox="0 0 76 70">
        <path
          d="M10 64 L29 12 Q38 1 47 12 L66 64 Q68 68 62 68 L14 68 Q8 68 10 64 Z"
          fill="#c98e54"
          stroke="#3b2a1a"
          stroke-width="2.8"
          stroke-linejoin="round"
        />
        <path d="M24 64 L33 22" stroke="#ad7239" stroke-width="2.2" stroke-linecap="round" opacity="0.6" />
        <path d="M52 64 L43 22" stroke="#ad7239" stroke-width="2.2" stroke-linecap="round" opacity="0.6" />
        <circle cx="38" cy="17" r="6.5" fill="#f6c453" stroke="#3b2a1a" stroke-width="2.4" />
        <line x1="35.5" y1="19.5" x2="40.5" y2="14.5" stroke="#8f6118" stroke-width="1.8" stroke-linecap="round" />
      </svg>
    </div>

    <div
      v-if="motion === 'cheer' || motion === 'hold'"
      class="feedback"
      :data-feedback="motion === 'cheer' ? 'ok' : 'retry'"
      aria-hidden="true"
      style="pointer-events: none"
    >
      <svg v-if="motion === 'cheer'" class="mark" viewBox="0 0 80 80">
        <circle cx="40" cy="40" r="34" fill="#37b24d" stroke="#1e5c2a" stroke-width="4" />
        <path d="M18 26 A26 26 0 0 1 56 16" fill="none" stroke="#8ce99a" stroke-width="4" stroke-linecap="round" opacity="0.7" />
        <path
          d="M24 42 L36 54 L58 26"
          fill="none"
          stroke="#fff"
          stroke-width="8"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </svg>
      <svg v-else class="mark" viewBox="0 0 80 80">
        <circle cx="40" cy="40" r="34" fill="#f08c00" stroke="#9c4a00" stroke-width="4" />
        <path d="M52 26 A18 18 0 1 0 54 50" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" />
        <path d="M48 14 L62 30 L44 30 Z" fill="#fff" />
      </svg>
      <svg v-if="motion === 'cheer'" class="spark s1" viewBox="0 0 12 12">
        <path d="M6 0 L7.2 4.8 L12 6 L7.2 7.2 L6 12 L4.8 7.2 L0 6 L4.8 4.8 Z" fill="#ffd43b" stroke="#c9a227" stroke-width="0.6" />
      </svg>
      <svg v-if="motion === 'cheer'" class="spark s2" viewBox="0 0 12 12">
        <path d="M6 0 L7.2 4.8 L12 6 L7.2 7.2 L6 12 L4.8 7.2 L0 6 L4.8 4.8 Z" fill="#ffd43b" stroke="#c9a227" stroke-width="0.6" />
      </svg>
      <svg v-if="motion === 'cheer'" class="spark s3" viewBox="0 0 12 12">
        <path d="M6 0 L7.2 4.8 L12 6 L7.2 7.2 L6 12 L4.8 7.2 L0 6 L4.8 4.8 Z" fill="#ffd43b" stroke="#c9a227" stroke-width="0.6" />
      </svg>
      <svg v-if="motion === 'cheer'" class="spark s4" viewBox="0 0 12 12">
        <path d="M6 0 L7.2 4.8 L12 6 L7.2 7.2 L6 12 L4.8 7.2 L0 6 L4.8 4.8 Z" fill="#ffd43b" stroke="#c9a227" stroke-width="0.6" />
      </svg>
    </div>
  </div>
</template>

<style scoped>
.stage {
  position: relative;
  overflow: hidden;
  min-height: 214px;
  padding: 30px 18px 56px;
  border: 2.5px solid var(--line);
  border-radius: 26px;
  background: linear-gradient(180deg, #fcf4de 0%, #eff6d6 60%, #d4ebb2 100%);
  box-shadow:
    inset 0 2px 0 rgba(255, 255, 255, 0.8),
    0 4px 0 #9f7952,
    0 8px 16px rgba(59, 42, 26, 0.1);
}

.meadow {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
}

.stage[data-motion='hold'] {
  animation: shake 0.2s ease-in-out 4;
}

.beam-wrap {
  position: relative;
  z-index: 1;
  max-width: 284px;
  margin: 0 auto;
  transform-origin: 50% calc(100% - 7px);
  transition: transform 0.42s ease;
}

.beam {
  position: relative;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 28px;
  align-items: end;
  min-height: 98px;
  padding: 0 4px 13px;
}

.beam::after {
  content: '';
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 13px;
  border: 2.5px solid var(--line);
  border-radius: 999px;
  background: linear-gradient(180deg, #ecc089 0%, #cf9557 60%, #b1783c 100%);
  box-shadow: inset 0 2px 0 rgba(255, 248, 232, 0.7), 0 2px 4px rgba(59, 42, 26, 0.18);
}

.pan {
  display: grid;
  justify-items: center;
  gap: 0;
}

.basket {
  width: 100%;
  min-height: 58px;
  display: grid;
  place-items: center;
  padding: 10px 6px 7px;
  border: 2.5px solid var(--line);
  border-radius: 10px 10px 26px 26px;
  background:
    repeating-linear-gradient(
      90deg,
      rgba(156, 102, 48, 0.14) 0px,
      rgba(156, 102, 48, 0.14) 3px,
      transparent 3px,
      transparent 15px
    ),
    linear-gradient(180deg, #f5d8ae 0%, #d8ab72 100%);
  box-shadow:
    inset 0 4px 0 #fcebd0,
    inset 0 -4px 0 rgba(138, 86, 36, 0.3),
    0 3px 5px rgba(59, 42, 26, 0.15);
}

.goal,
.now {
  position: relative;
  z-index: 2;
  margin: 0 0 -8px;
  min-width: 38px;
  min-height: 32px;
  padding: 1px 9px;
  border: 2.2px solid var(--line);
  border-radius: 999px;
  background: linear-gradient(180deg, #fffdf9 0%, #f6e4c8 100%);
  box-shadow: inset 0 1.5px 0 #ffffff, 0 2px 0 #9e764e;
  font-size: 1.32rem;
  font-weight: 800;
  line-height: 1.15;
  text-align: center;
}

.goal:active {
  transform: translateY(1px);
}

.fruit {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 1px;
  max-width: 118px;
}

.stage[data-motion='cheer'] :deep(.apple) {
  animation: hop 0.45s ease 2;
}

.fulcrum {
  position: absolute;
  left: 50%;
  bottom: 6px;
  z-index: 2;
  width: 68px;
  height: 62px;
  transform: translateX(-50%);
  pointer-events: none;
}

.fulcrum svg {
  display: block;
  width: 100%;
  height: 100%;
  filter: drop-shadow(0 3px 3px rgba(59, 42, 26, 0.18));
}

.feedback {
  position: absolute;
  left: 50%;
  top: 46%;
  z-index: 4;
  width: 84px;
  height: 84px;
  pointer-events: none;
  transform: translate(-50%, -50%);
}

.mark {
  display: block;
  width: 84px;
  height: 84px;
  animation: pop 0.35s ease;
  filter: drop-shadow(0 5px 10px rgba(59, 42, 26, 0.25));
}

.spark {
  position: absolute;
  width: 15px;
  height: 15px;
  animation: twinkle 0.7s ease-in-out infinite;
}

.s1 {
  top: -8px;
  left: 6px;
}

.s2 {
  top: 10px;
  right: -8px;
  animation-delay: 0.12s;
}

.s3 {
  bottom: 2px;
  left: -8px;
  animation-delay: 0.24s;
}

.s4 {
  top: -4px;
  right: 16px;
  animation-delay: 0.36s;
}

@keyframes hop {
  0%,
  100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(-7px);
  }
}

@keyframes pop {
  0% {
    transform: scale(0.62);
  }
  70% {
    transform: scale(1.08);
  }
  100% {
    transform: scale(1);
  }
}

@keyframes twinkle {
  0%,
  100% {
    opacity: 0.35;
    transform: scale(0.7);
  }
  50% {
    opacity: 1;
    transform: scale(1);
  }
}

@keyframes shake {
  0%,
  100% {
    transform: translateX(0);
  }
  25% {
    transform: translateX(-5px);
  }
  75% {
    transform: translateX(5px);
  }
}

@media (prefers-reduced-motion: reduce) {
  .beam-wrap {
    transition: none;
  }

  .stage[data-motion='hold'],
  .stage[data-motion='cheer'] :deep(.apple),
  .mark,
  .spark {
    animation: none;
  }
}
</style>
