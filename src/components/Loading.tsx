export default function Loading() {
  return (
    <div className='h-full flex items-center justify-center' data-testid='loading'>
      <div className='flex flex-col items-center space-y-6'>
        <div className='relative'>
          <div className='w-16 h-16 border-4 border-gray-600 border-t-blue-500 rounded-full animate-spin'></div>
          <div className='absolute inset-0 w-16 h-16 border-4 border-transparent border-b-purple-500 rounded-full animate-spin animate-reverse'></div>
        </div>

        <div className='text-center space-y-2'>
          <h2 className='text-xl font-semibold text-white'>載入中...</h2>
          <p className='text-gray-400 text-sm'>正在為您準備精彩內容</p>
        </div>
      </div>
    </div>
  )
}
