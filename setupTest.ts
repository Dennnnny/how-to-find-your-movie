import { afterAll, afterEach, beforeAll } from 'vitest'
import { cleanup } from '@testing-library/react'
import { server } from "./src/__mock__/server"

beforeAll(() => server.listen())
// 清理 DOM 以避免測試之間的狀態干擾
afterEach(() => {
  server.resetHandlers()
  cleanup()
})
afterAll(() => server.close())

// 可選：如果需要自訂全局的 expect 擴展，可以在這裡加入
// 例如，使用 @testing-library/jest-dom 來提供更多的斷言方法
import '@testing-library/jest-dom/vitest'
