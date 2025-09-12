import { render, screen, fireEvent, act } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { vi } from 'vitest'
import HomePage from '@/pages/HomePage'
import { mocks } from '../mocks'

// Mock useNavigate
vi.mock('react-router', async importOriginal => {
  const actual = await importOriginal<typeof import('react-router')>()
  return {
    ...actual,
    useNavigate: () => mocks.mockNavigate,
  }
})

// Mock useKeywordStore
vi.mock('@/stores/keywordStore', () => ({
  useKeywordStore: vi.fn(() => ({
    keyword: mocks.mockKeyword,
    setKeyword: mocks.mockSetKeyword,
    keywordsHistory: mocks.mockKeywordsHistory,
    addKeywordToHistory: mocks.mockAddKeywordToHistory,
    deleteKeywordFromHistory: mocks.mockDeleteKeywordFromHistory,
  })),
}))

// Mock useOutsideClick
vi.mock('@/hooks/useOutsideClick', () => ({
  useOutsideClick: vi.fn((_, callback) => {
    // 模擬點擊外部時觸發 callback
    const mockClickOutside = () => callback()
    return mockClickOutside
  }),
}))

// Wrapper component for router
const RouterWrapper = ({ children }: { children: React.ReactNode }) => (
  <MemoryRouter>{children}</MemoryRouter>
)

describe('HomePage', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mocks.mockKeyword = ''
    mocks.mockKeywordsHistory = []
    mocks.mockSetKeyword.mockImplementation((newKeyword: string) => {
      mocks.mockKeyword = newKeyword // 更新模擬的 keyword
    })
    mocks.mockAddKeywordToHistory.mockImplementation((keyword: string) => {
      if (keyword && !mocks.mockKeywordsHistory.includes(keyword)) {
        mocks.mockKeywordsHistory = [keyword, ...mocks.mockKeywordsHistory]
      }
    })
    mocks.mockDeleteKeywordFromHistory.mockImplementation((keyword: string) => {
      mocks.mockKeywordsHistory = mocks.mockKeywordsHistory.filter(item => item !== keyword)
    })
  })

  describe('導航功能', () => {
    it('點擊主要「搜尋」按鈕會正確導航到搜尋頁面', () => {
      const { rerender } = render(<HomePage />, { wrapper: RouterWrapper })

      const keyword = 'test query'

      const searchInput = screen.getByTestId('search-input')

      fireEvent.change(searchInput, { target: { value: keyword } })

      expect(mocks.mockSetKeyword).toHaveBeenCalledWith(keyword)
      expect(mocks.mockKeyword).toBe(keyword)

      rerender(<HomePage />)

      const searchButton = screen.getByTestId('search-btn')
      act(() => {
        fireEvent.click(searchButton)
      })

      expect(mocks.mockNavigate).toHaveBeenCalledWith(
        `/search?query=${encodeURIComponent(keyword)}`
      )
      expect(mocks.mockAddKeywordToHistory).toHaveBeenCalledWith(keyword)
    })

    it('點擊下拉選單中的「搜尋」按鈕會正確導航', () => {
      mocks.mockKeywordsHistory = ['keyword1', 'keyword2']
      render(<HomePage />, { wrapper: RouterWrapper })

      const keyword = 'dropdown query'
      mocks.mockKeyword = keyword

      const searchInput = screen.getByTestId('search-input')
      fireEvent.change(searchInput, { target: { value: keyword } })
      fireEvent.focus(searchInput) // 打開下拉選單

      const searchButton = screen.getByTestId('menu-search-btn')

      fireEvent.click(searchButton)

      expect(mocks.mockNavigate).toHaveBeenCalledWith(
        `/search?query=${encodeURIComponent(keyword)}`
      )
      expect(mocks.mockAddKeywordToHistory).toHaveBeenCalledWith(keyword)
    })

    it('URL query 參數應該正確帶入 keyword', () => {
      const { rerender } = render(<HomePage />, { wrapper: RouterWrapper })

      const keyword = 'special characters !@#'
      mocks.mockKeyword = keyword

      const searchInput = screen.getByTestId('search-input')
      fireEvent.change(searchInput, { target: { value: keyword } })

      rerender(<HomePage />)

      const searchButton = screen.getByTestId('search-btn')

      fireEvent.click(searchButton)

      expect(mocks.mockNavigate).toHaveBeenCalledWith(
        `/search?query=${encodeURIComponent(keyword)}`
      )
      expect(mocks.mockAddKeywordToHistory).toHaveBeenCalledWith(keyword)
    })

    it('空的 keyword 不應該能點擊搜尋', () => {
      render(<HomePage />, { wrapper: RouterWrapper })

      mocks.mockKeyword = ''
      const searchInput = screen.getByTestId('search-input')
      fireEvent.change(searchInput, { target: { value: '' } })

      const searchButton = screen.getByTestId('search-btn')

      fireEvent.click(searchButton)

      expect(mocks.mockNavigate).not.toHaveBeenCalled()
      expect(mocks.mockAddKeywordToHistory).not.toHaveBeenCalled()
    })

    it('按下 Enter 鍵應該觸發搜尋', () => {
      const { rerender } = render(<HomePage />, { wrapper: RouterWrapper })

      const keyword = 'enter search'
      mocks.mockKeyword = keyword

      const searchInput = screen.getByTestId('search-input')
      fireEvent.change(searchInput, { target: { value: keyword } })

      rerender(<HomePage />)

      fireEvent.keyDown(searchInput, {
        key: 'Enter',
        code: 'Enter',
        nativeEvent: { isComposing: false },
      })

      expect(mocks.mockNavigate).toHaveBeenCalledWith(
        `/search?query=${encodeURIComponent(keyword)}`
      )
      expect(mocks.mockAddKeywordToHistory).toHaveBeenCalledWith(keyword)
    })

    it('點擊「好手氣」按鈕應該導航到 lottery 頁面', () => {
      render(<HomePage />, { wrapper: RouterWrapper })

      const luckyButton = screen.getByText('好手氣')
      fireEvent.click(luckyButton)

      expect(mocks.mockNavigate).toHaveBeenCalledWith('/lottery')
    })

    it('點擊歷史記錄項目應該導航到搜尋頁面', () => {
      mocks.mockKeywordsHistory = ['keyword1', 'keyword2']
      render(<HomePage />, { wrapper: RouterWrapper })

      const searchInput = screen.getByTestId('search-input')
      fireEvent.focus(searchInput) // 打開下拉選單

      const historyItem = screen.getByText('keyword1')
      fireEvent.click(historyItem)

      expect(mocks.mockNavigate).toHaveBeenCalledWith(
        `/search?query=${encodeURIComponent('keyword1')}`
      )
    })
  })

  describe('歷史記錄刪除功能', () => {
    it('點擊歷史記錄中的「刪除」按鈕應該移除對應的關鍵詞', () => {
      mocks.mockKeywordsHistory = ['keyword1', 'keyword2']
      render(<HomePage />, { wrapper: RouterWrapper })

      const searchInput = screen.getByTestId('search-input')
      fireEvent.focus(searchInput) // 打開下拉選單

      const deleteButtons = screen.getAllByText('刪除')
      const deleteButton = deleteButtons[0] // 刪除第一個關鍵詞

      fireEvent.click(deleteButton)

      expect(mocks.mockDeleteKeywordFromHistory).toHaveBeenCalledWith('keyword1')
      expect(mocks.mockKeywordsHistory).toEqual(['keyword2'])
    })
  })
})
