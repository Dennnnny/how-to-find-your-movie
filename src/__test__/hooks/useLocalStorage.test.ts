import { renderHook, act } from '@testing-library/react'
import { useLocalStorage } from '@/hooks/useLocalStorage'

// Mock localStorage
const localStorageMock = {
  getItem: vi.fn(),
  setItem: vi.fn(),
  removeItem: vi.fn(),
  clear: vi.fn(),
  length: 0,
  key: vi.fn(),
}

// Mock console.error 來避免測試輸出中的錯誤訊息
const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})

describe('useLocalStorage', () => {
  beforeEach(() => {
    // 為每個測試重置 localStorage mock
    vi.clearAllMocks()
    Object.defineProperty(window, 'localStorage', {
      value: localStorageMock,
      writable: true,
    })
    consoleErrorSpy.mockClear()
  })

  afterAll(() => {
    consoleErrorSpy.mockRestore()
  })

  describe('初始化', () => {
    it('當 localStorage 中沒有值時應該返回初始值', () => {
      localStorageMock.getItem.mockReturnValue(null)

      const { result } = renderHook(() => useLocalStorage('test-key', 'default-value'))

      expect(localStorageMock.getItem).toHaveBeenCalledWith('test-key')
      expect(result.current.getValue).toBe('default-value')
    })

    it('當 localStorage 中有值時應該返回儲存的值', () => {
      localStorageMock.getItem.mockReturnValue('"stored-value"')

      const { result } = renderHook(() => useLocalStorage('test-key', 'default-value'))

      expect(result.current.getValue).toBe('stored-value')
    })

    it('應該正確解析 JSON 對象', () => {
      const storedObject = { name: 'John', age: 30 }
      localStorageMock.getItem.mockReturnValue(JSON.stringify(storedObject))

      const { result } = renderHook(() => useLocalStorage('test-key', { name: '', age: 0 }))

      expect(result.current.getValue).toEqual(storedObject)
    })

    it('應該正確解析數組', () => {
      const storedArray = [1, 2, 3, 4, 5]
      localStorageMock.getItem.mockReturnValue(JSON.stringify(storedArray))

      const { result } = renderHook(() => useLocalStorage('test-key', [] as number[]))

      expect(result.current.getValue).toEqual(storedArray)
    })

    it('沒有初始值時應該返回 undefined', () => {
      localStorageMock.getItem.mockReturnValue(null)

      const { result } = renderHook(() => useLocalStorage<string>('test-key'))

      expect(result.current.getValue).toBeUndefined()
    })
  })

  describe('setValue 功能', () => {
    it('應該更新狀態並儲存到 localStorage', () => {
      localStorageMock.getItem.mockReturnValue(null)

      const { result } = renderHook(() => useLocalStorage('test-key', 'initial'))

      act(() => {
        result.current.setValue('new-value')
      })

      expect(result.current.getValue).toBe('new-value')
      expect(localStorageMock.setItem).toHaveBeenCalledWith('test-key', '"new-value"')
    })

    it('應該正確儲存對象到 localStorage', () => {
      const newObject = { name: 'Jane', age: 25 }

      const { result } = renderHook(() => useLocalStorage('test-key', { name: '', age: 0 }))

      act(() => {
        result.current.setValue(newObject)
      })

      expect(result.current.getValue).toEqual(newObject)
      expect(localStorageMock.setItem).toHaveBeenCalledWith('test-key', JSON.stringify(newObject))
    })

    it('應該支援函數式更新', () => {
      localStorageMock.getItem.mockReturnValue('5')

      const { result } = renderHook(() => useLocalStorage('counter', 0))

      expect(result.current.getValue).toBe(5)

      act(() => {
        result.current.setValue(prev => (prev || 0) + 1)
      })

      expect(result.current.getValue).toBe(6)
      expect(localStorageMock.setItem).toHaveBeenCalledWith('counter', '6')
    })

    it('函數式更新應該處理 undefined 值', () => {
      localStorageMock.getItem.mockReturnValue(null)

      const { result } = renderHook(() => useLocalStorage<number>('test-key'))

      act(() => {
        result.current.setValue(prev => (prev || 0) + 10)
      })

      expect(result.current.getValue).toBe(10)
      expect(localStorageMock.setItem).toHaveBeenCalledWith('test-key', '10')
    })
  })

  describe('removeValue 功能', () => {
    it('應該從 localStorage 中移除值並重置為初始值', () => {
      localStorageMock.getItem.mockReturnValue('"stored-value"')

      const { result } = renderHook(() => useLocalStorage('test-key', 'default-value'))

      expect(result.current.getValue).toBe('stored-value')

      act(() => {
        result.current.removeValue()
      })

      expect(localStorageMock.removeItem).toHaveBeenCalledWith('test-key')
      expect(result.current.getValue).toBe('default-value')
    })

    it('當沒有初始值時移除後應該為 undefined', () => {
      localStorageMock.getItem.mockReturnValue('"stored-value"')

      const { result } = renderHook(() => useLocalStorage<string>('test-key'))

      act(() => {
        result.current.removeValue()
      })

      expect(result.current.getValue).toBeUndefined()
    })
  })

  describe('錯誤處理', () => {
    it('當 localStorage.getItem 拋出錯誤時應該返回初始值', () => {
      localStorageMock.getItem.mockImplementation(() => {
        throw new Error('localStorage access denied')
      })

      const { result } = renderHook(() => useLocalStorage('test-key', 'fallback-value'))

      expect(result.current.getValue).toBe('fallback-value')
      expect(consoleErrorSpy).toHaveBeenCalledWith(
        'Error reading localStorage key "test-key":',
        expect.any(Error)
      )
    })

    it('當 JSON.parse 失敗時應該返回初始值', () => {
      localStorageMock.getItem.mockReturnValue('invalid-json{')

      const { result } = renderHook(() => useLocalStorage('test-key', 'fallback-value'))

      expect(result.current.getValue).toBe('fallback-value')
      expect(consoleErrorSpy).toHaveBeenCalled()
    })

    it('當 localStorage.setItem 拋出錯誤時應該記錄錯誤', () => {
      localStorageMock.setItem.mockImplementation(() => {
        throw new Error('localStorage quota exceeded')
      })

      const { result } = renderHook(() => useLocalStorage('test-key', 'initial'))

      act(() => {
        result.current.setValue('new-value')
      })

      // 狀態應該仍然更新，即使 localStorage 失敗
      expect(result.current.getValue).toBe('new-value')
      expect(consoleErrorSpy).toHaveBeenCalledWith(
        'Error setting localStorage key "test-key":',
        expect.any(Error)
      )
    })

    it('當 localStorage.removeItem 拋出錯誤時應該記錄錯誤', () => {
      localStorageMock.removeItem.mockImplementation(() => {
        throw new Error('localStorage access denied')
      })

      const { result } = renderHook(() => useLocalStorage('test-key', 'default-value'))

      act(() => {
        result.current.removeValue()
      })

      expect(consoleErrorSpy).toHaveBeenCalledWith(
        'Error removing localStorage key "test-key":',
        expect.any(Error)
      )
    })
  })

  describe('類型測試', () => {
    it('應該正確處理字串類型', () => {
      localStorageMock.getItem.mockReturnValue('"test-string"')

      const { result } = renderHook(() => useLocalStorage<string>('string-key', 'default'))

      expect(typeof result.current.getValue).toBe('string')
      expect(result.current.getValue).toBe('test-string')
    })

    it('應該正確處理數字類型', () => {
      localStorageMock.getItem.mockReturnValue('42')

      const { result } = renderHook(() => useLocalStorage<number>('number-key', 0))

      expect(typeof result.current.getValue).toBe('number')
      expect(result.current.getValue).toBe(42)
    })

    it('應該正確處理布林類型', () => {
      localStorageMock.getItem.mockReturnValue('true')

      const { result } = renderHook(() => useLocalStorage<boolean>('boolean-key', false))

      expect(typeof result.current.getValue).toBe('boolean')
      expect(result.current.getValue).toBe(true)
    })
  })

  describe('依賴更新', () => {
    it('當 key 改變時應該讀取新的 localStorage 值', () => {
      localStorageMock.getItem
        .mockReturnValueOnce('"value1"') // 第一次調用
        .mockReturnValueOnce('"value2"') // 第二次調用

      const { result: result1 } = renderHook(() => useLocalStorage('key1', 'default'))

      expect(result1.current.getValue).toBe('value1')

      const { result: result2 } = renderHook(() => useLocalStorage('key2', 'default'))

      expect(result2.current.getValue).toBe('value2')
      expect(localStorageMock.getItem).toHaveBeenCalledWith('key2')
    })
  })
})
