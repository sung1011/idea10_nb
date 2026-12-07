import { describe, expect, it } from 'vitest'
import { mulberry32 } from './makeProblem'
import {
  arriveCrocNext,
  chooseCrocSign,
  createCrocPlay,
  crocForDisk,
  restoreCroc,
  toggleCrocHint,
} from './crocMove'
import { compareValues, isCrocProblem, makeCrocRound } from './crocProblem'

describe('小鳄鱼比大小出题与状态机', () => {
  it('每局 10 题覆盖 ＞、＝、＜，遵循加减模式且相等题必含算式', () => {
    for (const mode of ['add', 'sub', 'mix'] as const) {
      for (let seed = 1; seed <= 25; seed += 1) {
        const round = makeCrocRound(mode, mulberry32(seed * 11))
        expect(round).toHaveLength(10)
        expect(round.some((p) => p.answer === '>')).toBe(true)
        expect(round.some((p) => p.answer === '<')).toBe(true)
        expect(round.some((p) => p.answer === '=')).toBe(true)
        for (const item of round) {
          expect(isCrocProblem(item)).toBe(true)
          expect(item.answer).toBe(compareValues(item.left.value, item.right.value))
          if (mode === 'add') {
            if (item.left.kind === 'expr') expect(item.left.op).toBe('+')
            if (item.right.kind === 'expr') expect(item.right.op).toBe('+')
          }
          if (mode === 'sub') {
            if (item.left.kind === 'expr') expect(item.left.op).toBe('-')
            if (item.right.kind === 'expr') expect(item.right.op).toBe('-')
          }
        }
      }
    }
  })

  it('选对触发 chomp 并前进，选错触发 shake 展示高低塔后还原本题', () => {
    const round = makeCrocRound('mix', mulberry32(5))
    round[0] = {
      left: { kind: 'expr', a: 4, op: '+', b: 3, value: 7 },
      right: { kind: 'num', value: 6 },
      answer: '>',
    }
    const play = createCrocPlay(round)

    expect(toggleCrocHint(play)).toBe(true)
    expect(play.showHint).toBe(true)
    expect(toggleCrocHint(play)).toBe(true)
    expect(play.hintThisRound).toBe(1)

    expect(chooseCrocSign(play, '<')).toBe('wrong')
    expect(play.motion).toBe('shake')
    expect(play.wrongOnce[0]).toBe(true)
    expect(crocForDisk(play).index).toBe(0)
    expect(crocForDisk(play).picked).toBe('')

    restoreCroc(play)
    expect(play.motion).toBe('idle')
    expect(chooseCrocSign(play, '>')).toBe('correct')
    expect(play.motion).toBe('chomp')
    expect(play.firstTryThisRound).toBe(0)
    expect(crocForDisk(play).index).toBe(1)
    expect(arriveCrocNext(play)).toBe('next')
    expect(play.index).toBe(1)
  })
})
