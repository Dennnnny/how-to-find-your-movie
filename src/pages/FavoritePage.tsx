import { useNavigate } from 'react-router'
import { useLocalStorage } from '../hooks/useLocalStorage'

const mockFavoriteMovies = [
  { id: '123', title: '測試電影' },
  { id: '321', title: '測試電影2' },
  { id: '3245', title: '測試電影3' },
  { id: '653', title: '測試電影4' },
  { id: '125', title: '測試電影5' },
  { id: '6534', title: '測試電影6' },
]

export default function FavoritePage() {
  const navigate = useNavigate()
  const { getValue: favoriteMovies } = useLocalStorage<{ id: string; title: string }[]>(
    'movies',
    mockFavoriteMovies
  )

  return (
    <>
      <ul>
        {favoriteMovies.map(movie => {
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
