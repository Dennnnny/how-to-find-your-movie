import { vi, describe, it, expect, beforeEach, afterEach } from 'vitest'
import { confetti } from '@/utils'
import { act } from '@testing-library/react'

describe('confetti', () => {
  vi.spyOn(console, 'error').mockImplementation(() => {})

  // Mock requestAnimationFrame and getContext
  const mockRequestAnimationFrame = vi.fn(callback => {
    setTimeout(() => callback(0), 1000 / 60)
    return 1
  })

  // mock canvas context
  const mockCanvasContext = {
    clearRect: vi.fn(),
    save: vi.fn(),
    translate: vi.fn(),
    rotate: vi.fn(),
    globalAlpha: 1,
    fillStyle: '',
    fillRect: vi.fn(),
    restore: vi.fn(),
  } as unknown as CanvasRenderingContext2D

  const getContextSpy = vi
    .spyOn(HTMLCanvasElement.prototype, 'getContext')
    .mockReturnValue(mockCanvasContext)

  beforeEach(() => {
    document.body.innerHTML = ''
    vi.stubGlobal('requestAnimationFrame', mockRequestAnimationFrame)
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.clearAllMocks()
    vi.useRealTimers()
    getContextSpy.mockClear()
  })

  it('應該在 document.body 中新增一個 canvas 元素', () => {
    confetti()

    const canvas = document.querySelector('canvas')
    expect(canvas).toBeInTheDocument()
    expect(canvas).toHaveStyle('position: fixed')
    expect(canvas).toHaveStyle('pointer-events: none')

    expect(getContextSpy).toHaveBeenCalledWith('2d')
  })

  it('應該在動畫結束後移除 canvas 元素', async () => {
    confetti()

    for (let i = 0; i < 201; i++) {
      act(() => {
        vi.advanceTimersByTime(16.67) // 1000ms / 60fps
      })
    }

    const canvas = document.querySelector('canvas')
    expect(canvas).not.toBeInTheDocument()
  })
})
