import { render, screen, fireEvent, act } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { vi } from 'vitest'
import Header from '@/components/Header'

// 儲存 useOutsideClick 回調函式的變數
let searchOutsideClickCallback: () => void
let menuOutsideClickCallback: () => void

// mocks 物件，用於管理 mock 值
const mocks = {
  mockLocation: { pathname: '/' },
  mockSearchParams: new URLSearchParams(),
  mockSetKeyword: vi.fn(),
  mockKeyword: '',
}

// Mock react-router 的 hooks
vi.mock('react-router', async importOriginal => {
  const actual = await importOriginal<typeof import('react-router')>()
  return {
    ...actual,
    useLocation: vi.fn(() => mocks.mockLocation),
    useSearchParams: vi.fn(() => [mocks.mockSearchParams, vi.fn()]),
  }
})

// Mock useKeywordStore
vi.mock('@/stores/keywordStore', () => ({
  useKeywordStore: vi.fn(() => ({
    setKeyword: mocks.mockSetKeyword,
    keyword: mocks.mockKeyword,
  })),
}))

// Mock useOutsideClick
vi.mock('@/hooks/useOutsideClick', () => ({
  useOutsideClick: vi.fn((_, callback) => {
    // 第一個呼叫：searchOutsideClickCallback (雖然 isSearchOpen 未使用，但仍捕捉)
    if (!searchOutsideClickCallback) {
      searchOutsideClickCallback = callback
      return
    }
    // 第二個呼叫：menuOutsideClickCallback
    menuOutsideClickCallback = callback
  }),
}))

// 用於包裹元件的 Router Wrapper
const RouterWrapper = ({ children }: { children: React.ReactNode }) => (
  <MemoryRouter>{children}</MemoryRouter>
)

describe('Header', () => {
  // 在每個測試前重置 mocks 和狀態
  beforeEach(() => {
    vi.clearAllMocks()
    mocks.mockLocation = { pathname: '/' }
    mocks.mockSearchParams = new URLSearchParams()
    mocks.mockKeyword = ''
    mocks.mockSetKeyword.mockReset()
    searchOutsideClickCallback = () => {}
    menuOutsideClickCallback = () => {}
  })

  // --- 基本渲染與條件渲染 ---
  describe('基本渲染與條件渲染', () => {
    it('應該正確渲染 logo 圖片與連結', () => {
      render(<Header />, { wrapper: RouterWrapper })
      const logoLink = screen.getByTestId('logo') // Link to='/'
      const logoImg = screen.getByRole('img')
      expect(logoLink).toHaveAttribute('href', '/')
      expect(logoImg).toHaveAttribute('src', '/logo.svg')
    })

    it('應該渲染 menu 按鈕', () => {
      render(<Header />, { wrapper: RouterWrapper })
      const menuButton = screen.getByTestId('menu-toggle')
      expect(menuButton).toBeInTheDocument()
      expect(screen.getByText('👤')).toBeInTheDocument()
    })

    it('當 pathname 不允許時，不應該渲染 SearchInput', () => {
      mocks.mockLocation.pathname = '/'
      render(<Header />, { wrapper: RouterWrapper })
      expect(screen.queryByTestId('search-input')).not.toBeInTheDocument()
    })

    it('當 pathname 允許時，應該渲染 SearchInput', () => {
      mocks.mockLocation.pathname = '/search'
      render(<Header />, { wrapper: RouterWrapper })
      expect(screen.getByTestId('search-input')).toBeInTheDocument()
    })
  })

  describe('Menu 互動', () => {
    it('點擊 menu 按鈕應該切換 menu 的開關', () => {
      render(<Header />, { wrapper: RouterWrapper })
      const menuButton = screen.getByText('👤')

      // 初始：menu 關閉
      expect(screen.queryByTestId('desktop-menu')).not.toBeInTheDocument()

      // 點擊開啟
      fireEvent.click(menuButton)
      expect(screen.queryByTestId('desktop-menu')).toBeInTheDocument()

      // 點擊關閉
      fireEvent.click(menuButton)
      expect(screen.queryByTestId('desktop-menu')).not.toBeInTheDocument()
    })

    it('點擊 menu 外部應該關閉 menu', () => {
      const { rerender } = render(<Header />, { wrapper: RouterWrapper })
      const menuButton = screen.getByText('👤')

      // 開啟 menu
      fireEvent.click(menuButton)
      rerender(<Header />)
      expect(screen.queryByTestId('desktop-menu')).toBeInTheDocument()

      // 模擬點擊外部（觸發 menu callback）
      act(() => {
        menuOutsideClickCallback() // 模擬非 menu 目標
      })
      rerender(<Header />)

      // 驗證 menu 已關閉
      expect(screen.queryByTestId('desktop-menu')).not.toBeInTheDocument()
    })

    it('點擊 menu 中的連結應該關閉 menu', () => {
      const { rerender } = render(<Header />, { wrapper: RouterWrapper })
      const menuButton = screen.getByText('👤')

      // 開啟 menu
      fireEvent.click(menuButton)
      rerender(<Header />)
      expect(screen.queryByTestId('desktop-menu')).toBeInTheDocument()

      // 點擊連結（有兩個 '收藏清單'，一個桌面、一個手機；這裡選第一個測試）
      const favoriteLinks = screen.getAllByText('收藏清單')
      fireEvent.click(favoriteLinks[0])
      rerender(<Header />)

      // 驗證 menu 已關閉
      expect(screen.queryByTestId('desktop-menu')).not.toBeInTheDocument()
    })

    it('menu 中的連結應該有正確的 to 屬性', () => {
      render(<Header />, { wrapper: RouterWrapper })
      const menuButton = screen.getByText('👤')
      fireEvent.click(menuButton)

      const favoriteLink = screen.getAllByText('收藏清單')[0].closest('a')
      const lotteryLink = screen.getAllByText('今天看什麼？')[0].closest('a')
      expect(favoriteLink).toHaveAttribute('href', '/favorite')
      expect(lotteryLink).toHaveAttribute('href', '/lottery')
    })
  })

  describe('手機版 menu 互動', () => {
    it('點擊手機版的 ✕ 按鈕應該關閉 menu', () => {
      const { rerender } = render(<Header />, { wrapper: RouterWrapper })
      const menuButton = screen.getByText('👤')

      // 開啟 menu
      fireEvent.click(menuButton)
      rerender(<Header />)
      expect(screen.getByText('✕')).toBeInTheDocument() // 手機版特有

      // 點擊 ✕ 關閉
      const closeButton = screen.getByText('✕')
      fireEvent.click(closeButton)
      rerender(<Header />)

      // 驗證 menu 已關閉
      expect(screen.queryByText('收藏清單')).not.toBeInTheDocument()
    })
  })

  describe('桌面版 menu 互動', () => {
    it('menu 開啟時應該有桌面 dropdown', () => {
      render(<Header />, { wrapper: RouterWrapper })
      const menuButton = screen.getByText('👤')
      fireEvent.click(menuButton)

      const desktopMenu = screen.getAllByText('收藏清單')[0].closest('div')
      expect(desktopMenu).toHaveClass('hidden md:block')
    })
  })

  describe('useEffect 與 query param', () => {
    it('應該從 query param 設定 keyword', () => {
      mocks.mockSearchParams.set('query', 'test-query')
      render(<Header />, { wrapper: RouterWrapper })
      expect(mocks.mockSetKeyword).toHaveBeenCalledWith('test-query')
    })

    it('當 query param 為空時，應該設定空字串', () => {
      render(<Header />, { wrapper: RouterWrapper })
      expect(mocks.mockSetKeyword).toHaveBeenCalledWith('')
    })
  })
})
