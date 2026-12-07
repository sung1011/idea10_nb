import { describe, expect, it } from 'vitest'
import { mulberry32 } from './makeProblem'
import {
  arriveTrainNext,
  confirmTrain,
  coupledSum,
  createTrainPlay,
  restoreTrain,
  tapTrainCar,
  tapTrainHelp,
  tapTrainUndo,
  trainForDisk,
} from './trainMove'
import { hasValidPair, isTrainProblem, makeTrainRound } from './trainProblem'

describe('小火车出题与挂车厢逻辑', () => {
  it('每局 10 题，半数聚焦凑 10，每题 5 节车厢必含至少一组解且不含 0', () => {
    for (let seed = 1; seed <= 40; seed += 1) {
      const round = makeTrainRound(mulberry32(seed))
      expect(round).toHaveLength(10)
      expect(round.filter((p) => p.target === 10).length).toBeGreaterThanOrEqual(5)
      for (const item of round) {
        expect(isTrainProblem(item)).toBe(true)
        expect(item.cars).toHaveLength(5)
        expect(hasValidPair(item.cars, item.target)).toBe(true)
        for (const car of item.cars) {
          expect(car.value).toBeGreaterThanOrEqual(1)
          expect(car.value).toBeLessThanOrEqual(9)
        }
      }
    }
  })

  it('支持挂 2 节、点已挂车厢退回、满 2 节再点新厢直接替换第 2 节，并兼容多解组合', () => {
    const base = makeTrainRound(mulberry32(7))
    base[0] = {
      target: 10,
      cars: [
        { id: 'c0', value: 3, tint: 'coral' },
        { id: 'c1', value: 7, tint: 'teal' },
        { id: 'c2', value: 4, tint: 'gold' },
        { id: 'c3', value: 6, tint: 'berry' },
        { id: 'c4', value: 2, tint: 'mint' },
      ],
    }
    const play = createTrainPlay(base)
    expect(confirmTrain(play)).toBe('empty')

    // 只挂 1 节不可发车
    expect(tapTrainCar(play, 'c0')).toBe(true)
    expect(confirmTrain(play)).toBe('empty')

    // 挂第 2 节（3 + 4 = 7 < 10），再点第 3 节 c3（6）会直接替换第 2 节（3 + 6 = 9）
    expect(tapTrainCar(play, 'c2')).toBe(true)
    expect(play.picked).toEqual(['c0', 'c2'])
    expect(tapTrainCar(play, 'c3')).toBe(true)
    expect(play.picked).toEqual(['c0', 'c3'])
    expect(coupledSum(play)).toBe(9)

    // 少于 10 发车反馈 short，还原后清空已选
    expect(confirmTrain(play)).toBe('wrong')
    expect(play.motion).toBe('short')
    expect(play.wrongOnce[0]).toBe(true)
    expect(trainForDisk(play).picked).toEqual([])
    restoreTrain(play)
    expect(play.picked).toEqual([])

    // 大于 10 发车反馈 over
    tapTrainCar(play, 'c1')
    tapTrainCar(play, 'c3')
    expect(confirmTrain(play)).toBe('wrong')
    expect(play.motion).toBe('over')
    restoreTrain(play)

    // 另一组合法解 4 + 6 = 10 同样算对！
    tapTrainCar(play, 'c2')
    tapTrainCar(play, 'c3')
    expect(tapTrainUndo(play)).toBe(true)
    expect(play.picked).toEqual(['c2'])
    tapTrainCar(play, 'c3')
    expect(confirmTrain(play)).toBe('correct')
    expect(play.motion).toBe('depart')
    expect(trainForDisk(play).index).toBe(1)
    expect(arriveTrainNext(play)).toBe('next')
    expect(play.index).toBe(1)
  })

  it('点车头目标数朗读只计一次提示', () => {
    const play = createTrainPlay(makeTrainRound(mulberry32(9)))
    expect(tapTrainHelp(play)).toBe(true)
    expect(tapTrainHelp(play)).toBe(true)
    expect(play.hintThisRound).toBe(1)
  })
})
