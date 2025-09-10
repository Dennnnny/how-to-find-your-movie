import { useNavigate } from 'react-router'
import { useLocalStorage } from '../hooks/useLocalStorage'
import type { FavoriteMovie } from '../types'

export default function FavoritePage() {
  const navigate = useNavigate()
  const { getValue: favoriteMovies } = useLocalStorage<FavoriteMovie[]>('movies')

  return (
    <>
      <ul>
        {favoriteMovies?.map(movie => {
          return (
            <li key={movie.id} onClick={() => navigate(`/movie/${movie.id}`)}>
              {movie.title}
            </li>
          )
        })}
      </ul>
    </>
  )
}
