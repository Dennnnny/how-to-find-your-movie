import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'

type KeywordState = {
  keyword: string
  setKeyword: (newKeyword: string) => void
  keywordsHistory: string[]
  addKeywordToHistory: (newKeyword: string) => void
  deleteKeywordFromHistory: (keyword: string) => void
}

const getInitialHistory = (): string[] => {
  if (typeof window !== 'undefined') {
    const savedHistory = localStorage.getItem('search_keywords')
    return savedHistory ? JSON.parse(savedHistory).state.keywordsHistory : []
  }
  return []
}

export const useKeywordStore = create<KeywordState>()(
  persist(
    set => ({
      keyword: '',
      setKeyword: (newKeyword: string) => set({ keyword: newKeyword }),
      keywordsHistory: getInitialHistory(),
      addKeywordToHistory: (keyword: string) =>
        set(state => {
          if (keyword && !state.keywordsHistory.includes(keyword)) {
            return { keywordsHistory: [keyword, ...state.keywordsHistory] }
          }
          return state
        }),
      deleteKeywordFromHistory: (keyword: string) =>
        set(state => {
          return {
            keywordsHistory: state.keywordsHistory.filter(_keyword => _keyword !== keyword),
          }
        }),
    }),
    {
      name: 'search_keywords',
      storage: createJSONStorage(() => localStorage),
      partialize: state => ({
        keywordsHistory: state.keywordsHistory,
      }),
    }
  )
)
