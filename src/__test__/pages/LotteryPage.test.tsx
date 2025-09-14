import { render, screen, fireEvent, act } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { vi, describe, it, expect, beforeEach, afterEach } from 'vitest'
import LotteryPage from '@/pages/LotteryPage'
import type { CollectedMovie } from '@/types'

// 使用 vi.hoisted 定義 mock 函數和資料
const mocks = vi.hoisted(() => ({
  mockGetValue: null as CollectedMovie[] | null,
  mockConfetti: vi.fn(),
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

// Mock framer-motion
vi.mock('framer-motion', () => ({
  motion: {
    div: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  },
}))

// Mock useLocalStorage hook
vi.mock('@/hooks/useLocalStorage', () => ({
  useLocalStorage: () => ({
    getValue: mocks.mockGetValue,
  }),
}))

// Mock the confetti
vi.mock('@/utils', () => ({
  confetti: mocks.mockConfetti,
}))

// Mock movie data
const mockMovies: CollectedMovie[] = [
  { id: '1', title: '電影 A', thumbnail: 'a.jpg' },
  { id: '2', title: '電影 B', thumbnail: 'b.jpg' },
  { id: '3', title: '電影 C', thumbnail: 'c.jpg' },
]

// Router wrapper
const RouterWrapper = ({ children }: { children: React.ReactNode }) => (
  <MemoryRouter>{children}</MemoryRouter>
)

describe('LotteryPage', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.useFakeTimers()
    mocks.mockGetValue = []
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  describe('當沒有收藏電影時', () => {
    it('應該顯示提示訊息和「馬上去找找」按鈕', () => {
      mocks.mockGetValue = null

      render(<LotteryPage />, { wrapper: RouterWrapper })

      expect(screen.getByText('還沒有收藏任何電影喔')).toBeInTheDocument()
      const goFindButton = screen.getByTestId('go-find-button')
      expect(goFindButton).toBeInTheDocument()

      fireEvent.click(goFindButton)
      expect(mocks.mockNavigate).toHaveBeenCalledWith('/')
    })
  })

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
      vi.spyOn(Math, 'random').mockReturnValue(0)

      render(<LotteryPage />, { wrapper: RouterWrapper })
      const spinButton = screen.getByText('隨機抽選')

      fireEvent.click(spinButton)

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

      fireEvent.click(spinButton)

      expect(spinButton).toBeDisabled()
    })
  })
})
