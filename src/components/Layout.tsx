import { useOutsideClick } from '@/hooks/useOutsideClick'
import { useEffect, useRef, useState } from 'react'
import { Link, Outlet, useLocation, useSearchParams } from 'react-router'
import SearchInput from './SearchInput'
import { useKeywordStore } from '@/stores/keywordStore'

export default function Layout() {
  const location = useLocation()
  const [params] = useSearchParams()
  const pathname = location.pathname
  const allowSearchInputList = ['/search', '/favorite', '/movie']
  const matchedPath = pathname.match(/^\/[^/]*/)?.[0] || pathname
  const showSearchInput = allowSearchInputList.includes(matchedPath)
  const query = params.get('query') ?? ''
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [isSearchOpen, setIsSearchOpen] = useState(false)
  const { setKeyword } = useKeywordStore()

  const menuRef = useRef(null)
  const inputRef = useRef(null)

  const toggleMenu = () => {
    setIsMenuOpen(t => !t)
  }

  useOutsideClick(menuRef, e => {
    if (e?.target instanceof HTMLElement && e.target.id === 'menu') {
      return
    }
    if (isMenuOpen) {
      setIsMenuOpen(false)
    }
  })

  useOutsideClick(inputRef, () => {
    if (isSearchOpen) {
      setIsSearchOpen(false)
    }
  })

  useEffect(() => {
    setKeyword(query)
  }, [query, setKeyword])

  return (
    <div className='grid min-h-screen grid-rows-[auto_1fr_auto]'>
      <header className='flex justify-between items-center p-4 bg-[#f8f8f8] dark:bg-[#171717] text-[#202124] dark:text-[#e8e8e8]'>
        <Link to='/'>Logo</Link>
        {showSearchInput && <SearchInput />}
        <div className='relative'>
          <button
            id='menu'
            onClick={toggleMenu}
            className='focus:outline-none'
            aria-label='Toggle user menu'
          >
            👤
          </button>
          {isMenuOpen && (
            <>
              {/* Desktop Dropdown Menu */}
              <div
                ref={menuRef}
                className='hidden md:block absolute right-0 mt-2 w-48 bg-white dark:bg-[#202124] border border-gray-200 dark:border-gray-700 rounded-md shadow-lg z-20'
              >
                <ul className='py-1 text-[#202124] dark:text-[#e8e8e8]'>
                  <li>
                    <Link
                      to='/favorite'
                      className='block px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-700'
                      onClick={() => setIsMenuOpen(false)}
                    >
                      收藏清單
                    </Link>
                  </li>
                  <li>
                    <Link
                      to='/lottery'
                      className='block px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-700'
                      onClick={() => setIsMenuOpen(false)}
                    >
                      今天看什麼？
                    </Link>
                  </li>
                </ul>
              </div>
              {/* Mobile Hamburger Menu */}
              <div
                ref={menuRef}
                className='md:hidden fixed inset-0 bg-white dark:bg-[#202124] z-20 flex flex-col items-center justify-center'
              >
                <button
                  onClick={toggleMenu}
                  className='absolute top-4 right-4 text-2xl focus:outline-none'
                  aria-label='Close menu'
                >
                  ✕
                </button>
                <ul className='text-[#202124] dark:text-[#e8e8e8] text-xl space-y-6'>
                  <li>
                    <Link
                      to='/favorite'
                      className='block hover:text-gray-600 dark:hover:text-gray-300'
                      onClick={() => setIsMenuOpen(false)}
                    >
                      收藏清單
                    </Link>
                  </li>
                  <li>
                    <Link
                      to='/lottery'
                      className='block hover:text-gray-600 dark:hover:text-gray-300'
                      onClick={() => setIsMenuOpen(false)}
                    >
                      今天看什麼？
                    </Link>
                  </li>
                </ul>
              </div>
            </>
          )}
        </div>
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
