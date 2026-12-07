<script setup lang="ts">
import { ref, watch } from 'vue'
import versionRow from '../components/versionRow.vue'
import type { VersionGroup } from '../logic/appVersion'
import type { InstallKind } from '../logic/installPrompt'
import type { Mode } from '../logic/makeProblem'

type SettingsTab = 'topic' | 'update'

const props = defineProps<{
  mode: Mode
  rangeMax: number
  roundsCompleted: number
  firstTryCorrect: number
  hintUsed: number
  busTripsCompleted: number
  busSoloCompleted: number
  busAdjustCount: number
  busHintCount: number
  seesawRoundsCompleted: number
  seesawFirstTryCorrect: number
  seesawHintCount: number
  bowlRoundsCompleted: number
  bowlFirstTryCorrect: number
  bowlHintCount: number
  frogRoundsCompleted: number
  frogFirstTryCorrect: number
  frogHintCount: number
  trainRoundsCompleted?: number
  trainFirstTryCorrect?: number
  trainHintCount?: number
  crocRoundsCompleted?: number
  crocFirstTryCorrect?: number
  crocHintCount?: number
  storageMessage: string
  resetConfirming: boolean
  buildVersion: string
  pending: VersionGroup[]
  history: VersionGroup[]
  updating: boolean
  showInstall: boolean
  installKind: InstallKind
  installGuide: string
  installBusy: boolean
  soundEnabled?: boolean
}>()

const emit = defineEmits<{
  close: []
  mode: [value: Mode]
  range: [value: string]
  sound: [enabled: boolean]
  resetAsk: []
  resetCancel: []
  resetConfirm: []
  update: []
  install: []
}>()

const tab = ref<SettingsTab>('topic')
const rangeDraft = ref(String(props.rangeMax))
watch(
  () => props.rangeMax,
  (value) => {
    rangeDraft.value = String(value)
  },
)
const modes: { id: Mode; label: string }[] = [
  { id: 'add', label: '加法' },
  { id: 'sub', label: '减法' },
  { id: 'mix', label: '混合' },
]

function commitRange() {
  emit('range', rangeDraft.value)
}
</script>

<template>
  <section class="settings">
    <header class="head">
      <div class="tabs" role="tablist" aria-label="设置">
        <button
          type="button"
          class="tab"
          :class="{ on: tab === 'topic' }"
          role="tab"
          :aria-selected="tab === 'topic'"
          @click="tab = 'topic'"
        >
          题目
        </button>
        <button
          type="button"
          class="tab"
          :class="{ on: tab === 'update' }"
          role="tab"
          :aria-selected="tab === 'update'"
          @click="tab = 'update'"
        >
          更新
        </button>
      </div>
      <button type="button" class="back" @click="emit('close')">返回</button>
    </header>

    <div v-if="tab === 'topic'">
      <p class="label">题目</p>
      <div class="modes" role="radiogroup" aria-label="题目类型">
        <button
          v-for="item in modes"
          :key="item.id"
          type="button"
          class="chip"
          :class="{ on: mode === item.id }"
          :aria-pressed="mode === item.id"
          @click="emit('mode', item.id)"
        >
          {{ item.label }}
        </button>
      </div>

      <p class="label">算式范围</p>
      <label class="range-row">
        <input
          class="range-input"
          type="text"
          inputmode="numeric"
          enterkeyhint="done"
          autocomplete="off"
          aria-label="算式范围"
          data-range-input
          :value="rangeDraft"
          @input="rangeDraft = ($event.target as HTMLInputElement).value"
          @change="commitRange"
          @blur="commitRange"
        />
        <span>以内</span>
      </label>
      <p class="hint">只作用于普通算式，坐车、跷跷板、小老鼠、青蛙、小火车、小鳄鱼仍是 10 以内。</p>

      <p class="label">音效</p>
      <div class="sound-modes" role="radiogroup" aria-label="音效开关" data-sound-toggle>
        <button
          type="button"
          class="chip"
          :class="{ on: soundEnabled !== false }"
          :aria-pressed="soundEnabled !== false"
          @click="emit('sound', true)"
        >
          开启音效
        </button>
        <button
          type="button"
          class="chip"
          :class="{ on: soundEnabled === false }"
          :aria-pressed="soundEnabled === false"
          @click="emit('sound', false)"
        >
          静音
        </button>
      </div>

      <p class="label">本机记录</p>
      <ul class="stats">
        <li>练习次数 {{ roundsCompleted }}</li>
        <li>首次答对 {{ firstTryCorrect }}</li>
        <li>使用提示 {{ hintUsed }}</li>
      </ul>
      <p class="label">小动物坐车</p>
      <ul class="stats">
        <li>坐车次数 {{ busTripsCompleted }}</li>
        <li>独立完成 {{ busSoloCompleted }}</li>
        <li>调整次数 {{ busAdjustCount }}</li>
        <li>坐车提示 {{ busHintCount }}</li>
      </ul>
      <p class="label">跷跷板</p>
      <ul class="stats">
        <li>跷跷板次数 {{ seesawRoundsCompleted }}</li>
        <li>首次答对 {{ seesawFirstTryCorrect }}</li>
        <li>跷跷板提示 {{ seesawHintCount }}</li>
      </ul>
      <p class="label">盖碗</p>
      <ul class="stats">
        <li>盖碗次数 {{ bowlRoundsCompleted }}</li>
        <li>首次答对 {{ bowlFirstTryCorrect }}</li>
        <li>盖碗提示 {{ bowlHintCount }}</li>
      </ul>
      <p class="label">青蛙</p>
      <ul class="stats">
        <li>青蛙次数 {{ frogRoundsCompleted }}</li>
        <li>首次答对 {{ frogFirstTryCorrect }}</li>
        <li>青蛙提示 {{ frogHintCount }}</li>
      </ul>
      <p class="label">小火车</p>
      <ul class="stats">
        <li>小火车次数 {{ trainRoundsCompleted ?? 0 }}</li>
        <li>首次答对 {{ trainFirstTryCorrect ?? 0 }}</li>
        <li>小火车提示 {{ trainHintCount ?? 0 }}</li>
      </ul>
      <p class="label">小鳄鱼</p>
      <ul class="stats">
        <li>小鳄鱼次数 {{ crocRoundsCompleted ?? 0 }}</li>
        <li>首次答对 {{ crocFirstTryCorrect ?? 0 }}</li>
        <li>小鳄鱼提示 {{ crocHintCount ?? 0 }}</li>
      </ul>
      <p v-if="storageMessage" class="warn">{{ storageMessage }}</p>

      <template v-if="!resetConfirming">
        <button type="button" class="danger" @click="emit('resetAsk')">重置本应用数据</button>
      </template>
      <div v-else class="confirm">
        <p>只清除本应用在这台设备上的练习记录、坐车记录、跷跷板记录、盖碗记录、青蛙记录和设置，不能恢复。</p>
        <div class="row">
          <button type="button" class="ghost" @click="emit('resetCancel')">取消</button>
          <button type="button" class="danger" @click="emit('resetConfirm')">确认重置</button>
        </div>
      </div>
    </div>

    <div v-else class="update-pane">
      <p class="label">当前版本 {{ buildVersion }}</p>
      <p v-if="pending.length === 0" class="locked">已是最新</p>
      <div v-else class="update-box">
        <button type="button" class="install" :disabled="updating" @click="emit('update')">更新</button>
        <version-row
          v-for="group in pending"
          :key="`pending-${group.version}`"
          :version="group.version"
          :date="group.date"
          :summaries="group.summaries"
        />
      </div>

      <p class="label">更新说明</p>
      <version-row
        v-for="group in history"
        :key="group.version"
        :version="group.version"
        :date="group.date"
        :summaries="group.version === buildVersion ? ['当前版本', ...group.summaries] : group.summaries"
      />
      <p v-if="history.length === 0" class="locked">暂时还没有更新说明。</p>

      <template v-if="showInstall">
        <p class="label">安装到桌面</p>
        <button
          type="button"
          class="install"
          :disabled="installBusy"
          @click="emit('install')"
        >
          安装到桌面
        </button>
        <p class="hint" :data-install-kind="installKind">{{ installGuide }}</p>
      </template>
    </div>
  </section>
</template>

<style scoped>
.settings {
  display: grid;
  gap: 11px;
  padding-bottom: 12px;
}

.head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding-bottom: 8px;
  margin-bottom: 4px;
  border-bottom: 1.5px dashed rgba(59, 42, 26, 0.16);
}

.label,
.locked,
.stats,
.warn,
.confirm p,
.hint {
  margin: 0;
}

.label {
  margin: 12px 0 6px;
  font-size: 0.98rem;
  font-weight: 800;
  color: #5b3f26;
}

.tabs {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
  flex: 1;
}

.back,
.chip,
.danger,
.ghost,
.tab,
.install {
  min-height: 48px;
  padding: 8px 14px 10px;
  border: 2.5px solid var(--line);
  border-radius: 16px;
  background: linear-gradient(180deg, #fffdf9 0%, #f6e4c8 100%);
  box-shadow:
    inset 0 2px 0 #ffffff,
    0 3px 0 #9f7952;
  font-weight: 800;
}

.back:active,
.chip:active,
.danger:active,
.ghost:active,
.tab:active,
.install:active:not(:disabled) {
  transform: translateY(2px);
  box-shadow:
    inset 0 2px 0 rgba(255, 255, 255, 0.5),
    0 1px 0 #9f7952;
}

.tab.on,
.chip.on {
  background: linear-gradient(180deg, #3bb8a8 0%, #269284 100%);
  color: #fffdf8;
  box-shadow: var(--bevel-teal);
}

.modes {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px;
}

.sound-modes {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
}

.range-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  min-width: 0;
  padding: 10px 14px;
  border: 2.5px solid var(--line);
  border-radius: 18px;
  background: linear-gradient(180deg, #fffdf9 0%, #f8ebd5 100%);
  box-shadow:
    inset 0 2px 0 #ffffff,
    0 3px 0 #b18b62;
  font-weight: 800;
}

.range-input {
  width: 5.5em;
  min-width: 0;
  min-height: 44px;
  padding: 6px 8px;
  border: 2.5px solid var(--line);
  border-radius: 12px;
  background: #fffdf8;
  box-shadow: inset 0 2px 4px rgba(59, 42, 26, 0.14);
  font: inherit;
  font-weight: 800;
  text-align: center;
}

.locked,
.stats {
  padding: 12px 14px;
  border: 2.5px solid var(--line);
  border-radius: 18px;
  background: linear-gradient(180deg, #fffdf9 0%, #f8ebd5 100%);
  box-shadow:
    inset 0 2px 0 #ffffff,
    0 3px 0 #b18b62;
  font-weight: 700;
}

.stats {
  display: grid;
  gap: 6px;
  list-style: none;
}

.stats li {
  padding-bottom: 4px;
  border-bottom: 1px dashed rgba(59, 42, 26, 0.16);
}

.stats li:last-child {
  padding-bottom: 0;
  border-bottom: 0;
}

.warn,
.confirm p {
  color: var(--coral-dark);
  font-weight: 700;
}

.confirm {
  margin-top: 10px;
  padding: 12px 14px;
  border: 2.5px solid var(--line);
  border-radius: 18px;
  background: #fff3eb;
  box-shadow: 0 3px 0 #b87e65;
}

.hint {
  margin-top: 6px;
  color: var(--muted);
  font-size: 0.92rem;
  font-weight: 650;
  line-height: 1.4;
}

.danger {
  margin-top: 10px;
  width: 100%;
  background: linear-gradient(180deg, #f07e62 0%, #d95a3c 100%);
  color: #fffdf8;
  box-shadow:
    inset 0 2px 0 rgba(255, 255, 255, 0.35),
    0 4px 0 #963922;
}

.confirm .danger {
  margin-top: 0;
}

.install {
  width: 100%;
  background: linear-gradient(180deg, #3bb8a8 0%, #269284 100%);
  color: #fffdf8;
  box-shadow: var(--bevel-teal);
}

.row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
  margin-top: 10px;
}

.update-pane,
.update-box {
  display: grid;
  gap: 10px;
}

.update-box {
  padding: 10px;
  border: 2.5px solid var(--line);
  border-radius: 20px;
  background: rgba(255, 253, 248, 0.65);
}
</style>
