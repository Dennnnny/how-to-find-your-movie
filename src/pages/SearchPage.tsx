import { useSearchParams } from 'react-router'
import { useMovies } from '../hooks/useMovies'

export default function SearchPage() {
  const [searchParams] = useSearchParams()
  const query = searchParams.get('query')
  const { movies, isLoading } = useMovies(query)

  if (isLoading) {
    return <>loading</>
  }

  return (
    <>
      search page : {query}
      <div className='flex flex-wrap gap-4'>
        {movies.map(movie => (
          <div className='border w-50 h-50'>{movie.original_title}</div>
        ))}
      </div>
    </>
  )
}
