<script setup lang="ts">
import { computed, onMounted, onUnmounted, reactive } from 'vue'
import updatePopover from './components/updatePopover.vue'
import { useAppVersions } from './composables/useAppVersions'
import { useInstallPrompt } from './composables/useInstallPrompt'
import playSwitch from './components/playSwitch.vue'
import { playKindOf } from './logic/playKind'
import { displayStickerId } from './logic/stickerPool'
import { createAppSession } from './session/appSession'
import bowlCompleteView from './views/bowlCompleteView.vue'
import bowlView from './views/bowlView.vue'
import frogCompleteView from './views/frogCompleteView.vue'
import frogView from './views/frogView.vue'
import busCompleteView from './views/busCompleteView.vue'
import busView from './views/busView.vue'
import completeView from './views/completeView.vue'
import parentSettingsView from './views/parentSettingsView.vue'
import practiceView from './views/practiceView.vue'
import seesawCompleteView from './views/seesawCompleteView.vue'
import seesawView from './views/seesawView.vue'

const session = createAppSession()
const state = reactive(session.state)
const problem = computed(() => state.problems[state.index])
const versions = useAppVersions()
const install = useInstallPrompt()
const { pending, history, updating, applyUpdate } = versions
const {
  showInstall,
  kind: installKind,
  guide: installGuide,
  prompting: installBusy,
  requestInstall,
} = install
const showUpdate = computed(() => state.view !== 'settings' && pending.value.length > 0)
const playKind = computed(() => playKindOf(state.view))
const mathStickerId = computed(() => displayStickerId(state.stickerId, false))
const busStickerId = computed(() => displayStickerId(state.busSticker, true))
const seesawStickerId = computed(() => displayStickerId(state.seesawSticker, true))
const bowlStickerId = computed(() => displayStickerId(state.bowlSticker, true))
const frogStickerId = computed(() => displayStickerId(state.frogSticker, true))
const reducedMotion = computed(
  () =>
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches,
)

function onKey(event: KeyboardEvent) {
  session.handleKeydown(event)
}

function onUpdate() {
  applyUpdate()
}

onMounted(() => {
  window.addEventListener('keydown', onKey)
})

onUnmounted(() => {
  window.removeEventListener('keydown', onKey)
  session.dispose()
})
</script>

<template>
  <div class="shell">
    <header class="top">
      <play-switch
        v-if="playKind"
        :value="playKind"
        @change="session.switchPlay"
      />
      <p v-else class="brand">设置</p>
      <div v-if="state.view !== 'settings'" class="gear-wrap">
        <button
          type="button"
          class="gear"
          aria-label="设置"
          @click="session.openSettings()"
        >
          <svg class="gear-icon" viewBox="0 0 20 20" aria-hidden="true">
            <circle cx="10" cy="10" r="6.2" fill="#f4a261" stroke="#3b2a1a" stroke-width="1.8" />
            <circle cx="10" cy="10" r="2.5" fill="#fffdf8" stroke="#3b2a1a" stroke-width="1.6" />
            <path
              d="M10 1.6v2.1M10 16.3v2.1M1.6 10h2.1M16.3 10h2.1M4.1 4.1l1.5 1.5M14.4 14.4l1.5 1.5M15.9 4.1l-1.5 1.5M5.6 14.4l-1.5 1.5"
              stroke="#3b2a1a"
              stroke-width="2"
              stroke-linecap="round"
            />
          </svg>
          <span>设置</span>
        </button>
        <update-popover
          v-if="showUpdate"
          :pending="pending"
          :updating="updating"
          @update="onUpdate"
        />
      </div>
    </header>

    <practice-view
      v-if="state.view === 'practice' && problem"
      :problem="problem"
      :index="state.index"
      :total="state.problems.length"
      :input="state.input"
      :show-hint="state.showHint"
      :feedback="state.feedback"
      :locked="state.locked"
      @digit="session.tapDigit"
      @del="session.tapDelete"
      @confirm="session.tapConfirm"
      @hint="session.toggleHint"
    />

    <complete-view
      v-else-if="state.view === 'complete'"
      :sticker-id="mathStickerId"
      :emoji="mathStickerId ? '' : state.stickerEmoji"
      @again="session.anotherRound"
    />

    <bus-view
      v-else-if="state.view === 'bus' && state.bus"
      :play="state.bus"
      :reduced-motion="reducedMotion"
      @wait="session.busTapWaiting"
      @seat="session.busTapSeat"
      @off="session.busTapOff"
      @depart="session.busDepart"
      @helper="session.busHelp"
    />

    <bus-complete-view
      v-else-if="state.view === 'busComplete'"
      :sticker-id="busStickerId"
      @again="session.anotherBus"
    />

    <seesaw-view
      v-else-if="state.view === 'seesaw' && state.seesaw"
      :play="state.seesaw"
      @digit="session.seesawTapDigit"
      @del="session.seesawTapDelete"
      @confirm="session.seesawTapConfirm"
      @help="session.seesawHelp"
    />

    <seesaw-complete-view
      v-else-if="state.view === 'seesawComplete'"
      :sticker-id="seesawStickerId"
      @again="session.anotherSeesaw"
    />

    <bowl-view
      v-else-if="state.view === 'bowl' && state.bowl"
      :play="state.bowl"
      @digit="session.bowlTapDigit"
      @del="session.bowlTapDelete"
      @confirm="session.bowlTapConfirm"
      @help="session.bowlHelp"
    />

    <bowl-complete-view
      v-else-if="state.view === 'bowlComplete'"
      :sticker-id="bowlStickerId"
      @again="session.anotherBowl"
    />

    <frog-view
      v-else-if="state.view === 'frog' && state.frog"
      :play="state.frog"
      @pick="session.frogPick"
      @jump="session.frogJump"
    />

    <frog-complete-view
      v-else-if="state.view === 'frogComplete'"
      :sticker-id="frogStickerId"
      @again="session.anotherFrog"
    />

    <parent-settings-view
      v-else-if="state.view === 'settings'"
      :mode="state.mode"
      :range-max="state.stats.rangeMax"
      :rounds-completed="state.stats.roundsCompleted"
      :first-try-correct="state.stats.firstTryCorrect"
      :hint-used="state.stats.hintUsed"
      :bus-trips-completed="state.stats.busTripsCompleted"
      :bus-solo-completed="state.stats.busSoloCompleted"
      :bus-adjust-count="state.stats.busAdjustCount"
      :bus-hint-count="state.stats.busHintCount"
      :seesaw-rounds-completed="state.stats.seesawRoundsCompleted"
      :seesaw-first-try-correct="state.stats.seesawFirstTryCorrect"
      :seesaw-hint-count="state.stats.seesawHintCount"
      :bowl-rounds-completed="state.stats.bowlRoundsCompleted"
      :bowl-first-try-correct="state.stats.bowlFirstTryCorrect"
      :bowl-hint-count="state.stats.bowlHintCount"
      :frog-rounds-completed="state.stats.frogRoundsCompleted"
      :frog-first-try-correct="state.stats.frogFirstTryCorrect"
      :frog-hint-count="state.stats.frogHintCount"
      :storage-message="state.storageMessage"
      :reset-confirming="state.resetConfirming"
      :build-version="versions.buildVersion"
      :pending="pending"
      :history="history"
      :updating="updating"
      :show-install="showInstall"
      :install-kind="installKind"
      :install-guide="installGuide"
      :install-busy="installBusy"
      @close="session.closeSettings"
      @mode="session.setMode"
      @range="session.setRangeMax"
      @reset-ask="session.requestReset"
      @reset-cancel="session.cancelReset"
      @reset-confirm="session.confirmReset"
      @update="onUpdate"
      @install="requestInstall"
    />
  </div>
</template>

<style scoped>
.shell {
  width: min(28rem, 100%);
  min-height: 100dvh;
  margin: 0 auto;
  padding: max(14px, env(safe-area-inset-top)) max(16px, env(safe-area-inset-right))
    max(20px, env(safe-area-inset-bottom)) max(16px, env(safe-area-inset-left));
}

.top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 10px;
}

.brand {
  margin: 0;
  display: inline-flex;
  align-items: center;
  min-height: 46px;
  padding: 6px 18px;
  border: 2.5px solid var(--line);
  border-radius: 999px;
  background: linear-gradient(180deg, #fff9ef 0%, #f2dec0 100%);
  box-shadow: inset 0 2px 0 #ffffff, 0 3px 0 #b18a61;
  font-size: 1.15rem;
  font-weight: 800;
}

.gear-wrap {
  position: relative;
  flex-shrink: 0;
  display: flex;
  gap: 8px;
}

.gear {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-height: 52px;
  min-width: 56px;
  padding: 6px 16px 8px 13px;
  border: 2.5px solid var(--line);
  border-radius: 999px;
  background: linear-gradient(180deg, #fffdf9 0%, #f6e4c8 100%);
  box-shadow:
    inset 0 2px 0 #ffffff,
    inset 0 -2px 0 #e5caa3,
    0 4px 0 #9f7952,
    0 6px 12px rgba(59, 42, 26, 0.1);
  font-size: 1.02rem;
  font-weight: 800;
}

.gear:active {
  transform: translateY(2px);
  box-shadow:
    inset 0 2px 0 #ffffff,
    0 2px 0 #9f7952;
}

.gear-icon {
  width: 19px;
  height: 19px;
  flex-shrink: 0;
}
</style>
