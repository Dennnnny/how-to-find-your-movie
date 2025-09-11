import { useOutsideClick } from '@/hooks/useOutsideClick'
import { useRef, useState } from 'react'
import { useNavigate } from 'react-router'

export default function HomePage() {
  const [keyword, setKeyword] = useState('')
  const [searchOpen, setSearchOpen] = useState(false)
  const inputRef = useRef<HTMLDivElement | null>(null)
  const navigate = useNavigate()

  useOutsideClick(inputRef, () => {
    if (searchOpen) {
      setSearchOpen(false)
    }
  })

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
        {searchOpen && (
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
                {' '}
                &larr;
              </span>
              <input className=' py-2 flex-grow outline-0' />
            </div>
            <ul className=''>
              <li>結果1</li>
              <li>結果12</li>
              <li>結果13</li>
              <li>結果14</li>
              <li>結果15</li>
              <li>結果16</li>
              <li>結果17</li>
              <li>結果18</li>
              <li>結果19</li>
              <li>結果10</li>
            </ul>
            <button
              className='border-1'
              onClick={() => {
                if (keyword.trim().length === 0) return
                navigate(`/search?query=${encodeURIComponent(keyword)}`)
              }}
            >
              搜尋
            </button>
            <button className='border-1'>好手氣</button>
          </div>
        )}
      </div>
      <div className='flex gap-2'>
        <button
          className='border-1'
          onClick={() => {
            if (keyword.trim().length === 0) return
            navigate(`/search?query=${encodeURIComponent(keyword)}`)
          }}
        >
          搜尋
        </button>
        <button className='border-1'>好手氣</button>
      </div>
    </div>
  )
}
