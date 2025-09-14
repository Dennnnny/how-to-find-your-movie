import type { TmdbMovieDetail } from '@/types'
import { getMoviePoster } from '@/utils'

export interface AdaptedMovieDetail {
  id: number
  title: string
  originalTitle: string
  overview: string
  posterUrl: string
  releaseYear: string
  runtime: number
  genres: string[]
  voteAverage: string
  voteCount: number
  spokenLanguages: string[]
  productionCompanies: string[]
  productionCountries: string[]
  status: string
}

export const adaptMovieDetail = (data: TmdbMovieDetail): AdaptedMovieDetail => {
  return {
    id: data.id,
    title: data.title,
    originalTitle: data.original_title,
    overview: data.overview,
    posterUrl: getMoviePoster(data.poster_path),
    releaseYear: data.release_date.split('-')[0],
    runtime: data.runtime,
    genres: data.genres.map(genre => genre.name),
    voteAverage: data.vote_average.toFixed(1),
    voteCount: data.vote_count,
    spokenLanguages: data.spoken_languages.map(lang => lang.name),
    productionCompanies: data.production_companies.map(company => company.name),
    productionCountries: data.production_countries.map(country => country.name),
    status: data.status,
  }
}
