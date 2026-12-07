import { reactive } from 'vue'
import { clearAcked } from '../logic/appVersion'
import {
  arriveNext,
  BUS_ENTER_MS,
  BUS_FLASH_MS,
  BUS_LEAVE_MS,
  createBusPlay,
  currentStation,
  depart,
  resetStation,
  tapOffArea,
  tapSeat,
  tapWaiting,
  toggleHelper,
  undoLast,
  type BusPlay,
} from '../logic/busMove'
import { makeBusTrip } from '../logic/busRoute'
import {
  arriveBowlNext,
  beginBowlIntro,
  BOWL_BOUNCE_MS,
  BOWL_CELEBRATE_MS,
  BOWL_COVER_MS,
  BOWL_SHAKE_MS,
  confirmBowl,
  coverBowlIntro,
  createBowlPlay,
  finishBowlIntro,
  restoreBowl,
  tapBowlDelete,
  tapBowlDigit,
  tapBowlHelp,
  type BowlPlay,
} from '../logic/bowlMove'
import { bowlTotal } from '../logic/bowlProblem'
import {
  arriveCrocNext,
  chooseCrocSign,
  createCrocPlay,
  CROC_CHOMP_MS,
  CROC_SHAKE_MS,
  restoreCroc,
  toggleCrocHint,
  type CrocPlay,
} from '../logic/crocMove'
import { makeCrocRound, type CrocSign } from '../logic/crocProblem'
import { makeFrogRound } from '../logic/frogProblem'
import {
  advanceHop,
  arriveFrogNext,
  beginFrogCheer,
  beginFrogReturn,
  beginFrogSplash,
  confirmFrog,
  createFrogPlay,
  FROG_CHEER_MS,
  FROG_HOP_MS,
  FROG_RETURN_MS,
  FROG_SPLASH_MS,
  restoreFrog,
  selectFrogPad,
  type FrogPlay,
} from '../logic/frogMove'
import {
  isCorrect,
  makeNoZeroRound,
  makeRound,
  normalizeRange,
  practiceInputMaxLen,
  RANGE_LIMIT,
  ROUND_SIZE,
  updateMissedKeys,
  type Mode,
} from '../logic/makeProblem'
import { playKindOf, type PlayKind } from '../logic/playKind'
import {
  arriveSeesawNext,
  beginSeesawCheer,
  confirmSeesaw,
  createSeesawPlay,
  restoreSeesaw,
  SEESAW_CELEBRATE_MS,
  SEESAW_HOLD_MS,
  SEESAW_LEVEL_MS,
  tapSeesawDelete,
  tapSeesawDigit,
  tapSeesawHelp,
  type SeesawPlay,
} from '../logic/seesawMove'
import { seesawTarget } from '../logic/seesawProblem'
import { createSoundPlayer, type SoundPlayer } from '../logic/soundEffects'
import {
  DEFAULT_STICKER_ID,
  LEGACY_STICKER_EMOJIS,
  dealSticker,
  emptyStickerBag,
  parseStickerBag,
  resolveUnlockedStickers,
  type StickerId,
} from '../logic/stickerPool'
import { speakChinese, wrapBrowserSynth, zhCount, type SpeakSynth } from '../logic/speakTask'
import {
  arriveTrainNext,
  confirmTrain,
  createTrainPlay,
  currentTrainProblem,
  restoreTrain,
  tapTrainCar,
  tapTrainHelp,
  tapTrainUndo,
  TRAIN_DEPART_MS,
  TRAIN_HOLD_MS,
  type TrainPlay,
} from '../logic/trainMove'
import { makeTrainRound } from '../logic/trainProblem'
import {
  browserStorage,
  DEFAULT_SAVE,
  loadSave,
  resetSave,
  writeSave,
  type SaveData,
  type StorageLike,
} from '../storage/appStorage'
import { dispatchSessionKeydown } from './sessionKeyboard'
import {
  buildPlaySnapshot,
  hasBusyProgress,
  hasRoundProgress,
  isEditableTarget,
  statsOnly,
  totalCompletedRounds,
  type AppState,
  type View,
} from './sessionSnapshot'

export type { AppState, View }
export { hasBusyProgress, hasRoundProgress, isEditableTarget }
export const STICKERS = LEGACY_STICKER_EMOJIS
export {
  DEFAULT_STICKER_ID,
  BUS_ENTER_MS,
  BUS_FLASH_MS,
  BUS_LEAVE_MS,
  SEESAW_CELEBRATE_MS,
  SEESAW_HOLD_MS,
  SEESAW_LEVEL_MS,
  BOWL_BOUNCE_MS,
  BOWL_COVER_MS,
  BOWL_CELEBRATE_MS,
  BOWL_SHAKE_MS,
  FROG_CHEER_MS,
  FROG_HOP_MS,
  FROG_RETURN_MS,
  FROG_SPLASH_MS,
  TRAIN_DEPART_MS,
  TRAIN_HOLD_MS,
  CROC_CHOMP_MS,
  CROC_SHAKE_MS,
}

export function createAppSession(
  options: {
    storage?: StorageLike
    rng?: () => number
    delay?: (fn: () => void, ms: number) => number
    cancelDelay?: (id: number) => void
    reducedMotion?: () => boolean
    synth?: SpeakSynth | null
    sound?: SoundPlayer
  } = {},
) {
  const storage = options.storage ?? browserStorage()
  const rng = options.rng ?? Math.random
  const delay = options.delay ?? ((fn, ms) => window.setTimeout(fn, ms))
  const cancelDelay = options.cancelDelay ?? ((id) => window.clearTimeout(id))
  const reducedMotion =
    options.reducedMotion ??
    (() =>
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const loaded = loadSave(storage)
  let busTimer = 0
  let seesawTimer = 0
  let bowlTimer = 0
  let frogTimer = 0
  let trainTimer = 0
  let crocTimer = 0
  let hydrated = false
  const synthOf = () =>
    options.synth !== undefined
      ? options.synth
      : wrapBrowserSynth(typeof window !== 'undefined' ? window.speechSynthesis : null)

  const state = reactive<AppState>({
    view: 'practice',
    albumOpen: false,
    mode: loaded.data.mode,
    problems: [],
    index: 0,
    input: '',
    showHint: false,
    locked: false,
    settled: false,
    wrongOnce: [],
    hintOnce: [],
    firstTryThisRound: 0,
    hintThisRound: 0,
    stats: statsOnly(loaded.data),
    writable: loaded.writable,
    storageMessage: loaded.message,
    feedback: '',
    resetConfirming: false,
    settingsOpenedMode: null,
    settingsOpenedView: null,
    stickerEmoji: STICKERS[0],
    stickerId: '',
    busSticker: '',
    seesawSticker: '',
    bowlSticker: '',
    frogSticker: '',
    trainSticker: '',
    crocSticker: '',
    stickerBag: parseStickerBag(loaded.data.stickerBag, loaded.data.stickerBagNext),
    bus: null,
    seesaw: null,
    bowl: null,
    frog: null,
    train: null,
    croc: null,
  })

  const sound =
    options.sound ?? createSoundPlayer(() => state.stats.soundEnabled !== false)

  function clearBusTimer() {
    if (busTimer) {
      cancelDelay(busTimer)
      busTimer = 0
    }
  }

  function clearSeesawTimer() {
    if (seesawTimer) {
      cancelDelay(seesawTimer)
      seesawTimer = 0
    }
  }

  function clearBowlTimer() {
    if (bowlTimer) {
      cancelDelay(bowlTimer)
      bowlTimer = 0
    }
  }

  function clearFrogTimer() {
    if (frogTimer) {
      cancelDelay(frogTimer)
      frogTimer = 0
    }
  }

  function clearTrainTimer() {
    if (trainTimer) {
      cancelDelay(trainTimer)
      trainTimer = 0
    }
  }

  function clearCrocTimer() {
    if (crocTimer) {
      cancelDelay(crocTimer)
      crocTimer = 0
    }
  }

  function makePracticeRound(mode: Mode = state.mode) {
    return makeRound(
      mode,
      ROUND_SIZE,
      rng,
      normalizeRange(state.stats.rangeMax),
      true,
      state.stats.missedKeys ?? [],
    )
  }

  function persistAll(nextStats?: SaveData): boolean {
    if (!hydrated) return false
    if (!state.writable) {
      if (!state.storageMessage) {
        state.storageMessage = '存档不可写入，未保存。'
      }
      return false
    }
    const base = nextStats ?? state.stats
    const next: SaveData = {
      ...statsOnly(base),
      mode: state.mode,
      stickerBag: state.stickerBag.order,
      stickerBagNext: state.stickerBag.next,
      play: buildPlaySnapshot(state, () => makePracticeRound(state.mode), rng),
    }
    const result = writeSave(storage, next)
    if (!result.ok) {
      state.storageMessage = result.message
      return false
    }
    state.stats = next
    state.storageMessage = ''
    return true
  }

  function applyPractice(practice: NonNullable<SaveData['play']>['practice']) {
    state.mode = practice.mode
    state.problems = practice.problems
    state.index = practice.index
    state.input = practice.input
    state.showHint = practice.showHint
    state.locked = practice.settled
    state.settled = practice.settled
    state.wrongOnce = practice.wrongOnce.slice()
    state.hintOnce = practice.hintOnce.slice()
    state.firstTryThisRound = practice.firstTryThisRound
    state.hintThisRound = practice.hintThisRound
    state.feedback = practice.feedback
    state.stickerEmoji = practice.stickerEmoji
    state.stickerId = practice.stickerId ?? ''
  }

  function startRound(mode: Mode = state.mode) {
    state.mode = mode
    state.problems = makePracticeRound(mode)
    state.index = 0
    state.input = ''
    state.showHint = false
    state.locked = false
    state.settled = false
    state.wrongOnce = Array.from({ length: ROUND_SIZE }, () => false)
    state.hintOnce = Array.from({ length: ROUND_SIZE }, () => false)
    state.firstTryThisRound = 0
    state.hintThisRound = 0
    state.feedback = ''
    state.stickerId = ''
    state.view = 'practice'
    persistAll()
  }

  function currentUnlocked(extraId?: StickerId): StickerId[] {
    return resolveUnlockedStickers({
      saved: state.stats.unlockedStickers,
      bag: state.stickerBag,
      totalCompletedRounds: totalCompletedRounds(state.stats),
      activeIds: [
        extraId,
        state.stickerId || undefined,
        state.busSticker || undefined,
        state.seesawSticker || undefined,
        state.bowlSticker || undefined,
        state.frogSticker || undefined,
        state.trainSticker || undefined,
        state.crocSticker || undefined,
      ],
    })
  }

  function awardSticker(): { id: StickerId; unlocked: StickerId[] } {
    const dealt = dealSticker(state.stickerBag, rng)
    state.stickerBag = dealt.bag
    const unlocked = currentUnlocked(dealt.id)
    sound.play('complete')
    return { id: dealt.id, unlocked }
  }

  function finishRound() {
    if (state.settled) return
    state.settled = true
    state.locked = true
    state.showHint = false
    state.input = ''
    state.feedback = ''
    const { id, unlocked } = awardSticker()
    state.stickerId = id
    state.view = 'complete'
    const missedKeys = updateMissedKeys(state.stats.missedKeys ?? [], state.problems, state.wrongOnce)
    persistAll({
      ...state.stats,
      mode: state.mode,
      roundsCompleted: state.stats.roundsCompleted + 1,
      firstTryCorrect: state.stats.firstTryCorrect + state.firstTryThisRound,
      hintUsed: state.stats.hintUsed + state.hintThisRound,
      stickerCount: state.stats.stickerCount + 1,
      unlockedStickers: unlocked,
      missedKeys,
    })
  }

  function finishBus() {
    const play = state.bus
    if (!play || !play.settled || play.accounted) return
    play.accounted = true
    const { id, unlocked } = awardSticker()
    state.busSticker = id
    state.view = 'busComplete'
    persistAll({
      ...state.stats,
      busTripsCompleted: state.stats.busTripsCompleted + 1,
      busSoloCompleted: state.stats.busSoloCompleted + (play.hintThisTrip === 0 ? 1 : 0),
      busAdjustCount: state.stats.busAdjustCount + play.adjustThisTrip,
      busHintCount: state.stats.busHintCount + play.hintThisTrip,
      unlockedStickers: unlocked,
    })
  }

  function flushBusMove() {
    const play = state.bus
    if (!play?.moving) {
      clearBusTimer()
      return
    }
    clearBusTimer()
    if (play.motion === 'enter') {
      play.moving = false
      play.motion = 'idle'
      persistAll()
      return
    }
    const result = arriveNext(play)
    play.motion = 'idle'
    if (result === 'done') finishBus()
    else persistAll()
  }

  function startBus() {
    clearBusTimer()
    state.bus = createBusPlay(makeBusTrip(rng))
    state.busSticker = ''
    cancelSpeech()
    state.view = 'bus'
    persistAll()
  }

  function finishSeesaw() {
    const play = state.seesaw
    if (!play || !play.settled || play.accounted) return
    play.accounted = true
    const { id, unlocked } = awardSticker()
    state.seesawSticker = id
    state.view = 'seesawComplete'
    persistAll({
      ...state.stats,
      seesawRoundsCompleted: state.stats.seesawRoundsCompleted + 1,
      seesawFirstTryCorrect: state.stats.seesawFirstTryCorrect + play.firstTryThisRound,
      seesawHintCount: state.stats.seesawHintCount + play.hintThisRound,
      unlockedStickers: unlocked,
    })
  }

  function flushSeesawMove() {
    const play = state.seesaw
    if (!play?.moving) {
      clearSeesawTimer()
      return
    }
    clearSeesawTimer()
    if (play.outcome === 'correct' || play.motion === 'level' || play.motion === 'cheer') {
      const next = arriveSeesawNext(play)
      if (next === 'done') finishSeesaw()
      else persistAll()
      return
    }
    restoreSeesaw(play)
    persistAll()
  }

  function startSeesaw() {
    clearSeesawTimer()
    state.seesaw = createSeesawPlay(makeNoZeroRound(state.mode, ROUND_SIZE, rng))
    state.seesawSticker = ''
    cancelSpeech()
    state.view = 'seesaw'
    persistAll()
  }

  function finishBowl() {
    const play = state.bowl
    if (!play || !play.settled || play.accounted) return
    play.accounted = true
    const { id, unlocked } = awardSticker()
    state.bowlSticker = id
    state.view = 'bowlComplete'
    persistAll({
      ...state.stats,
      bowlRoundsCompleted: state.stats.bowlRoundsCompleted + 1,
      bowlFirstTryCorrect: state.stats.bowlFirstTryCorrect + play.firstTryThisRound,
      bowlHintCount: state.stats.bowlHintCount + play.hintThisRound,
      unlockedStickers: unlocked,
    })
  }

  function runBowlCover() {
    const play = state.bowl
    if (play?.intro !== 'bounce') return
    coverBowlIntro(play)
    queueBowl(BOWL_COVER_MS, runBowlIntroDone)
  }

  function runBowlIntroDone() {
    const play = state.bowl
    if (!play?.intro) return
    finishBowlIntro(play)
    persistAll()
  }

  function startLiveBowlIntro(play: BowlPlay) {
    if (reducedMotion()) return
    if (!beginBowlIntro(play)) return
    queueBowl(BOWL_BOUNCE_MS, runBowlCover)
  }

  function flushBowlMove() {
    const play = state.bowl
    if (!play) {
      clearBowlTimer()
      return
    }
    if (play.intro) {
      finishBowlIntro(play)
      if (!play.moving) {
        clearBowlTimer()
        persistAll()
        return
      }
    }
    if (!play.moving) {
      clearBowlTimer()
      return
    }
    clearBowlTimer()
    if (play.outcome === 'correct' || play.motion === 'cheer') {
      const next = arriveBowlNext(play)
      if (next === 'done') finishBowl()
      else persistAll()
      return
    }
    restoreBowl(play)
    persistAll()
  }

  function startBowl() {
    clearBowlTimer()
    state.bowl = createBowlPlay(makeNoZeroRound(state.mode, ROUND_SIZE, rng))
    state.bowlSticker = ''
    cancelSpeech()
    state.view = 'bowl'
    persistAll()
    startLiveBowlIntro(state.bowl)
  }

  function finishFrog() {
    const play = state.frog
    if (!play || !play.settled || play.accounted) return
    play.accounted = true
    const { id, unlocked } = awardSticker()
    state.frogSticker = id
    state.view = 'frogComplete'
    persistAll({
      ...state.stats,
      frogRoundsCompleted: state.stats.frogRoundsCompleted + 1,
      frogFirstTryCorrect: state.stats.frogFirstTryCorrect + play.firstTryThisRound,
      frogHintCount: state.stats.frogHintCount + play.hintThisRound,
      unlockedStickers: unlocked,
    })
  }

  function flushFrogMove() {
    const play = state.frog
    if (!play?.moving) {
      clearFrogTimer()
      return
    }
    clearFrogTimer()
    if (play.outcome === 'correct' || play.motion === 'cheer') {
      const next = arriveFrogNext(play)
      if (next === 'done') finishFrog()
      else persistAll()
      return
    }
    restoreFrog(play)
    persistAll()
  }

  function startFrog() {
    clearFrogTimer()
    state.frog = createFrogPlay(makeFrogRound(state.mode, rng))
    state.frogSticker = ''
    cancelSpeech()
    state.view = 'frog'
    persistAll()
  }

  function finishTrain() {
    const play = state.train
    if (!play || !play.settled || play.accounted) return
    play.accounted = true
    const { id, unlocked } = awardSticker()
    state.trainSticker = id
    state.view = 'trainComplete'
    persistAll({
      ...state.stats,
      trainRoundsCompleted: (state.stats.trainRoundsCompleted ?? 0) + 1,
      trainFirstTryCorrect: (state.stats.trainFirstTryCorrect ?? 0) + play.firstTryThisRound,
      trainHintCount: (state.stats.trainHintCount ?? 0) + play.hintThisRound,
      unlockedStickers: unlocked,
    })
  }

  function flushTrainMove() {
    const play = state.train
    if (!play?.moving) {
      clearTrainTimer()
      return
    }
    clearTrainTimer()
    if (play.outcome === 'correct' || play.motion === 'depart') {
      const next = arriveTrainNext(play)
      if (next === 'done') finishTrain()
      else persistAll()
      return
    }
    restoreTrain(play)
    persistAll()
  }

  function startTrain() {
    clearTrainTimer()
    state.train = createTrainPlay(makeTrainRound(rng))
    state.trainSticker = ''
    cancelSpeech()
    state.view = 'train'
    persistAll()
  }

  function finishCroc() {
    const play = state.croc
    if (!play || !play.settled || play.accounted) return
    play.accounted = true
    const { id, unlocked } = awardSticker()
    state.crocSticker = id
    state.view = 'crocComplete'
    persistAll({
      ...state.stats,
      crocRoundsCompleted: (state.stats.crocRoundsCompleted ?? 0) + 1,
      crocFirstTryCorrect: (state.stats.crocFirstTryCorrect ?? 0) + play.firstTryThisRound,
      crocHintCount: (state.stats.crocHintCount ?? 0) + play.hintThisRound,
      unlockedStickers: unlocked,
    })
  }

  function flushCrocMove() {
    const play = state.croc
    if (!play?.moving) {
      clearCrocTimer()
      return
    }
    clearCrocTimer()
    if (play.outcome === 'correct' || play.motion === 'chomp') {
      const next = arriveCrocNext(play)
      if (next === 'done') finishCroc()
      else persistAll()
      return
    }
    restoreCroc(play)
    persistAll()
  }

  function startCroc() {
    clearCrocTimer()
    state.croc = createCrocPlay(makeCrocRound(state.mode, rng))
    state.crocSticker = ''
    cancelSpeech()
    state.view = 'croc'
    persistAll()
  }

  if (loaded.data.play) {
    applyPractice(loaded.data.play.practice)
    state.bus = loaded.data.play.bus
    state.seesaw = loaded.data.play.seesaw
    state.bowl = loaded.data.play.bowl
    state.frog = loaded.data.play.frog
    state.train = loaded.data.play.train ?? null
    state.croc = loaded.data.play.croc ?? null
    state.busSticker = loaded.data.play.busSticker ?? ''
    state.seesawSticker = loaded.data.play.seesawSticker ?? ''
    state.bowlSticker = loaded.data.play.bowlSticker ?? ''
    state.frogSticker = loaded.data.play.frogSticker ?? ''
    state.trainSticker = loaded.data.play.trainSticker ?? ''
    state.crocSticker = loaded.data.play.crocSticker ?? ''
    state.view = loaded.data.play.view
  } else {
    startRound(state.mode)
  }
  hydrated = true
  if (state.bus?.settled && !state.bus.accounted) finishBus()
  if (state.seesaw?.settled && !state.seesaw.accounted) finishSeesaw()
  if (state.bowl?.settled && !state.bowl.accounted) finishBowl()
  if (state.frog?.settled && !state.frog.accounted) finishFrog()
  if (state.train?.settled && !state.train.accounted) finishTrain()
  if (state.croc?.settled && !state.croc.accounted) finishCroc()

  function tapDigit(digit: string) {
    if (state.view !== 'practice' || state.locked || state.settled) return
    if (!/^\d$/.test(digit)) return
    if (state.input.length >= practiceInputMaxLen(RANGE_LIMIT)) return
    state.feedback = ''
    state.input += digit
    sound.play('tap')
    persistAll()
  }

  function tapDelete() {
    if (state.view !== 'practice' || state.locked || state.settled) return
    state.feedback = ''
    state.input = state.input.slice(0, -1)
    sound.play('tap')
    persistAll()
  }

  function tapConfirm() {
    if (state.view !== 'practice' || state.locked || state.settled) return
    if (state.input === '') return
    state.locked = true
    const problem = state.problems[state.index]
    if (!problem || !isCorrect(problem, state.input)) {
      state.wrongOnce[state.index] = true
      state.input = ''
      state.feedback = 'wrong'
      state.locked = false
      sound.play('wrong')
      persistAll()
      return
    }
    if (!state.wrongOnce[state.index]) {
      state.firstTryThisRound += 1
    }
    state.input = ''
    state.showHint = false
    state.feedback = ''
    if (state.index >= state.problems.length - 1) {
      finishRound()
      return
    }
    sound.play('correct')
    state.index += 1
    state.locked = false
    persistAll()
  }

  function toggleHint() {
    if (state.view !== 'practice' || state.settled) return
    const next = !state.showHint
    state.showHint = next
    if (next && !state.hintOnce[state.index]) {
      state.hintOnce[state.index] = true
      state.hintThisRound += 1
    }
    sound.play('tap')
    persistAll()
  }

  function cancelSpeech() {
    synthOf()?.cancel()
  }

  function openAlbum() {
    state.albumOpen = true
    sound.play('tap')
  }

  function closeAlbum() {
    state.albumOpen = false
  }

  function setSoundEnabled(enabled: boolean) {
    persistAll({
      ...state.stats,
      soundEnabled: enabled ? undefined : false,
    })
    if (enabled) sound.play('tap')
  }

  function flushAllMoves() {
    cancelSpeech()
    flushBusMove()
    flushSeesawMove()
    flushBowlMove()
    flushFrogMove()
    flushTrainMove()
    flushCrocMove()
  }

  function openSettings() {
    state.albumOpen = false
    flushAllMoves()
    if (state.view !== 'settings') {
      state.settingsOpenedView = state.view
    }
    state.settingsOpenedMode = state.mode
    state.resetConfirming = false
    state.view = 'settings'
    persistAll()
  }

  function closeSettings() {
    const openedMode = state.settingsOpenedMode
    const openedView = state.settingsOpenedView
    state.settingsOpenedMode = null
    state.settingsOpenedView = null
    state.resetConfirming = false
    if (openedMode != null && openedMode !== state.mode) {
      clearBowlTimer()
      if (state.bowl) {
        state.bowl = createBowlPlay(makeNoZeroRound(state.mode, ROUND_SIZE, rng))
        state.bowlSticker = ''
      }
      clearCrocTimer()
      if (state.croc) {
        state.croc = createCrocPlay(makeCrocRound(state.mode, rng))
        state.crocSticker = ''
      }
      startRound(state.mode)
      if (
        openedView === 'bus' ||
        openedView === 'busComplete' ||
        openedView === 'seesaw' ||
        openedView === 'seesawComplete' ||
        openedView === 'frog' ||
        openedView === 'frogComplete' ||
        openedView === 'train' ||
        openedView === 'trainComplete'
      ) {
        state.view = openedView
        persistAll()
        return
      }
      if (openedView === 'bowl' || openedView === 'bowlComplete') {
        state.view = 'bowl'
        persistAll()
        if (state.bowl) startLiveBowlIntro(state.bowl)
        return
      }
      if (openedView === 'croc' || openedView === 'crocComplete') {
        state.view = 'croc'
        persistAll()
        return
      }
      return
    }
    if (
      openedView === 'bus' ||
      openedView === 'busComplete' ||
      openedView === 'seesaw' ||
      openedView === 'seesawComplete' ||
      openedView === 'bowl' ||
      openedView === 'bowlComplete' ||
      openedView === 'frog' ||
      openedView === 'frogComplete' ||
      openedView === 'train' ||
      openedView === 'trainComplete' ||
      openedView === 'croc' ||
      openedView === 'crocComplete'
    ) {
      state.view = openedView
      persistAll()
      return
    }
    state.view = state.settled ? 'complete' : 'practice'
    persistAll()
  }

  function setMode(mode: Mode) {
    if (mode === state.mode) return
    state.mode = mode
    persistAll()
  }

  function setRangeMax(raw: unknown) {
    persistAll({ ...state.stats, rangeMax: normalizeRange(raw) })
  }

  function anotherRound() {
    if (!state.settled || state.view !== 'complete') return
    state.albumOpen = false
    startRound(state.mode)
  }

  function openBus() {
    state.albumOpen = false
    flushAllMoves()
    if (state.bus?.settled) {
      state.view = 'busComplete'
      persistAll()
      return
    }
    if (!state.bus) {
      startBus()
      return
    }
    state.view = 'bus'
    persistAll()
  }

  function openPractice() {
    state.albumOpen = false
    flushAllMoves()
    state.view = state.settled ? 'complete' : 'practice'
    persistAll()
  }

  function openSeesaw() {
    state.albumOpen = false
    flushAllMoves()
    if (state.seesaw?.settled) {
      state.view = 'seesawComplete'
      persistAll()
      return
    }
    if (!state.seesaw) {
      startSeesaw()
      return
    }
    state.view = 'seesaw'
    persistAll()
  }

  function openBowl() {
    state.albumOpen = false
    flushAllMoves()
    if (state.bowl?.settled) {
      state.view = 'bowlComplete'
      persistAll()
      return
    }
    if (!state.bowl) {
      startBowl()
      return
    }
    state.view = 'bowl'
    persistAll()
  }

  function openFrog() {
    state.albumOpen = false
    flushAllMoves()
    if (state.frog?.settled) {
      state.view = 'frogComplete'
      persistAll()
      return
    }
    if (!state.frog) {
      startFrog()
      return
    }
    state.view = 'frog'
    persistAll()
  }

  function openTrain() {
    state.albumOpen = false
    flushAllMoves()
    if (state.train?.settled) {
      state.view = 'trainComplete'
      persistAll()
      return
    }
    if (!state.train) {
      startTrain()
      return
    }
    state.view = 'train'
    persistAll()
  }

  function openCroc() {
    state.albumOpen = false
    flushAllMoves()
    if (state.croc?.settled) {
      state.view = 'crocComplete'
      persistAll()
      return
    }
    if (!state.croc) {
      startCroc()
      return
    }
    state.view = 'croc'
    persistAll()
  }

  function switchPlay(kind: PlayKind) {
    if (playKindOf(state.view) === kind) return
    if (kind === 'practice') openPractice()
    else if (kind === 'bus') openBus()
    else if (kind === 'seesaw') openSeesaw()
    else if (kind === 'bowl') openBowl()
    else if (kind === 'train') openTrain()
    else if (kind === 'croc') openCroc()
    else openFrog()
  }

  function anotherFrog() {
    if (state.view !== 'frogComplete') return
    state.albumOpen = false
    startFrog()
  }

  function anotherTrain() {
    if (state.view !== 'trainComplete') return
    state.albumOpen = false
    startTrain()
  }

  function anotherCroc() {
    if (state.view !== 'crocComplete') return
    state.albumOpen = false
    startCroc()
  }

  function anotherBus() {
    if (state.view !== 'busComplete') return
    state.albumOpen = false
    startBus()
  }

  function anotherSeesaw() {
    if (state.view !== 'seesawComplete') return
    state.albumOpen = false
    startSeesaw()
  }

  function anotherBowl() {
    if (state.view !== 'bowlComplete') return
    state.albumOpen = false
    startBowl()
  }

  function requestReset() {
    state.resetConfirming = true
  }

  function cancelReset() {
    state.resetConfirming = false
  }

  function confirmReset() {
    const result = resetSave(storage)
    if (!result.ok) {
      state.storageMessage = result.message
      state.resetConfirming = false
      return
    }
    clearAcked(storage)
    clearBusTimer()
    clearSeesawTimer()
    clearBowlTimer()
    clearFrogTimer()
    clearTrainTimer()
    clearCrocTimer()
    state.writable = true
    state.storageMessage = ''
    state.stats = { ...DEFAULT_SAVE }
    state.resetConfirming = false
    state.albumOpen = false
    state.stickerBag = emptyStickerBag()
    state.stickerId = ''
    state.busSticker = ''
    state.seesawSticker = ''
    state.bowlSticker = ''
    state.frogSticker = ''
    state.trainSticker = ''
    state.crocSticker = ''
    state.stickerEmoji = STICKERS[0]
    state.bus = null
    state.seesaw = null
    state.bowl = null
    state.frog = null
    state.train = null
    state.croc = null
    cancelSpeech()
    startRound(DEFAULT_SAVE.mode)
  }

  function withSeesaw(action: (play: SeesawPlay) => void) {
    const play = state.seesaw
    if (!play || state.view !== 'seesaw' || play.settled) return
    action(play)
  }

  function seesawTapDigit(digit: string) {
    withSeesaw((play) => {
      if (tapSeesawDigit(play, digit)) {
        sound.play('tap')
        persistAll()
      }
    })
  }

  function seesawTapDelete() {
    withSeesaw((play) => {
      if (tapSeesawDelete(play)) {
        sound.play('tap')
        persistAll()
      }
    })
  }

  function queueSeesaw(ms: number, fn: () => void) {
    clearSeesawTimer()
    seesawTimer = delay(() => {
      seesawTimer = 0
      fn()
    }, ms)
  }

  function runSeesawArrive() {
    const play = state.seesaw
    if (!play?.moving) return
    const next = arriveSeesawNext(play)
    if (next === 'done') finishSeesaw()
    else persistAll()
  }

  function runSeesawRestore() {
    const play = state.seesaw
    if (!play?.moving) return
    restoreSeesaw(play)
    persistAll()
  }

  function seesawTapConfirm() {
    withSeesaw((play) => {
      const result = confirmSeesaw(play)
      if (result === 'empty' || result === 'locked') return
      persistAll()
      if (result === 'correct') {
        sound.play('correct')
        if (reducedMotion()) {
          beginSeesawCheer(play)
          persistAll()
          queueSeesaw(SEESAW_CELEBRATE_MS, runSeesawArrive)
        } else {
          queueSeesaw(SEESAW_LEVEL_MS, () => {
            const current = state.seesaw
            if (!current?.moving) return
            beginSeesawCheer(current)
            persistAll()
            queueSeesaw(SEESAW_CELEBRATE_MS, runSeesawArrive)
          })
        }
        return
      }
      sound.play('wrong')
      queueSeesaw(SEESAW_HOLD_MS, runSeesawRestore)
    })
  }

  function seesawHelp() {
    withSeesaw((play) => {
      if (!tapSeesawHelp(play)) return
      persistAll()
      speakChinese({
        text: zhCount(seesawTarget(play.problems[play.index]!)),
        synth: synthOf(),
      })
    })
  }

  function withBowl(action: (play: BowlPlay) => void) {
    const play = state.bowl
    if (!play || state.view !== 'bowl' || play.settled) return
    action(play)
  }

  function bowlTapDigit(digit: string) {
    withBowl((play) => {
      if (tapBowlDigit(play, digit)) {
        sound.play('tap')
        persistAll()
      }
    })
  }

  function bowlTapDelete() {
    withBowl((play) => {
      if (tapBowlDelete(play)) {
        sound.play('tap')
        persistAll()
      }
    })
  }

  function queueBowl(ms: number, fn: () => void) {
    clearBowlTimer()
    bowlTimer = delay(() => {
      bowlTimer = 0
      fn()
    }, ms)
  }

  function runBowlArrive() {
    const play = state.bowl
    if (!play?.moving) return
    const next = arriveBowlNext(play)
    if (next === 'done') finishBowl()
    else {
      persistAll()
      startLiveBowlIntro(play)
    }
  }

  function runBowlRestore() {
    const play = state.bowl
    if (!play?.moving) return
    restoreBowl(play)
    persistAll()
  }

  function bowlTapConfirm() {
    withBowl((play) => {
      const result = confirmBowl(play)
      if (result === 'empty' || result === 'locked') return
      persistAll()
      if (result === 'correct') {
        sound.play('correct')
        queueBowl(BOWL_CELEBRATE_MS, runBowlArrive)
        return
      }
      sound.play('wrong')
      queueBowl(BOWL_SHAKE_MS, runBowlRestore)
    })
  }

  function bowlHelp() {
    withBowl((play) => {
      if (!tapBowlHelp(play)) return
      persistAll()
      speakChinese({
        text: zhCount(bowlTotal(play.problems[play.index]!)),
        synth: synthOf(),
      })
    })
  }

  function withFrog(action: (play: FrogPlay) => void) {
    const play = state.frog
    if (!play || state.view !== 'frog' || play.settled) return
    action(play)
  }

  function frogPick(pad: number) {
    withFrog((play) => {
      if (selectFrogPad(play, pad)) {
        sound.play('tap')
        persistAll()
      }
    })
  }

  function queueFrog(ms: number, fn: () => void) {
    clearFrogTimer()
    frogTimer = delay(() => {
      frogTimer = 0
      fn()
    }, ms)
  }

  function runFrogArrive() {
    const play = state.frog
    if (!play?.moving) return
    const next = arriveFrogNext(play)
    if (next === 'done') finishFrog()
    else persistAll()
  }

  function runFrogRestore() {
    const play = state.frog
    if (!play?.moving) return
    restoreFrog(play)
    persistAll()
  }

  function runFrogReturn() {
    const play = state.frog
    if (!play?.moving) return
    beginFrogReturn(play)
    queueFrog(reducedMotion() ? 0 : FROG_RETURN_MS, runFrogRestore)
  }

  function runFrogLanded() {
    const play = state.frog
    if (!play?.moving) return
    if (play.outcome === 'correct') {
      sound.play('correct')
      beginFrogCheer(play)
      persistAll()
      queueFrog(FROG_CHEER_MS, runFrogArrive)
      return
    }
    sound.play('wrong')
    beginFrogSplash(play)
    queueFrog(reducedMotion() ? 0 : FROG_SPLASH_MS, runFrogReturn)
  }

  function runFrogHop() {
    const play = state.frog
    if (!play?.moving || play.motion !== 'hop') return
    const step = advanceHop(play)
    if (step === 'mid') {
      sound.play('hop')
      queueFrog(FROG_HOP_MS, runFrogHop)
      return
    }
    sound.play('hop')
    runFrogLanded()
  }

  function frogJump() {
    withFrog((play) => {
      const result = confirmFrog(play)
      if (result === 'empty' || result === 'locked') return
      persistAll()
      if (reducedMotion()) {
        play.pad = play.picked
        runFrogLanded()
        return
      }
      sound.play('hop')
      queueFrog(FROG_HOP_MS, runFrogHop)
    })
  }

  function withBus(action: (play: BusPlay) => void) {
    const play = state.bus
    if (!play || state.view !== 'bus' || play.settled) return
    action(play)
  }

  function busTapWaiting(animalId: string) {
    withBus((play) => {
      if (tapWaiting(play, animalId)) {
        sound.play('tap')
        persistAll()
      }
    })
  }

  function busTapSeat(index: number) {
    withBus((play) => {
      if (tapSeat(play, index)) {
        sound.play('tap')
        persistAll()
      }
    })
  }

  function busTapOff(animalId: string) {
    withBus((play) => {
      if (tapOffArea(play, animalId)) {
        sound.play('tap')
        persistAll()
      }
    })
  }

  function busUndo() {
    withBus((play) => {
      if (undoLast(play)) {
        sound.play('tap')
        persistAll()
      }
    })
  }

  function busResetStop() {
    withBus((play) => {
      if (resetStation(play)) persistAll()
    })
  }

  function busHelper() {
    withBus((play) => {
      if (toggleHelper(play)) persistAll()
    })
  }

  function busDepart() {
    withBus((play) => {
      const result = depart(play)
      if (result === 'locked') return
      if (result !== 'ok') {
        sound.play('wrong')
        persistAll()
        return
      }
      sound.play('correct')
      clearBusTimer()
      if (reducedMotion()) {
        play.motion = 'flash'
        persistAll()
        busTimer = delay(() => {
          busTimer = 0
          if (!state.bus?.moving) return
          const next = arriveNext(state.bus)
          state.bus.motion = 'idle'
          if (next === 'done') finishBus()
          else persistAll()
        }, BUS_FLASH_MS)
        return
      }
      play.motion = 'leave'
      persistAll()
      busTimer = delay(() => {
        busTimer = 0
        if (!state.bus?.moving) return
        const next = arriveNext(state.bus, true)
        if (next === 'done') {
          finishBus()
          return
        }
        persistAll()
        busTimer = delay(() => {
          busTimer = 0
          if (!state.bus?.moving) return
          state.bus.moving = false
          state.bus.motion = 'idle'
          persistAll()
        }, BUS_ENTER_MS)
      }, BUS_LEAVE_MS)
    })
  }

  function busSpeakNumber() {
    const play = state.bus
    if (!play || play.settled || !play.helperOpen) return
    speakChinese({
      text: zhCount(currentStation(play).target),
      synth: synthOf(),
    })
  }

  function busHelp() {
    withBus((play) => {
      if (toggleHelper(play)) persistAll()
    })
    if (state.bus?.helperOpen) busSpeakNumber()
    else cancelSpeech()
  }

  function withTrain(action: (play: TrainPlay) => void) {
    const play = state.train
    if (!play || state.view !== 'train' || play.settled) return
    action(play)
  }

  function queueTrain(ms: number, fn: () => void) {
    clearTrainTimer()
    trainTimer = delay(() => {
      trainTimer = 0
      fn()
    }, ms)
  }

  function trainTapCar(carId: string) {
    withTrain((play) => {
      if (tapTrainCar(play, carId)) {
        sound.play('tap')
        persistAll()
      }
    })
  }

  function trainUndo() {
    withTrain((play) => {
      if (tapTrainUndo(play)) {
        sound.play('tap')
        persistAll()
      }
    })
  }

  function trainHelp() {
    withTrain((play) => {
      if (!tapTrainHelp(play)) return
      persistAll()
      speakChinese({
        text: zhCount(currentTrainProblem(play).target),
        synth: synthOf(),
      })
    })
  }

  function trainConfirm() {
    withTrain((play) => {
      const result = confirmTrain(play)
      if (result === 'empty' || result === 'locked') return
      persistAll()
      if (result === 'correct') {
        sound.play('correct')
        queueTrain(TRAIN_DEPART_MS, () => {
          const current = state.train
          if (!current?.moving) return
          const next = arriveTrainNext(current)
          if (next === 'done') finishTrain()
          else persistAll()
        })
        return
      }
      sound.play('wrong')
      queueTrain(TRAIN_HOLD_MS, () => {
        const current = state.train
        if (!current?.moving) return
        restoreTrain(current)
        persistAll()
      })
    })
  }

  function withCroc(action: (play: CrocPlay) => void) {
    const play = state.croc
    if (!play || state.view !== 'croc' || play.settled) return
    action(play)
  }

  function queueCroc(ms: number, fn: () => void) {
    clearCrocTimer()
    crocTimer = delay(() => {
      crocTimer = 0
      fn()
    }, ms)
  }

  function crocToggleHint() {
    withCroc((play) => {
      if (toggleCrocHint(play)) {
        sound.play('tap')
        persistAll()
      }
    })
  }

  function crocChoose(sign: CrocSign) {
    withCroc((play) => {
      const result = chooseCrocSign(play, sign)
      if (result === 'locked') return
      persistAll()
      if (result === 'correct') {
        sound.play('correct')
        queueCroc(CROC_CHOMP_MS, () => {
          const current = state.croc
          if (!current?.moving) return
          const next = arriveCrocNext(current)
          if (next === 'done') finishCroc()
          else persistAll()
        })
        return
      }
      sound.play('wrong')
      queueCroc(CROC_SHAKE_MS, () => {
        const current = state.croc
        if (!current?.moving) return
        restoreCroc(current)
        persistAll()
      })
    })
  }

  function handleKeydown(event: KeyboardEvent) {
    dispatchSessionKeydown(event, state, {
      closeAlbum,
      closeSettings,
      tapDigit,
      tapDelete,
      tapConfirm,
      seesawTapDigit,
      seesawTapDelete,
      seesawTapConfirm,
      bowlTapDigit,
      bowlTapDelete,
      bowlTapConfirm,
      frogPick,
      frogJump,
      trainTapCar,
      trainUndo,
      trainConfirm,
      crocChoose,
      busTapWaiting,
      busTapSeat,
      busTapOff,
      busUndo,
      busDepart,
      anotherRound,
      anotherBus,
      anotherSeesaw,
      anotherBowl,
      anotherFrog,
      anotherTrain,
      anotherCroc,
    })
  }

  function dispose() {
    clearBusTimer()
    clearSeesawTimer()
    clearBowlTimer()
    clearFrogTimer()
    clearTrainTimer()
    clearCrocTimer()
    cancelSpeech()
  }

  return {
    state,
    unlockedStickers: () => currentUnlocked(),
    openAlbum,
    closeAlbum,
    setSoundEnabled,
    tapDigit,
    tapDelete,
    tapConfirm,
    toggleHint,
    openSettings,
    closeSettings,
    setMode,
    setRangeMax,
    anotherRound,
    openBus,
    openPractice,
    openSeesaw,
    openBowl,
    switchPlay,
    anotherBus,
    anotherSeesaw,
    anotherBowl,
    openFrog,
    anotherFrog,
    frogPick,
    frogJump,
    flushFrogMove,
    openTrain,
    anotherTrain,
    trainTapCar,
    trainUndo,
    trainHelp,
    trainConfirm,
    flushTrainMove,
    openCroc,
    anotherCroc,
    crocChoose,
    crocToggleHint,
    flushCrocMove,
    requestReset,
    cancelReset,
    confirmReset,
    handleKeydown,
    seesawTapDigit,
    seesawTapDelete,
    seesawTapConfirm,
    seesawHelp,
    flushSeesawMove,
    bowlTapDigit,
    bowlTapDelete,
    bowlTapConfirm,
    bowlHelp,
    flushBowlMove,
    busTapWaiting,
    busTapSeat,
    busTapOff,
    busUndo,
    busResetStop,
    busHelper,
    busHelp,
    busDepart,
    busSpeakNumber,
    cancelSpeech,
    flushBusMove,
    dispose,
  }
}

export type AppSession = ReturnType<typeof createAppSession>
