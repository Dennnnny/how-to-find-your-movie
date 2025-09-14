import { z } from 'zod'

export type TmdbMovie = {
  adult: boolean
  backdrop_path: string | null
  genre_ids: number[]
  id: number
  original_language: string
  original_title: string
  overview: string
  popularity: number
  poster_path: string | null
  release_date: string
  title: string
  video: boolean
  vote_average: number
  vote_count: number
}

export type TmdbResponse = {
  page: number
  results: TmdbMovie[]
  total_pages: number
  total_results: number
}

// movie detail tpyes

const GenreSchema = z.object({
  id: z.number().default(0),
  name: z.string().default('未知分類'),
})

const ProductionCompanySchema = z.object({
  id: z.number().default(0),
  name: z.string().default('未知公司'),
  logo_path: z.string().nullable().default(null),
  origin_country: z.string().default('未知國家'),
})

const ProductionCountrySchema = z.object({
  iso_3166_1: z.string().default('未知'),
  name: z.string().default('未知國家'),
})

const SpokenLanguageSchema = z.object({
  english_name: z.string().default('未知'),
  iso_639_1: z.string().default('未知'),
  name: z.string().default('未知語言'),
})

// 定義主要的 TmdbMovieDetail schema
export const TmdbMovieDetailSchema = z.object({
  adult: z.boolean().default(false),
  backdrop_path: z.string().nullable().default(null),
  belongs_to_collection: z.string().nullable().default(null),
  budget: z.number().default(0),
  genres: z.array(GenreSchema).default([]),
  homepage: z.string().nullable().default(null),
  id: z.number().default(0),
  imdb_id: z.string().nullable().default(null),
  original_language: z.string().default('未知語言'),
  original_title: z.string().default('無標題'),
  overview: z.string().default('無簡介'),
  popularity: z.number().default(0),
  poster_path: z.string().nullable().default(null),
  production_companies: z.array(ProductionCompanySchema).default([]),
  production_countries: z.array(ProductionCountrySchema).default([]),
  release_date: z.string().default('未知日期'),
  revenue: z.number().default(0),
  runtime: z.number().default(0),
  spoken_languages: z.array(SpokenLanguageSchema).default([]),
  status: z.string().default('未知狀態'),
  tagline: z.string().nullable().default(null),
  title: z.string().default('無標題'),
  video: z.boolean().default(false),
  vote_average: z.number().default(0),
  vote_count: z.number().default(0),
})

export type TmdbMovieDetail = z.infer<typeof TmdbMovieDetailSchema>

// localstorage collected-movie types

export type CollectedMovie = {
  id: string
  title: string
  thumbnail: string
}

//

export type Particle = {
  x: number
  y: number
  w: number
  h: number
  color: string
  angle: number
  speed: number
  rotation: number
  rotationSpeed: number
  alpha: number
}
