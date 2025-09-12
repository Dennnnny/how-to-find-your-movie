import { Route, Routes } from 'react-router'
import HomePage from './pages/HomePage'
import Layout from './components/Layout'
import SearchPage from './pages/SearchPage'
import DetailPage from './pages/DetailPage'
import FavoritePage from './pages/FavoritePage'
import NotFound from './pages/NotFound'
import LotteryPage from './pages/LotteryPage'

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path='/' element={<HomePage />} />
        <Route path='/search' element={<SearchPage />} />
        <Route path='/movie/:movieId' element={<DetailPage />} />
        <Route path='/favorite' element={<FavoritePage />} />
        <Route path='/lottery' element={<LotteryPage />} />
        <Route path='*' element={<NotFound />} />
      </Route>
    </Routes>
  )
}
