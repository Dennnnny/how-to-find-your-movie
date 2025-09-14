import { useOutsideClick } from '@/hooks/useOutsideClick'
import { useKeywordStore } from '@/stores/keywordStore'
import { useRef, useState, type MouseEvent } from 'react'
import { useNavigate } from 'react-router'
import LinkButton from './LinkButton'

export default function SearchInput() {
  const { keyword, setKeyword, keywordsHistory, addKeywordToHistory, deleteKeywordFromHistory } =
    useKeywordStore()
  const [searchOpen, setSearchOpen] = useState(false)
  const inputRef = useRef<HTMLDivElement | null>(null)
  const navigate = useNavigate()
  const MAX_ROWS_IN_SERACH_MENU = 8
  const isSearchDisabled = keyword.trim().length === 0

  const shouldSearchMenuOpen = searchOpen && keywordsHistory.length > 0
  useOutsideClick(inputRef, () => {
    if (searchOpen) {
      setSearchOpen(false)
    }
  })

  const handleSearch = () => {
    addKeywordToHistory(keyword)
    if (searchOpen) {
      setSearchOpen(false)
    }
    navigate(`/search?query=${encodeURIComponent(keyword)}`)
  }

  const handleDeleteKeywordHistory = (keyword: string) => {
    deleteKeywordFromHistory(keyword)
  }

  const handleDelete = (e: MouseEvent, keyword: string) => {
    e.stopPropagation()
    handleDeleteKeywordHistory(keyword)
  }

  return (
    <div className='relative' ref={inputRef}>
      <div
        className={`flex gap-4 md:w-xl px-4 py-3  ${shouldSearchMenuOpen ? 'rounded-tl-[1.5rem] rounded-tr-[1.5rem] rounded-bl-none rounded-br-none' : 'rounded-full'}  bg-white dark:bg-[#4d5156] border shadow-md dark:border-none`}
      >
        <span>&#128269;</span>
        <label className='w-full'>
          <input
            aria-label='Search Input'
            name='Search Input'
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
              if (e.key === 'Enter' && !e.nativeEvent.isComposing && !isSearchDisabled) {
                handleSearch()
              }
            }}
          />
        </label>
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
                setSearchOpen(false)
              }}
            >
              &larr;
            </span>
            <label className='w-full'>
              <input
                aria-label='Search Input'
                name='Search Input'
                data-testid='mobile-search-input'
                value={keyword}
                onChange={e => {
                  setKeyword(e.target.value)
                }}
                onKeyDown={e => {
                  if (e.key === 'Enter' && !isSearchDisabled) {
                    handleSearch()
                  }
                }}
                className='py-2 flex-grow outline-none bg-transparent text-google-light-text dark:text-google-dark-text'
              />
            </label>
          </div>
          <ul className='flex flex-col gap-1 py-2  overflow-y-auto '>
            {keywordsHistory.map((_keyword, index) => {
              return (
                index < MAX_ROWS_IN_SERACH_MENU && (
                  <li
                    className='flex items-center justify-between px-4 rounded-md hover:bg-[#f1f1f1] dark:hover:bg-[#444746] cursor-pointer'
                    key={_keyword}
                    onClick={() => {
                      navigate(`/search?query=${encodeURIComponent(_keyword)}`)
                      if (searchOpen) {
                        setSearchOpen(false)
                      }
                    }}
                  >
                    <div className='flex items-center'>
                      <span className='inline-block'>&#128269;</span>
                      <div className='px-4 py-2  cursor-pointer transition-colors'>{_keyword}</div>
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
            <LinkButton
              data-testid='menu-search-btn'
              to={`/search?query=${encodeURIComponent(keyword)}`}
              onClick={() => {
                addKeywordToHistory(keyword)
              }}
              disabled={isSearchDisabled}
            >
              搜尋
            </LinkButton>
            <LinkButton data-testid='menu-lottery-btn' to='/lottery'>
              好手氣
            </LinkButton>
          </div>
        </div>
      )}
    </div>
  )
}
