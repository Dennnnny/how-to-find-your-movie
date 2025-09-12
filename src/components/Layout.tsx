import { useLocalStorage } from '@/hooks/useLocalStorage'
import { useOutsideClick } from '@/hooks/useOutsideClick'
import { useEffect, useRef, useState, type MouseEvent } from 'react'
import { Link, Outlet, useLocation, useNavigate, useSearchParams } from 'react-router'

export default function Layout() {
  const location = useLocation()
  const [params] = useSearchParams()
  const pathname = location.pathname
  const allowSearchInputList = ['/search', '/favorite', '/movie']
  const matchedPath = pathname.match(/^\/[^/]*/)?.[0] || pathname
  const showSearchInput = allowSearchInputList.includes(matchedPath)
  const query = params.get('query') ?? ''
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [keyword, setKeyword] = useState(query)
  const [isSearchOpen, setIsSearchOpen] = useState(false)
  const { getValue: search_keywords, setValue } = useLocalStorage<string[]>('search_keywords')
  const navigate = useNavigate()

  const menuRef = useRef(null)
  const inputRef = useRef(null)
  const shouldSearchMenuOpen = isSearchOpen && search_keywords && search_keywords.length > 0

  const toggleMenu = () => {
    setIsMenuOpen(t => !t)
  }

  const handleSearch = () => {
    if (keyword.trim().length === 0) return
    const prevKeywords = search_keywords ?? []
    setValue([...new Set([keyword, ...prevKeywords])])
    navigate(`/search?query=${encodeURIComponent(keyword)}`)
    setIsSearchOpen(false)
  }

  const handleDeleteKeywordHistory = (keyword: string) => {
    const prevKeywords = search_keywords ?? []
    const deletedKeywords = [...prevKeywords].filter(key => key !== keyword)
    setValue(deletedKeywords)
  }

  const handleDelete = (e: MouseEvent, keyword: string) => {
    e.stopPropagation()
    handleDeleteKeywordHistory(keyword)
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
  }, [query])

  useEffect(() => {
    return () => {}
  }, [])

  return (
    <div className='grid min-h-screen grid-rows-[auto_1fr_auto]'>
      <header className='flex justify-between items-center p-4 bg-[#f8f8f8] dark:bg-[#171717] text-[#202124] dark:text-[#e8e8e8]'>
        <Link to='/'>Logo</Link>
        {showSearchInput && (
          <>
            <div className='relative' ref={inputRef}>
              <div
                className={`flex gap-4 w-40 md:w-80 lg:w-120 px-4 py-3  ${shouldSearchMenuOpen ? 'rounded-tl-[1.5rem] rounded-tr-[1.5rem] rounded-bl-none rounded-br-none' : 'rounded-full'}  bg-white dark:bg-[#4d5156] border shadow-md dark:border-none`}
              >
                <span>&#128269;</span>
                <input
                  data-testid='search-input'
                  className='outline-none w-full'
                  value={keyword}
                  onChange={e => {
                    setKeyword(e.target.value)
                  }}
                  onFocus={() => {
                    setIsSearchOpen(true)
                  }}
                  onKeyDown={e => {
                    if (e.key === 'Enter' && !e.nativeEvent.isComposing) {
                      handleSearch()
                    }
                  }}
                />
              </div>

              {shouldSearchMenuOpen && (
                <div
                  data-testid='search-menu'
                  className=' md:backdrop-blur-2xl border-t-1 fixed left-0 top-0 bottom-0 md:absolute md:top-auto md:bottom-auto z-20 md:max-h-[45vh] w-full  bg-white dark:bg-[#4d5156] md:dark:bg-[#4d5156]/50 md:rounded-bl-[1.5rem] md:rounded-br-[1.5rem] border dark:border-none shadow-md'
                >
                  <div className='md:hidden flex items-center gap-2 border-b border-google-light-border dark:border-google-dark-border mx-2 py-2'>
                    <span
                      className='cursor-pointer text-google-light-text dark:text-google-dark-text'
                      onClick={() => {
                        setIsSearchOpen(false)
                      }}
                    >
                      &larr;
                    </span>
                    <input
                      value={keyword}
                      onChange={e => {
                        setKeyword(e.target.value)
                      }}
                      onKeyDown={e => {
                        if (e.key === 'Enter') {
                          handleSearch()
                        }
                      }}
                      className='py-2 flex-grow outline-none bg-transparent text-google-light-text dark:text-google-dark-text'
                    />
                  </div>
                  <ul className='flex flex-col gap-1 py-2  overflow-y-auto '>
                    {search_keywords.map((_keyword, index) => {
                      return (
                        index <= 7 && (
                          <li
                            className='flex items-center justify-between px-4 rounded-md hover:bg-[#f1f1f1] dark:hover:bg-[#444746] cursor-pointer'
                            key={_keyword}
                            onClick={() => {
                              setIsSearchOpen(false)
                              setKeyword(_keyword)
                              navigate(`/search?query=${encodeURIComponent(_keyword)}`)
                            }}
                          >
                            <div className='flex items-center'>
                              <span className='inline-block'>&#128269;</span>
                              <div className='px-4 py-2  cursor-pointer transition-colors'>
                                {_keyword}
                              </div>
                            </div>
                            <div
                              className='text-sm text-gray-400 hover:text-red-400'
                              onClick={e => handleDelete(e, _keyword)}
                            >
                              刪除
                            </div>
                          </li>
                        )
                      )
                    })}
                  </ul>
                  <div className='flex justify-center mb-4 gap-4'>
                    <button
                      data-testid='menu-search-btn'
                      className=' px-4 py-2 cursor-pointer bg-[#f1f1f1] dark:bg-[#3c4043] hover:outline-2 hover:outline-gray-300 hover:dark:outline-gray-400 rounded-md'
                      onClick={handleSearch}
                    >
                      搜尋
                    </button>
                    <button
                      className='px-4 py-2 cursor-pointer bg-[#f1f1f1] dark:bg-[#3c4043] hover:outline-2 hover:outline-gray-300 hover:dark:outline-gray-400 rounded-md'
                      onClick={() => navigate('/lottery')}
                    >
                      好手氣
                    </button>
                  </div>
                </div>
              )}
            </div>
          </>
        )}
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
