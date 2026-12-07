<script setup lang="ts">
import { computed, onMounted, onUnmounted, reactive } from 'vue'
import playSwitch from './components/playSwitch.vue'
import stickerAlbum from './components/stickerAlbum.vue'
import updatePopover from './components/updatePopover.vue'
import { useAppVersions } from './composables/useAppVersions'
import { useInstallPrompt } from './composables/useInstallPrompt'
import { playKindOf } from './logic/playKind'
import { displayStickerId, resolveUnlockedStickers } from './logic/stickerPool'
import { createAppSession } from './session/appSession'
import { totalCompletedRounds } from './session/sessionSnapshot'
import bowlCompleteView from './views/bowlCompleteView.vue'
import bowlView from './views/bowlView.vue'
import busCompleteView from './views/busCompleteView.vue'
import busView from './views/busView.vue'
import completeView from './views/completeView.vue'
import crocCompleteView from './views/crocCompleteView.vue'
import crocView from './views/crocView.vue'
import frogCompleteView from './views/frogCompleteView.vue'
import frogView from './views/frogView.vue'
import parentSettingsView from './views/parentSettingsView.vue'
import practiceView from './views/practiceView.vue'
import seesawCompleteView from './views/seesawCompleteView.vue'
import seesawView from './views/seesawView.vue'
import trainCompleteView from './views/trainCompleteView.vue'
import trainView from './views/trainView.vue'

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
const trainStickerId = computed(() => displayStickerId(state.trainSticker, true))
const crocStickerId = computed(() => displayStickerId(state.crocSticker, true))
const unlockedList = computed(() =>
  resolveUnlockedStickers({
    saved: state.stats.unlockedStickers,
    bag: state.stickerBag,
    totalCompletedRounds: totalCompletedRounds(state.stats),
    activeIds: [
      state.stickerId || undefined,
      state.busSticker || undefined,
      state.seesawSticker || undefined,
      state.bowlSticker || undefined,
      state.frogSticker || undefined,
      state.trainSticker || undefined,
      state.crocSticker || undefined,
    ],
  }),
)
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

function onOuterPointer(event: MouseEvent) {
  if (state.view !== 'settings') return
  const target = event.target as HTMLElement | null
  if (!target) return
  if (target === document.body || target === document.documentElement || target.id === 'app') {
    session.closeSettings()
  }
}

onMounted(() => {
  window.addEventListener('keydown', onKey)
  window.addEventListener('click', onOuterPointer)
})

onUnmounted(() => {
  window.removeEventListener('keydown', onKey)
  window.removeEventListener('click', onOuterPointer)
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
          class="album-trigger"
          data-top-album
          aria-label="贴纸册"
          @click="session.openAlbum()"
        >
          <svg class="star-icon" viewBox="0 0 24 24" aria-hidden="true">
            <path
              d="M12 2.4 L14.9 8.3 L21.4 9.2 L16.7 13.8 L17.8 20.3 L12 17.2 L6.2 20.3 L7.3 13.8 L2.6 9.2 L9.1 8.3 Z"
              fill="#f6c453"
              stroke="#3b2a1a"
              stroke-width="2"
              stroke-linejoin="round"
            />
          </svg>
        </button>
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
      :unlocked-count="unlockedList.length"
      @again="session.anotherRound"
      @album="session.openAlbum"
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
      :unlocked-count="unlockedList.length"
      @again="session.anotherBus"
      @album="session.openAlbum"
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
      :unlocked-count="unlockedList.length"
      @again="session.anotherSeesaw"
      @album="session.openAlbum"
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
      :unlocked-count="unlockedList.length"
      @again="session.anotherBowl"
      @album="session.openAlbum"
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
      :unlocked-count="unlockedList.length"
      @again="session.anotherFrog"
      @album="session.openAlbum"
    />

    <train-view
      v-else-if="state.view === 'train' && state.train"
      :play="state.train"
      @car="session.trainTapCar"
      @confirm="session.trainConfirm"
      @help="session.trainHelp"
    />

    <train-complete-view
      v-else-if="state.view === 'trainComplete'"
      :sticker-id="trainStickerId"
      :unlocked-count="unlockedList.length"
      @again="session.anotherTrain"
      @album="session.openAlbum"
    />

    <croc-view
      v-else-if="state.view === 'croc' && state.croc"
      :play="state.croc"
      @choose="session.crocChoose"
      @hint="session.crocToggleHint"
    />

    <croc-complete-view
      v-else-if="state.view === 'crocComplete'"
      :sticker-id="crocStickerId"
      :unlocked-count="unlockedList.length"
      @again="session.anotherCroc"
      @album="session.openAlbum"
    />

    <parent-settings-view
      v-else-if="state.view === 'settings'"
      :mode="state.mode"
      :range-max="state.stats.rangeMax"
      :sound-enabled="state.stats.soundEnabled !== false"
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
      :train-rounds-completed="state.stats.trainRoundsCompleted ?? 0"
      :train-first-try-correct="state.stats.trainFirstTryCorrect ?? 0"
      :train-hint-count="state.stats.trainHintCount ?? 0"
      :croc-rounds-completed="state.stats.crocRoundsCompleted ?? 0"
      :croc-first-try-correct="state.stats.crocFirstTryCorrect ?? 0"
      :croc-hint-count="state.stats.crocHintCount ?? 0"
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
      @sound="session.setSoundEnabled"
      @reset-ask="session.requestReset"
      @reset-cancel="session.cancelReset"
      @reset-confirm="session.confirmReset"
      @update="onUpdate"
      @install="requestInstall"
    />

    <sticker-album
      v-if="state.albumOpen"
      :unlocked="unlockedList"
      @close="session.closeAlbum"
    />
  </div>
</template>

<style scoped>
.shell {
  width: min(28rem, 100%);
  min-height: 100dvh;
  margin: 0 auto;
  padding: max(12px, env(safe-area-inset-top)) max(16px, env(safe-area-inset-right))
    max(16px, env(safe-area-inset-bottom)) max(16px, env(safe-area-inset-left));
}

.top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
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
  align-items: center;
  gap: 8px;
}

.album-trigger {
  display: grid;
  place-items: center;
  width: 50px;
  height: 50px;
  padding: 0;
  border: 2.5px solid var(--line);
  border-radius: 50%;
  background: linear-gradient(180deg, #fffdf9 0%, #f6e4c8 100%);
  box-shadow:
    inset 0 2px 0 #ffffff,
    inset 0 -2px 0 #e5caa3,
    0 4px 0 #9f7952,
    0 6px 12px rgba(59, 42, 26, 0.1);
}

.album-trigger:active {
  transform: translateY(2px);
  box-shadow:
    inset 0 2px 0 #ffffff,
    0 2px 0 #9f7952;
}

.star-icon {
  width: 24px;
  height: 24px;
}

.gear {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-height: 50px;
  min-width: 56px;
  padding: 6px 15px 8px 12px;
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

@media (max-height: 680px) {
  .shell {
    padding-top: max(6px, env(safe-area-inset-top));
    padding-bottom: max(8px, env(safe-area-inset-bottom));
  }

  .top {
    margin-bottom: 5px;
  }

  .album-trigger {
    width: 42px;
    height: 42px;
  }

  .gear {
    min-height: 42px;
    padding: 4px 12px 6px 10px;
    font-size: 0.94rem;
  }
}

@media (min-width: 760px) and (orientation: landscape) {
  .shell {
    width: min(50rem, 96vw);
  }
}
</style>
