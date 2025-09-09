import { Outlet, Route, Routes } from 'react-router'

export default function App() {
  return (
    <Routes>
      <Route
        element={
          <>
            layout <Outlet />
          </>
        }
      >
        <Route path='/' element={<>index page??</>} />
      </Route>
    </Routes>
  )
}
