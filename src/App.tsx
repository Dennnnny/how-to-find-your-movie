import { Route, Routes } from 'react-router'
import HomePage from './pages/HomePage'
import Layout from './components/Layout'
import SearchPage from './pages/SearchPage'

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path='/' element={<HomePage />} />
        <Route path='/search' element={<SearchPage />} />
      </Route>
    </Routes>
  )
}
