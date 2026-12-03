<script setup lang="ts">
import { computed } from 'vue'
import type { Problem } from '../logic/makeProblem'

const props = defineProps<{
  problem: Problem
}>()

const left = computed(() => Array.from({ length: props.problem.a }, (_, index) => index))
const right = computed(() => Array.from({ length: props.problem.b }, (_, index) => index))
const total = computed(() => Array.from({ length: props.problem.a }, (_, index) => index))
const compact = computed(() => props.problem.a + props.problem.b > 16)
</script>

<template>
  <div class="hint" :class="{ compact }" aria-live="polite">
    <template v-if="problem.op === '+'">
      <p class="caption">左边 {{ problem.a }} 块，再添 {{ problem.b }} 块</p>
      <div class="tray">
        <div class="group">
          <span v-if="left.length === 0" class="empty">空</span>
          <svg
            v-for="item in left"
            :key="`l${item}`"
            class="cube left"
            viewBox="0 0 32 32"
            aria-hidden="true"
          >
            <polygon points="16,3 29,10 16,17 3,10" fill="#52cfc0" stroke="#3b2a1a" stroke-width="2.1" stroke-linejoin="round" />
            <polygon points="3,10 16,17 16,29 3,22" fill="#2a9d8f" stroke="#3b2a1a" stroke-width="2.1" stroke-linejoin="round" />
            <polygon points="16,17 29,10 29,22 16,29" fill="#1d7066" stroke="#3b2a1a" stroke-width="2.1" stroke-linejoin="round" />
          </svg>
        </div>
        <span class="plus">+</span>
        <div class="group">
          <span v-if="right.length === 0" class="empty">空</span>
          <svg
            v-for="item in right"
            :key="`r${item}`"
            class="cube right"
            viewBox="0 0 32 32"
            aria-hidden="true"
          >
            <polygon points="16,3 29,10 16,17 3,10" fill="#f99c82" stroke="#3b2a1a" stroke-width="2.1" stroke-linejoin="round" />
            <polygon points="3,10 16,17 16,29 3,22" fill="#e76f51" stroke="#3b2a1a" stroke-width="2.1" stroke-linejoin="round" />
            <polygon points="16,17 29,10 29,22 16,29" fill="#c34e31" stroke="#3b2a1a" stroke-width="2.1" stroke-linejoin="round" />
          </svg>
        </div>
      </div>
    </template>
    <template v-else>
      <p class="caption">一共 {{ problem.a }} 块，拿走 {{ problem.b }} 块</p>
      <div class="tray">
        <div class="group">
          <span v-if="total.length === 0" class="empty">空</span>
          <svg
            v-for="item in total"
            :key="`t${item}`"
            class="cube left"
            :class="{ gone: item >= problem.a - problem.b }"
            viewBox="0 0 32 32"
            aria-hidden="true"
          >
            <template v-if="item < problem.a - problem.b">
              <polygon points="16,3 29,10 16,17 3,10" fill="#52cfc0" stroke="#3b2a1a" stroke-width="2.1" stroke-linejoin="round" />
              <polygon points="3,10 16,17 16,29 3,22" fill="#2a9d8f" stroke="#3b2a1a" stroke-width="2.1" stroke-linejoin="round" />
              <polygon points="16,17 29,10 29,22 16,29" fill="#1d7066" stroke="#3b2a1a" stroke-width="2.1" stroke-linejoin="round" />
            </template>
            <template v-else>
              <polygon
                points="16,3 29,10 29,22 16,29 3,22 3,10"
                fill="rgba(255, 253, 248, 0.45)"
                stroke="#8a6f57"
                stroke-width="2"
                stroke-dasharray="3.2 2.6"
                stroke-linejoin="round"
              />
              <polyline
                points="3,10 16,17 29,10"
                fill="none"
                stroke="#8a6f57"
                stroke-width="1.6"
                stroke-dasharray="3 2.6"
              />
              <line
                x1="16"
                y1="17"
                x2="16"
                y2="29"
                stroke="#8a6f57"
                stroke-width="1.6"
                stroke-dasharray="3 2.6"
              />
            </template>
          </svg>
        </div>
      </div>
    </template>
  </div>
</template>

<style scoped>
.hint {
  padding: 10px 12px 12px;
  border: 2.5px solid var(--line);
  border-radius: 22px;
  background: linear-gradient(180deg, #f7e3c4 0%, #ebd0a7 100%);
  box-shadow:
    inset 0 2px 0 rgba(255, 253, 248, 0.8),
    0 4px 0 #9f7548,
    0 6px 12px rgba(59, 42, 26, 0.1);
}

.caption {
  margin: 0 0 7px;
  color: #5e442c;
  font-size: 0.92rem;
  font-weight: 800;
  text-align: center;
}

.tray {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 8px 10px;
  min-height: 44px;
  padding: 9px 10px;
  border: 2px solid rgba(59, 42, 26, 0.45);
  border-radius: 16px;
  background: #e5c699;
  box-shadow:
    inset 0 3px 6px rgba(59, 42, 26, 0.16),
    0 1px 0 rgba(255, 253, 248, 0.7);
}

.group {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 4px;
}

.cube {
  width: 28px;
  height: 28px;
  display: block;
  filter: drop-shadow(0 2px 1px rgba(59, 42, 26, 0.18));
}

.hint.compact .cube {
  width: 20px;
  height: 20px;
}

.cube.gone {
  opacity: 0.72;
  filter: none;
}

.plus {
  padding: 0 2px;
  font-size: 1.25rem;
  font-weight: 800;
  color: var(--ink);
}

.empty {
  padding: 2px 8px;
  border-radius: 999px;
  background: rgba(255, 253, 248, 0.55);
  color: var(--muted);
  font-size: 0.88rem;
  font-weight: 800;
}
</style>
