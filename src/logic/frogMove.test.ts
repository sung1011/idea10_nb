import { describe, expect, it } from 'vitest'
import {
  advanceHop,
  beginFrogSplash,
  confirmFrog,
  createFrogPlay,
  frogForDisk,
  hopPath,
  restoreFrog,
  selectFrogPad,
} from './frogMove'

const round = [
  { a: 3, b: 2, op: '+' as const, answer: 5 },
  { a: 8, b: 3, op: '-' as const, answer: 5 },
  { a: 1, b: 1, op: '+' as const, answer: 2 },
  { a: 4, b: 1, op: '+' as const, answer: 5 },
  { a: 6, b: 2, op: '-' as const, answer: 4 },
  { a: 2, b: 3, op: '+' as const, answer: 5 },
  { a: 9, b: 1, op: '-' as const, answer: 8 },
  { a: 5, b: 4, op: '+' as const, answer: 9 },
  { a: 7, b: 2, op: '-' as const, answer: 5 },
  { a: 2, b: 2, op: '+' as const, answer: 4 },
]

describe('青蛙跳跃', () => {
  it('路径按数字一格一格走，不跳过', () => {
    expect(hopPath(3, 6)).toEqual([4, 5, 6])
    expect(hopPath(6, 3)).toEqual([5, 4, 3])
    expect(hopPath(4, 4)).toEqual([])
  })

  it('不能选起点；选中后青蛙仍停在起点', () => {
    const play = createFrogPlay(round)
    expect(selectFrogPad(play, 3)).toBe(false)
    expect(play.picked).toBe(0)
    expect(selectFrogPad(play, 6)).toBe(true)
    expect(play.picked).toBe(6)
    expect(play.pad).toBe(3)
    expect(play.motion).toBe('idle')
  })

  it('答错跳到选错的荷叶后回到起点，仍是本题', () => {
    const play = createFrogPlay(round)
    selectFrogPad(play, 6)
    expect(confirmFrog(play)).toBe('wrong')
    expect(play.pad).toBe(3)
    expect(play.motion).toBe('hop')
    expect(advanceHop(play)).toBe('mid')
    expect(play.pad).toBe(4)
    expect(advanceHop(play)).toBe('mid')
    expect(play.pad).toBe(5)
    expect(advanceHop(play)).toBe('landed')
    expect(play.pad).toBe(6)
    beginFrogSplash(play)
    expect(play.motion).toBe('splash')
    expect(play.index).toBe(0)
    restoreFrog(play)
    expect(play.pad).toBe(3)
    expect(play.picked).toBe(0)
    expect(play.motion).toBe('idle')
    expect(play.index).toBe(0)
    expect(play.wrongOnce[0]).toBe(true)
  })

  it('答对的磁盘快照直接到下一题 idle，不保留跳跃', () => {
    const play = createFrogPlay(round)
    selectFrogPad(play, 5)
    expect(confirmFrog(play)).toBe('correct')
    const disk = frogForDisk(play)
    expect(play.index).toBe(0)
    expect(play.motion).toBe('hop')
    expect(disk.index).toBe(1)
    expect(disk.motion).toBe('idle')
    expect(disk.pad).toBe(8)
    expect(disk.picked).toBe(0)
    expect(disk.moving).toBe(false)
  })

  it('选中但还没跳时，刷新保留选择且青蛙仍在起点', () => {
    const play = createFrogPlay(round)
    selectFrogPad(play, 4)
    const disk = frogForDisk(play)
    expect(disk.picked).toBe(4)
    expect(disk.pad).toBe(3)
    expect(disk.motion).toBe('idle')
    expect(disk.index).toBe(0)
  })
})
