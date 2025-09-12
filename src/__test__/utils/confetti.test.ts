import { vi, describe, it, expect, beforeEach, afterEach } from 'vitest'
import { confetti } from '@/utils'
import { act } from '@testing-library/react'

describe('confetti', () => {
  // Use a spy on `console.error` to catch any warnings, as some mocks might trigger them.
  vi.spyOn(console, 'error').mockImplementation(() => {})

  // Mock requestAnimationFrame and getContext
  const mockRequestAnimationFrame = vi.fn(callback => {
    setTimeout(() => callback(0), 1000 / 60)
    return 1
  })

  // Create a mock for the canvas context methods that your function uses.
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

  // Spy on the getContext method and make it return our mock.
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

    // Also verify that getContext was called once
    expect(getContextSpy).toHaveBeenCalledWith('2d')
  })

  it('應該在動畫結束後移除 canvas 元素', async () => {
    confetti()

    // Simulate multiple animation frames until the particles are gone.
    // The confetti function uses a filter to remove particles when `alpha` is <= 0.
    // With Math.random() mocked to 0.5, alpha will decrease by 0.01 each frame.
    // alpha = 1 - 0.01 * frames => we need at least 100 frames to remove all particles.
    for (let i = 0; i < 201; i++) {
      act(() => {
        vi.advanceTimersByTime(16.67) // 1000ms / 60fps
      })
    }

    const canvas = document.querySelector('canvas')
    // After animation ends, the canvas should be removed.
    expect(canvas).not.toBeInTheDocument()
  })
})
