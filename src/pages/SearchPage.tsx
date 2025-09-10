import { useNavigate, useSearchParams } from 'react-router'
import { useMovies } from '../hooks/useMovies'
import { useCallback, useEffect, useRef } from 'react'

export default function SearchPage() {
  const [searchParams] = useSearchParams()
  const query = searchParams.get('query')
  const { movies, isLoading, isLoadingMore, hasMore, loadMore, error } = useMovies(query)
  const navigate = useNavigate()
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

  if (error) {
    return <>{error.message}</>
  }

  return (
    <div className='p-4'>
      <h1 className='text-2xl mb-4'>Search results for: {query}</h1>
      <div className='flex flex-wrap gap-4'>
        {movies.map(movie => (
          <div
            key={movie.id}
            className='border w-50 h-50 p-2'
            onClick={() => {
              navigate(`/movie/${movie.id}`)
            }}
          >
            {movie.original_title}
          </div>
        ))}
      </div>
      {movies.length === 0 && !isLoading && (
        <div className='mt-4 text-center text-gray-500'>No results found</div>
      )}
      {hasMore && <div ref={observerRef} className='h-10' />}
      {isLoadingMore && (
        <div className='mt-4 text-center text-gray-500 text-4xl'>Loading more...</div>
      )}
      {!hasMore && movies.length > 0 && !isLoadingMore && (
        <div className='mt-4 text-center text-gray-500'>No more results to load</div>
      )}
    </div>
  )
}
