import { render, screen, fireEvent, act } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { vi } from 'vitest'
import HomePage from '@/pages/HomePage'

const mocks = vi.hoisted(() => ({
  mockKeyword: '',
  mockSetKeyword: vi.fn().mockImplementation((newKeyword: string) => {
    mocks.mockKeyword = newKeyword
  }),
  mockKeywordsHistory: [] as string[],
  mockAddKeywordToHistory: vi.fn().mockImplementation((keyword: string) => {
    if (keyword && !mocks.mockKeywordsHistory.includes(keyword)) {
      mocks.mockKeywordsHistory = [keyword, ...mocks.mockKeywordsHistory]
    }
  }),
  mockDeleteKeywordFromHistory: vi.fn().mockImplementation((keyword: string) => {
    mocks.mockKeywordsHistory = mocks.mockKeywordsHistory.filter(item => item !== keyword)
  }),
  mockNavigate: vi.fn(),
}))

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
    const mockClickOutside = () => callback()
    return mockClickOutside
  }),
}))

// RouterWrapper
const RouterWrapper = ({ children }: { children: React.ReactNode }) => (
  <MemoryRouter>{children}</MemoryRouter>
)

describe('HomePage', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mocks.mockKeyword = ''
    mocks.mockKeywordsHistory = []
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

      const searchLink = screen.getByTestId('search-btn')
      expect(searchLink).toHaveAttribute('href', `/search?query=${encodeURIComponent(keyword)}`)

      act(() => {
        fireEvent.click(searchLink)
      })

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

      const searchLink = screen.getByTestId('search-btn')
      expect(searchLink).toHaveAttribute('href', `/search?query=${encodeURIComponent(keyword)}`)

      expect(mocks.mockAddKeywordToHistory).toHaveBeenCalledWith(keyword)
    })

    it('點擊「好手氣」按鈕應該導航到 lottery 頁面', () => {
      render(<HomePage />, { wrapper: RouterWrapper })

      const luckyButton = screen.getByTestId('lottery-btn')
      fireEvent.click(luckyButton)

      expect(luckyButton).toHaveAttribute('href', '/lottery')
    })
  })
})
