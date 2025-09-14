import type { TmdbResponse } from '@/types'
import { TMDB_API_BASE } from '@/utils'
import useSWRInfinite from 'swr/infinite'

const fetcher = async (url: string): Promise<TmdbResponse> => {
  const options = {
    method: 'GET',
    headers: {
      accept: 'application/json',
      Authorization: `Bearer ${import.meta.env.VITE_TMDB_API_ACCESS_TOKEN}`,
    },
  }
  const response = await fetch(url, options)
  if (!response.ok) {
    console.error(`狀態 = ${response.status}, 錯誤訊息 = ${response.statusText}`)
    throw new Error(`電影資料庫 API 出現錯誤`)
  }
  return response.json()
}

export const useMovies = (query: string | null) => {
  const getKey = (pageIndex: number, previousPageData: TmdbResponse) => {
    if (previousPageData && !previousPageData.results?.length) return null
    if (!query) return null

    return `${TMDB_API_BASE}/search/movie?query=${encodeURIComponent(query)}&page=${pageIndex + 1}`
  }

  const { data, error, isLoading, size, setSize, isValidating } = useSWRInfinite<
    TmdbResponse,
    Error
  >(getKey, fetcher, {
    revalidateFirstPage: false,
  })

  const movies = data ? data.flatMap(page => page.results ?? []) : []
  const hasMore = data ? data[data.length - 1]?.total_pages > size : false
  const isLoadingMore = isValidating

  return {
    movies,
    isLoading,
    error,
    hasMore,
    loadMore: () => setSize(size + 1),
    isLoadingMore,
  }
}
