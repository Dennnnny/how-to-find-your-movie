import { useLocalStorage } from '@/hooks/useLocalStorage'
import { useMovieDetail } from '@/hooks/useMovieDetail'
import type { FavoriteMovie } from '@/types'
import { TMDB_IMG_URL_BASE } from '@/utils'
import { useNavigate, useParams } from 'react-router'

export default function DetailPage() {
  const { movieId } = useParams()
  const { movieDetail, isLoading, error } = useMovieDetail(movieId)
  const navigate = useNavigate()
  const { getValue: favoriteMovies, setValue } = useLocalStorage<FavoriteMovie[]>('movies')

  const isCollected = favoriteMovies?.some(movie => movie.id === `${movieDetail?.id}`)

  const handleFavorite = () => {
    const prevMovies = favoriteMovies ?? []
    const isAlreadyFavorited = prevMovies.some(movie => movie.id === `${movieDetail?.id}`)
    if (!isAlreadyFavorited) {
      setValue([
        ...prevMovies,
        {
          id: `${movieDetail?.id}`,
          title: movieDetail?.title || '標題缺失',
          thumbnail: movieDetail?.poster_path
            ? `${TMDB_IMG_URL_BASE}${movieDetail?.poster_path}`
            : 'https://picsum.photos/id/1035/200/300',
        },
      ])
    }
  }

  const handleRemoveFavorite = () => {
    const deletedMovie = favoriteMovies?.filter(prev => prev.id !== `${movieDetail?.id}`) ?? []
    setValue(deletedMovie)
  }

  if (isLoading) {
    return (
      <div className='h-full flex items-center justify-center' data-testid='loading'>
        <div className='flex flex-col items-center space-y-6'>
          <div className='relative'>
            <div className='w-16 h-16 border-4 border-gray-600 border-t-blue-500 rounded-full animate-spin'></div>
            <div className='absolute inset-0 w-16 h-16 border-4 border-transparent border-b-purple-500 rounded-full animate-spin animate-reverse'></div>
          </div>

          <div className='text-center space-y-2'>
            <h2 className='text-xl font-semibold text-white'>載入中...</h2>
            <p className='text-gray-400 text-sm'>正在為您準備精彩內容</p>
          </div>
        </div>
      </div>
    )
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
          className='mb-6 flex items-center text-blue-400 hover:text-blue-300'
        >
          <svg
            className='w-5 h-5 mr-2'
            fill='none'
            stroke='currentColor'
            viewBox='0 0 24 24'
            xmlns='http://www.w3.org/2000/svg'
          >
            <path
              strokeLinecap='round'
              strokeLinejoin='round'
              strokeWidth={2}
              d='M15 19l-7-7 7-7'
            />
          </svg>
          返回
        </button>

        <div className='flex flex-col md:flex-row gap-8'>
          <div className='flex-shrink-0'>
            <img
              data-testid='movie-image'
              src={
                movieDetail.poster_path
                  ? `${TMDB_IMG_URL_BASE}${movieDetail.poster_path}`
                  : 'https://picsum.photos/id/1025/300/450'
              }
              alt={movieDetail.title}
              className='w-full max-w-[300px] rounded-lg shadow-lg'
            />
          </div>

          {/* Movie Details */}
          <div className='flex-1 text-gray-700 dark:text-gray-400'>
            <h1 data-testid='movie-title' className='text-3xl md:text-4xl font-bold mb-4'>
              {movieDetail.title}
              {movieDetail.original_title !== movieDetail.title && (
                <span className='text-xl  block mt-1'>{movieDetail.original_title}</span>
              )}
            </h1>

            <div className='flex flex-wrap gap-4 mb-6 '>
              {movieDetail.release_date && (
                <>
                  <span>{movieDetail.release_date.split('-')[0]}</span>
                  <span>•</span>
                </>
              )}
              {movieDetail.runtime && (
                <>
                  <span>{movieDetail.runtime} 分鐘</span>
                  <span>•</span>
                </>
              )}
              {movieDetail.genres?.length > 0 && (
                <>
                  <span>{movieDetail.genres.map(genre => genre.name).join(', ')}</span>
                  <span>•</span>
                </>
              )}
              <span>
                評分: {movieDetail.vote_average?.toFixed(1)} ({movieDetail.vote_count} 票)
              </span>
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
              disabled={isCollected}
            >
              {isCollected ? '已收藏' : '加入收藏'}
            </button>
            {isCollected && (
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
          <h2 className='text-2xl font-semibold mb-4 text-gray-900 dark:text-gray-400'>更多資訊</h2>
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
