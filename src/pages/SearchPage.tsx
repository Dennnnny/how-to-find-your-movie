import { useSearchParams } from 'react-router'
import { useMovies } from '../hooks/useMovies'

export default function SearchPage() {
  const [searchParams] = useSearchParams()
  const query = searchParams.get('query')
  const { movies, isLoading, isLoadingMore, hasMore, loadMore, error } = useMovies(query)
  if (isLoading) {
    return <>loading</>
  }

  if (error) {
    return <>{error}</>
  }

  return (
    <div className='p-4'>
      <h1 className='text-2xl mb-4'>Search results for: {query}</h1>
      <div className='flex flex-wrap gap-4'>
        {movies.map(movie => (
          <div key={movie.id} className='border w-50 h-50 p-2'>
            {movie.original_title}
          </div>
        ))}
      </div>
      {hasMore && (
        <div className='mt-4 text-center'>
          <button
            onClick={loadMore}
            disabled={isLoadingMore}
            className='px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 disabled:bg-gray-400'
          >
            {isLoadingMore ? 'Loading...' : 'Load More'}
          </button>
        </div>
      )}
      {!hasMore && movies.length > 0 && !isLoading && (
        <div className='mt-4 text-center text-gray-500'>No more results to load</div>
      )}
      {movies.length === 0 && !isLoading && (
        <div className='mt-4 text-center text-gray-500'>No results found</div>
      )}
    </div>
  )
}
