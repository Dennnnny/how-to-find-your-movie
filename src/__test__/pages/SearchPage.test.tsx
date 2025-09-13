import { render, screen, fireEvent } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { vi } from 'vitest'
import SearchPage from '@/pages/SearchPage'
import type { FavoriteMovie } from '@/types'
import { TMDB_IMG_URL_BASE } from '@/utils'

// 使用 vi.hoisted 確保 mock 函數在 hoisting 之前就被創建
const mocks = vi.hoisted(() => ({
  mockNavigate: vi.fn(),
  mockSearchParamsGet: vi.fn(),
  mockUseMovies: vi.fn(),
  mockGetValue: null as unknown,
  mockSetValue: vi.fn(),
  mockLoadMore: vi.fn(),
}))

// Mock react-router
vi.mock('react-router', async importOriginal => {
  const actual = await importOriginal<typeof import('react-router')>()
  return {
    ...actual,
    useNavigate: () => mocks.mockNavigate,
    useSearchParams: () => [{ get: mocks.mockSearchParamsGet }],
  }
})

// Mock useMovies hook
vi.mock('@/hooks/useMovies', () => ({
  useMovies: mocks.mockUseMovies,
}))

// Mock useLocalStorage hook
vi.mock('@/hooks/useLocalStorage', () => ({
  useLocalStorage: () => ({
    getValue: mocks.mockGetValue,
    setValue: mocks.mockSetValue,
  }),
}))

// Mock IntersectionObserver
const mockIntersectionObserver = vi.fn()
mockIntersectionObserver.mockReturnValue({
  observe: vi.fn(),
  disconnect: vi.fn(),
})
global.IntersectionObserver = mockIntersectionObserver

// Test data
const mockMovies = [
  {
    id: 1,
    original_title: 'Test Movie 1',
    title: 'Test Movie 1',
    poster_path: '/Movie1 Poster',
  },
  {
    id: 2,
    original_title: 'Test Movie 2',
    title: 'Test Movie 2',
    poster_path: '/Movie2 Poster',
  },
]

// Router wrapper
const RouterWrapper = ({ children }: { children: React.ReactNode }) => (
  <MemoryRouter>{children}</MemoryRouter>
)

describe('SearchPage', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mocks.mockSearchParamsGet.mockReturnValue('test')
    mocks.mockGetValue = []

    // Default mock for useMovies
    mocks.mockUseMovies.mockReturnValue({
      movies: [],
      isLoading: false,
      isLoadingMore: false,
      hasMore: false,
      loadMore: mocks.mockLoadMore,
      error: null,
    })
  })

  describe('基本渲染和 URL 參數處理', () => {
    it('應該正確呼叫 useMovies hook 並傳入 query 參數', () => {
      mocks.mockSearchParamsGet.mockReturnValue('spiderman')

      render(<SearchPage />, { wrapper: RouterWrapper })

      expect(mocks.mockUseMovies).toHaveBeenCalledWith('spiderman')
    })
  })

  describe('電影列表渲染', () => {
    it('應該正確顯示電影列表', () => {
      mocks.mockSearchParamsGet.mockReturnValue('test')
      mocks.mockUseMovies.mockReturnValue({
        movies: mockMovies,
        isLoading: false,
        isLoadingMore: false,
        hasMore: false,
        loadMore: mocks.mockLoadMore,
        error: null,
      })

      render(<SearchPage />, { wrapper: RouterWrapper })

      expect(screen.getByText('Test Movie 1')).toBeInTheDocument()
      expect(screen.getByText('Test Movie 2')).toBeInTheDocument()
    })

    it('當沒有結果且不在載入中時，應該顯示空結果訊息', () => {
      mocks.mockSearchParamsGet.mockReturnValue('nonexistent')
      mocks.mockUseMovies.mockReturnValue({
        movies: [],
        isLoading: false,
        isLoadingMore: false,
        hasMore: false,
        loadMore: mocks.mockLoadMore,
        error: null,
      })

      render(<SearchPage />, { wrapper: RouterWrapper })

      expect(screen.getByText('沒有找到相關電影')).toBeInTheDocument()
    })

    it('當正在載入時，不應該顯示空結果訊息', () => {
      mocks.mockSearchParamsGet.mockReturnValue('loading')
      mocks.mockUseMovies.mockReturnValue({
        movies: [],
        isLoading: true,
        isLoadingMore: false,
        hasMore: true,
        loadMore: mocks.mockLoadMore,
        error: null,
      })

      render(<SearchPage />, { wrapper: RouterWrapper })

      expect(screen.queryByText('沒有找到相關電影')).not.toBeInTheDocument()
    })

    it('當 isLoadingMore 為 true 時，應該顯示載入更多訊息', () => {
      mocks.mockSearchParamsGet.mockReturnValue('test')
      mocks.mockUseMovies.mockReturnValue({
        movies: mockMovies,
        isLoading: false,
        isLoadingMore: true,
        hasMore: true,
        loadMore: mocks.mockLoadMore,
        error: null,
      })

      render(<SearchPage />, { wrapper: RouterWrapper })

      expect(screen.getByText('載入更多中...')).toBeInTheDocument()
    })

    it('當沒有更多結果且有電影時，應該顯示結束訊息', () => {
      mocks.mockSearchParamsGet.mockReturnValue('test')
      mocks.mockUseMovies.mockReturnValue({
        movies: mockMovies,
        isLoading: false,
        isLoadingMore: false,
        hasMore: false,
        loadMore: mocks.mockLoadMore,
        error: null,
      })

      render(<SearchPage />, { wrapper: RouterWrapper })

      expect(screen.getByText('已經到底了')).toBeInTheDocument()
    })
  })

  describe('電影項目互動', () => {
    beforeEach(() => {
      mocks.mockSearchParamsGet.mockReturnValue('test')
      mocks.mockUseMovies.mockReturnValue({
        movies: mockMovies,
        isLoading: false,
        isLoadingMore: false,
        hasMore: false,
        loadMore: mocks.mockLoadMore,
        error: null,
      })
    })

    it('點擊電影項目應該導航到詳情頁面', () => {
      render(<SearchPage />, { wrapper: RouterWrapper })

      const movieItem = screen.getByText('Test Movie 1').closest('div')
      fireEvent.click(movieItem!)

      expect(mocks.mockNavigate).toHaveBeenCalledWith('/movie/1')
    })

    it('點擊收藏按鈕應該將電影添加到 localStorage', () => {
      mocks.mockGetValue = []

      render(<SearchPage />, { wrapper: RouterWrapper })

      const favoriteButtons = screen.getAllByTestId('collect-movie')
      fireEvent.click(favoriteButtons[0])

      expect(mocks.mockSetValue).toHaveBeenCalledWith([
        {
          id: '1',
          title: 'Test Movie 1',
          thumbnail: `${TMDB_IMG_URL_BASE}/Movie1 Poster`,
        },
      ])
    })

    it('收藏按鈕應該添加到現有的收藏清單中', () => {
      const existingFavorites: FavoriteMovie[] = [
        {
          id: '999',
          title: 'Existing Movie',
          thumbnail: `${TMDB_IMG_URL_BASE}/Movie1 Poster`,
        },
      ]
      mocks.mockGetValue = existingFavorites

      render(<SearchPage />, { wrapper: RouterWrapper })

      const favoriteButtons = screen.getAllByTestId('collect-movie')
      fireEvent.click(favoriteButtons[1])

      expect(mocks.mockSetValue).toHaveBeenCalledWith([
        {
          id: '999',
          title: 'Existing Movie',
          thumbnail: `${TMDB_IMG_URL_BASE}/Movie1 Poster`,
        },
        {
          id: '2',
          title: 'Test Movie 2',
          thumbnail: `${TMDB_IMG_URL_BASE}/Movie2 Poster`,
        },
      ])
    })

    it('點擊收藏按鈕不應該觸發電影項目的點擊事件', () => {
      render(<SearchPage />, { wrapper: RouterWrapper })

      const favoriteButtons = screen.getAllByTestId('collect-movie')
      fireEvent.click(favoriteButtons[0])

      // 應該沒有導航
      expect(mocks.mockNavigate).not.toHaveBeenCalled()
      // 但應該有收藏
      expect(mocks.mockSetValue).toHaveBeenCalled()
    })

    it('收藏功能在沒有現有收藏時應該正常工作', () => {
      mocks.mockGetValue = null
      render(<SearchPage />, { wrapper: RouterWrapper })

      const favoriteButtons = screen.getAllByTestId('collect-movie')
      fireEvent.click(favoriteButtons[0])

      expect(mocks.mockSetValue).toHaveBeenCalledWith([
        {
          id: '1',
          title: 'Test Movie 1',
          thumbnail: `${TMDB_IMG_URL_BASE}/Movie1 Poster`,
        },
      ])
    })
  })
})
