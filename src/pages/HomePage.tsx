import { useLocalStorage } from '@/hooks/useLocalStorage'
import { useOutsideClick } from '@/hooks/useOutsideClick'
import { useRef, useState, type MouseEvent } from 'react'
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
    setValue([...new Set([keyword, ...prevKeywords])])
    navigate(`/search?query=${encodeURIComponent(keyword)}`)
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

  const shouldSearchMenuOpen = searchOpen && search_keywords && search_keywords.length > 0

  return (
    <div className='h-full flex flex-col items-center justify-center md:pt-0 gap-4 p-4 font-sans transition-colors duration-300 '>
      <h1 className='text-xl font-medium text-center'>How to find your Movie</h1>
      <div className='relative' ref={inputRef}>
        <div
          className={`flex gap-4 md:w-xl px-4 py-3  ${shouldSearchMenuOpen ? 'rounded-tl-[1.5rem] rounded-tr-[1.5rem] rounded-bl-none rounded-br-none' : 'rounded-full'}  bg-white dark:bg-[#4d5156] border shadow-md dark:border-none`}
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
              setSearchOpen(true)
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
            className=' border-t-1 fixed left-0 top-0 bottom-0 md:absolute md:top-auto md:bottom-auto z-10 md:max-h-[45vh] w-full  bg-white dark:bg-[#4d5156] md:rounded-bl-[1.5rem] md:rounded-br-[1.5rem] border dark:border-none shadow-md'
          >
            <div className='md:hidden flex items-center gap-2 border-b border-google-light-border dark:border-google-dark-border mx-2 py-2'>
              <span
                className='cursor-pointer text-google-light-text dark:text-google-dark-text'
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
      <div className='flex gap-4'>
        <button
          data-testid='search-btn'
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
  )
}
