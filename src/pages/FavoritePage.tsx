import { useNavigate } from 'react-router'
import { useLocalStorage } from '../hooks/useLocalStorage'
import type { FavoriteMovie } from '../types'

export default function FavoritePage() {
  const navigate = useNavigate()
  const { getValue: favoriteMovies, setValue } = useLocalStorage<FavoriteMovie[]>('movies')

  return (
    <>
      {favoriteMovies?.length === 0 ? (
        <>
          <p>還沒有收藏任何電影</p>
          <span className='border-1 p-1' onClick={() => navigate('/')}>
            馬上去找找
          </span>
        </>
      ) : (
        <ul>
          {favoriteMovies?.map(movie => {
            return (
              <li
                key={movie.id}
                className='flex gap-2 items-center p-2'
                onClick={() => navigate(`/movie/${movie.id}`)}
              >
                <p>{movie.title}</p>
                <span
                  className='border-1 p-1'
                  onClick={e => {
                    e.stopPropagation()
                    const deletedMovie = favoriteMovies.filter(prev => prev.id !== movie.id)
                    setValue(deletedMovie)
                  }}
                >
                  刪除
                </span>
              </li>
            )
          })}
        </ul>
      )}
    </>
  )
}
