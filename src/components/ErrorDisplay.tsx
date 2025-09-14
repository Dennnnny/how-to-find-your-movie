import LinkButton from './LinkButton'

export default function ErrorDisplay({ error }: { error: Error }) {
  return (
    <div className='container mx-auto px-8 md:px-4 py-6'>
      <div className='flex flex-col items-center justify-center gap-6 min-h-[50vh] text-center'>
        <div>
          <h2 className='text-2xl font-bold text-red-500 '>有什麼出錯了！</h2>
          <p data-testid='error' className='text-gray-300 dark:text-gray-700 text-sm'>
            {error.message}
          </p>
        </div>
        <p className='text-gray-600 '>請再次嘗試看看</p>
        <p className='text-gray-600'>
          或者：
          <a
            href={`mailto:support@example.com?subject=搜尋頁面錯誤回報&body=您好，我在搜尋頁面遇到了一個錯誤。%0A 請協助調查，謝謝！%0A 錯誤訊息：${encodeURIComponent(`${error?.message}`)}`}
            className='text-blue-500 hover:text-blue-700 underline ml-1'
          >
            來信告知客服
          </a>
        </p>
        <div className='flex gap-4'>
          <button
            onClick={() => window.location.reload()}
            className=' px-4 py-2 cursor-pointer bg-[#f1f1f1] dark:bg-[#3c4043] hover:outline-2 hover:outline-gray-300 hover:dark:outline-gray-400 rounded-md'
          >
            重新載入
          </button>
          <LinkButton to='/'> 回首頁</LinkButton>
        </div>
      </div>
    </div>
  )
}
