import Loading from '@/components/Loading'
import { useLocalStorage } from '@/hooks/useLocalStorage'
import { useMovieDetail } from '@/hooks/useMovieDetail'
import type { CollectedMovie } from '@/types'
import { getMoviePoster } from '@/utils'
import { useNavigate, useParams } from 'react-router'

export default function DetailPage() {
  const { movieId } = useParams()
  const { movieDetail, isLoading, error } = useMovieDetail(movieId)
  const navigate = useNavigate()
  const { getValue: collectedMovies, setValue } = useLocalStorage<CollectedMovie[]>('movies')

  const isMovieCollected = collectedMovies?.some(movie => movie.id === `${movieDetail?.id}`)

  const handleFavorite = () => {
    const prevMovies = collectedMovies ?? []
    const isAlreadyFavorited = prevMovies.some(movie => movie.id === `${movieDetail?.id}`)
    if (!isAlreadyFavorited) {
      setValue([
        ...prevMovies,
        {
          id: `${movieDetail?.id}`,
          title: movieDetail?.title || '標題缺失',
          thumbnail: getMoviePoster(movieDetail?.poster_path),
        },
      ])
    }
  }

  const handleRemoveFavorite = () => {
    const deletedMovie = collectedMovies?.filter(prev => prev.id !== `${movieDetail?.id}`) ?? []
    setValue(deletedMovie)
  }

  if (isLoading) {
    return <Loading />
  }

  if (error || !movieDetail) {
    return (
      <div
        className='h-full flex items-center justify-center bg-gray-900 text-white'
        data-testid='error'
      >
        <div className='text-center'>
          <h2 className='text-2xl font-bold mb-4'>錯誤</h2>
          <p className='text-gray-400'>{error?.message || '無法載入電影資訊'}</p>
          <button
            className='mt-6 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700'
            onClick={() => navigate(-1)}
          >
            返回
          </button>
        </div>
      </div>
    )
  }

  return (
    <section className='h-full text-white py-8'>
      <div className='container mx-auto px-4'>
        {/* Back Button */}
        <button
          data-testid='back-button'
          onClick={() => navigate(-1)}
          className='mb-6 flex items-center text-blue-400 hover:text-blue-300 cursor-pointer'
        >
          &larr; 返回
        </button>

        <div className='flex flex-col md:flex-row gap-8'>
          <div className='flex-shrink-0'>
            <img
              data-testid='movie-image'
              src={getMoviePoster(movieDetail.poster_path)}
              alt={movieDetail.title}
              className='w-full max-w-[300px] rounded-lg shadow-lg'
            />
          </div>

          {/* Movie Details */}
          <div className='flex-1 text-gray-700 dark:text-gray-400 gap-8'>
            <h1 data-testid='movie-title' className='text-3xl md:text-4xl font-bold mb-4'>
              {movieDetail.title}
              {movieDetail.original_title !== movieDetail.title && (
                <span className='text-xl  block mt-1'>{movieDetail.original_title}</span>
              )}
            </h1>

            <div className='grid grid-cols-1 md:grid-cols-2 gap-4 text-gray-700 dark:text-gray-400 mb-4'>
              <div>
                <p data-testid='release'>
                  <span className='font-semibold '>發行日期: </span>
                  {movieDetail.release_date?.split('-')[0] || '-'}
                </p>
                <p data-testid='runtime'>
                  <span className='font-semibold '>影片時長: </span>
                  {movieDetail.runtime} 分鐘
                </p>
              </div>
              <div>
                <p data-testid='genres'>
                  <span className='font-semibold '>影片分類: </span>
                  {movieDetail.genres?.map(genre => genre.name).join(', ') || '無'}
                </p>
                <p data-testid='votes'>
                  <span className='font-semibold '>評分票數: </span>
                  {movieDetail.vote_average?.toFixed(1)} ({movieDetail.vote_count} 票)
                </p>
              </div>
            </div>

            <div>
              <p className='text-lg font-semibold w-fit border-b-2 mb-1 text-gray-800 dark:text-gray-400'>
                內容簡介
              </p>
              <p className='dark:text-gray-200 mb-6'>{movieDetail.overview || '無簡介'}</p>
            </div>

            <button
              data-testid='favorite-button'
              onClick={handleFavorite}
              className='px-4 py-2 dark:bg-gray-500 border dark:border-none hover:bg-gray-200 text-black font-semibold rounded-lg hover:dark:bg-gray-400 transition cursor-pointer'
              disabled={isMovieCollected}
            >
              {isMovieCollected ? '已收藏' : '加入收藏'}
            </button>
            {isMovieCollected && (
              <button
                data-testid='remove-favorite-button'
                onClick={handleRemoveFavorite}
                className='ml-4 px-4 py-2 dark:bg-gray-500 border dark:border-none hover:bg-gray-200 text-black font-semibold rounded-lg hover:dark:bg-gray-400 transition cursor-pointer'
              >
                移除收藏
              </button>
            )}
          </div>
        </div>

        <div className='mt-8'>
          <h2 className='text-lg font-semibold mb-4 border-b-2 w-fit text-gray-900 dark:text-gray-400'>
            更多資訊
          </h2>
          <div className='grid grid-cols-1 md:grid-cols-2 gap-4 text-gray-700 dark:text-gray-400'>
            <div>
              <p className=''>
                <span className='font-semibold '>語言: </span>
                {movieDetail.spoken_languages?.map(lang => lang.name).join(', ') || '無'}
              </p>
              <p className=''>
                <span className='font-semibold '>狀態: </span>
                {movieDetail.status}
              </p>
            </div>
            <div>
              <p className=''>
                <span className='font-semibold '>製作公司: </span>
                {movieDetail.production_companies?.map(company => company.name).join(', ') || '無'}
              </p>
              <p className=''>
                <span className='font-semibold '>製作國家: </span>
                {movieDetail.production_countries?.map(country => country.name).join(', ') || '無'}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
