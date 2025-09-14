import { act, renderHook, waitFor } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { setupServer } from 'msw/node'
import { SWRConfig } from 'swr'
import { useMovies } from '@/hooks/useMovies'
import type { TmdbResponse } from '@/types'
import { TMDB_API_BASE } from '@/utils'
import type { ReactNode } from 'react'

// 測試用的假資料
const mockMoviesPage1: TmdbResponse = {
  page: 1,
  total_pages: 3,
  total_results: 60,
  results: [
    {
      id: 1,
      title: 'Test Movie 1',
      overview: 'Test overview 1',
      release_date: '2024-01-01',
      poster_path: '/test1.jpg',
      adult: false,
      backdrop_path: null,
      genre_ids: [],
      original_language: '',
      original_title: '',
      popularity: 0,
      video: false,
      vote_average: 0,
      vote_count: 0,
    },
    {
      id: 2,
      title: 'Test Movie 2',
      overview: 'Test overview 2',
      release_date: '2024-01-02',
      poster_path: '/test2.jpg',
      adult: false,
      backdrop_path: null,
      genre_ids: [],
      original_language: '',
      original_title: '',
      popularity: 0,
      video: false,
      vote_average: 0,
      vote_count: 0,
    },
  ],
}

const mockMoviesPage2: TmdbResponse = {
  page: 2,
  total_pages: 3,
  total_results: 60,
  results: [
    {
      id: 3,
      title: 'Test Movie 3',
      overview: 'Test overview 3',
      release_date: '2024-01-03',
      poster_path: '/test3.jpg',
      adult: false,
      backdrop_path: null,
      genre_ids: [],
      original_language: '',
      original_title: '',
      popularity: 0,
      video: false,
      vote_average: 0,
      vote_count: 0,
    },
  ],
}

const mockMoviesPage3: TmdbResponse = {
  page: 3,
  total_pages: 3,
  total_results: 60,
  results: [
    {
      id: 4,
      title: 'Test Movie 4',
      overview: 'Test overview 4',
      release_date: '2024-01-04',
      poster_path: '/test4.jpg',
      adult: false,
      backdrop_path: null,
      genre_ids: [],
      original_language: '',
      original_title: '',
      popularity: 0,
      video: false,
      vote_average: 0,
      vote_count: 0,
    },
  ],
}

const emptyResponse: TmdbResponse = {
  page: 1,
  total_pages: 1,
  total_results: 0,
  results: [],
}

// 設定 MSW server
const server = setupServer()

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

describe('useMovies', () => {
  beforeAll(() => {
    server.listen()
  })

  afterEach(() => {
    server.resetHandlers()
    vi.clearAllMocks()
  })

  afterAll(() => {
    server.close()
  })

  describe('初始狀態', () => {
    it('當 query 為 null 時應該返回空狀態', () => {
      const { result } = renderHook(() => useMovies(null), {
        wrapper: SWRWrapper,
      })

      expect(result.current.movies).toEqual([])
      expect(result.current.isLoading).toBe(false)
      expect(result.current.error).toBeUndefined()
      expect(result.current.hasMore).toBe(false)
      expect(result.current.isLoadingMore).toBe(false)
    })

    it('當 query 為空字串時應該返回空狀態', () => {
      const { result } = renderHook(() => useMovies(''), {
        wrapper: SWRWrapper,
      })

      expect(result.current.movies).toEqual([])
      expect(result.current.isLoading).toBe(false)
      expect(result.current.error).toBeUndefined()
      expect(result.current.hasMore).toBe(false)
      expect(result.current.isLoadingMore).toBe(false)
    })
  })

  describe('成功情況', () => {
    it('應該成功獲取第一頁電影資料', async () => {
      server.use(
        http.get(`${TMDB_API_BASE}/search/movie`, ({ request }) => {
          const url = new URL(request.url)
          const query = url.searchParams.get('query')
          const page = url.searchParams.get('page')

          if (query === 'test' && page === '1') {
            return HttpResponse.json(mockMoviesPage1)
          }
          return HttpResponse.json(emptyResponse)
        })
      )

      const { result } = renderHook(() => useMovies('test'), {
        wrapper: SWRWrapper,
      })

      expect(result.current.isLoading).toBe(true)

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false)
      })

      expect(result.current.movies).toHaveLength(2)
      expect(result.current.movies[0].title).toBe('Test Movie 1')
      expect(result.current.movies[1].title).toBe('Test Movie 2')
      expect(result.current.hasMore).toBe(true)
      expect(result.current.error).toBeUndefined()
    })

    it('應該正確處理多頁資料', async () => {
      server.use(
        http.get(`${TMDB_API_BASE}/search/movie`, ({ request }) => {
          const url = new URL(request.url)
          const page = url.searchParams.get('page')

          switch (page) {
            case '1':
              return HttpResponse.json(mockMoviesPage1)
            case '2':
              return HttpResponse.json(mockMoviesPage2)
            default:
              return HttpResponse.json(emptyResponse)
          }
        })
      )

      const { result } = renderHook(() => useMovies('test'), {
        wrapper: SWRWrapper,
      })

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false)
      })

      expect(result.current.movies).toHaveLength(2)
      expect(result.current.hasMore).toBe(true)

      // 載入更多頁面
      act(() => {
        result.current.loadMore()
      })
      await waitFor(() => {
        expect(result.current.isLoadingMore).toBe(false)
      })

      expect(result.current.movies).toHaveLength(3)
      expect(result.current.movies[2].title).toBe('Test Movie 3')
    })

    it('當到達最後一頁時 hasMore 應該為 false', async () => {
      server.use(
        http.get(`${TMDB_API_BASE}/search/movie`, ({ request }) => {
          const url = new URL(request.url)
          const page = url.searchParams.get('page')

          switch (page) {
            case '1':
              return HttpResponse.json(mockMoviesPage1)
            case '2':
              return HttpResponse.json(mockMoviesPage2)
            case '3':
              return HttpResponse.json(mockMoviesPage3)
            default:
              return HttpResponse.json(emptyResponse)
          }
        })
      )

      const { result } = renderHook(() => useMovies('test'), {
        wrapper: SWRWrapper,
      })

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false)
      })

      // 載入第二頁
      act(() => {
        result.current.loadMore()
      })
      await waitFor(() => {
        expect(result.current.isLoadingMore).toBe(false)
      })

      // 載入第三頁（最後一頁）
      act(() => {
        result.current.loadMore()
      })
      await waitFor(() => {
        expect(result.current.isLoadingMore).toBe(false)
      })

      expect(result.current.movies).toHaveLength(4)
      expect(result.current.hasMore).toBe(false)
    })

    it('應該正確處理空結果', async () => {
      server.use(
        http.get(`${TMDB_API_BASE}/search/movie`, () => {
          return HttpResponse.json(emptyResponse)
        })
      )

      const { result } = renderHook(() => useMovies('nonexistent'), {
        wrapper: SWRWrapper,
      })

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false)
      })

      expect(result.current.movies).toHaveLength(0)
      expect(result.current.hasMore).toBe(false)
      expect(result.current.error).toBeUndefined()
    })
  })

  describe('錯誤處理', () => {
    it('應該處理 API 錯誤', async () => {
      server.use(
        http.get(`${TMDB_API_BASE}/search/movie`, () => {
          return HttpResponse.json({ error: '' }, { status: 444, statusText: 'something worng' })
        })
      )

      const { result } = renderHook(() => useMovies('test'), {
        wrapper: SWRWrapper,
      })

      await waitFor(() => {
        expect(result.current.error).toBeDefined()
      })

      expect(result.current.error?.message).toBe(
        '電影資料庫 API 出現錯誤, 狀態 = 444, 訊息 = something worng'
      )
      expect(result.current.movies).toHaveLength(0)
    })

    it('應該處理網路錯誤', async () => {
      server.use(
        http.get(`${TMDB_API_BASE}/search/movie`, () => {
          return HttpResponse.error()
        })
      )

      const { result } = renderHook(() => useMovies('test'), {
        wrapper: SWRWrapper,
      })

      await waitFor(() => {
        expect(result.current.error).toBeDefined()
      })

      expect(result.current.movies).toHaveLength(0)
    })
  })

  describe('API 呼叫參數', () => {
    it('應該使用正確的 Authorization header', async () => {
      vi.stubEnv('VITE_TMDB_API_ACCESS_TOKEN', 'test-token')
      let capturedHeaders: Record<string, string> = {}

      server.use(
        http.get(`${TMDB_API_BASE}/search/movie`, ({ request }) => {
          capturedHeaders = Object.fromEntries(request.headers.entries())
          return HttpResponse.json(mockMoviesPage1)
        })
      )

      renderHook(() => useMovies('test'), {
        wrapper: SWRWrapper,
      })

      await waitFor(() => {
        expect(capturedHeaders.authorization).toBe('Bearer test-token')
      })
    })

    it('應該正確編碼 query 參數', async () => {
      let capturedQuery = ''

      server.use(
        http.get(`${TMDB_API_BASE}/search/movie`, ({ request }) => {
          const url = new URL(request.url)
          capturedQuery = url.searchParams.get('query') || ''
          return HttpResponse.json(mockMoviesPage1)
        })
      )

      renderHook(() => useMovies('test movie with spaces'), {
        wrapper: SWRWrapper,
      })

      await waitFor(() => {
        expect(capturedQuery).toBe('test movie with spaces')
      })
    })

    it('應該正確設定頁面參數', async () => {
      const capturedPages: string[] = []

      server.use(
        http.get(`${TMDB_API_BASE}/search/movie`, ({ request }) => {
          const url = new URL(request.url)
          const page = url.searchParams.get('page') || ''
          capturedPages.push(page)

          if (page === '1') {
            return HttpResponse.json(mockMoviesPage1)
          }
          return HttpResponse.json(mockMoviesPage2)
        })
      )

      const { result } = renderHook(() => useMovies('test'), {
        wrapper: SWRWrapper,
      })

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false)
      })

      act(() => {
        result.current.loadMore()
      })
      await waitFor(() => {
        expect(capturedPages).toContain('1')
        expect(capturedPages).toContain('2')
      })
    })
  })

  describe('查詢變更', () => {
    it('當查詢改變時應該重新開始', async () => {
      server.use(
        http.get(`${TMDB_API_BASE}/search/movie`, ({ request }) => {
          const url = new URL(request.url)
          const query = url.searchParams.get('query')

          if (query === 'first') {
            return HttpResponse.json(mockMoviesPage1)
          }
          if (query === 'second') {
            return HttpResponse.json(mockMoviesPage2)
          }
          return HttpResponse.json(emptyResponse)
        })
      )

      const { result, rerender } = renderHook(({ query }) => useMovies(query), {
        wrapper: SWRWrapper,
        initialProps: { query: 'first' },
      })

      await waitFor(() => {
        expect(result.current.movies).toHaveLength(2)
      })

      expect(result.current.movies[0].title).toBe('Test Movie 1')

      // 改變查詢
      act(() => {
        rerender({ query: 'second' })
      })

      await waitFor(() => {
        expect(result.current.movies).toHaveLength(1)
      })

      expect(result.current.movies[0].title).toBe('Test Movie 3')
    })
  })
})
