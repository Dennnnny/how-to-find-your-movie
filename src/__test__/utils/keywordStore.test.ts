import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import { act } from '@testing-library/react'
import { useKeywordStore } from '@/stores/keywordStore'

const initialStoreState = useKeywordStore.getState()

describe('useKeywordStore', () => {
  beforeEach(() => {
    act(() => {
      // 重置 store 到初始狀態
      useKeywordStore.setState(initialStoreState)
    })
    localStorage.clear()
  })

  afterEach(() => {
    localStorage.clear()
  })

  it('應該能正確設定 keyword', () => {
    const newKeyword = 'react'

    act(() => {
      useKeywordStore.getState().setKeyword(newKeyword)
    })

    expect(useKeywordStore.getState().keyword).toBe(newKeyword)
  })

  it('應該能將新的 keyword 加入到 keywordsHistory 的最前面', () => {
    const firstKeyword = 'zustand'
    const secondKeyword = 'vitest'

    // 初始狀態應為空
    expect(useKeywordStore.getState().keywordsHistory).toEqual([])

    act(() => {
      useKeywordStore.getState().addKeywordToHistory(firstKeyword)
    })
    expect(useKeywordStore.getState().keywordsHistory).toEqual([firstKeyword])

    act(() => {
      useKeywordStore.getState().addKeywordToHistory(secondKeyword)
    })
    expect(useKeywordStore.getState().keywordsHistory).toEqual([secondKeyword, firstKeyword])
  })

  it('不應該將重複的 keyword 加入到 history', () => {
    const keyword = 'typescript'

    act(() => {
      useKeywordStore.getState().addKeywordToHistory(keyword)
    })
    expect(useKeywordStore.getState().keywordsHistory).toEqual([keyword])

    act(() => {
      useKeywordStore.getState().addKeywordToHistory(keyword)
    })
    expect(useKeywordStore.getState().keywordsHistory).toEqual([keyword])
    expect(useKeywordStore.getState().keywordsHistory.length).toBe(1)
  })

  it('不應該將空的或無效的 keyword 加入到 history', () => {
    act(() => {
      useKeywordStore.getState().addKeywordToHistory('')
    })
    expect(useKeywordStore.getState().keywordsHistory).toEqual([])
  })

  it('應該能從 history 中刪除指定的 keyword', () => {
    const keywordToDelete = 'vue'
    const keywords = ['react', keywordToDelete, 'angular']

    act(() => {
      useKeywordStore.setState({ keywordsHistory: keywords })
    })
    expect(useKeywordStore.getState().keywordsHistory).toEqual(keywords)

    act(() => {
      useKeywordStore.getState().deleteKeywordFromHistory(keywordToDelete)
    })

    expect(useKeywordStore.getState().keywordsHistory).toEqual(['react', 'angular'])
  })

  it('當刪除一個不存在的 keyword 時，history 應該保持不變', () => {
    const keywords = ['react', 'angular']

    act(() => {
      useKeywordStore.setState({ keywordsHistory: keywords })
    })
    expect(useKeywordStore.getState().keywordsHistory).toEqual(keywords)

    act(() => {
      useKeywordStore.getState().deleteKeywordFromHistory('svelte')
    })

    expect(useKeywordStore.getState().keywordsHistory).toEqual(keywords)
  })

  it('更新 keywordsHistory 時，應該會同步到 localStorage', () => {
    const keyword = 'testing'

    act(() => {
      useKeywordStore.getState().addKeywordToHistory(keyword)
    })

    const storedData = JSON.parse(localStorage.getItem('search_keywords') || '{}')
    expect(storedData.state.keywordsHistory).toEqual([keyword])
  })
})
