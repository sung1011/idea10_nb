<script setup lang="ts">
import { computed } from 'vue'
import { currentCrocProblem, type CrocPlay } from '../logic/crocMove'
import { formatCrocSide, type CrocSide } from '../logic/crocProblem'

const props = defineProps<{
  play: CrocPlay
}>()

const problem = computed(() => currentCrocProblem(props.play))
const revealing = computed(() => props.play.motion === 'chomp' || props.play.motion === 'shake')

function rangeList(count: number) {
  return Array.from({ length: Math.max(0, count) }, (_, idx) => idx)
}

function hintBlocks(side: CrocSide) {
  if (side.kind === 'num') {
    return { mode: 'num' as const, first: rangeList(side.value), second: [] as number[], remain: side.value }
  }
  if (side.op === '+') {
    return { mode: 'add' as const, first: rangeList(side.a), second: rangeList(side.b), remain: side.value }
  }
  return { mode: 'sub' as const, first: rangeList(side.a), second: [] as number[], remain: side.value }
}

const leftHint = computed(() => hintBlocks(problem.value.left))
const rightHint = computed(() => hintBlocks(problem.value.right))
</script>

<template>
  <div class="croc-stage" data-croc-stage :data-motion="play.motion">
    <div class="river-grid">
      <!-- 左侧木桩托盘 -->
      <div class="stump left" data-croc-side="left">
        <p class="plaque">{{ formatCrocSide(problem.left) }}</p>

        <div v-if="revealing" class="tower-wrap" data-croc-tower="left" :data-count="problem.left.value">
          <span class="tower-total">{{ problem.left.value }}</span>
          <div class="tower">
            <span
              v-for="n in rangeList(problem.left.value)"
              :key="`lt${n}`"
              class="tower-block teal"
            />
          </div>
        </div>

        <div v-else-if="play.showHint" class="mini-hint" data-croc-mini-hint="left">
          <div class="mini-grid">
            <i
              v-for="n in leftHint.first"
              :key="`lf${n}`"
              class="dot teal"
              :class="{ gone: leftHint.mode === 'sub' && n >= leftHint.remain }"
            />
          </div>
          <template v-if="leftHint.mode === 'add'">
            <span class="mini-plus">+</span>
            <div class="mini-grid">
              <i v-for="n in leftHint.second" :key="`ls${n}`" class="dot gold" />
            </div>
          </template>
        </div>
      </div>

      <!-- 中央木雕小鳄鱼 -->
      <div
        class="croc-center"
        data-croc
        :data-jaw="play.picked || 'idle'"
        :class="play.motion"
      >
        <svg class="croc-art" viewBox="0 0 112 112" aria-hidden="true">
          <!-- 贴纸白边底衬 -->
          <circle cx="56" cy="58" r="46" fill="#fffdf8" stroke="#3b2a1a" stroke-width="2.8" />
          <circle cx="56" cy="58" r="41" fill="#dff5ea" />

          <!-- 张向左边的大嘴（＞） -->
          <g v-if="play.picked === '>'">
            <path d="M88 34 L62 58 L88 82 L94 72 L76 58 L94 44 Z" fill="#58c267" stroke="#3b2a1a" stroke-width="2.6" stroke-linejoin="round" />
            <path d="M88 34 L22 22 L54 58 L22 94 L88 82 Z" fill="#49b358" stroke="#3b2a1a" stroke-width="2.8" stroke-linejoin="round" />
            <path d="M25 27 L58 58 L25 89" fill="none" stroke="#ffd166" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round" />
            <!-- 小白牙 -->
            <polygon points="33,33 39,31 37,39" fill="#fffdf8" stroke="#3b2a1a" stroke-width="1.5" />
            <polygon points="44,43 50,41 48,49" fill="#fffdf8" stroke="#3b2a1a" stroke-width="1.5" />
            <polygon points="33,83 39,85 37,77" fill="#fffdf8" stroke="#3b2a1a" stroke-width="1.5" />
            <circle cx="72" cy="34" r="8.5" fill="#fffdf8" stroke="#3b2a1a" stroke-width="2.4" />
            <circle cx="70" cy="34" r="4" fill="#2b1e12" />
          </g>

          <!-- 张向右边的大嘴（＜） -->
          <g v-else-if="play.picked === '<'">
            <path d="M24 34 L50 58 L24 82 L18 72 L36 58 L18 44 Z" fill="#58c267" stroke="#3b2a1a" stroke-width="2.6" stroke-linejoin="round" />
            <path d="M24 34 L90 22 L58 58 L90 94 L24 82 Z" fill="#49b358" stroke="#3b2a1a" stroke-width="2.8" stroke-linejoin="round" />
            <path d="M87 27 L54 58 L87 89" fill="none" stroke="#ffd166" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round" />
            <polygon points="79,33 73,31 75,39" fill="#fffdf8" stroke="#3b2a1a" stroke-width="1.5" />
            <polygon points="68,43 62,41 64,49" fill="#fffdf8" stroke="#3b2a1a" stroke-width="1.5" />
            <polygon points="79,83 73,85 75,77" fill="#fffdf8" stroke="#3b2a1a" stroke-width="1.5" />
            <circle cx="40" cy="34" r="8.5" fill="#fffdf8" stroke="#3b2a1a" stroke-width="2.4" />
            <circle cx="42" cy="34" r="4" fill="#2b1e12" />
          </g>

          <!-- 一样多平嘴（＝） -->
          <g v-else-if="play.picked === '='">
            <ellipse cx="56" cy="64" rx="31" ry="24" fill="#58c267" stroke="#3b2a1a" stroke-width="2.7" />
            <circle cx="41" cy="38" r="9.5" fill="#58c267" stroke="#3b2a1a" stroke-width="2.5" />
            <circle cx="71" cy="38" r="9.5" fill="#58c267" stroke="#3b2a1a" stroke-width="2.5" />
            <circle cx="41" cy="38" r="6" fill="#fffdf8" stroke="#3b2a1a" stroke-width="2" />
            <circle cx="71" cy="38" r="6" fill="#fffdf8" stroke="#3b2a1a" stroke-width="2" />
            <circle cx="41" cy="38" r="2.8" fill="#2b1e12" />
            <circle cx="71" cy="38" r="2.8" fill="#2b1e12" />
            <rect x="34" y="55" width="44" height="7" rx="3.5" fill="#ffd166" stroke="#3b2a1a" stroke-width="2.2" />
            <rect x="34" y="68" width="44" height="7" rx="3.5" fill="#ffd166" stroke="#3b2a1a" stroke-width="2.2" />
          </g>

          <!-- 默认待命好奇正脸 -->
          <g v-else>
            <path d="M38 26 L43 18 L48 26 M64 26 L69 18 L74 26" fill="#f6c453" stroke="#3b2a1a" stroke-width="2.2" stroke-linejoin="round" />
            <ellipse cx="56" cy="63" rx="30" ry="24" fill="#58c267" stroke="#3b2a1a" stroke-width="2.7" />
            <ellipse cx="56" cy="69" rx="20" ry="13" fill="#e9f7ca" stroke="#3b2a1a" stroke-width="1.8" />
            <circle cx="41" cy="39" r="10" fill="#58c267" stroke="#3b2a1a" stroke-width="2.5" />
            <circle cx="71" cy="39" r="10" fill="#58c267" stroke="#3b2a1a" stroke-width="2.5" />
            <circle cx="41" cy="39" r="6.2" fill="#fffdf8" stroke="#3b2a1a" stroke-width="2" />
            <circle cx="71" cy="39" r="6.2" fill="#fffdf8" stroke="#3b2a1a" stroke-width="2" />
            <circle cx="42" cy="39" r="3" fill="#2b1e12" />
            <circle cx="70" cy="39" r="3" fill="#2b1e12" />
            <circle cx="34" cy="57" r="3.6" fill="#ff7b66" opacity="0.78" />
            <circle cx="78" cy="57" r="3.6" fill="#ff7b66" opacity="0.78" />
            <text x="56" y="76" text-anchor="middle" font-size="22" font-weight="900" fill="#3b2a1a">?</text>
          </g>
        </svg>
      </div>

      <!-- 右侧木桩托盘 -->
      <div class="stump right" data-croc-side="right">
        <p class="plaque">{{ formatCrocSide(problem.right) }}</p>

        <div v-if="revealing" class="tower-wrap" data-croc-tower="right" :data-count="problem.right.value">
          <span class="tower-total">{{ problem.right.value }}</span>
          <div class="tower">
            <span
              v-for="n in rangeList(problem.right.value)"
              :key="`rt${n}`"
              class="tower-block coral"
            />
          </div>
        </div>

        <div v-else-if="play.showHint" class="mini-hint" data-croc-mini-hint="right">
          <div class="mini-grid">
            <i
              v-for="n in rightHint.first"
              :key="`rf${n}`"
              class="dot coral"
              :class="{ gone: rightHint.mode === 'sub' && n >= rightHint.remain }"
            />
          </div>
          <template v-if="rightHint.mode === 'add'">
            <span class="mini-plus">+</span>
            <div class="mini-grid">
              <i v-for="n in rightHint.second" :key="`rs${n}`" class="dot gold" />
            </div>
          </template>
        </div>
      </div>
    </div>

    <!-- 对错反馈浮标 -->
    <div v-if="play.motion === 'chomp'" class="feedback-badge" data-croc-feedback="correct" aria-hidden="true">
      <svg viewBox="0 0 48 48">
        <circle cx="24" cy="24" r="21" fill="#2a9d8f" stroke="#3b2a1a" stroke-width="3" />
        <path d="M14 24.5 L21 31.5 L34.5 17.5" fill="none" stroke="#fffdf8" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round" />
      </svg>
    </div>
    <div v-else-if="play.motion === 'shake'" class="feedback-badge" data-croc-feedback="wrong" aria-hidden="true">
      <svg viewBox="0 0 48 48">
        <circle cx="24" cy="24" r="21" fill="#f4a261" stroke="#3b2a1a" stroke-width="3" />
        <path d="M31 18 A10 10 0 1 0 33 27 M31 12 V19 H24" fill="none" stroke="#3b2a1a" stroke-width="3.8" stroke-linecap="round" stroke-linejoin="round" />
      </svg>
    </div>
  </div>
</template>

<style scoped>
.croc-stage {
  position: relative;
  padding: 16px 10px 18px;
  border: 3px solid var(--line);
  border-radius: 28px;
  background:
    radial-gradient(ellipse 65% 42% at 50% 15%, rgba(255, 255, 255, 0.65) 0%, transparent 72%),
    linear-gradient(180deg, #c9f0e8 0%, #9de0d4 62%, #d8be94 62%, #c6a574 100%);
  box-shadow:
    inset 0 3px 0 rgba(255, 255, 255, 0.72),
    0 5px 0 #8a643b,
    0 10px 18px rgba(59, 42, 26, 0.12);
}

.river-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
  align-items: center;
  gap: 8px;
  min-height: 184px;
}

.stump {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  min-height: 158px;
  padding: 12px 6px 12px;
  border: 2.6px solid var(--line);
  border-radius: 22px;
  background:
    repeating-linear-gradient(
      180deg,
      rgba(184, 136, 82, 0.08) 0px,
      rgba(184, 136, 82, 0.08) 2px,
      transparent 2px,
      transparent 14px
    ),
    linear-gradient(180deg, #fffbf2 0%, #f1d8b2 100%);
  box-shadow:
    inset 0 2px 0 #ffffff,
    0 4px 0 #956b3f;
}

.plaque {
  margin: auto 0;
  font-size: clamp(1.58rem, 6.2vw, 2.15rem);
  font-weight: 900;
  line-height: 1.1;
  text-align: center;
  color: var(--ink);
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}

.tower-wrap {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-end;
  gap: 3px;
  min-height: 108px;
}

.tower-total {
  padding: 1px 8px;
  border: 2px solid var(--line);
  border-radius: 999px;
  background: #fffdf8;
  font-size: 0.92rem;
  font-weight: 900;
  font-variant-numeric: tabular-nums;
}

.tower {
  display: flex;
  flex-direction: column-reverse;
  gap: 2px;
}

.tower-block {
  width: 34px;
  height: 7px;
  border-radius: 3px;
  border: 1.5px solid #3b2a1a;
}

.tower-block.teal {
  background: #2a9d8f;
}

.tower-block.coral {
  background: #e76f51;
}

.mini-hint {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 3px;
  padding: 5px 6px;
  border-radius: 12px;
  background: rgba(226, 195, 150, 0.45);
}

.mini-grid {
  display: flex;
  flex-wrap: wrap;
  max-width: 62px;
  gap: 3px;
  justify-content: center;
}

.dot {
  width: 10px;
  height: 10px;
  border-radius: 3px;
  border: 1.5px solid #3b2a1a;
}

.dot.teal {
  background: #2a9d8f;
}

.dot.coral {
  background: #e76f51;
}

.dot.gold {
  background: #f6c453;
}

.dot.gone {
  background: transparent;
  border-style: dashed;
  opacity: 0.55;
}

.mini-plus {
  font-size: 0.8rem;
  font-weight: 900;
  line-height: 1;
}

.croc-center {
  width: clamp(78px, 23vw, 98px);
  height: clamp(78px, 23vw, 98px);
  flex-shrink: 0;
  filter: drop-shadow(0 5px 8px rgba(34, 68, 48, 0.25));
}

.croc-center.chomp {
  animation: croc-pop 0.42s ease 2;
}

.croc-center.shake {
  animation: croc-shake 0.34s ease 2;
}

.croc-art {
  width: 100%;
  height: 100%;
  display: block;
}

.feedback-badge {
  position: absolute;
  left: 50%;
  top: 18px;
  width: 44px;
  height: 44px;
  transform: translateX(-50%);
  pointer-events: none;
  filter: drop-shadow(0 3px 6px rgba(59, 42, 26, 0.25));
}

@media (max-height: 680px) {
  .croc-stage {
    padding: 10px 8px 12px;
  }

  .river-grid {
    min-height: 146px;
  }

  .stump {
    min-height: 132px;
    padding: 8px 5px;
  }
}

@keyframes croc-pop {
  50% {
    transform: scale(1.1);
  }
}

@keyframes croc-shake {
  25% {
    transform: translateX(-5px);
  }
  75% {
    transform: translateX(5px);
  }
}
</style>
