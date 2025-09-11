import { useLocalStorage } from '@/hooks/useLocalStorage'
import { useMovieDetail } from '@/hooks/useMovieDetail'
import type { FavoriteMovie } from '@/types'
import { TMDB_IMG_URL_BASE } from '@/utils'
import { useNavigate, useParams } from 'react-router'

export default function DetailPage() {
  const { movieId } = useParams()
  const { movieDetail, isLoading, error } = useMovieDetail(movieId)
  const navigate = useNavigate()
  const { getValue, setValue } = useLocalStorage<FavoriteMovie[]>('movies')

  if (isLoading) {
    return <div data-testid='loading'>loading</div>
  }

  if (error) {
    return <div data-testid='error'>{error.message}</div>
  }

  return (
    <section>
      <button data-testid='back-button' onClick={() => navigate(-1)}>
        Back
      </button>
      <h1 data-testid='movie-title' className='text-2xl'>
        {movieDetail?.title}
      </h1>
      <img
        data-testid='movie-image'
        alt={movieDetail?.imdb_id ?? ''}
        src={`${TMDB_IMG_URL_BASE}${movieDetail?.backdrop_path}`}
      />
      <button
        data-testid='favorite-button'
        className='border-1 p-1'
        onClick={() => {
          const prevMovies = getValue ?? []
          setValue([
            ...prevMovies,
            { id: `${movieDetail?.id}`, title: movieDetail?.title ?? '標題缺失' },
          ])
        }}
      >
        收藏
      </button>
    </section>
  )
}
