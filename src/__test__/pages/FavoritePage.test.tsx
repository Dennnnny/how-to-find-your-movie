import { render, screen, fireEvent } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { vi } from 'vitest'
import FavoritePage from '@/pages/FavoritePage'
import type { DragEndEvent } from '@dnd-kit/core'
import type { CollectedMovie } from '@/types'

// 使用 vi.hoisted 定義 mock 函數
const mocks = vi.hoisted(() => ({
  mockNavigate: vi.fn(),
  mockGetValue: null as CollectedMovie[] | null,
  mockSetValue: vi.fn(),
}))

// Mock react-router
vi.mock('react-router', async importOriginal => {
  const actual = await importOriginal<typeof import('react-router')>()
  return {
    ...actual,
    useNavigate: () => mocks.mockNavigate,
  }
})

// Mock useLocalStorage
vi.mock('@/hooks/useLocalStorage', () => ({
  useLocalStorage: () => ({
    getValue: mocks.mockGetValue,
    setValue: mocks.mockSetValue,
  }),
}))

// 在模擬 @dnd-kit/core 時，定義一個模擬物件
const dndContextMock = {
  onDragEnd: null as ((event: DragEndEvent) => void) | null,
}
// Mock @dnd-kit/core
vi.mock('@dnd-kit/core', () => ({
  DndContext: ({
    children,
    onDragEnd,
  }: {
    children: React.ReactNode
    onDragEnd: (event: DragEndEvent) => void
  }) => {
    dndContextMock.onDragEnd = onDragEnd
    return <div>{children}</div>
  },
  useDroppable: () => ({
    setNodeRef: vi.fn(),
    isOver: false,
  }),
  useDraggable: () => ({
    setNodeRef: vi.fn(),
    attributes: {},
    listeners: {},
    transform: null,
  }),
  useSensors: vi.fn(),
  useSensor: vi.fn(),
  MouseSensor: vi.fn(),
  TouchSensor: vi.fn(),
  closestCenter: vi.fn(),
}))

// 模擬電影資料
const mockMovies: CollectedMovie[] = [
  { id: '1', title: 'Movie 1', thumbnail: 'https://movie1_poster.jpg' },
  { id: '2', title: 'Movie 2', thumbnail: 'https://movie2_poster.jpg' },
  { id: '3', title: 'Movie 3', thumbnail: 'https://movie3_poster.jpg' },
]

// Router wrapper
const RouterWrapper = ({ children }: { children: React.ReactNode }) => (
  <MemoryRouter>{children}</MemoryRouter>
)

describe('FavoritePage', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mocks.mockGetValue = []
  })

  describe('基本渲染和空清單處理', () => {
    it('當收藏清單為空時，應該顯示提示訊息和「馬上去找找」按鈕', () => {
      mocks.mockGetValue = []

      render(<FavoritePage />, { wrapper: RouterWrapper })

      expect(screen.getByTestId('empty-message')).toHaveTextContent('還沒有收藏任何電影')
      expect(screen.getByTestId('go-find-button')).toBeInTheDocument()
    })

    it('點擊「馬上去找找」按鈕時，應該導航到首頁', () => {
      mocks.mockGetValue = []

      render(<FavoritePage />, { wrapper: RouterWrapper })

      const goTofindButton = screen.getByTestId('go-find-button')

      fireEvent.click(goTofindButton)

      expect(mocks.mockNavigate).toHaveBeenCalledWith('/')
    })
  })

  describe('電影清單渲染和互動', () => {
    beforeEach(() => {
      mocks.mockGetValue = mockMovies
    })

    it('應該正確顯示收藏電影清單', () => {
      render(<FavoritePage />, { wrapper: RouterWrapper })

      expect(screen.getByTestId('1')).toHaveTextContent('Movie 1')
      expect(screen.getByTestId('2')).toHaveTextContent('Movie 2')
      expect(screen.getByTestId('delete-button-1')).toBeInTheDocument()
      expect(screen.getByTestId('delete-button-2')).toBeInTheDocument()
    })

    it('點擊電影項目時，應該出現電影詳情元件', () => {
      render(<FavoritePage />, { wrapper: RouterWrapper })

      fireEvent.click(screen.getByTestId('1'))
      const detailInfo = screen.getByTestId('selected-1')
      const linkToMovieDetail = screen.getByTestId('go-to-detail')

      expect(detailInfo).toBeInTheDocument()

      fireEvent.click(linkToMovieDetail)
      expect(mocks.mockNavigate).toHaveBeenCalledWith('/movie/1')
    })

    it('點擊刪除按鈕時，應該從收藏清單移除電影', () => {
      render(<FavoritePage />, { wrapper: RouterWrapper })
      const deleteId = '1'

      fireEvent.click(screen.getByTestId(`delete-button-${deleteId}`))

      expect(mocks.mockSetValue).toHaveBeenCalledWith(
        mockMovies.filter(movie => movie.id !== deleteId)
      )
    })

    it('拖放電影項目時，應該更新清單順序', () => {
      render(<FavoritePage />, { wrapper: RouterWrapper })

      if (dndContextMock.onDragEnd) {
        dndContextMock.onDragEnd({
          active: { id: '1', data: { current: { index: 0 } } },
          over: { id: '2', data: { current: { index: 1 } } },
        } as unknown as DragEndEvent)
      }

      expect(mocks.mockSetValue).toHaveBeenCalledWith([
        { id: '2', title: 'Movie 2', thumbnail: 'https://movie2_poster.jpg' },
        { id: '1', title: 'Movie 1', thumbnail: 'https://movie1_poster.jpg' },
        { id: '3', title: 'Movie 3', thumbnail: 'https://movie3_poster.jpg' },
      ])
    })
  })
})
