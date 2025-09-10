import useSWR from 'swr'
import type { TmdbMovieDetail } from '../types'
import { TMDB_API_BASE } from '../utils'

const fetcher = async (url: string): Promise<TmdbMovieDetail> => {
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

export const useMovieDetail = (movieId?: string) => {
  const url = `${TMDB_API_BASE}/movie/${movieId}`
  const { data, error, isLoading } = useSWR<TmdbMovieDetail, Error>(movieId ? url : null, fetcher)

  return {
    movieDetail: data,
    isLoading,
    error,
  }
}
