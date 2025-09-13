import { render, screen, fireEvent, act } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { vi } from 'vitest'
import SearchInput from '@/components/SearchInput' // 請確認您的元件路徑
import { mocks } from '../mocks' // 請確認您的 mocks 路徑

// 儲存 useOutsideClick 回調函式的變數
let outsideClickCallback: () => void

// Mock useNavigate
vi.mock('react-router', async importOriginal => {
  const actual = await importOriginal<typeof import('react-router')>()
  return {
    ...actual,
    useNavigate: () => mocks.mockNavigate,
  }
})

// Mock useKeywordStore
vi.mock('@/stores/keywordStore', () => ({
  useKeywordStore: vi.fn(() => ({
    keyword: mocks.mockKeyword,
    setKeyword: mocks.mockSetKeyword,
    keywordsHistory: mocks.mockKeywordsHistory,
    addKeywordToHistory: mocks.mockAddKeywordToHistory,
    deleteKeywordFromHistory: mocks.mockDeleteKeywordFromHistory,
  })),
}))

// Mock useOutsideClick
// 這個 mock 經過改良，以便能從測試中觸發 callback
vi.mock('@/hooks/useOutsideClick', () => ({
  useOutsideClick: vi.fn((_, callback) => {
    // 將 callback 存到外部變數，以便測試時可以呼叫它
    outsideClickCallback = callback
  }),
}))

// 用於包裹元件的 Router Wrapper
const RouterWrapper = ({ children }: { children: React.ReactNode }) => (
  <MemoryRouter>{children}</MemoryRouter>
)

describe('SearchInput', () => {
  // 在每個測試前重置 mocks 和狀態
  beforeEach(() => {
    vi.clearAllMocks()
    mocks.mockKeyword = ''
    mocks.mockKeywordsHistory = []
    mocks.mockSetKeyword.mockImplementation((newKeyword: string) => {
      mocks.mockKeyword = newKeyword
    })
    mocks.mockAddKeywordToHistory.mockImplementation((keyword: string) => {
      if (keyword && !mocks.mockKeywordsHistory.includes(keyword)) {
        mocks.mockKeywordsHistory = [keyword, ...mocks.mockKeywordsHistory]
      }
    })
    mocks.mockDeleteKeywordFromHistory.mockImplementation((keyword: string) => {
      mocks.mockKeywordsHistory = mocks.mockKeywordsHistory.filter(item => item !== keyword)
    })
  })

  // --- 基本渲染與互動 ---
  describe('基本渲染與互動', () => {
    it('應該正確渲染 input 欄位', () => {
      render(<SearchInput />, { wrapper: RouterWrapper })
      expect(screen.getByTestId('search-input')).toBeInTheDocument()
    })

    it('在 input 中輸入文字時應該呼叫 setKeyword', () => {
      render(<SearchInput />, { wrapper: RouterWrapper })
      const searchInput = screen.getByTestId('search-input')
      const testValue = 'hello world'

      fireEvent.change(searchInput, { target: { value: testValue } })

      expect(mocks.mockSetKeyword).toHaveBeenCalledWith(testValue)
    })

    it('在 input 按下 Enter 鍵應該觸發搜尋', () => {
      const { rerender } = render(<SearchInput />, { wrapper: RouterWrapper })
      const keyword = 'enter search'

      // 模擬輸入
      mocks.mockKeyword = keyword
      rerender(<SearchInput />)

      const searchInput = screen.getByTestId('search-input')
      fireEvent.keyDown(searchInput, {
        key: 'Enter',
        code: 'Enter',
        nativeEvent: { isComposing: false },
      })

      expect(mocks.mockAddKeywordToHistory).toHaveBeenCalledWith(keyword)
      expect(mocks.mockNavigate).toHaveBeenCalledWith(
        `/search?query=${encodeURIComponent(keyword)}`
      )
    })

    it('當 keyword 為空時，按下 Enter 不應觸發搜尋', () => {
      render(<SearchInput />, { wrapper: RouterWrapper })
      mocks.mockKeyword = '   ' // 只有空白

      const searchInput = screen.getByTestId('search-input')
      fireEvent.keyDown(searchInput, {
        key: 'Enter',
        code: 'Enter',
        nativeEvent: { isComposing: false },
      })

      expect(mocks.mockAddKeywordToHistory).not.toHaveBeenCalled()
      expect(mocks.mockNavigate).not.toHaveBeenCalled()
    })
  })

  // --- 搜尋歷史選單 ---
  describe('搜尋歷史選單', () => {
    it('當有搜尋歷史時，focus input 應該會打開搜尋歷史選單', () => {
      mocks.mockKeywordsHistory = ['history1', 'history2']
      render(<SearchInput />, { wrapper: RouterWrapper })

      const searchInput = screen.getByTestId('search-input')
      fireEvent.focus(searchInput)

      expect(screen.getByTestId('search-menu')).toBeInTheDocument()
      expect(screen.getByText('history1')).toBeInTheDocument()
    })

    it('當沒有搜尋歷史時，focus input 不應該打開選單', () => {
      mocks.mockKeywordsHistory = []
      render(<SearchInput />, { wrapper: RouterWrapper })

      const searchInput = screen.getByTestId('search-input')
      fireEvent.focus(searchInput)

      expect(screen.queryByTestId('search-menu')).not.toBeInTheDocument()
    })

    it('點擊選單外部應該關閉選單', () => {
      mocks.mockKeywordsHistory = ['history1']
      const { rerender } = render(<SearchInput />, { wrapper: RouterWrapper })

      // 1. 打開選單
      const searchInput = screen.getByTestId('search-input')
      fireEvent.focus(searchInput)
      rerender(<SearchInput />) // Rerender to reflect state change
      expect(screen.getByTestId('search-menu')).toBeInTheDocument()

      // 2. 模擬點擊外部
      act(() => {
        outsideClickCallback() // 觸發我們 mock 的 callback
      })
      rerender(<SearchInput />) // Rerender to reflect state change

      // 3. 驗證選單已關閉
      expect(screen.queryByTestId('search-menu')).not.toBeInTheDocument()
    })

    it('點擊搜尋歷史項目應該導航到對應的搜尋頁面', () => {
      mocks.mockKeywordsHistory = ['clicked history']
      render(<SearchInput />, { wrapper: RouterWrapper })

      fireEvent.focus(screen.getByTestId('search-input'))
      const historyItem = screen.getByText('clicked history')
      fireEvent.click(historyItem)

      expect(mocks.mockNavigate).toHaveBeenCalledWith(
        `/search?query=${encodeURIComponent('clicked history')}`
      )
    })

    it('點擊歷史項目的「刪除」按鈕應該移除該項目', () => {
      mocks.mockKeywordsHistory = ['item to delete', 'another item']
      const { rerender } = render(<SearchInput />, { wrapper: RouterWrapper })

      // 打開選單
      fireEvent.focus(screen.getByTestId('search-input'))
      expect(screen.getByText('item to delete')).toBeInTheDocument()

      // 點擊 "刪除"
      const deleteButton = screen.getAllByText('刪除') // 選擇第一個
      fireEvent.click(deleteButton[0])

      expect(mocks.mockDeleteKeywordFromHistory).toHaveBeenCalledWith('item to delete')

      // 重新渲染以反映 state 的變化
      rerender(<SearchInput />)

      // 驗證項目已被移除
      expect(screen.queryByText('item to delete')).not.toBeInTheDocument()
      expect(screen.getByText('another item')).toBeInTheDocument() // 確保其他項目還在
    })

    it('選單中的「搜尋」按鈕在 keyword 為空時應被禁用', () => {
      mocks.mockKeywordsHistory = ['history']
      mocks.mockKeyword = ''
      render(<SearchInput />, { wrapper: RouterWrapper })

      fireEvent.focus(screen.getByTestId('search-input'))

      const menuSearchButton = screen.getByTestId('menu-search-btn')

      fireEvent.click(menuSearchButton)
      expect(mocks.mockAddKeywordToHistory).not.toHaveBeenCalled()
    })

    it('選單中的「好手氣」按鈕應該能正確導航', () => {
      mocks.mockKeywordsHistory = ['history']
      render(<SearchInput />, { wrapper: RouterWrapper })

      fireEvent.focus(screen.getByTestId('search-input'))

      const menuLotteryButton = screen.getByTestId('menu-lottery-btn')
      expect(menuLotteryButton).toHaveAttribute('href', '/lottery')
    })
  })
})
