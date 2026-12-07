<script setup lang="ts">
import bowlBean from './bowlBean.vue'
import type { BowlIntro } from '../logic/bowlMove'

const props = defineProps<{
  visible: number
  total: number
  hidden: number
  open: boolean
  motion: string
  intro: BowlIntro
  input: string
}>()

const emit = defineEmits<{
  help: []
}>()

function dots(count: number) {
  return Array.from({ length: Math.max(0, count) }, (_, index) => index)
}

function stayTone(index: number): 0 | 2 {
  return index % 2 === 0 ? 0 : 2
}

function lidState() {
  if (props.open) return 'open'
  if (props.intro === 'bounce') return 'away'
  return 'closed'
}

function showTakeCluster() {
  return !props.open && (props.intro === 'bounce' || props.intro === 'cover')
}

function showInput() {
  return props.intro === '' && !props.open
}
</script>

<template>
  <div
    class="stage"
    data-bowl
    :data-motion="motion"
    :data-intro="intro || 'idle'"
    :data-lid="lidState()"
  >
    <button
      type="button"
      class="total"
      data-bowl-total
      :aria-label="`${total}`"
      @click="emit('help')"
    >
      {{ total }}
    </button>

    <div class="tabletop">
      <div class="pile" data-pile :data-count="intro === 'bounce' ? total : visible">
        <div class="dish">
          <div class="stay" data-visible :data-count="visible">
            <bowl-bean
              v-for="item in dots(visible)"
              :key="`s${item}`"
              :tone="stayTone(item)"
              class="jumper"
              :style="{ animationDelay: `${(item % 5) * 0.07}s` }"
            />
          </div>
          <div
            v-if="showTakeCluster() && hidden > 0"
            class="take"
            data-take
            :data-count="hidden"
            :class="{ scoop: intro === 'cover', rest: intro === '' }"
          >
            <bowl-bean
              v-for="item in dots(hidden)"
              :key="`t${item}`"
              :tone="1"
              class="jumper"
              :style="{ animationDelay: `${(item % 4) * 0.08}s` }"
            />
          </div>
        </div>
      </div>

      <div
        class="bag-side"
        :class="{ shake: motion === 'shake', enter: intro === 'cover' }"
        data-lid
        data-mouse
      >
        <div class="duo">
          <svg class="mouse" viewBox="0 0 68 78" aria-hidden="true">
            <path
              d="M49 65 C61 65 64 53 58 47"
              fill="none"
              stroke="#e5989b"
              stroke-width="4"
              stroke-linecap="round"
            />
            <path
              d="M49 65 C61 65 64 53 58 47"
              fill="none"
              stroke="#3b2a1a"
              stroke-width="1.6"
              stroke-linecap="round"
              opacity="0.65"
            />
            <circle cx="15" cy="18" r="10.5" fill="#f3e6d3" stroke="#3b2a1a" stroke-width="2.3" />
            <circle cx="15" cy="18.5" r="6" fill="#f4b0ad" />
            <circle cx="45" cy="18" r="10.5" fill="#f3e6d3" stroke="#3b2a1a" stroke-width="2.3" />
            <circle cx="45" cy="18.5" r="6" fill="#f4b0ad" />
            <ellipse cx="30" cy="52" rx="17.5" ry="20" fill="#f6ecdc" stroke="#3b2a1a" stroke-width="2.4" />
            <ellipse cx="30" cy="55" rx="11.5" ry="13" fill="#fffaf2" />
            <ellipse cx="30" cy="31" rx="17" ry="14.5" fill="#f6ecdc" stroke="#3b2a1a" stroke-width="2.4" />
            <circle cx="19" cy="34" r="2.8" fill="#f2948d" opacity="0.55" />
            <circle cx="41" cy="34" r="2.8" fill="#f2948d" opacity="0.55" />
            <circle cx="23.5" cy="29.5" r="2.3" fill="#3b2a1a" />
            <circle cx="36.5" cy="29.5" r="2.3" fill="#3b2a1a" />
            <circle cx="24.2" cy="28.8" r="0.75" fill="#fff" />
            <circle cx="37.2" cy="28.8" r="0.75" fill="#fff" />
            <ellipse cx="30" cy="32.5" rx="2.1" ry="1.5" fill="#e76f51" />
            <path d="M26.5 35.5 q3.5 2.6 7 0" fill="none" stroke="#3b2a1a" stroke-width="1.6" stroke-linecap="round" />
            <path d="M11 31 h6 M11 35 l6 -1 M43 31 h6 M43 34 l6 1" stroke="#3b2a1a" stroke-width="1.4" stroke-linecap="round" opacity="0.7" />
            <ellipse cx="21" cy="49" rx="4.2" ry="3" transform="rotate(20 21 49)" fill="#f3e6d3" stroke="#3b2a1a" stroke-width="1.8" />
            <ellipse cx="39" cy="49" rx="4.2" ry="3" transform="rotate(-20 39 49)" fill="#f3e6d3" stroke="#3b2a1a" stroke-width="1.8" />
            <ellipse cx="22" cy="71" rx="5.5" ry="3" fill="#f4b0ad" stroke="#3b2a1a" stroke-width="1.8" />
            <ellipse cx="38" cy="71" rx="5.5" ry="3" fill="#f4b0ad" stroke="#3b2a1a" stroke-width="1.8" />
          </svg>

          <div class="sack" data-sack>
            <svg class="sack-art" viewBox="0 0 92 96" aria-hidden="true">
              <path
                d="M27 22 C22 12 29 5 36 10 C41 4 51 4 56 10 C63 5 70 12 65 22 Z"
                fill="#c9935b"
                stroke="#3b2a1a"
                stroke-width="2.4"
                stroke-linejoin="round"
              />
              <path
                d="M28 24 C12 40 10 74 18 84 C26 92 66 92 74 84 C82 74 80 40 64 24 Z"
                fill="#d8a46c"
                stroke="#3b2a1a"
                stroke-width="2.6"
                stroke-linejoin="round"
              />
              <path
                d="M64 32 C74 46 73 72 65 82"
                fill="none"
                stroke="#b57d45"
                stroke-width="4"
                stroke-linecap="round"
                opacity="0.45"
              />
              <rect x="27" y="21" width="38" height="7" rx="3.5" fill="#a86d36" stroke="#3b2a1a" stroke-width="2.2" />
              <circle cx="54" cy="25" r="4" fill="#bd7e43" stroke="#3b2a1a" stroke-width="2" />
              <path d="M55 28 l5 11 M52 28 l-2 12" stroke="#3b2a1a" stroke-width="2.2" stroke-linecap="round" />
              <rect
                v-if="!open"
                x="26"
                y="40"
                width="40"
                height="38"
                rx="9"
                fill="#fff6e6"
                stroke="#7d5632"
                stroke-width="2"
                stroke-dasharray="4 3"
              />
            </svg>
            <p
              v-if="showInput()"
              class="guess"
              data-bag-input
              aria-live="polite"
            >
              <span class="blank">{{ input || '?' }}</span>
            </p>
            <div v-if="open" class="inside" data-revealed :data-count="hidden">
              <bowl-bean v-for="item in dots(hidden)" :key="`h${item}`" :tone="1" class="jumper" />
            </div>
          </div>
        </div>
      </div>
    </div>

    <div
      v-if="motion === 'cheer' || motion === 'shake'"
      class="feedback"
      :data-feedback="motion === 'cheer' ? 'ok' : 'retry'"
      aria-hidden="true"
    >
      <svg v-if="motion === 'cheer'" class="mark" viewBox="0 0 80 80">
        <circle cx="40" cy="40" r="34" fill="#37b24d" stroke="#1e5c2a" stroke-width="4" />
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
  display: grid;
  padding-top: 24px;
}

.total {
  position: absolute;
  top: 0;
  left: 50%;
  z-index: 3;
  transform: translateX(-50%);
  min-width: 82px;
  min-height: 62px;
  padding: 2px 18px 5px;
  border: 2.8px solid var(--line);
  border-radius: 999px;
  background:
    repeating-linear-gradient(
      180deg,
      rgba(166, 114, 62, 0.1) 0px,
      rgba(166, 114, 62, 0.1) 2px,
      transparent 2px,
      transparent 10px
    ),
    linear-gradient(180deg, #f8dfb9 0%, #dfc499 45%, #d6af7a 100%);
  box-shadow:
    inset 0 2px 0 rgba(255, 253, 248, 0.85),
    0 4px 0 #7f542b,
    0 6px 12px rgba(59, 42, 26, 0.2);
  font-size: clamp(2.15rem, 10.5vw, 2.75rem);
  font-weight: 800;
  line-height: 1;
  font-variant-numeric: tabular-nums;
}

.total:active {
  transform: translate(-50%, 2px);
  box-shadow:
    inset 0 2px 0 rgba(255, 253, 248, 0.85),
    0 2px 0 #7f542b;
}

.tabletop {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1.08fr);
  gap: 8px;
  align-items: center;
  min-height: 174px;
  padding: 42px 10px 14px;
  border: 2.8px solid var(--line);
  border-radius: 26px;
  background:
    repeating-linear-gradient(
      180deg,
      rgba(148, 96, 46, 0.09) 0px,
      rgba(148, 96, 46, 0.09) 2px,
      transparent 2px,
      transparent 18px
    ),
    linear-gradient(180deg, #e5be8d 0%, #d4a66e 72%, #c29158 100%);
  box-shadow:
    inset 0 2px 0 rgba(255, 248, 235, 0.65),
    inset 0 -5px 0 rgba(112, 70, 30, 0.28),
    0 5px 0 #7c5128,
    0 10px 18px rgba(59, 42, 26, 0.14);
}

.pile {
  position: relative;
  min-width: 0;
  display: grid;
  place-items: center;
}

.dish {
  width: 100%;
  min-height: 108px;
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  align-content: center;
  align-items: center;
  gap: 4px;
  padding: 10px 8px;
  border: 2.8px solid var(--line);
  border-radius: 999px;
  background: radial-gradient(ellipse at 50% 42%, #f9e6c7 0%, #e4be8b 72%, #c7965d 100%);
  box-shadow:
    inset 0 5px 8px rgba(92, 56, 22, 0.28),
    0 4px 0 #8b5c30,
    0 6px 10px rgba(59, 42, 26, 0.16);
}

.stay {
  display: grid;
  grid-template-columns: repeat(5, auto);
  justify-content: center;
  align-content: center;
  gap: 4px;
  min-height: 28px;
}

.take,
.inside {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  align-content: center;
  gap: 3px;
  max-width: 132px;
  min-height: 28px;
}

.take {
  position: relative;
  padding: 4px;
  border-radius: 16px;
  background: rgba(255, 243, 209, 0.45);
}

.take.scoop {
  animation: scoop 0.7s ease-in forwards;
}

.bag-side {
  position: relative;
  min-width: 0;
  display: flex;
  align-items: flex-end;
  justify-content: center;
  z-index: 1;
}

.duo {
  display: flex;
  align-items: flex-end;
  justify-content: center;
  gap: 0;
}

.stage[data-intro='bounce'] .bag-side {
  opacity: 0;
  transform: translate(28%, -56%);
}

.stage[data-intro='cover'] .bag-side {
  animation: land 0.7s ease-out forwards;
}

.mouse {
  display: block;
  width: 74px;
  height: 85px;
  margin-right: -12px;
  z-index: 2;
  flex-shrink: 0;
  filter: drop-shadow(0 3px 3px rgba(59, 42, 26, 0.2));
}

.sack {
  position: relative;
  width: 102px;
  height: 106px;
  flex-shrink: 0;
  filter: drop-shadow(0 4px 4px rgba(59, 42, 26, 0.2));
}

.sack-art {
  display: block;
  width: 102px;
  height: 106px;
}

.guess {
  position: absolute;
  left: 50%;
  top: 61%;
  margin: 0;
  transform: translate(-50%, -50%);
  pointer-events: none;
}

.blank {
  display: block;
  min-width: 1.15em;
  font-size: clamp(1.75rem, 8vw, 2.15rem);
  font-weight: 800;
  line-height: 1;
  color: #3b2a1a;
  text-align: center;
}

.inside {
  position: absolute;
  inset: 30px 10px 10px;
  padding: 4px;
  border-radius: 16px;
  background: rgba(255, 250, 238, 0.88);
}

.bag-side.shake {
  animation: shake 0.2s ease-in-out 4;
}

.stage[data-intro='bounce'] .jumper {
  animation: hop 0.42s ease-in-out infinite;
}

.stage[data-motion='cheer'] .jumper {
  animation: hop 0.45s ease 2;
}

.feedback {
  position: absolute;
  left: 74%;
  top: 48%;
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
  width: 14px;
  height: 14px;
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
    transform: translateY(-8px);
  }
}

@keyframes scoop {
  0% {
    transform: translate(0, 0) scale(1);
    opacity: 1;
  }
  100% {
    transform: translate(78%, 8%) scale(0.72);
    opacity: 0.15;
  }
}

@keyframes land {
  0% {
    opacity: 0;
    transform: translate(28%, -56%);
  }
  100% {
    opacity: 1;
    transform: translate(0, 0);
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
  .bag-side.shake,
  .stage[data-intro='bounce'] .jumper,
  .stage[data-motion='cheer'] .jumper,
  .take.scoop,
  .stage[data-intro='cover'] .bag-side,
  .mark,
  .spark {
    animation: none;
  }

  .stage[data-intro='bounce'] .bag-side,
  .stage[data-intro='cover'] .bag-side {
    opacity: 1;
    transform: none;
  }
}
</style>
