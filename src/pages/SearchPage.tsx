import { useSearchParams } from 'react-router'
import { useCallback, useEffect, useRef } from 'react'
import type { CollectedMovie } from '@/types'
import { useMovies } from '@/hooks/useMovies'
import { useLocalStorage } from '@/hooks/useLocalStorage'
import Loading from '@/components/Loading'
import MovieCard from '@/components/MovieCard'
import ErrorDisplay from '@/components/ErrorDisplay'

export default function SearchPage() {
  const [searchParams] = useSearchParams()
  const query = searchParams.get('query')
  const { movies, isLoading, isLoadingMore, hasMore, loadMore, error } = useMovies(query)
  const { getValue: collectedMovies, setValue } = useLocalStorage<CollectedMovie[]>('movies')

  const observerRef = useRef<HTMLDivElement | null>(null)
  const lastLoadTime = useRef(0)
  const THROTTLE_DELAY = 500
  const isMoviesExist = movies.length > 0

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
    return <Loading />
  }

  if (error) {
    return <ErrorDisplay error={error} />
  }

  return (
    <div className='container mx-auto px-8 md:px-4 py-6'>
      <div className='grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 sm:gap-4 md:gap-6 lg:gap-6 xl:gap-8'>
        {movies.map(movie => (
          <MovieCard
            key={movie.id}
            movie={movie}
            collectedMovies={collectedMovies}
            onCollect={setValue}
          />
        ))}
      </div>

      {!isMoviesExist && !isLoading && (
        <div className='mt-8 mb-4 text-center'>
          <div className='inline-flex items-center space-x-2 text-gray-500 bg-gray-100 px-4 py-2 rounded-full'>
            <span className='w-2 h-2 bg-gray-400 rounded-full'></span>
            <span>沒有找到相關電影</span>
            <span className='w-2 h-2 bg-gray-400 rounded-full'></span>
          </div>
        </div>
      )}

      {hasMore && <div ref={observerRef} />}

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

      {!hasMore && isMoviesExist && !isLoadingMore && (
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
