import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { setupServer } from 'msw/node'
import { MemoryRouter } from 'react-router'
import { vi } from 'vitest'
import DetailPage from '@/pages/DetailPage'
import { DEFAULT_POTSER_COVER, TMDB_IMG_URL_BASE } from '@/utils'
import { adaptMovieDetail } from '@/utils/adapter'

const mockReturnMovieDetail = adaptMovieDetail({
  id: 1,
  title: 'Test Movie',
  poster_path: '/path.jpg',
  imdb_id: 'tt123',
  release_date: '2024-10-10',
  runtime: 100,
  genres: [
    { id: 1, name: 'test1' },
    { id: 2, name: 'test2' },
  ],
  vote_average: 5,
  vote_count: 10,
  adult: false,
  backdrop_path: null,
  belongs_to_collection: null,
  budget: 0,
  homepage: null,
  original_language: '',
  original_title: '',
  overview: '',
  popularity: 0,
  production_companies: [],
  production_countries: [],
  revenue: 0,
  spoken_languages: [],
  status: '',
  tagline: null,
  video: false,
})

const mocks = vi.hoisted(() => ({
  mockNavigate: vi.fn(),
  mockSearchParamsGet: vi.fn(),
  mockUseMovieDetail: vi.fn(),
  mockGetValue: null as unknown,
  mockSetValue: vi.fn(),
}))

// 模擬 react-router 的 hooks
vi.mock('react-router', async importOriginal => {
  const actual = await importOriginal<typeof import('react-router')>()
  return {
    ...actual,
    useNavigate: () => mocks.mockNavigate,
    useSearchParams: () => [{ get: mocks.mockSearchParamsGet }],
  }
})

// 模擬自訂 hooks
vi.mock('@/hooks/useMovieDetail', () => ({
  useMovieDetail: mocks.mockUseMovieDetail,
}))
vi.mock('@/hooks/useLocalStorage', () => ({
  useLocalStorage: () => ({
    getValue: mocks.mockGetValue,
    setValue: mocks.mockSetValue,
  }),
}))

// 設定 MSW server
const server = setupServer(
  http.get('*/movie/:movieId', ({ params }) => {
    return HttpResponse.json({
      id: Number(params.movieId),
      title: 'Test Movie',
      backdrop_path: '/path.jpg',
      imdb_id: 'tt123',
      poster_path: '/Movie1 Poster',
    })
  })
)

// 在測試前後啟動/關閉 MSW server
beforeAll(() => server.listen())
afterEach(() => {
  server.resetHandlers()
  vi.clearAllMocks()
})
afterAll(() => server.close())

// 測試組件渲染的 RouterWrapper
const RouterWrapper = ({ children }: { children: React.ReactNode }) => (
  <MemoryRouter>{children}</MemoryRouter>
)

describe('DetailPage', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('當載入中時，顯示「loading」文字', () => {
    // 模擬 useMovieDetail 返回載入狀態
    mocks.mockUseMovieDetail.mockReturnValue({
      movieDetail: null,
      isLoading: true,
      error: null,
    })

    render(<DetailPage />, { wrapper: RouterWrapper })

    // 斷言 loading 文字顯示
    expect(screen.getByTestId('loading')).toHaveTextContent('載入中...')
  })

  it('當發生錯誤時，顯示錯誤訊息', () => {
    // 模擬 useMovieDetail 返回錯誤
    mocks.mockUseMovieDetail.mockReturnValue({
      movieDetail: null,
      isLoading: false,
      error: new Error('Failed to fetch'),
    })

    render(<DetailPage />, { wrapper: RouterWrapper })

    // 斷言錯誤訊息顯示
    expect(screen.getByTestId('error')).toHaveTextContent('Failed to fetch')
  })

  it('當成功載入資料時，顯示電影標題、圖片和按鈕', async () => {
    // 模擬 useMovieDetail 返回有效資料

    mocks.mockUseMovieDetail.mockReturnValue({
      movieDetail: mockReturnMovieDetail,
      isLoading: false,
      error: null,
    })

    render(<DetailPage />, { wrapper: RouterWrapper })

    // 等待渲染完成
    await waitFor(() => {
      // 斷言電影標題
      expect(screen.getByTestId('movie-title')).toHaveTextContent('Test Movie')
      // 斷言圖片
      expect(screen.getByTestId('movie-image')).toHaveAttribute(
        'src',
        expect.stringContaining('/path.jpg')
      )
      expect(screen.getByTestId('movie-image')).toHaveAttribute('alt', 'Test Movie')
      // 斷言按鈕存在
      expect(screen.getByTestId('back-button')).toBeInTheDocument()
      expect(screen.getByTestId('favorite-button')).toBeInTheDocument()

      expect(screen.getByTestId('release')).toHaveTextContent('2024-10-10'.split('-')[0])
      expect(screen.getByTestId('runtime')).toHaveTextContent('100')
      expect(screen.getByTestId('genres')).toHaveTextContent(
        [{ name: 'test1' }, { name: 'test2' }].map(genre => genre.name).join(', ')
      )
      expect(screen.getByTestId('votes')).toHaveTextContent('5.0 (10 票)')
    })
  })
  it('當成功載入資料，卻沒有電影海報時，使用預設圖片', async () => {
    // 模擬 useMovieDetail 返回有效資料
    mocks.mockUseMovieDetail.mockReturnValue({
      movieDetail: adaptMovieDetail({
        id: 1,
        title: 'Test Movie',
        poster_path: null, // 這裡沒拿到值
        imdb_id: 'tt123',
        adult: false,
        backdrop_path: null,
        belongs_to_collection: null,
        budget: 0,
        genres: [],
        homepage: null,
        original_language: '',
        original_title: '',
        overview: '',
        popularity: 0,
        production_companies: [],
        production_countries: [],
        release_date: '',
        revenue: 0,
        runtime: 0,
        spoken_languages: [],
        status: '',
        tagline: null,
        video: false,
        vote_average: 0,
        vote_count: 0,
      }),
      isLoading: false,
      error: null,
    })

    render(<DetailPage />, { wrapper: RouterWrapper })

    // 等待渲染完成
    await waitFor(() => {
      // 斷言圖片
      expect(screen.getByTestId('movie-image')).toHaveAttribute(
        'src',
        expect.stringContaining(DEFAULT_POTSER_COVER)
      )
    })
  })

  it('點擊「返回」按鈕時，觸發導航到上一頁', async () => {
    // 模擬 useMovieDetail 返回有效資料（避免錯誤或載入狀態）
    mocks.mockUseMovieDetail.mockReturnValue({
      movieDetail: mockReturnMovieDetail,
      isLoading: false,
      error: null,
    })

    render(<DetailPage />, { wrapper: RouterWrapper })

    // 模擬點擊返回按鈕
    await userEvent.click(screen.getByTestId('back-button'))

    // 斷言 navigate 被呼叫
    expect(mocks.mockNavigate).toHaveBeenCalledWith(-1)
  })

  it('點擊「收藏」按鈕時，將電影添加到本地儲存', async () => {
    // 模擬 useMovieDetail 返回有效資料
    mocks.mockUseMovieDetail.mockReturnValue({
      movieDetail: mockReturnMovieDetail,
      isLoading: false,
      error: null,
    })

    // 模擬 useLocalStorage 的 getValue 返回空陣列
    mocks.mockGetValue = []

    render(<DetailPage />, { wrapper: RouterWrapper })

    // 模擬點擊收藏按鈕
    await userEvent.click(screen.getByTestId('favorite-button'))

    // 斷言 setValue 被呼叫並傳入正確的電影資料
    expect(mocks.mockSetValue).toHaveBeenCalledWith([
      {
        id: '1',
        title: 'Test Movie',
        thumbnail: `${TMDB_IMG_URL_BASE}/path.jpg`,
      },
    ])
  })
})
