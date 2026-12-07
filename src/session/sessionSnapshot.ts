import { bowlForDisk, createBowlPlay, hasBowlProgress, type BowlPlay } from '../logic/bowlMove'
import { hasBusProgress as playHasProgress, type BusPlay } from '../logic/busMove'
import { createCrocPlay, crocForDisk, hasCrocProgress, type CrocPlay } from '../logic/crocMove'
import { makeCrocRound } from '../logic/crocProblem'
import { frogForDisk, hasFrogProgress, type FrogPlay } from '../logic/frogMove'
import { makeNoZeroRound, normalizeRange, ROUND_SIZE, type Mode, type Problem } from '../logic/makeProblem'
import { hasSeesawProgress, seesawForDisk, type SeesawPlay } from '../logic/seesawMove'
import { isStickerId, type StickerBag, type StickerId } from '../logic/stickerPool'
import { hasTrainProgress, trainForDisk, type TrainPlay } from '../logic/trainMove'
import { STORAGE_VERSION, type SaveData } from '../storage/appStorage'
import {
  busForDisk,
  emptyPractice,
  gameViewFrom,
  livePractice,
  type PlaySnapshot,
} from '../storage/playSnapshot'

export type View =
  | 'practice'
  | 'complete'
  | 'settings'
  | 'bus'
  | 'busComplete'
  | 'seesaw'
  | 'seesawComplete'
  | 'bowl'
  | 'bowlComplete'
  | 'frog'
  | 'frogComplete'
  | 'train'
  | 'trainComplete'
  | 'croc'
  | 'crocComplete'

export type AppState = {
  view: View
  albumOpen: boolean
  mode: Mode
  problems: Problem[]
  index: number
  input: string
  showHint: boolean
  locked: boolean
  settled: boolean
  wrongOnce: boolean[]
  hintOnce: boolean[]
  firstTryThisRound: number
  hintThisRound: number
  stats: SaveData
  writable: boolean
  storageMessage: string
  feedback: '' | 'wrong'
  resetConfirming: boolean
  settingsOpenedMode: Mode | null
  settingsOpenedView: View | null
  stickerEmoji: string
  stickerId: StickerId | ''
  busSticker: StickerId | ''
  seesawSticker: StickerId | ''
  bowlSticker: StickerId | ''
  frogSticker: StickerId | ''
  trainSticker: StickerId | ''
  crocSticker: StickerId | ''
  stickerBag: StickerBag
  bus: BusPlay | null
  seesaw: SeesawPlay | null
  bowl: BowlPlay | null
  frog: FrogPlay | null
  train: TrainPlay | null
  croc: CrocPlay | null
}

export function hasRoundProgress(state: AppState): boolean {
  if (state.settled) return false
  return (
    state.index > 0 ||
    state.input !== '' ||
    state.showHint ||
    state.hintThisRound > 0 ||
    state.feedback === 'wrong' ||
    state.wrongOnce.some(Boolean)
  )
}

export function hasBusyProgress(state: AppState): boolean {
  return (
    hasRoundProgress(state) ||
    playHasProgress(state.bus) ||
    hasSeesawProgress(state.seesaw) ||
    hasBowlProgress(state.bowl) ||
    hasFrogProgress(state.frog) ||
    hasTrainProgress(state.train) ||
    hasCrocProgress(state.croc)
  )
}

export function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false
  const tag = target.tagName
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true
  if (target.isContentEditable) return true
  return Boolean(target.closest('input, textarea, select, [contenteditable="true"]'))
}

export function totalCompletedRounds(stats: SaveData): number {
  return (
    stats.roundsCompleted +
    stats.busTripsCompleted +
    (stats.seesawRoundsCompleted ?? 0) +
    (stats.bowlRoundsCompleted ?? 0) +
    (stats.frogRoundsCompleted ?? 0) +
    (stats.trainRoundsCompleted ?? 0) +
    (stats.crocRoundsCompleted ?? 0)
  )
}

export function statsOnly(data: SaveData): SaveData {
  const trainRounds = data.trainRoundsCompleted ?? 0
  const trainFirst = data.trainFirstTryCorrect ?? 0
  const trainHints = data.trainHintCount ?? 0
  const crocRounds = data.crocRoundsCompleted ?? 0
  const crocFirst = data.crocFirstTryCorrect ?? 0
  const crocHints = data.crocHintCount ?? 0
  return {
    version: STORAGE_VERSION,
    mode: data.mode,
    rangeMax: normalizeRange(data.rangeMax),
    roundsCompleted: data.roundsCompleted,
    firstTryCorrect: data.firstTryCorrect,
    hintUsed: data.hintUsed,
    stickerCount: data.stickerCount,
    busTripsCompleted: data.busTripsCompleted,
    busSoloCompleted: data.busSoloCompleted,
    busAdjustCount: data.busAdjustCount,
    busHintCount: data.busHintCount,
    seesawRoundsCompleted: data.seesawRoundsCompleted ?? 0,
    seesawFirstTryCorrect: data.seesawFirstTryCorrect ?? 0,
    seesawHintCount: data.seesawHintCount ?? 0,
    bowlRoundsCompleted: data.bowlRoundsCompleted ?? 0,
    bowlFirstTryCorrect: data.bowlFirstTryCorrect ?? 0,
    bowlHintCount: data.bowlHintCount ?? 0,
    frogRoundsCompleted: data.frogRoundsCompleted ?? 0,
    frogFirstTryCorrect: data.frogFirstTryCorrect ?? 0,
    frogHintCount: data.frogHintCount ?? 0,
    ...(trainRounds > 0 ? { trainRoundsCompleted: trainRounds } : {}),
    ...(trainFirst > 0 ? { trainFirstTryCorrect: trainFirst } : {}),
    ...(trainHints > 0 ? { trainHintCount: trainHints } : {}),
    ...(crocRounds > 0 ? { crocRoundsCompleted: crocRounds } : {}),
    ...(crocFirst > 0 ? { crocFirstTryCorrect: crocFirst } : {}),
    ...(crocHints > 0 ? { crocHintCount: crocHints } : {}),
    stickerBag: data.stickerBag ?? [],
    stickerBagNext: data.stickerBagNext ?? 0,
    ...(data.unlockedStickers && data.unlockedStickers.length > 0
      ? { unlockedStickers: data.unlockedStickers }
      : {}),
    ...(data.missedKeys && data.missedKeys.length > 0 ? { missedKeys: data.missedKeys } : {}),
    ...(data.soundEnabled === false ? { soundEnabled: false } : {}),
    play: data.play ?? null,
  }
}

export function buildPlaySnapshot(
  state: AppState,
  makePracticeRound: () => Problem[],
  rng: () => number,
): PlaySnapshot {
  const pendingMode =
    state.view === 'settings' &&
    state.settingsOpenedMode != null &&
    state.settingsOpenedMode !== state.mode
  const opened = state.settingsOpenedView
  const view = gameViewFrom(
    pendingMode && (opened === 'complete' || opened === 'practice')
      ? 'practice'
      : pendingMode && (opened === 'bowlComplete' || opened === 'bowl')
        ? 'bowl'
        : pendingMode && (opened === 'crocComplete' || opened === 'croc')
          ? 'croc'
          : state.view,
    pendingMode && (opened === 'complete' || opened === 'bowlComplete' || opened === 'crocComplete')
      ? opened === 'bowlComplete'
        ? 'bowl'
        : opened === 'crocComplete'
          ? 'croc'
          : 'practice'
      : opened,
    pendingMode ? false : state.settled,
  )
  const practice = pendingMode
    ? emptyPractice(state.mode, makePracticeRound(), state.stickerEmoji)
    : livePractice(state)
  const seesaw = state.seesaw ? seesawForDisk(state.seesaw) : null
  const bowl = pendingMode
    ? state.bowl
      ? createBowlPlay(makeNoZeroRound(state.mode, ROUND_SIZE, rng))
      : null
    : state.bowl
      ? bowlForDisk(state.bowl)
      : null
  const frog = state.frog ? frogForDisk(state.frog) : null
  const train = state.train ? trainForDisk(state.train) : null
  const croc = pendingMode
    ? state.croc
      ? createCrocPlay(makeCrocRound(state.mode, rng))
      : null
    : state.croc
      ? crocForDisk(state.croc)
      : null
  return {
    view,
    practice,
    bus: state.bus ? busForDisk(state.bus) : null,
    seesaw,
    bowl,
    frog,
    ...(train ? { train } : {}),
    ...(croc ? { croc } : {}),
    ...(isStickerId(state.busSticker) ? { busSticker: state.busSticker } : {}),
    ...(isStickerId(state.seesawSticker) ? { seesawSticker: state.seesawSticker } : {}),
    ...(isStickerId(state.bowlSticker) ? { bowlSticker: state.bowlSticker } : {}),
    ...(isStickerId(state.frogSticker) ? { frogSticker: state.frogSticker } : {}),
    ...(isStickerId(state.trainSticker) ? { trainSticker: state.trainSticker } : {}),
    ...(isStickerId(state.crocSticker) ? { crocSticker: state.crocSticker } : {}),
  }
}
