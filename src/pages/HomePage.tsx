import { useLocalStorage } from '@/hooks/useLocalStorage'
import { useOutsideClick } from '@/hooks/useOutsideClick'
import { useRef, useState } from 'react'
import { useNavigate } from 'react-router'

export default function HomePage() {
  const [keyword, setKeyword] = useState('')
  const [searchOpen, setSearchOpen] = useState(false)
  const inputRef = useRef<HTMLDivElement | null>(null)
  const navigate = useNavigate()
  const { getValue: search_keywords, setValue } = useLocalStorage<string[]>('search_keywords')

  useOutsideClick(inputRef, () => {
    if (searchOpen) {
      setSearchOpen(false)
    }
  })

  const handleSearch = () => {
    if (keyword.trim().length === 0) return
    const prevKeywords = search_keywords ?? []
    setValue([...new Set([...prevKeywords, keyword])])
    navigate(`/search?query=${encodeURIComponent(keyword)}`)
  }

  return (
    <div className='border border-red-600 h-full flex flex-col items-center pt-20 md:pt-0 md:justify-center gap-4 '>
      <div>How to find your Movie</div>
      <div className='relative' ref={inputRef}>
        <input
          data-testid='search-input'
          className='border '
          value={keyword}
          onChange={e => {
            setKeyword(e.target.value)
          }}
          onFocus={() => {
            setSearchOpen(true)
          }}
        />
        {searchOpen && search_keywords && search_keywords.length > 0 && (
          <div
            data-testid='search-menu'
            className='fixed left-0 top-0 bottom-0 md:absolute md:top-auto md:bottom-auto z-10 md:max-h-[40dvh] w-full bg-amber-100'
          >
            <div className='md:hidden flex items-center gap-2 border-b-1 mx-2'>
              <span
                className=''
                onClick={() => {
                  setSearchOpen(false)
                }}
              >
                &larr;
              </span>
              <input
                value={keyword}
                onChange={e => {
                  setKeyword(e.target.value)
                }}
                className=' py-2 flex-grow outline-0'
              />
            </div>
            <ul className=''>
              {search_keywords.map(_keyword => {
                return (
                  <li
                    key={_keyword}
                    onClick={() => {
                      navigate(`/search?query=${encodeURIComponent(_keyword)}`)
                    }}
                  >
                    {_keyword}
                  </li>
                )
              })}
            </ul>
            <button data-testid='menu-search-btn' className='border-1' onClick={handleSearch}>
              搜尋
            </button>
            <button className='border-1'>好手氣</button>
          </div>
        )}
      </div>
      <div className='flex gap-2'>
        <button data-testid='search-btn' className='border-1' onClick={handleSearch}>
          搜尋
        </button>
        <button className='border-1'>好手氣</button>
      </div>
    </div>
  )
}
