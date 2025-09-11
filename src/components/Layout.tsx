import { Link, Outlet } from 'react-router'

export default function Layout() {
  return (
    <div className='grid min-h-screen grid-rows-[auto_1fr_auto]'>
      <header className='flex p-4 border border-red-500 justify-between'>
        <Link to='/'>Logo</Link>
        <div>People</div>
      </header>
      <main className='overflow-y-auto'>
        <Outlet />
      </main>
      <footer>Footer</footer>
    </div>
  )
}
