import { describe, it, expect, vi, beforeEach } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { useLocalStorage } from '@/hooks/useLocalStorage'

const localStorageMock = (() => {
  let store: Record<string, string> = {}
  return {
    getItem: (key: string) => store[key] || null,
    setItem: (key: string, value: string) => {
      store[key] = value
    },
    removeItem: (key: string) => {
      delete store[key]
    },
    clear: () => {
      store = {}
    },
  }
})()

beforeEach(() => {
  localStorageMock.clear()
  vi.stubGlobal('localStorage', localStorageMock)
  vi.restoreAllMocks()
})

describe('useLocalStorage', () => {
  // 測試初始值處理
  it('should initialize with initialValue when no value in localStorage', () => {
    const { result } = renderHook(() => useLocalStorage('testKey', 'initialValue'))
    expect(result.current.getValue).toBe('initialValue')
  })

  it('should initialize with value from localStorage', () => {
    localStorageMock.setItem('testKey', JSON.stringify('storedValue'))
    const { result } = renderHook(() => useLocalStorage('testKey', 'initialValue'))
    expect(result.current.getValue).toBe('storedValue')
  })

  it('should handle different types (e.g., number)', () => {
    localStorageMock.setItem('testKey', JSON.stringify(42))
    const { result } = renderHook(() => useLocalStorage<number>('testKey', 0))
    expect(result.current.getValue).toBe(42)
  })

  it('should handle object types', () => {
    const obj = { name: 'test' }
    localStorageMock.setItem('testKey', JSON.stringify(obj))
    const { result } = renderHook(() =>
      useLocalStorage<{ name: string }>('testKey', { name: 'initial' })
    )
    expect(result.current.getValue).toEqual(obj)
  })

  // 測試 setValue
  it('should set value directly and update localStorage', () => {
    const { result } = renderHook(() => useLocalStorage('testKey', 'initialValue'))
    act(() => {
      result.current.setValue('newValue')
    })
    expect(result.current.getValue).toBe('newValue')
    expect(localStorageMock.getItem('testKey')).toBe(JSON.stringify('newValue'))
  })

  it('should set value using function updater', () => {
    const { result } = renderHook(() => useLocalStorage<number>('testKey', 0))
    act(() => {
      result.current.setValue(prev => (prev ?? 0) + 1)
    })
    expect(result.current.getValue).toBe(1)
    expect(localStorageMock.getItem('testKey')).toBe(JSON.stringify(1))
  })

  it('should handle set error but still update state', () => {
    const { result } = renderHook(() => useLocalStorage('testKey', 'initialValue'))
    const setItemSpy = vi.spyOn(localStorageMock, 'setItem').mockImplementation(() => {
      throw new Error('set error')
    })
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
    act(() => {
      result.current.setValue('newValue')
    })
    expect(result.current.getValue).toBe('newValue') // state 仍更新
    expect(consoleSpy).toHaveBeenCalledWith(
      `Error setting localStorage key "testKey":`,
      expect.any(Error)
    )
    setItemSpy.mockRestore()
    consoleSpy.mockRestore()
  })

  // 測試 removeValue
  it('should remove value and reset to initialValue', () => {
    localStorageMock.setItem('testKey', JSON.stringify('storedValue'))
    const { result } = renderHook(() => useLocalStorage('testKey', 'initialValue'))
    act(() => {
      result.current.removeValue()
    })
    expect(result.current.getValue).toBe('initialValue')
    expect(localStorageMock.getItem('testKey')).toBe(null)
  })

  it('should remove value and reset to undefined if no initialValue', () => {
    localStorageMock.setItem('testKey', JSON.stringify('storedValue'))
    const { result } = renderHook(() => useLocalStorage<string>('testKey'))
    act(() => {
      result.current.removeValue()
    })
    expect(result.current.getValue).toBe(undefined)
    expect(localStorageMock.getItem('testKey')).toBe(null)
  })

  it('should handle remove error and not update state', () => {
    localStorageMock.setItem('testKey', JSON.stringify('storedValue'))
    const { result } = renderHook(() => useLocalStorage('testKey', 'initialValue'))
    const removeItemSpy = vi.spyOn(localStorageMock, 'removeItem').mockImplementation(() => {
      throw new Error('remove error')
    })
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
    act(() => {
      result.current.removeValue()
    })
    expect(result.current.getValue).toBe('storedValue')
    expect(consoleSpy).toHaveBeenCalledWith(
      `Error removing localStorage key "testKey":`,
      expect.any(Error)
    )
    removeItemSpy.mockRestore()
    consoleSpy.mockRestore()
  })
})
