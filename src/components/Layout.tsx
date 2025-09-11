import { Link, Outlet } from 'react-router'

export default function Layout() {
  return (
    <div className='grid min-h-screen grid-rows-[auto_1fr_auto]'>
      <header className='flex justify-between p-4 bg-[#f8f8f8] dark:bg-[#171717] text-[#202124] dark:text-[#e8e8e8]'>
        <Link to='/'>Logo</Link>
        <div>👤</div>
      </header>
      <main className='bg-[#fefefe] dark:bg-[#202124] text-[#202124] dark:text-[#e8e8e8]'>
        <Outlet />
      </main>
      <footer className='p-4 bg-[#f1f1f1] dark:bg-[#171717] text-[#202124] dark:text-[#e8e8e8]'>
        Footer
      </footer>
    </div>
  )
}
