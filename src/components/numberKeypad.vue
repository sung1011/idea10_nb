<script setup lang="ts">
defineProps<{
  confirmDisabled: boolean
}>()

const emit = defineEmits<{
  digit: [value: string]
  del: []
  confirm: []
}>()

const digits = ['1', '2', '3', '4', '5', '6', '7', '8', '9']
</script>

<template>
  <div class="keypad" role="group" aria-label="数字键盘">
    <button
      v-for="digit in digits"
      :key="digit"
      type="button"
      class="key"
      :aria-label="digit"
      @click="emit('digit', digit)"
    >
      {{ digit }}
    </button>
    <button type="button" class="key muted" aria-label="删除" @click="emit('del')">
      <svg class="act-icon" viewBox="0 0 22 18" aria-hidden="true">
        <path
          d="M8.2 2.5 H18.5 A2 2 0 0 1 20.5 4.5 V13.5 A2 2 0 0 1 18.5 15.5 H8.2 L2.4 9 Z"
          fill="#fff9ef"
          stroke="#3b2a1a"
          stroke-width="2"
          stroke-linejoin="round"
        />
        <path
          d="M11.2 6.6 L15.6 11.4 M15.6 6.6 L11.2 11.4"
          stroke="#3b2a1a"
          stroke-width="2"
          stroke-linecap="round"
        />
      </svg>
      <span>删除</span>
    </button>
    <button type="button" class="key" aria-label="0" @click="emit('digit', '0')">0</button>
    <button
      type="button"
      class="key ok"
      aria-label="确定"
      :disabled="confirmDisabled"
      @click="emit('confirm')"
    >
      <span>确定</span>
    </button>
  </div>
</template>

<style scoped>
.keypad {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 10px;
  padding: 2px 0 2px;
}

.key {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  min-height: clamp(50px, 7.4dvh, 62px);
  padding: 4px 8px 6px;
  border: 2.5px solid var(--line);
  border-radius: 18px;
  background: linear-gradient(180deg, #fffefb 0%, #f7e7cf 100%);
  font-size: clamp(1.5rem, 5.2vw, 1.78rem);
  font-weight: 800;
  font-variant-numeric: tabular-nums;
  box-shadow: var(--bevel-paper);
}

.key:active:not(:disabled) {
  transform: translateY(3px);
  box-shadow:
    inset 0 2px 0 #ffffff,
    0 1px 0 #9f7952,
    0 2px 5px rgba(59, 42, 26, 0.12);
}

.key.muted {
  background: linear-gradient(180deg, #fff6e8 0%, #efd5b2 100%);
  box-shadow:
    inset 0 2px 0 #fffdf8,
    inset 0 -3px 0 #dfbe95,
    0 4px 0 #9b734b,
    0 6px 12px rgba(59, 42, 26, 0.1);
  font-size: 1.06rem;
}

.act-icon {
  width: 20px;
  height: 16px;
  flex-shrink: 0;
}

.key.ok {
  background: linear-gradient(180deg, #3bb8a8 0%, #269284 100%);
  color: #fffdf8;
  font-size: 1.22rem;
  letter-spacing: 0.04em;
  text-shadow: 0 1px 1px rgba(24, 94, 85, 0.45);
  box-shadow: var(--bevel-teal);
}

.key.ok:active:not(:disabled) {
  transform: translateY(3px);
  box-shadow:
    inset 0 2px 0 rgba(255, 255, 255, 0.35),
    0 1px 0 #185e55,
    0 2px 6px rgba(24, 94, 85, 0.2);
}

.key.ok:disabled {
  background: linear-gradient(180deg, #9fd2cb 0%, #86bdb5 100%);
  color: rgba(255, 253, 248, 0.88);
  border-color: rgba(59, 42, 26, 0.55);
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.35),
    0 3px 0 rgba(59, 42, 26, 0.3);
  transform: none;
}

@media (max-height: 680px) {
  .keypad {
    gap: 6px;
    padding: 0;
  }

  .key {
    min-height: clamp(41px, 6.4dvh, 48px);
    padding: 2px 6px 4px;
    border-radius: 14px;
    font-size: 1.35rem;
  }

  .key.muted {
    font-size: 0.96rem;
  }

  .key.ok {
    font-size: 1.08rem;
  }
}
</style>
