import { render, screen, fireEvent, act } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { vi, describe, it, expect, beforeEach, afterEach } from 'vitest'
import LotteryPage from '@/pages/LotteryPage'
import type { FavoriteMovie } from '@/types'

// 使用 vi.hoisted 定義 mock 函數和資料
const mocks = vi.hoisted(() => ({
  mockGetValue: null as FavoriteMovie[] | null,
  mockConfetti: vi.fn(),
}))

// Mock external dependencies
// ----------------------------
// 1. Mock framer-motion to simplify testing animations
vi.mock('framer-motion', () => ({
  motion: {
    div: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  },
}))

// 2. Mock useLocalStorage hook to control mock data
vi.mock('@/hooks/useLocalStorage', () => ({
  useLocalStorage: () => ({
    getValue: mocks.mockGetValue,
  }),
}))

// 3. Mock the confetti utility function
vi.mock('@/utils', () => ({
  confetti: mocks.mockConfetti,
}))

// Mock movie data
const mockMovies: FavoriteMovie[] = [
  { id: '1', title: '電影 A', thumbnail: 'a.jpg' },
  { id: '2', title: '電影 B', thumbnail: 'b.jpg' },
  { id: '3', title: '電影 C', thumbnail: 'c.jpg' },
]

// Router wrapper
const RouterWrapper = ({ children }: { children: React.ReactNode }) => (
  <MemoryRouter>{children}</MemoryRouter>
)

describe('LotteryPage', () => {
  // Use fake timers to control setTimeout
  beforeEach(() => {
    vi.clearAllMocks()
    vi.useFakeTimers()
    mocks.mockGetValue = []
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  // --- Test Case 1: No movies saved ---
  describe('當沒有收藏電影時', () => {
    it('應該顯示提示訊息和「馬上去找找」按鈕', () => {
      // mocks.mockGetValue 預設為 []，但這裡我們需要模擬 null
      mocks.mockGetValue = null

      render(<LotteryPage />, { wrapper: RouterWrapper })

      expect(screen.getByText('還沒有收藏任何電影喔')).toBeInTheDocument()
      const goFindButton = screen.getByTestId('go-find-button')
      expect(goFindButton).toBeInTheDocument()
      expect(goFindButton).toHaveAttribute('href', '/')
    })
  })

  // --- Test Case 2: Movies are saved ---
  describe('當有收藏電影時', () => {
    beforeEach(() => {
      mocks.mockGetValue = mockMovies
    })

    it('應該正確顯示初始狀態', () => {
      render(<LotteryPage />, { wrapper: RouterWrapper })
      expect(screen.getByText('今天要看哪一部？')).toBeInTheDocument()
      expect(screen.getByText('🎥')).toBeInTheDocument()
      expect(screen.getByText('隨機抽選')).toBeInTheDocument()
    })

    it('點擊「隨機抽選」按鈕時，應該開始抽選並改變按鈕狀態', () => {
      render(<LotteryPage />, { wrapper: RouterWrapper })
      const spinButton = screen.getByText('隨機抽選')

      fireEvent.click(spinButton)

      expect(spinButton).toBeDisabled()
      expect(spinButton).toHaveTextContent('挑選中...')
    })

    it('抽選結束後，應該顯示抽選結果和正確的按鈕狀態', async () => {
      // Mock Math.random() to make the test deterministic
      vi.spyOn(Math, 'random').mockReturnValue(0)

      render(<LotteryPage />, { wrapper: RouterWrapper })
      const spinButton = screen.getByText('隨機抽選')

      fireEvent.click(spinButton)

      // 快轉時間，模擬 setTimeout 的延遲
      act(() => {
        vi.advanceTimersByTime(4000)
      })

      expect(screen.getByText(`就看這一部：`)).toBeInTheDocument()
      expect(screen.getByText('電影詳細介紹')).toHaveAttribute('href', `/movie/${mockMovies[0].id}`)
      expect(spinButton).toBeEnabled()
      expect(spinButton).toHaveTextContent('隨機抽選')
      expect(mocks.mockConfetti).toHaveBeenCalled()
    })

    it('抽選過程中，如果再次點擊按鈕，不應該有任何效果', () => {
      render(<LotteryPage />, { wrapper: RouterWrapper })
      const spinButton = screen.getByText('隨機抽選')

      fireEvent.click(spinButton)

      expect(spinButton).toBeDisabled()
      expect(spinButton).toHaveTextContent('挑選中...')

      // 第二次點擊
      fireEvent.click(spinButton)

      // 狀態應該保持不變
      expect(spinButton).toBeDisabled()
    })
  })
})
