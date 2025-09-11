import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { vi } from 'vitest'
import HomePage from '@/pages/HomePage'

// 使用 vi.hoisted 確保 mock 函數在 hoisting 之前就被創建
const mocks = vi.hoisted(() => ({
  mockNavigate: vi.fn(),
  mockGetValue: null as unknown,
  mockSetValue: vi.fn(),
}))

// Mock useNavigate
const mockNavigate = vi.fn()
vi.mock('react-router', async importOriginal => {
  const actual = await importOriginal<typeof import('react-router')>()
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  }
})

// Mock useLocalStorage hook
vi.mock('@/hooks/useLocalStorage', () => ({
  useLocalStorage: () => ({
    getValue: mocks.mockGetValue,
    setValue: mocks.mockSetValue,
  }),
}))

// Wrapper component for router
const RouterWrapper = ({ children }: { children: React.ReactNode }) => (
  <MemoryRouter>{children}</MemoryRouter>
)

describe('HomePage', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mocks.mockGetValue = null
  })

  describe('搜尋輸入功能', () => {
    it('應該能正確接收並顯示用戶輸入', () => {
      render(<HomePage />, { wrapper: RouterWrapper })

      const searchInput = screen.getByRole('textbox')

      fireEvent.change(searchInput, { target: { value: 'test movie' } })

      expect(searchInput).toHaveValue('test movie')
    })

    it('應該正確更新 keyword state', () => {
      render(<HomePage />, { wrapper: RouterWrapper })

      const searchInput = screen.getByRole('textbox')

      fireEvent.change(searchInput, { target: { value: 'another test' } })

      expect(searchInput).toHaveValue('another test')
    })
  })

  describe('搜尋下拉選單的開關邏輯', () => {
    it('點擊輸入框時，如果有歷史紀錄，下拉選單應該出現', () => {
      mocks.mockGetValue = ['ketword1', 'keyword2']
      render(<HomePage />, { wrapper: RouterWrapper })

      const searchInput = screen.getByRole('textbox')

      // 初始狀態下拉選單不存在
      expect(screen.queryByTestId('search-menu')).not.toBeInTheDocument()

      // 點擊輸入框
      fireEvent.focus(searchInput)

      // 下拉選單應該出現
      expect(screen.queryByTestId('search-menu')).toBeInTheDocument()
    })
    it('點擊輸入框時，如果沒有歷史紀錄，下拉選單不應該出現', () => {
      mocks.mockGetValue = []
      render(<HomePage />, { wrapper: RouterWrapper })

      const searchInput = screen.getByRole('textbox')

      // 初始狀態下拉選單不存在
      expect(screen.queryByTestId('search-menu')).not.toBeInTheDocument()

      // 點擊輸入框
      fireEvent.focus(searchInput)

      // 下拉選單不應該出現
      expect(screen.queryByTestId('search-menu')).not.toBeInTheDocument()
    })

    it('手機版的返回按鈕能關閉下拉選單', () => {
      mocks.mockGetValue = ['ketword1', 'keyword2']
      render(<HomePage />, { wrapper: RouterWrapper })

      const searchInput = screen.getByRole('textbox')

      // 先打開下拉選單
      fireEvent.focus(searchInput)
      expect(screen.queryByTestId('search-menu')).toBeInTheDocument()

      // 點擊返回按鈕 (←)
      const backButton = screen.getByText('←')
      fireEvent.click(backButton)

      // 下拉選單應該關閉
      expect(screen.queryByTestId('search-menu')).not.toBeInTheDocument()
    })

    it('點擊外部時下拉選單消失 (useOutsideClick)', async () => {
      mocks.mockGetValue = ['ketword1', 'keyword2']
      render(<HomePage />, { wrapper: RouterWrapper })

      const searchInput = screen.getByTestId('search-input')

      // 打開下拉選單
      fireEvent.focus(searchInput)
      expect(screen.queryByTestId('search-menu')).toBeInTheDocument()

      // 點擊外部
      fireEvent.click(screen.getByText('How to find your Movie'))

      await waitFor(() => {
        expect(screen.queryByTestId('search-menu')).not.toBeInTheDocument()
      })
    })
  })

  describe('導航功能', () => {
    it('點擊主要「搜尋」按鈕會正確導航到搜尋頁面', () => {
      render(<HomePage />, { wrapper: RouterWrapper })

      const keyword = 'test query'

      const searchInput = screen.getByRole('textbox')
      fireEvent.change(searchInput, { target: { value: keyword } })

      // 獲取主要的搜尋按鈕（不在下拉選單中的那個）
      const searchButtons = screen.getAllByText('搜尋')
      const mainSearchButton = searchButtons.find(button => !button.closest('.bg-amber-100'))

      fireEvent.click(mainSearchButton!)

      expect(mockNavigate).toHaveBeenCalledWith(`/search?query=${encodeURIComponent(keyword)}`)
    })

    it('點擊下拉選單中的「搜尋」按鈕會正確導航', () => {
      mocks.mockGetValue = ['ketword1', 'keyword2']
      render(<HomePage />, { wrapper: RouterWrapper })

      const searchInput = screen.getByRole('textbox')
      const keyword = 'dropdown query'
      fireEvent.change(searchInput, { target: { value: keyword } })
      fireEvent.focus(searchInput) // 打開下拉選單

      // 獲取下拉選單中的搜尋按鈕
      const searchButtons = screen.getByTestId('menu-search-btn')

      fireEvent.click(searchButtons)

      expect(mockNavigate).toHaveBeenCalledWith(`/search?query=${encodeURIComponent(keyword)}`)
    })

    it('URL query 參數應該正確帶入 keyword', () => {
      render(<HomePage />, { wrapper: RouterWrapper })

      const keyword = 'special characters !@#'

      const searchInput = screen.getByRole('textbox')
      fireEvent.change(searchInput, { target: { value: keyword } })

      const searchButtons = screen.getAllByText('搜尋')
      const mainSearchButton = searchButtons.find(button => !button.closest('.bg-amber-100'))

      fireEvent.click(mainSearchButton!)

      expect(mockNavigate).toHaveBeenCalledWith(`/search?query=${encodeURIComponent(keyword)}`)
    })

    it('空的 keyword 不應該能點擊搜尋', () => {
      render(<HomePage />, { wrapper: RouterWrapper })

      const searchButtons = screen.getAllByText('搜尋')
      const mainSearchButton = searchButtons.find(button => !button.closest('.bg-amber-100'))

      fireEvent.click(mainSearchButton!)

      expect(mockNavigate).toHaveBeenCalledTimes(0)
    })
  })
})
