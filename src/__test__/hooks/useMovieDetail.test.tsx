import { act, renderHook, waitFor } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { setupServer } from 'msw/node'
import { SWRConfig } from 'swr'
import { useMovieDetail } from '@/hooks/useMovieDetail'
import type { TmdbMovieDetail } from '@/types'
import { TMDB_API_BASE } from '@/utils'
import type { ReactNode } from 'react'
import { adaptMovieDetail } from '@/utils/adapter'

// 測試用的假資料
const mockMovieDetail: TmdbMovieDetail = {
  id: 123,
  title: 'Test Movie',
  overview: 'This is a test movie overview.',
  release_date: '2024-01-01',
  poster_path: '/test-poster.jpg',
  backdrop_path: '/test-backdrop.jpg',
  runtime: 120,
  vote_average: 8.5,
  vote_count: 1500,
  genres: [
    { id: 1, name: 'Action' },
    { id: 2, name: 'Adventure' },
  ],
  production_companies: [
    {
      id: 1,
      name: 'Test Studio',
      logo_path: '/test-logo.jpg',
      origin_country: 'US',
    },
  ],
  budget: 100000000,
  revenue: 500000000,
  tagline: 'The ultimate test movie',
  homepage: 'https://example.com',
  imdb_id: 'tt1234567',
  original_language: 'en',
  original_title: 'Test Movie Original',
  popularity: 95.5,
  status: 'Released',
  adult: false,
  video: false,
  belongs_to_collection: null,
  production_countries: [],
  spoken_languages: [],
}

const mockMovieDetail2: TmdbMovieDetail = {
  ...mockMovieDetail,
  id: 456,
  title: 'Another Test Movie',
  overview: 'This is another test movie.',
}

const mockWrongTypeMovieDetail = {
  ...mockMovieDetail,
  id: '456',
  genres: { id: 123, name: 'test' },
  runtime: 'test',
}

// 設定 MSW server，預設捕獲所有請求
const server = setupServer(
  // 預設處理器，避免未匹配的請求警告
  http.get(`${TMDB_API_BASE}/movie/*`, () => {
    return HttpResponse.json(mockMovieDetail)
  })
)

// SWR Wrapper component for testing
const SWRWrapper = ({ children }: { children: ReactNode }) => (
  <SWRConfig
    value={{
      provider: () => new Map(),
      dedupingInterval: 0,
      revalidateOnFocus: false,
      revalidateOnReconnect: false,
    }}
  >
    {children}
  </SWRConfig>
)

describe('useMovieDetail', () => {
  beforeAll(() => {
    // Mock 環境變數
    vi.stubEnv('VITE_TMDB_API_ACCESS_TOKEN', 'test-token')

    server.listen({
      onUnhandledRequest: 'error', // 讓未處理的請求拋出錯誤，幫助發現問題
    })
  })

  afterEach(() => {
    server.resetHandlers()
    vi.clearAllMocks()
  })

  afterAll(() => {
    vi.unstubAllEnvs()
    server.close()
  })

  describe('初始狀態', () => {
    it('當 movieId 為 undefined 時應該返回空狀態', () => {
      const { result } = renderHook(() => useMovieDetail(undefined), {
        wrapper: SWRWrapper,
      })

      expect(result.current.movieDetail).toBeUndefined()
      expect(result.current.isLoading).toBe(false)
      expect(result.current.error).toBeUndefined()
    })

    it('當 movieId 為空字串時應該返回空狀態', () => {
      const { result } = renderHook(() => useMovieDetail(''), {
        wrapper: SWRWrapper,
      })

      expect(result.current.movieDetail).toBeUndefined()
      expect(result.current.isLoading).toBe(false)
      expect(result.current.error).toBeUndefined()
    })
  })

  describe('成功情況', () => {
    it('應該成功獲取電影詳情', async () => {
      server.resetHandlers(
        http.get(`${TMDB_API_BASE}/movie/123`, () => {
          return HttpResponse.json(mockMovieDetail)
        })
      )

      const { result } = renderHook(() => useMovieDetail('123'), {
        wrapper: SWRWrapper,
      })

      expect(result.current.isLoading).toBe(true)
      expect(result.current.movieDetail).toBeUndefined()

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false)
      })

      expect(result.current.movieDetail).toEqual(adaptMovieDetail(mockMovieDetail))
      expect(result.current.movieDetail?.title).toBe('Test Movie')
      expect(result.current.movieDetail?.id).toBe(123)
      expect(result.current.error).toBeUndefined()
    })

    it('應該正確處理不同的電影ID', async () => {
      server.resetHandlers(
        http.get(`${TMDB_API_BASE}/movie/:movieId`, ({ params }) => {
          const movieId = params.movieId as string

          if (movieId === '123') {
            return HttpResponse.json(mockMovieDetail)
          }
          if (movieId === '456') {
            return HttpResponse.json(mockMovieDetail2)
          }
          return new HttpResponse(null, { status: 404 })
        })
      )

      const { result, rerender } = renderHook(({ movieId }) => useMovieDetail(movieId), {
        wrapper: SWRWrapper,
        initialProps: { movieId: '123' },
      })

      // 等待第一個電影載入
      await waitFor(() => {
        expect(result.current.isLoading).toBe(false)
      })

      expect(result.current.movieDetail?.title).toBe('Test Movie')
      expect(result.current.movieDetail?.id).toBe(123)

      // 切換到不同的電影ID
      act(() => {
        rerender({ movieId: '456' })
      })
      await waitFor(() => {
        expect(result.current.movieDetail?.title).toBe('Another Test Movie')
      })

      expect(result.current.movieDetail?.id).toBe(456)
    })

    it('應該正確處理電影詳情的所有欄位', async () => {
      server.resetHandlers(
        http.get(`${TMDB_API_BASE}/movie/123`, () => {
          return HttpResponse.json(mockMovieDetail)
        })
      )

      const { result } = renderHook(() => useMovieDetail('123'), {
        wrapper: SWRWrapper,
      })

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false)
      })

      const detail = result.current.movieDetail!

      expect(detail.overview).toBe('This is a test movie overview.')
      expect(detail.releaseYear).toBe('2024')
      expect(detail.runtime).toBe(120)
      expect(detail.voteAverage).toBe('8.5')
      expect(detail.genres).toHaveLength(2)
      expect(detail.genres[0]).toBe('Action')
      expect(detail.productionCompanies).toHaveLength(1)
      expect(detail.productionCompanies[0]).toBe('Test Studio')
    })

    it('假設有一個或多個欄位是錯誤的回傳時，應該要拿到預設的值', async () => {
      server.resetHandlers(
        http.get(`${TMDB_API_BASE}/movie/666`, () => {
          return HttpResponse.json(mockWrongTypeMovieDetail)
        })
      )

      const { result } = renderHook(() => useMovieDetail('666'), {
        wrapper: SWRWrapper,
      })

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false)
      })

      const detail = result.current.movieDetail!

      expect(detail.releaseYear).toBe('2024')
      expect(detail.genres).toStrictEqual([])
      expect(detail.runtime).toBe(0)
    })
  })

  describe('錯誤處理', () => {
    it('應該處理 404 錯誤', async () => {
      server.resetHandlers(
        http.get(`${TMDB_API_BASE}/movie/999`, () => {
          return HttpResponse.json({ error: '' }, { status: 444, statusText: 'something worng' })
        })
      )

      const { result } = renderHook(() => useMovieDetail('999'), {
        wrapper: SWRWrapper,
      })

      await waitFor(() => {
        expect(result.current.error).toBeDefined()
      })

      expect(result.current.error?.message).toBe('電影資料庫 API 出現錯誤')
      expect(result.current.movieDetail).toBeUndefined()
      expect(result.current.isLoading).toBe(false)
    })

    it('應該處理 500 錯誤', async () => {
      server.resetHandlers(
        http.get(`${TMDB_API_BASE}/movie/123`, () => {
          return new HttpResponse(null, { status: 500 })
        })
      )

      const { result } = renderHook(() => useMovieDetail('123'), {
        wrapper: SWRWrapper,
      })

      await waitFor(() => {
        expect(result.current.error).toBeDefined()
      })

      expect(result.current.error?.message).toBe('電影資料庫 API 出現錯誤')
      expect(result.current.movieDetail).toBeUndefined()
    })

    it('應該處理網路錯誤', async () => {
      server.resetHandlers(
        http.get(`${TMDB_API_BASE}/movie/123`, () => {
          return HttpResponse.error()
        })
      )

      const { result } = renderHook(() => useMovieDetail('123'), {
        wrapper: SWRWrapper,
      })

      await waitFor(() => {
        expect(result.current.error).toBeDefined()
      })

      expect(result.current.movieDetail).toBeUndefined()
    })
  })

  describe('API 呼叫參數', () => {
    it('應該使用正確的 URL', async () => {
      let capturedUrl = ''

      server.resetHandlers(
        http.get(`${TMDB_API_BASE}/movie/:movieId`, ({ request }) => {
          capturedUrl = request.url
          return HttpResponse.json(mockMovieDetail)
        })
      )

      renderHook(() => useMovieDetail('123'), {
        wrapper: SWRWrapper,
      })

      await waitFor(() => {
        expect(capturedUrl).toBe(`${TMDB_API_BASE}/movie/123`)
      })
    })

    it('應該使用正確的 Authorization header', async () => {
      let capturedHeaders: Record<string, string> = {}

      server.resetHandlers(
        http.get(`${TMDB_API_BASE}/movie/123`, ({ request }) => {
          capturedHeaders = Object.fromEntries(request.headers.entries())
          return HttpResponse.json(mockMovieDetail)
        })
      )

      renderHook(() => useMovieDetail('123'), {
        wrapper: SWRWrapper,
      })

      await waitFor(() => {
        expect(capturedHeaders.authorization).toBe('Bearer test-token')
      })
    })

    it('應該使用正確的 HTTP 方法和 headers', async () => {
      let capturedMethod = ''
      let capturedAcceptHeader = ''

      server.resetHandlers(
        http.get(`${TMDB_API_BASE}/movie/123`, ({ request }) => {
          capturedMethod = request.method
          capturedAcceptHeader = request.headers.get('accept') || ''
          return HttpResponse.json(mockMovieDetail)
        })
      )

      renderHook(() => useMovieDetail('123'), {
        wrapper: SWRWrapper,
      })

      await waitFor(() => {
        expect(capturedMethod).toBe('GET')
        expect(capturedAcceptHeader).toBe('application/json')
      })
    })
  })

  describe('參數變更', () => {
    it('當 movieId 從有效值變為 undefined 時應該停止請求', async () => {
      server.resetHandlers(
        http.get(`${TMDB_API_BASE}/movie/123`, () => {
          return HttpResponse.json(mockMovieDetail)
        })
      )

      const { result, rerender } = renderHook(({ movieId }) => useMovieDetail(movieId), {
        wrapper: SWRWrapper,
        initialProps: { movieId: '123' as string | undefined },
      })

      // 等待第一次載入完成
      await waitFor(() => {
        expect(result.current.isLoading).toBe(false)
      })

      expect(result.current.movieDetail).toBeDefined()

      // 將 movieId 改為 undefined
      act(() => {
        rerender({ movieId: undefined })
      })

      expect(result.current.movieDetail).toBeUndefined()
      expect(result.current.isLoading).toBe(false)
      expect(result.current.error).toBeUndefined()
    })

    it('當 movieId 從 undefined 變為有效值時應該開始請求', async () => {
      server.resetHandlers(
        http.get(`${TMDB_API_BASE}/movie/123`, () => {
          return HttpResponse.json(mockMovieDetail)
        })
      )

      const { result, rerender } = renderHook(({ movieId }) => useMovieDetail(movieId), {
        wrapper: SWRWrapper,
        initialProps: { movieId: undefined as string | undefined },
      })

      expect(result.current.movieDetail).toBeUndefined()
      expect(result.current.isLoading).toBe(false)

      // 將 movieId 改為有效值
      act(() => {
        rerender({ movieId: '123' })
      })
      expect(result.current.isLoading).toBe(true)

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false)
      })

      expect(result.current.movieDetail).toBeDefined()
      expect(result.current.movieDetail?.id).toBe(123)
    })
  })
})
