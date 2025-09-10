import useSWR from 'swr'
import type { TmdbMovie } from '../types'

const TMDB_API_BASE = 'https://api.themoviedb.org/3'

const fetcher = async (url: string) => {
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
  const key = query ? `${TMDB_API_BASE}/search/movie?query=${encodeURIComponent(query)}` : null

  const { data, error, isLoading } = useSWR(key, fetcher)

  return {
    movies: (data?.results as TmdbMovie[]) || [],
    isLoading,
    error,
  }
}
