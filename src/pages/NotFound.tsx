import { Link } from 'react-router'

export default function NotFound() {
  return (
    <div className='h-full flex flex-col items-center justify-center '>
      <h1 className='text-6xl font-bold text-red-500 mb-4'>404</h1>
      <h2 className='text-2xl font-semibold text-gray-600 dark:text-gray-50 mb-6'>未找到頁面</h2>
      <p className='text-gray-500 dark:text-gray-50 mb-8 text-center max-w-md px-4'>
        抱歉，您訪問的頁面不存在或已被移除。
      </p>
      <Link
        to='/'
        className='px-6 py-3 rounded-lg transition-colors text-gray-300 border-1 bg-gray-800 hover:bg-gray-900'
      >
        返回首頁
      </Link>
    </div>
  )
}
