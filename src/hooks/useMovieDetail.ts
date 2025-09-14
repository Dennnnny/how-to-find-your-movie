import { TmdbMovieDetailSchema } from '@/types'
import { TMDB_API_BASE } from '@/utils'
import { adaptMovieDetail, type AdaptedMovieDetail } from '@/utils/adapter'
import useSWR from 'swr'

const fetcher = async (url: string): Promise<AdaptedMovieDetail> => {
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
  const rawData = await response.json()
  const result = TmdbMovieDetailSchema.safeParse(rawData)
  if (result.success) {
    return adaptMovieDetail(result.data)
  } else {
    console.warn('資料格式錯誤，部分欄位將使用預設值', result.error.message)

    const regex = /"path":\s*\[\s*"([^"]+)"\s*\]/g
    const matches = [...result.error.message.matchAll(regex)]
    const wrongKey = matches.map(match => match[1])
    const removedWrongData = Object.fromEntries(
      Object.entries(rawData).filter(([key]) => !wrongKey.includes(key))
    )

    const defaultData = TmdbMovieDetailSchema.parse({})
    const partialData = { ...defaultData, ...removedWrongData }

    const validatedData = TmdbMovieDetailSchema.parse(partialData)
    return adaptMovieDetail(validatedData)
  }
}

export const useMovieDetail = (movieId?: string) => {
  const url = `${TMDB_API_BASE}/movie/${movieId}`
  const { data, error, isLoading } = useSWR<AdaptedMovieDetail, Error>(
    movieId ? url : null,
    fetcher
  )

  return {
    movieDetail: data,
    isLoading,
    error,
  }
}
