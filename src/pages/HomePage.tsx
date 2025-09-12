import SearchInput from '@/components/SearchInput'
import { useOutsideClick } from '@/hooks/useOutsideClick'
import { useKeywordStore } from '@/stores/keywordStore'
import { useRef, useState } from 'react'
import { useNavigate } from 'react-router'

export default function HomePage() {
  const { keyword, addKeywordToHistory } = useKeywordStore()
  const [searchOpen, setSearchOpen] = useState(false)
  const inputRef = useRef<HTMLDivElement | null>(null)
  const navigate = useNavigate()

  useOutsideClick(inputRef, () => {
    if (searchOpen) {
      setSearchOpen(false)
    }
  })

  const handleSearch = () => {
    if (keyword.trim().length === 0) return
    addKeywordToHistory(keyword)
    navigate(`/search?query=${encodeURIComponent(keyword)}`)
  }

  return (
    <div className='h-full flex flex-col items-center justify-center md:pt-0 gap-4 p-4 font-sans transition-colors duration-300 '>
      <h1 className='text-xl font-medium text-center'>How to find your Movie</h1>

      <SearchInput />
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
