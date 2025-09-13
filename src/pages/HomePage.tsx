import LinkButton from '@/components/LinkButton'
import SearchInput from '@/components/SearchInput'
import { useOutsideClick } from '@/hooks/useOutsideClick'
import { useKeywordStore } from '@/stores/keywordStore'
import { useRef, useState } from 'react'

export default function HomePage() {
  const { keyword, addKeywordToHistory } = useKeywordStore()
  const [searchOpen, setSearchOpen] = useState(false)
  const inputRef = useRef<HTMLDivElement | null>(null)
  const isSearchDisabled = keyword.trim().length === 0

  useOutsideClick(inputRef, () => {
    if (searchOpen) {
      setSearchOpen(false)
    }
  })

  return (
    <div className='h-full flex flex-col items-center justify-center md:pt-0 gap-4 p-4 font-sans transition-colors duration-300 '>
      <h1 className='text-xl md:text-5xl md:mb-4 font-medium text-center'>
        How to find your Movie
      </h1>

      <SearchInput />
      <div className='flex gap-4'>
        <LinkButton
          data-testid='search-btn'
          to={`/search?query=${encodeURIComponent(keyword)}`}
          onClick={() => {
            addKeywordToHistory(keyword)
          }}
          disabled={isSearchDisabled}
        >
          搜尋
        </LinkButton>
        <LinkButton data-testid='lottery-btn' to='/lottery'>
          好手氣
        </LinkButton>
      </div>
    </div>
  )
}
