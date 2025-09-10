import { renderHook, waitFor } from '@testing-library/react'
import { useMovieDetail } from '@/hooks/useMovieDetail'
import { expectedResult, server } from '@/__mock__/server'
import { http, HttpResponse } from 'msw'

describe('useMovieDetail', () => {
  // 測試 1: 當 movieId 未提供時
  it('should return null when movieId is not provided', () => {
    const { result } = renderHook(() => useMovieDetail())

    expect(result.current.movieDetail).toBeUndefined()
    expect(result.current.isLoading).toBe(false)
    expect(result.current.error).toBeUndefined()
  })

  // 測試 2: 當 API 請求成功時
  it('should fetch movie details successfully using MSW', async () => {
    const params = { movieId: '1' }
    const { result } = renderHook(() => useMovieDetail(params.movieId))

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false)
      expect(result.current.error).toBeUndefined()
      expect(result.current.movieDetail).toEqual(expectedResult(params))
    })
  })

  // 測試 3: 當 API 請求失敗時
  it('should handle API error using MSW', async () => {
    const params = { movieId: '2' }
    server.use(
      http.get(`https://api.themoviedb.org/3/movie/${params.movieId}`, () => {
        return HttpResponse.json({ message: 'Server error' }, { status: 500 })
      })
    )

    const { result } = renderHook(() => useMovieDetail(params.movieId))

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false)
      expect(result.current.movieDetail).toBeUndefined()
      expect(result.current.error).toEqual(new Error('API request failed'))
    })
  })

  // 測試 4: 當資料正在載入時
  it('should set isLoading to true while fetching', async () => {
    // 模擬延遲回應以測試載入狀態
    const params = { movieId: '3' }
    server.use(
      http.get(`https://api.themoviedb.org/3/movie/${params.movieId}`, async () => {
        await new Promise(resolve => setTimeout(resolve, 100))
        return HttpResponse.json(expectedResult(params))
      })
    )

    const { result } = renderHook(() => useMovieDetail(params.movieId))

    expect(result.current.isLoading).toBe(true)
    expect(result.current.movieDetail).toBeUndefined()
    expect(result.current.error).toBeUndefined()

    // 等待資料載入完成
    await waitFor(() => {
      expect(result.current.isLoading).toBe(false)
      expect(result.current.movieDetail).toEqual(expectedResult(params))
    })
  })
})
