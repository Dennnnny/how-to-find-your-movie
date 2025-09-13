import { Outlet } from 'react-router'
import Footer from './Footer'
import Header from './Header'

export default function Layout() {
  return (
    <div className='grid min-h-screen grid-rows-[auto_1fr_auto]'>
      <Header />
      <main className='bg-[#fefefe] dark:bg-[#202124] text-[#202124] dark:text-[#e8e8e8]'>
        <Outlet />
      </main>
      <Footer />
    </div>
  )
}
