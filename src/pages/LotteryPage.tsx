import { useState } from 'react'
import { motion } from 'framer-motion'
import { useLocalStorage } from '@/hooks/useLocalStorage'
import type { CollectedMovie } from '@/types'
import { Link } from 'react-router'
import { confetti } from '@/utils'
import LinkButton from '@/components/LinkButton'

export default function LotteryPage() {
  const [spinning, setSpinning] = useState(false)
  const [result, setResult] = useState<CollectedMovie | null>(null)
  const [animationKey, setAnimationKey] = useState(0)
  const [slotItems, setSlotItems] = useState<CollectedMovie[]>([])
  const { getValue } = useLocalStorage<CollectedMovie[]>('movies')
  const collectedMovies = getValue ?? []
  const isCollectedMoviesExist = collectedMovies.length > 0
  const isSlotSpinned = slotItems.length > 0

  const spin = () => {
    if (spinning) return
    setSpinning(true)
    setResult(null)

    const DEFAULT_ROLLING_SIZES = 20
    const winner = collectedMovies[Math.floor(Math.random() * collectedMovies.length)]
    const rollingSize = Math.max(collectedMovies.length, DEFAULT_ROLLING_SIZES)

    const rollingItems: CollectedMovie[] = [
      ...Array(rollingSize)
        .fill(null)
        .map((_, index) => collectedMovies[index % collectedMovies.length]),
      winner,
    ]
    setSlotItems(rollingItems)

    setAnimationKey(k => k + 1)

    setTimeout(() => {
      setResult(winner)
      setSpinning(false)
      confetti()
    }, 4000)
  }

  return !isCollectedMoviesExist ? (
    <div className='flex flex-col pt-40 items-center gap-4 h-full'>
      <p>還沒有收藏任何電影喔</p>
      <LinkButton data-testid='go-find-button' to='/'>
        馬上去找找
      </LinkButton>
    </div>
  ) : (
    <div className='flex flex-col pt-40 items-center gap-4 h-full'>
      <h1 className='text-xl font-bold'>今天要看哪一部？</h1>

      <div className='relative w-40 h-60 bg-white dark:bg-black rounded-md border-4 border-neutral-700 overflow-hidden flex items-center justify-center shadow-inner'>
        {isSlotSpinned && (
          <motion.div
            key={animationKey}
            initial={{ y: 0 }}
            animate={{ y: -(slotItems.length - 1) * 120 }}
            transition={{ duration: 4, ease: 'easeOut' }}
            className='flex flex-col'
          >
            {slotItems.map((item, idx) => (
              <div
                key={`${item.id}-${idx}`}
                className='relative w-32 h-40 gap-4 my-10 last:my-0 last:border-b-0 flex items-center justify-center border-b dark:border-neutral-200 text-lg font-bold'
              >
                <img
                  className='absolute rounded-md w-full h-40'
                  alt={item.title}
                  src={`${item.thumbnail}`}
                />
                <p className='relative top-[65px] px-1 rounded-md text-black/90 truncate bg-white/30  dark:bg-gray-800/30 backdrop-blur-md border-2 border-black dark:border-white dark:text-white z-100 bottom-0 '>
                  {item.title.length > 20 ? `${item.title.slice(0, 20)}...` : item.title}
                </p>
              </div>
            ))}
          </motion.div>
        )}

        {!isSlotSpinned && (
          <div className='w-32 h-20 flex items-center justify-center text-neutral-400 text-2xl'>
            🎥
          </div>
        )}
      </div>

      <button
        onClick={spin}
        disabled={spinning}
        className='px-6 py-3 bg-purple-500 text-white rounded-xl shadow-lg hover:bg-purple-600 disabled:opacity-50'
      >
        {spinning ? '挑選中...' : '隨機抽選'}
      </button>

      {result && (
        <div className='text-xl dark:text-gray-300 mx-20 flex flex-col gap-3 mt-3'>
          <p className='text-sm'>就看這一部：</p>
          <p className='whitespace-pre-line text-2xl font-bold dark:text-gray-300'>
            {result.title}
          </p>
          <Link className='text-sm text-blue-400 cursor-pointer' to={`/movie/${result.id}`}>
            電影詳細介紹
          </Link>
        </div>
      )}
    </div>
  )
}
