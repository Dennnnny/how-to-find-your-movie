import useSWRInfinite from 'swr/infinite'
import type { TmdbMovie, TmdbResponse } from '../types'

const TMDB_API_BASE = 'https://api.themoviedb.org/3'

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
    throw new Error('API request failed')
  }
  return response.json()
}

export const useMovies = (query: string | null) => {
  const getKey = (pageIndex: number, previousPageData: TmdbResponse) => {
    if (previousPageData && !previousPageData.results?.length) return null
    if (!query) return null

    return `${TMDB_API_BASE}/search/movie?query=${encodeURIComponent(query)}&page=${pageIndex + 1}`
  }

  const { data, error, isLoading, size, setSize, isValidating } = useSWRInfinite(getKey, fetcher, {
    revalidateFirstPage: false,
  })

  const movies: TmdbMovie[] = data ? data.flatMap(page => page.results ?? []) : []
  const hasMore = data ? data[data.length - 1]?.total_pages > size : false
  const isLoadingMore = isValidating && !!data && data.length === size

  return {
    movies,
    isLoading,
    error,
    hasMore,
    loadMore: () => setSize(_size => _size + 1),
    isLoadingMore,
  }
}
