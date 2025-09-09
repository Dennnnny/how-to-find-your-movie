import { Route, Routes } from 'react-router'
import HomePage from './pages/HomePage'
import Layout from './components/Layout'

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path='/' element={<HomePage />} />
      </Route>
    </Routes>
  )
}
