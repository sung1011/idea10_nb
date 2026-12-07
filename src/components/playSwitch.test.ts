import { createApp, nextTick } from 'vue'
import { afterEach, describe, expect, it } from 'vitest'
import playSwitch from './playSwitch.vue'
import type { PlayKind } from '../logic/playKind'

function mountSwitch(value: PlayKind, onChange: (kind: PlayKind) => void = () => {}) {
  const el = document.createElement('div')
  document.body.appendChild(el)
  const vueApp = createApp(playSwitch, {
    value,
    onChange,
  })
  vueApp.mount(el)
  return { el, vueApp }
}

describe('玩法下拉', () => {
  afterEach(() => {
    document.body.innerHTML = ''
  })

  it('原生 select 的 value 仍是玩法 id，文案带系统 emoji', async () => {
    const { el, vueApp } = mountSwitch('practice')
    const select = el.querySelector('[data-play-switch]') as HTMLSelectElement
    expect(select.tagName).toBe('SELECT')
    expect(select.getAttribute('aria-label')).toBe('玩法')
    expect([...select.options].map((item) => item.value)).toEqual([
      'practice',
      'seesaw',
      'bowl',
      'frog',
      'train',
      'croc',
      'bus',
    ])
    expect([...select.options].map((item) => item.textContent?.trim())).toEqual([
      '➕ 算式',
      '⚖️ 跷跷板',
      '🐭 小老鼠',
      '🐸 青蛙',
      '🚂 小火车',
      '🐊 小鳄鱼',
      '🚌 坐车',
    ])
    expect(select.value).toBe('practice')
    expect(select.options[select.selectedIndex]?.textContent?.trim()).toBe('➕ 算式')
    vueApp.unmount()

    for (const [kind, label] of [
      ['bus', '🚌 坐车'],
      ['seesaw', '⚖️ 跷跷板'],
      ['bowl', '🐭 小老鼠'],
      ['frog', '🐸 青蛙'],
      ['train', '🚂 小火车'],
      ['croc', '🐊 小鳄鱼'],
    ] as const) {
      const mounted = mountSwitch(kind)
      const sel = mounted.el.querySelector('[data-play-switch]') as HTMLSelectElement
      expect(sel.value).toBe(kind)
      expect(sel.options[sel.selectedIndex]?.textContent?.trim()).toBe(label)
      if (kind === 'seesaw') {
        sel.value = 'practice'
        sel.dispatchEvent(new Event('change', { bubbles: true }))
        await nextTick()
        expect(sel.value).toBe('practice')
      }
      mounted.vueApp.unmount()
    }
  })
})
