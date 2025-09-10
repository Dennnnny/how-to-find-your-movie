import { useNavigate, useParams } from 'react-router'
import { useMovieDetail } from '../hooks/useMovieDetail'
import { TMDB_IMG_URL_BASE } from '../utils'

export default function DetailPage() {
  const { movieId } = useParams()
  const { movieDetail, isLoading, error } = useMovieDetail(movieId)
  const navigate = useNavigate()
  if (isLoading) {
    return <>loading</>
  }

  if (error) {
    return <>{error.message}</>
  }
  return (
    <section>
      <button onClick={() => navigate(-1)}>Back</button>
      <h1 className='text-2xl'>{movieDetail?.title}</h1>
      <img
        alt={movieDetail?.imdb_id ?? ''}
        src={`${TMDB_IMG_URL_BASE}${movieDetail?.backdrop_path}`}
      />
    </section>
  )
}
