<script setup lang="ts">
import progressLabel from '../components/progressLabel.vue'
import crocStage from '../components/crocStage.vue'
import type { CrocPlay } from '../logic/crocMove'
import type { CrocSign } from '../logic/crocProblem'

defineProps<{
  play: CrocPlay
}>()

const emit = defineEmits<{
  choose: [sign: CrocSign]
  hint: []
}>()

const keys: { sign: CrocSign; symbol: string; label: string }[] = [
  { sign: '>', symbol: '＞', label: '左边大（大于）' },
  { sign: '=', symbol: '＝', label: '两边一样多（等于）' },
  { sign: '<', symbol: '＜', label: '右边大（小于）' },
]
</script>

<template>
  <section class="croc-view" data-croc-view>
    <progress-label :index="play.index" :total="play.problems.length" />

    <croc-stage :play="play" />

    <button
      type="button"
      class="hint-btn"
      data-croc-hint
      :disabled="play.moving || play.locked || play.settled"
      @click="emit('hint')"
    >
      <svg class="cube-icon" viewBox="0 0 24 24" aria-hidden="true">
        <polygon points="12,3 21,8 12,13 3,8" fill="#52cfc0" stroke="#3b2a1a" stroke-width="1.8" stroke-linejoin="round" />
        <polygon points="3,8 12,13 12,21 3,16" fill="#2a9d8f" stroke="#3b2a1a" stroke-width="1.8" stroke-linejoin="round" />
        <polygon points="12,13 21,8 21,16 12,21" fill="#1d7066" stroke="#3b2a1a" stroke-width="1.8" stroke-linejoin="round" />
      </svg>
      <span>{{ play.showHint ? '收起积木' : '看积木' }}</span>
    </button>

    <div class="sign-pad" role="group" aria-label="选择大小符号">
      <button
        v-for="item in keys"
        :key="item.sign"
        type="button"
        class="sign-key"
        :class="{ active: play.picked === item.sign }"
        :data-croc-sign="item.sign"
        :aria-label="item.label"
        :disabled="play.moving || play.locked || play.settled"
        @click="emit('choose', item.sign)"
      >
        <svg class="jaw-hint" viewBox="0 0 44 30" aria-hidden="true">
          <g v-if="item.sign === '>'">
            <path d="M8 5 L34 15 L8 25 L14 15 Z" fill="#58c267" stroke="#3b2a1a" stroke-width="2.2" stroke-linejoin="round" />
            <polygon points="13,8 17,10 14,13" fill="#fffdf8" />
            <polygon points="13,22 17,20 14,17" fill="#fffdf8" />
            <circle cx="27" cy="11" r="2.3" fill="#fffdf8" stroke="#3b2a1a" stroke-width="1.4" />
          </g>
          <g v-else-if="item.sign === '='">
            <rect x="8" y="7" width="28" height="5.5" rx="2.7" fill="#58c267" stroke="#3b2a1a" stroke-width="2" />
            <rect x="8" y="17.5" width="28" height="5.5" rx="2.7" fill="#58c267" stroke="#3b2a1a" stroke-width="2" />
          </g>
          <g v-else>
            <path d="M36 5 L10 15 L36 25 L30 15 Z" fill="#58c267" stroke="#3b2a1a" stroke-width="2.2" stroke-linejoin="round" />
            <polygon points="31,8 27,10 30,13" fill="#fffdf8" />
            <polygon points="31,22 27,20 30,17" fill="#fffdf8" />
            <circle cx="17" cy="11" r="2.3" fill="#fffdf8" stroke="#3b2a1a" stroke-width="1.4" />
          </g>
        </svg>
        <span class="sym">{{ item.symbol }}</span>
      </button>
    </div>
  </section>
</template>

<style scoped>
.croc-view {
  display: grid;
  gap: 11px;
}

.hint-btn {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  justify-self: center;
  min-height: 46px;
  padding: 6px 18px 8px 14px;
  border: 2.5px solid var(--line);
  border-radius: 999px;
  background: linear-gradient(180deg, #fffdf9 0%, #f6e4c8 100%);
  box-shadow:
    inset 0 2px 0 #ffffff,
    inset 0 -2px 0 #e5caa3,
    0 3px 0 #9f7952;
  font-size: 0.98rem;
  font-weight: 800;
}

.hint-btn:active:not(:disabled) {
  transform: translateY(2px);
}

.cube-icon {
  width: 21px;
  height: 21px;
}

.sign-pad {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;
}

.sign-key {
  min-height: 84px;
  padding: 10px 8px 12px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
  border: 2.8px solid var(--line);
  border-radius: 24px;
  background: linear-gradient(180deg, #fffefb 0%, #f6e4c6 100%);
  box-shadow: var(--bevel-paper);
}

.sign-key.active {
  background: linear-gradient(180deg, #ffe8a8 0%, #f6c453 100%);
}

.sign-key:active:not(:disabled) {
  transform: translateY(3px);
}

.jaw-hint {
  width: 34px;
  height: 24px;
}

.sym {
  font-size: 2.2rem;
  font-weight: 900;
  line-height: 1;
  color: var(--ink);
}

@media (max-height: 680px) {
  .croc-view {
    gap: 7px;
  }

  .hint-btn {
    min-height: 36px;
    padding: 4px 14px 5px 11px;
    font-size: 0.9rem;
  }

  .sign-key {
    min-height: 66px;
    padding: 6px 6px 8px;
  }

  .sym {
    font-size: 1.85rem;
  }
}

@media (min-width: 760px) and (orientation: landscape) {
  .croc-view {
    grid-template-columns: minmax(0, 1.3fr) minmax(0, 0.8fr);
    align-items: center;
    gap: 12px 22px;
  }

  .croc-view > :first-child {
    grid-column: 1 / -1;
  }

  .croc-view > :deep(.croc-stage) {
    grid-column: 1;
    grid-row: 2 / span 2;
  }

  .hint-btn,
  .sign-pad {
    grid-column: 2;
  }
}
</style>
