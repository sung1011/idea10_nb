import { describe, expect, it } from 'vitest'
import { isPlayKind, PLAY_OPTIONS, playKindOf } from './playKind'

describe('玩法种类', () => {
  it('完成页与进行中同属一个玩法', () => {
    expect(playKindOf('practice')).toBe('practice')
    expect(playKindOf('complete')).toBe('practice')
    expect(playKindOf('bus')).toBe('bus')
    expect(playKindOf('busComplete')).toBe('bus')
    expect(playKindOf('seesaw')).toBe('seesaw')
    expect(playKindOf('seesawComplete')).toBe('seesaw')
    expect(playKindOf('bowl')).toBe('bowl')
    expect(playKindOf('bowlComplete')).toBe('bowl')
    expect(playKindOf('frog')).toBe('frog')
    expect(playKindOf('frogComplete')).toBe('frog')
    expect(playKindOf('train')).toBe('train')
    expect(playKindOf('trainComplete')).toBe('train')
    expect(playKindOf('croc')).toBe('croc')
    expect(playKindOf('crocComplete')).toBe('croc')
    expect(playKindOf('settings')).toBeNull()
  })

  it('下拉七项固定为算式跷跷板小老鼠青蛙小火车小鳄鱼坐车', () => {
    expect(PLAY_OPTIONS.map((item) => item.id)).toEqual([
      'practice',
      'seesaw',
      'bowl',
      'frog',
      'train',
      'croc',
      'bus',
    ])
    expect(PLAY_OPTIONS.map((item) => item.label)).toEqual([
      '➕ 算式',
      '⚖️ 跷跷板',
      '🐭 小老鼠',
      '🐸 青蛙',
      '🚂 小火车',
      '🐊 小鳄鱼',
      '🚌 坐车',
    ])
    expect(isPlayKind('practice')).toBe(true)
    expect(isPlayKind('bowl')).toBe(true)
    expect(isPlayKind('frog')).toBe(true)
    expect(isPlayKind('train')).toBe(true)
    expect(isPlayKind('croc')).toBe(true)
    expect(isPlayKind('math')).toBe(false)
  })
})
