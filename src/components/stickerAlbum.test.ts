import { createApp, nextTick } from 'vue'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import app from '../app.vue'
import { STICKER_IDS, resolveUnlockedStickers } from '../logic/stickerPool'
import { mulberry32 } from '../logic/makeProblem'
import { createAppSession } from '../session/appSession'
import { STORAGE_KEY, memoryStorage } from '../storage/appStorage'
import stickerAlbum from './stickerAlbum.vue'

describe('5×5 贴纸收集册与键盘/音效扩展', () => {
  beforeEach(() => {
    localStorage.clear()
    document.body.innerHTML = ''
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => ({
        ok: true,
        json: async () => [],
      })),
    )
  })

  afterEach(() => {
    document.body.innerHTML = ''
    localStorage.clear()
    vi.unstubAllGlobals()
  })

  it('渲染 25 格贴纸位，区分已收集与神秘剪影，点击遮罩或关闭触发 close', async () => {
    let closed = 0
    const el = document.createElement('div')
    document.body.appendChild(el)
    const vueApp = createApp(stickerAlbum, {
      unlocked: ['star', 'dino', 'rainbow'],
      onClose: () => {
        closed += 1
      },
    })
    vueApp.mount(el)

    expect(el.textContent).toContain('我的贴纸册')
    expect(el.textContent).toContain('3 / 25')
    const slots = [...el.querySelectorAll<HTMLButtonElement>('[data-album-slot]')]
    expect(slots).toHaveLength(25)
    const openSlots = slots.filter((s) => s.getAttribute('data-unlocked') === 'true')
    expect(openSlots).toHaveLength(3)
    expect(openSlots.every((s) => !s.disabled && s.querySelector('img.thumb'))).toBe(true)

    const lockedSlot = slots.find((s) => s.getAttribute('data-unlocked') === 'false')!
    expect(lockedSlot.disabled).toBe(true)
    expect(lockedSlot.textContent).toContain('?')

    ;(el.querySelector('[data-album-close]') as HTMLButtonElement).click()
    expect(closed).toBe(1)
    ;(el.querySelector('[data-sticker-album]') as HTMLElement).click()
    expect(closed).toBe(2)
    vueApp.unmount()
  })

  it('resolveUnlockedStickers 可从已有贴纸袋回推历史贴纸，满 25 局全亮', () => {
    const fromBag = resolveUnlockedStickers({
      bag: { order: STICKER_IDS.slice(), next: 4 },
      totalCompletedRounds: 4,
    })
    expect(fromBag).toEqual(STICKER_IDS.slice(0, 4))

    const full = resolveUnlockedStickers({
      totalCompletedRounds: 25,
    })
    expect(full).toHaveLength(25)
  })

  it('顶栏贴纸按钮、Escape 关闭、青蛙/坐车/完成页全键盘闭环与音效静音持久化', async () => {
    const storage = memoryStorage()
    const session = createAppSession({ storage, rng: mulberry32(18), reducedMotion: () => true })

    // 音效开关默认开启，设为 false 后写入存档
    expect(session.state.stats.soundEnabled).toBeUndefined()
    session.setSoundEnabled(false)
    expect(session.state.stats.soundEnabled).toBe(false)
    expect(JSON.parse(storage.getItem(STORAGE_KEY) ?? '{}').soundEnabled).toBe(false)
    session.setSoundEnabled(true)
    expect(JSON.parse(storage.getItem(STORAGE_KEY) ?? '{}').soundEnabled).toBeUndefined()

    // 贴纸册键盘 Escape 关闭
    session.openAlbum()
    expect(session.state.albumOpen).toBe(true)
    session.handleKeydown(new KeyboardEvent('keydown', { key: 'Escape' }))
    expect(session.state.albumOpen).toBe(false)

    // 青蛙全键盘选叶与跳跃
    session.switchPlay('frog')
    const frogProblem = session.state.frog!.problems[0]!
    const targetKey = frogProblem.answer === 10 ? '0' : String(frogProblem.answer)
    session.handleKeydown(new KeyboardEvent('keydown', { key: targetKey }))
    expect(session.state.frog!.picked).toBe(frogProblem.answer)
    session.handleKeydown(new KeyboardEvent('keydown', { key: 'Enter' }))
    expect(session.state.frog!.moving).toBe(true)

    // 坐车键盘上下车与撤回
    session.switchPlay('bus')
    session.handleKeydown(new KeyboardEvent('keydown', { key: 'ArrowUp' }))
    expect(session.state.bus!.stack.length).toBe(1)
    session.handleKeydown(new KeyboardEvent('keydown', { key: 'Backspace' }))
    expect(session.state.bus!.stack.length).toBe(0)

    // 界面挂载验证顶栏贴纸入口
    const el = document.createElement('div')
    document.body.appendChild(el)
    const mounted = createApp(app)
    mounted.mount(el)
    await nextTick()
    const trigger = el.querySelector('[data-top-album]') as HTMLButtonElement | null
    expect(trigger).toBeTruthy()
    trigger!.click()
    await nextTick()
    expect(el.querySelector('[data-sticker-album]')).toBeTruthy()
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
    await nextTick()
    expect(el.querySelector('[data-sticker-album]')).toBeNull()
    mounted.unmount()
  })
})
