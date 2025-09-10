import { renderHook } from '@testing-library/react'
import { useRef } from 'react'
import { useOutsideClick } from '@/hooks/useOutsideClick'

describe('useOutsideClick', () => {
  let mockCallback: ReturnType<typeof vi.fn>
  let container: HTMLDivElement
  let targetElement: HTMLDivElement
  let outsideElement: HTMLDivElement

  beforeEach(() => {
    mockCallback = vi.fn()

    // 設置測試用的 DOM 結構
    container = document.createElement('div')
    targetElement = document.createElement('div')
    outsideElement = document.createElement('div')

    targetElement.id = 'target'
    outsideElement.id = 'outside'

    container.appendChild(targetElement)
    container.appendChild(outsideElement)
    document.body.appendChild(container)
  })

  afterEach(() => {
    vi.clearAllMocks()
    document.body.removeChild(container)
  })

  describe('基本功能', () => {
    it('當點擊在元素外部時應該呼叫 callback', () => {
      const TestComponent = () => {
        const ref = useRef<HTMLDivElement>(null)

        // 手動將 ref 指向我們的測試元素
        ref.current = targetElement

        useOutsideClick(ref, mockCallback)
        return null
      }

      renderHook(() => TestComponent())

      // 點擊外部元素
      const clickEvent = new MouseEvent('click', { bubbles: true })
      Object.defineProperty(clickEvent, 'target', {
        value: outsideElement,
        writable: false,
      })

      document.dispatchEvent(clickEvent)

      expect(mockCallback).toHaveBeenCalledTimes(1)
    })

    it('當點擊在元素內部時不應該呼叫 callback', () => {
      const TestComponent = () => {
        const ref = useRef<HTMLDivElement>(null)
        ref.current = targetElement
        useOutsideClick(ref, mockCallback)
        return null
      }

      renderHook(() => TestComponent())

      // 點擊內部元素（目標元素本身）
      const clickEvent = new MouseEvent('click', { bubbles: true })
      Object.defineProperty(clickEvent, 'target', {
        value: targetElement,
        writable: false,
      })

      document.dispatchEvent(clickEvent)

      expect(mockCallback).not.toHaveBeenCalled()
    })

    it('當點擊在子元素上時不應該呼叫 callback', () => {
      const childElement = document.createElement('span')
      childElement.id = 'child'
      targetElement.appendChild(childElement)

      const TestComponent = () => {
        const ref = useRef<HTMLDivElement>(null)
        ref.current = targetElement
        useOutsideClick(ref, mockCallback)
        return null
      }

      renderHook(() => TestComponent())

      // 點擊子元素
      const clickEvent = new MouseEvent('click', { bubbles: true })
      Object.defineProperty(clickEvent, 'target', {
        value: childElement,
        writable: false,
      })

      document.dispatchEvent(clickEvent)

      expect(mockCallback).not.toHaveBeenCalled()
    })
  })

  describe('邊界情況', () => {
    it('當 ref.current 為 null 時不應該呼叫 callback', () => {
      const TestComponent = () => {
        const ref = useRef<HTMLDivElement>(null)
        // ref.current 保持為 null
        useOutsideClick(ref, mockCallback)
        return null
      }

      renderHook(() => TestComponent())

      // 點擊任何地方
      const clickEvent = new MouseEvent('click', { bubbles: true })
      Object.defineProperty(clickEvent, 'target', {
        value: outsideElement,
        writable: false,
      })

      document.dispatchEvent(clickEvent)

      expect(mockCallback).not.toHaveBeenCalled()
    })

    it('當事件目標為 null 時不應該拋出錯誤', () => {
      const TestComponent = () => {
        const ref = useRef<HTMLDivElement>(null)
        ref.current = targetElement
        useOutsideClick(ref, mockCallback)
        return null
      }

      renderHook(() => TestComponent())

      // 創建一個沒有目標的事件
      const clickEvent = new MouseEvent('click', { bubbles: true })
      Object.defineProperty(clickEvent, 'target', {
        value: null,
        writable: false,
      })

      expect(() => {
        document.dispatchEvent(clickEvent)
      }).not.toThrow()

      expect(mockCallback).not.toHaveBeenCalled()
    })
  })

  describe('事件監聽器管理', () => {
    it('應該在組件掛載時添加事件監聽器', () => {
      const addEventListenerSpy = vi.spyOn(document, 'addEventListener')

      const TestComponent = () => {
        const ref = useRef<HTMLDivElement>(null)
        useOutsideClick(ref, mockCallback)
        return null
      }

      renderHook(() => TestComponent())

      expect(addEventListenerSpy).toHaveBeenCalledWith('click', expect.any(Function))

      addEventListenerSpy.mockRestore()
    })

    it('應該在組件卸載時移除事件監聽器', () => {
      const removeEventListenerSpy = vi.spyOn(document, 'removeEventListener')

      const TestComponent = () => {
        const ref = useRef<HTMLDivElement>(null)
        useOutsideClick(ref, mockCallback)
        return null
      }

      const { unmount } = renderHook(() => TestComponent())

      unmount()

      expect(removeEventListenerSpy).toHaveBeenCalledWith('click', expect.any(Function))

      removeEventListenerSpy.mockRestore()
    })

    it('每次 effect 運行時都應該清理舊的事件監聽器', () => {
      const addEventListenerSpy = vi.spyOn(document, 'addEventListener')
      const removeEventListenerSpy = vi.spyOn(document, 'removeEventListener')

      const TestComponent = ({ callback }: { callback: () => void }) => {
        const ref = useRef<HTMLDivElement>(null)
        useOutsideClick(ref, callback)
        return null
      }

      const { rerender } = renderHook(({ callback }) => TestComponent({ callback }), {
        initialProps: { callback: mockCallback },
      })

      const newCallback = vi.fn()
      rerender({ callback: newCallback })

      // 應該有移除舊監聽器和添加新監聽器的調用
      expect(removeEventListenerSpy).toHaveBeenCalled()
      expect(addEventListenerSpy).toHaveBeenCalledTimes(2) // 初始 + 重新渲染

      addEventListenerSpy.mockRestore()
      removeEventListenerSpy.mockRestore()
    })
  })

  describe('多次點擊', () => {
    it('每次外部點擊都應該觸發 callback', () => {
      const TestComponent = () => {
        const ref = useRef<HTMLDivElement>(null)
        ref.current = targetElement
        useOutsideClick(ref, mockCallback)
        return null
      }

      renderHook(() => TestComponent())

      // 第一次點擊
      const clickEvent1 = new MouseEvent('click', { bubbles: true })
      Object.defineProperty(clickEvent1, 'target', {
        value: outsideElement,
        writable: false,
      })
      document.dispatchEvent(clickEvent1)

      // 第二次點擊
      const clickEvent2 = new MouseEvent('click', { bubbles: true })
      Object.defineProperty(clickEvent2, 'target', {
        value: outsideElement,
        writable: false,
      })
      document.dispatchEvent(clickEvent2)

      expect(mockCallback).toHaveBeenCalledTimes(2)
    })
  })

  describe('不同類型的元素', () => {
    it('應該適用於不同類型的 HTML 元素', () => {
      const buttonElement = document.createElement('button')
      container.appendChild(buttonElement)

      const TestComponent = () => {
        const ref = useRef<HTMLButtonElement>(null)
        ref.current = buttonElement
        useOutsideClick(ref, mockCallback)
        return null
      }

      renderHook(() => TestComponent())

      // 點擊按鈕外部
      const clickEvent = new MouseEvent('click', { bubbles: true })
      Object.defineProperty(clickEvent, 'target', {
        value: outsideElement,
        writable: false,
      })

      document.dispatchEvent(clickEvent)

      expect(mockCallback).toHaveBeenCalledTimes(1)

      // 點擊按鈕本身
      const clickEvent2 = new MouseEvent('click', { bubbles: true })
      Object.defineProperty(clickEvent2, 'target', {
        value: buttonElement,
        writable: false,
      })

      document.dispatchEvent(clickEvent2)

      // callback 不應該再次被調用
      expect(mockCallback).toHaveBeenCalledTimes(1)
    })
  })

  describe('嵌套元素結構', () => {
    it('應該正確處理深層嵌套的元素', () => {
      // 創建嵌套結構
      const parent = document.createElement('div')
      const child = document.createElement('div')
      const grandchild = document.createElement('span')

      parent.appendChild(child)
      child.appendChild(grandchild)
      container.appendChild(parent)

      const TestComponent = () => {
        const ref = useRef<HTMLDivElement>(null)
        ref.current = parent
        useOutsideClick(ref, mockCallback)
        return null
      }

      renderHook(() => TestComponent())

      // 點擊最深層的子元素
      const clickEvent = new MouseEvent('click', { bubbles: true })
      Object.defineProperty(clickEvent, 'target', {
        value: grandchild,
        writable: false,
      })

      document.dispatchEvent(clickEvent)

      // 不應該觸發 callback，因為點擊的是內部元素
      expect(mockCallback).not.toHaveBeenCalled()

      // 點擊完全外部的元素
      const clickEvent2 = new MouseEvent('click', { bubbles: true })
      Object.defineProperty(clickEvent2, 'target', {
        value: outsideElement,
        writable: false,
      })

      document.dispatchEvent(clickEvent2)

      // 現在應該觸發 callback
      expect(mockCallback).toHaveBeenCalledTimes(1)
    })
  })
})
