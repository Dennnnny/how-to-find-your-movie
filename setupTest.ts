import { afterEach } from 'vitest'
import { cleanup } from '@testing-library/react'

// 清理 DOM 以避免測試之間的狀態干擾
afterEach(() => {
  cleanup()
})

// 可選：如果需要自訂全局的 expect 擴展，可以在這裡加入
// 例如，使用 @testing-library/jest-dom 來提供更多的斷言方法
import '@testing-library/jest-dom/vitest'
