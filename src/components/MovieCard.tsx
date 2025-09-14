import type { CollectedMovie, TmdbMovie } from '@/types'
import { getMoviePoster } from '@/utils'
import { useNavigate } from 'react-router'

export default function MovieCard({
  movie,
  collectedMovies,
  onCollect,
}: {
  movie: TmdbMovie
  collectedMovies?: CollectedMovie[]
  onCollect: (
    value: CollectedMovie[] | ((val: CollectedMovie[] | undefined) => CollectedMovie[])
  ) => void
}) {
  const navigate = useNavigate()
  const poster = getMoviePoster(movie.poster_path)

  const isCollected = collectedMovies?.some(_movie => _movie.id === `${movie.id}`)
  const showVotedRating = movie.vote_average > 0

  return (
    <div
      className='group relative w-full dark:bg-gray-900 rounded-xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300 hover:-translate-y-1 cursor-pointer border border-gray-700/50'
      onClick={() => {
        navigate(`/movie/${movie.id}`)
      }}
    >
      <div className='relative aspect-[2/3] overflow-hidden'>
        <img
          loading='lazy'
          src={poster}
          alt={`${movie.title} poster`}
          className='w-full h-full object-cover group-hover:scale-105 transition-transform duration-300'
        />

        <button
          aria-label='Collect Movie'
          data-testid='collect-movie'
          className={`cursor-pointer absolute top-3 right-3 p-3 md:p-2 rounded-full backdrop-blur-md transition-all duration-200 z-10 text-white ${
            isCollected ? 'bg-red-500/80 hover:bg-red-600/90' : 'bg-black/40 hover:bg-black/60'
          }`}
          onClick={e => {
            e.stopPropagation()
            if (isCollected) {
              const deletedMovie = collectedMovies?.filter(prev => prev.id !== `${movie.id}`) ?? []
              onCollect(deletedMovie)
            } else {
              const prevMovie = collectedMovies ?? []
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

        {showVotedRating && (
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
