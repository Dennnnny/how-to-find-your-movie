import { useNavigate, useSearchParams } from 'react-router'
import { useCallback, useEffect, useRef } from 'react'
import type { FavoriteMovie, TmdbMovie } from '@/types'
import { useMovies } from '@/hooks/useMovies'
import { useLocalStorage } from '@/hooks/useLocalStorage'
import { TMDB_IMG_URL_BASE } from '@/utils'

export default function SearchPage() {
  const [searchParams] = useSearchParams()
  const query = searchParams.get('query')
  const { movies, isLoading, isLoadingMore, hasMore, loadMore, error } = useMovies(query)
  const { getValue: favoriteMovies, setValue } = useLocalStorage<FavoriteMovie[]>('movies')

  const observerRef = useRef<HTMLDivElement | null>(null)
  const lastLoadTime = useRef(0)
  const THROTTLE_DELAY = 500

  const throttledLoadMore = useCallback(() => {
    const now = Date.now()
    if (now - lastLoadTime.current < THROTTLE_DELAY) {
      return
    }
    if (!hasMore || isLoadingMore || isLoading) {
      return
    }
    lastLoadTime.current = now
    loadMore()
  }, [hasMore, isLoadingMore, isLoading, loadMore])

  useEffect(() => {
    const element = observerRef.current
    if (!element) return

    const observer = new IntersectionObserver(
      entries => {
        if (entries[0].isIntersecting) {
          throttledLoadMore()
        }
      },
      { threshold: 0.1 }
    )

    observer.observe(element)

    return () => {
      observer.disconnect()
    }
  }, [hasMore, isLoadingMore, isLoading, throttledLoadMore])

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

  if (error) {
    return <>{error.message}</>
  }

  return (
    <div className='container mx-auto px-8 md:px-4 py-6'>
      <div className='grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 sm:gap-4 md:gap-6 lg:gap-6 xl:gap-8'>
        {movies.map(movie => (
          <MovieCard
            key={movie.id}
            movie={movie}
            favoriteMovies={favoriteMovies}
            onCollect={setValue}
          />
        ))}
      </div>

      {movies.length === 0 && !isLoading && (
        <div className='mt-8 mb-4 text-center'>
          <div className='inline-flex items-center space-x-2 text-gray-500 bg-gray-100 px-4 py-2 rounded-full'>
            <span className='w-2 h-2 bg-gray-400 rounded-full'></span>
            <span>沒有找到相關電影</span>
            <span className='w-2 h-2 bg-gray-400 rounded-full'></span>
          </div>
        </div>
      )}

      {hasMore && <div ref={observerRef} className='h-4' />}

      {isLoadingMore && (
        <div className='mt-8 mb-4 text-center'>
          <div className='flex flex-col items-center space-y-3'>
            <div className='relative'>
              <div className='w-16 h-16 border-4 border-gray-600 border-t-blue-500 rounded-full animate-spin'></div>
              <div className='absolute inset-0 w-16 h-16 border-4 border-transparent border-b-purple-500 rounded-full animate-spin animate-reverse'></div>
            </div>
            <span className='text-gray-400 text-lg'>載入更多中...</span>
          </div>
        </div>
      )}

      {!hasMore && movies.length > 0 && !isLoadingMore && (
        <div className='mt-8 mb-4 text-center'>
          <div className='inline-flex items-center space-x-2 text-gray-500 bg-gray-100 px-4 py-2 rounded-full'>
            <span className='w-2 h-2 bg-gray-400 rounded-full'></span>
            <span>已經到底了</span>
            <span className='w-2 h-2 bg-gray-400 rounded-full'></span>
          </div>
        </div>
      )}
    </div>
  )
}

const MovieCard = ({
  movie,
  favoriteMovies,
  onCollect,
}: {
  movie: TmdbMovie
  favoriteMovies?: FavoriteMovie[]
  onCollect: (
    value: FavoriteMovie[] | ((val: FavoriteMovie[] | undefined) => FavoriteMovie[])
  ) => void
}) => {
  const navigate = useNavigate()
  const poster = movie.poster_path
    ? `${TMDB_IMG_URL_BASE}${movie.poster_path}`
    : movie.backdrop_path
      ? `${TMDB_IMG_URL_BASE}${movie.backdrop_path}`
      : 'https://picsum.photos/id/1035/200/300'

  const isCollected = favoriteMovies?.some(_movie => _movie.id === `${movie.id}`)

  return (
    <div
      className='group relative w-full bg-gray-900 rounded-xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300 hover:-translate-y-1 cursor-pointer border border-gray-700/50'
      onClick={() => {
        navigate(`/movie/${movie.id}`)
      }}
    >
      <div className='relative aspect-[2/3] overflow-hidden'>
        <img
          src={poster}
          alt={`${movie.title} poster`}
          className='w-full h-full object-cover group-hover:scale-105 transition-transform duration-300'
        />

        <button
          data-testid='collect-movie'
          className={`absolute top-3 right-3 p-3 md:p-2 rounded-full backdrop-blur-md transition-all duration-200 z-10 ${
            isCollected
              ? 'bg-red-500/80 text-white hover:bg-red-600/90'
              : 'bg-black/40 text-white hover:bg-black/60'
          }`}
          onClick={e => {
            e.stopPropagation()
            if (isCollected) {
              const deletedMovie = favoriteMovies?.filter(prev => prev.id !== `${movie.id}`) ?? []
              onCollect(deletedMovie)
            } else {
              const prevMovie = favoriteMovies ?? []
              onCollect([
                ...prevMovie,
                { id: `${movie.id}`, title: movie.title, thumbnail: poster },
              ])
            }
          }}
        >
          <svg
            className='w-5 h-5'
            fill={isCollected ? 'currentColor' : 'none'}
            stroke='currentColor'
            viewBox='0 0 24 24'
          >
            <path
              strokeLinecap='round'
              strokeLinejoin='round'
              strokeWidth={2}
              d='M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z'
            />
          </svg>
        </button>

        {movie.vote_average > 0 && (
          <div className='absolute top-5 md:top-4 left-3 px-2 py-1 bg-yellow-500/40 rounded-md backdrop-blur-xs'>
            <span className='text-black text-sm font-semibold flex items-center gap-1'>
              ★ {movie.vote_average.toFixed(1)}
            </span>
          </div>
        )}

        <div className='absolute inset-x-0 bottom-0 h-60 md:h-30 bg-gradient-to-t from-white to-transparent' />
      </div>

      <div className='absolute bottom-0 p-4 py-8 md:py-4 space-y-3 w-full backdrop-blur-xs md:backdrop-blur-none md:group-hover:backdrop-blur-xs transition-all duration-200'>
        <div className='w-full '>
          <h3 className='truncate text-gray-700 text-4xl sm:text-3xl md:text-lg font-bold leading-tight line-clamp-2 group-hover:text-blue-600 transition-colors duration-200 '>
            {movie.title}
          </h3>
          <div className='flex items-center justify-between text-md md:text-sm text-gray-500 '>
            {movie.release_date ? new Date(movie.release_date).toLocaleDateString() : 'TBD'}
          </div>
        </div>
      </div>

      <div className='absolute inset-0 bg-blue-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none' />
    </div>
  )
}
