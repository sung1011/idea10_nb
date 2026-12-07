<script setup lang="ts">
import blockHint from '../components/blockHint.vue'
import numberKeypad from '../components/numberKeypad.vue'
import progressLabel from '../components/progressLabel.vue'
import type { Problem } from '../logic/makeProblem'

defineProps<{
  problem: Problem
  index: number
  total: number
  input: string
  showHint: boolean
  feedback: string
  locked: boolean
}>()

const emit = defineEmits<{
  digit: [value: string]
  del: []
  confirm: []
  hint: []
}>()
</script>

<template>
  <section class="practice">
    <progress-label :index="index" :total="total" />

    <div class="board" :class="{ shake: feedback === 'wrong' }">
      <p class="eq" aria-live="polite">
        <span class="num">{{ problem.a }}</span>
        <span class="op">{{ problem.op }}</span>
        <span class="num">{{ problem.b }}</span>
        <span class="op">=</span>
        <span class="blank" :class="{ filled: input !== '' }">{{ input || '?' }}</span>
      </p>
      <p v-if="feedback === 'wrong'" class="nudge">再试一次</p>
    </div>

    <button type="button" class="hint-btn" @click="emit('hint')">
      <svg class="cube-icon" viewBox="0 0 24 24" aria-hidden="true">
        <polygon points="12,3 21,8 12,13 3,8" fill="#52cfc0" stroke="#3b2a1a" stroke-width="1.8" stroke-linejoin="round" />
        <polygon points="3,8 12,13 12,21 3,16" fill="#2a9d8f" stroke="#3b2a1a" stroke-width="1.8" stroke-linejoin="round" />
        <polygon points="12,13 21,8 21,16 12,21" fill="#1d7066" stroke="#3b2a1a" stroke-width="1.8" stroke-linejoin="round" />
      </svg>
      <span>{{ showHint ? '收起积木' : '看积木' }}</span>
    </button>

    <block-hint v-if="showHint" :problem="problem" />

    <number-keypad
      :confirm-disabled="locked || input === ''"
      @digit="emit('digit', $event)"
      @del="emit('del')"
      @confirm="emit('confirm')"
    />
  </section>
</template>

<style scoped>
.practice {
  display: grid;
  gap: 11px;
}

.board {
  position: relative;
  display: grid;
  gap: 6px;
  padding: 20px 14px 22px;
  border: 2.5px solid var(--line);
  border-radius: 26px;
  background:
    repeating-linear-gradient(
      180deg,
      rgba(205, 160, 108, 0.08) 0px,
      rgba(205, 160, 108, 0.08) 2px,
      transparent 2px,
      transparent 16px
    ),
    linear-gradient(180deg, #fdf1de 0%, #f3dcb8 100%);
  box-shadow: var(--bevel-wood);
}

.nudge {
  margin: 0;
  text-align: center;
  font-size: 0.96rem;
  font-weight: 800;
  color: var(--coral-dark);
}

.eq {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  align-items: center;
  gap: 10px;
  margin: 0;
  font-size: clamp(2.45rem, 11.5vw, 3.5rem);
  font-weight: 800;
  line-height: 1.1;
  letter-spacing: 0.02em;
  font-variant-numeric: tabular-nums;
}

.op {
  color: #6b4c30;
}

.blank {
  display: inline-grid;
  place-items: center;
  min-width: 1.55em;
  min-height: 1.32em;
  padding: 2px 12px;
  border: 2.5px solid var(--line);
  border-radius: 18px;
  background: linear-gradient(180deg, #e2be8b 0%, #f1d7b0 100%);
  box-shadow:
    inset 0 3px 6px rgba(59, 42, 26, 0.2),
    0 2px 0 rgba(255, 253, 248, 0.85);
  color: rgba(59, 42, 26, 0.65);
  text-align: center;
}

.blank.filled {
  background: linear-gradient(180deg, #fffdf8 0%, #ffeac4 100%);
  color: var(--ink);
  box-shadow:
    inset 0 2px 0 #ffffff,
    0 3px 0 #c9995a;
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
    0 3px 0 #9f7952,
    0 5px 10px rgba(59, 42, 26, 0.09);
  font-size: 0.98rem;
  font-weight: 800;
}

.hint-btn:active {
  transform: translateY(2px);
  box-shadow:
    inset 0 2px 0 #ffffff,
    0 1px 0 #9f7952;
}

.cube-icon {
  width: 21px;
  height: 21px;
  flex-shrink: 0;
}

.shake {
  animation: shake 0.28s ease;
}

@keyframes shake {
  25% {
    transform: translateX(-6px);
  }
  75% {
    transform: translateX(6px);
  }
}

@media (max-height: 680px) {
  .practice {
    gap: 5px;
  }

  .board {
    padding: 8px 10px 10px;
    border-radius: 20px;
  }

  .eq {
    font-size: clamp(1.95rem, 9.2vw, 2.5rem);
  }

  .hint-btn {
    min-height: 36px;
    padding: 3px 14px 5px 11px;
    font-size: 0.9rem;
  }
}

@media (min-width: 760px) and (orientation: landscape) {
  .practice {
    grid-template-columns: minmax(0, 1.15fr) minmax(0, 0.95fr);
    align-items: center;
    gap: 12px 22px;
  }

  .practice > :first-child {
    grid-column: 1 / -1;
  }

  .practice > :deep(.keypad) {
    grid-column: 2;
    grid-row: 2 / span 3;
    align-self: center;
  }

  .board,
  .hint-btn,
  .practice > :deep(.hint) {
    grid-column: 1;
  }
}
</style>
