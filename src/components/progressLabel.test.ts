import { createApp } from 'vue'
import { afterEach, describe, expect, it } from 'vitest'
import blockHint from './blockHint.vue'
import progressLabel from './progressLabel.vue'

describe('图形进度圆珠与立体木块提示', () => {
  afterEach(() => {
    document.body.innerHTML = ''
  })

  it('保留 data-progress 纯文案，同时按题号点亮已完成与当前圆珠', () => {
    const el = document.createElement('div')
    document.body.appendChild(el)
    const app = createApp(progressLabel, { index: 3, total: 10 })
    app.mount(el)

    expect(el.querySelector('[data-progress]')?.textContent).toBe('第 4 / 10 题')
    const beads = [...el.querySelectorAll('.bead')]
    expect(beads).toHaveLength(10)
    expect(beads.filter((b) => b.classList.contains('done'))).toHaveLength(3)
    expect(beads[3]?.classList.contains('current')).toBe(true)
    app.unmount()
  })

  it('看积木渲染加减立体木块 SVG，减法拿走部分标为虚影块', () => {
    const addEl = document.createElement('div')
    document.body.appendChild(addEl)
    const addApp = createApp(blockHint, {
      problem: { a: 4, b: 3, op: '+', answer: 7 },
    })
    addApp.mount(addEl)
    expect(addEl.textContent).toContain('左边 4 块，再添 3 块')
    expect(addEl.querySelectorAll('svg.cube.left')).toHaveLength(4)
    expect(addEl.querySelectorAll('svg.cube.right')).toHaveLength(3)
    addApp.unmount()

    const subEl = document.createElement('div')
    document.body.appendChild(subEl)
    const subApp = createApp(blockHint, {
      problem: { a: 6, b: 2, op: '-', answer: 4 },
    })
    subApp.mount(subEl)
    expect(subEl.textContent).toContain('一共 6 块，拿走 2 块')
    expect(subEl.querySelector('[data-ten-frame="sub"]')).toBeTruthy()
    expect(subEl.querySelectorAll('svg.cube')).toHaveLength(6)
    expect(subEl.querySelectorAll('svg.cube.gone')).toHaveLength(2)
    subApp.unmount()
  })

  it('超过 20 的大数算式自动使用十位长木条（Base-10 Rods）与个位木块', () => {
    const bigEl = document.createElement('div')
    document.body.appendChild(bigEl)
    const bigApp = createApp(blockHint, {
      problem: { a: 34, b: 18, op: '+', answer: 52 },
    })
    bigApp.mount(bigEl)
    expect(bigEl.querySelector('[data-base10="left"]')).toBeTruthy()
    expect(bigEl.querySelector('[data-base10="right"]')).toBeTruthy()
    expect(bigEl.querySelectorAll('svg.rod.left')).toHaveLength(3)
    expect(bigEl.querySelectorAll('[data-base10="left"] svg.cube.left')).toHaveLength(4)
    expect(bigEl.querySelectorAll('svg.rod.right')).toHaveLength(1)
    expect(bigEl.querySelectorAll('[data-base10="right"] svg.cube.right')).toHaveLength(8)
    bigApp.unmount()
  })
})
