import { useNavigate } from 'react-router'
import {
  DndContext,
  closestCenter,
  useSensors,
  useSensor,
  MouseSensor,
  TouchSensor,
  useDroppable,
  useDraggable,
  type DragEndEvent,
} from '@dnd-kit/core'
import { CSS } from '@dnd-kit/utilities'
import { useCallback, useState } from 'react'
import type { CollectedMovie } from '@/types'
import { useLocalStorage } from '@/hooks/useLocalStorage'
import LinkButton from '@/components/LinkButton'

const DraggableMovie = ({
  movie,
  index,
  onDelete,
  isActive,
  setActive,
}: {
  movie: CollectedMovie
  index: number
  onDelete: (id: string) => void
  isActive: boolean
  setActive: (id: string) => void
}) => {
  const { setNodeRef: droppableRef, isOver } = useDroppable({
    id: movie.id,
    data: { index },
  })

  const {
    attributes,
    listeners,
    setNodeRef: draggableRef,
    transform,
  } = useDraggable({
    id: movie.id,
  })

  const style = {
    transform: CSS.Translate.toString(transform),
    opacity: isOver ? 0.3 : 1,
    transition: transform ? 'none' : 'opacity 0.2s',
  }

  return (
    <>
      <li
        ref={node => {
          droppableRef(node)
          draggableRef(node)
        }}
        style={style}
        className='flex items-center gap-4 p-4 bg-gray-300/50 dark:bg-gray-700/50 backdrop-blur-xl rounded-lg shadow-md hover:shadow-lg transition-all duration-200 cursor-pointer'
        data-testid={`${movie.id}`}
        onClick={() => {
          if (isActive) {
            setActive('')
          } else {
            setActive(movie.id)
          }
        }}
      >
        <span className='cursor-grab select-none' {...listeners} {...attributes}>
          :::
        </span>
        <p className='flex-1 text-lg dark:text-gray-400'>{movie.title}</p>
        <button
          data-testid={`delete-button-${movie.id}`}
          className='px-3 py-1 text-red-500  rounded-md hover:bg-red-200 transition-colors duration-150 cursor-pointer'
          onClick={e => {
            e.stopPropagation()
            onDelete(movie.id)
          }}
        >
          刪除
        </button>
      </li>
      {isActive && (
        <div
          data-testid={`selected-${movie.id}`}
          className='p-4 flex gap-4 border-gray-400 border-t-0 border-1 rounded-b-xl shadow-lg'
        >
          <img className='h-25 rounded' src={movie.thumbnail} />
          <div className='flex flex-col items-start justify-around'>
            <h3 className='text-md font-bold'>{movie.title}</h3>
            <LinkButton data-testid='go-to-detail' to={`/movie/${movie.id}`}>
              <p className='text-sm'>查看詳情</p>
            </LinkButton>
          </div>
        </div>
      )}
    </>
  )
}

export default function FavoritePage() {
  const navigate = useNavigate()
  const { getValue: collectedMovies, setValue } = useLocalStorage<CollectedMovie[]>('movies')
  const isCollectedMoviesExist = collectedMovies && collectedMovies?.length > 0
  const [selectedMovieId, setSelectedMovieId] = useState('')

  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 8 } }),
    useSensor(TouchSensor, {
      activationConstraint: { delay: 200, tolerance: 8 },
    })
  )

  const handleDragEnd = useCallback(
    (event: DragEndEvent) => {
      const { active, over } = event
      if (over && active.id !== over.id) {
        const originList = collectedMovies ?? []
        const oldIndex = originList.findIndex(movie => movie.id === active.id)
        const newIndex = originList.findIndex(movie => movie.id === over.id)
        const newMovies = [...originList]
        const [movedMovie] = newMovies.splice(oldIndex, 1)
        newMovies.splice(newIndex, 0, movedMovie)
        setValue(newMovies)
      }
    },
    [collectedMovies, setValue]
  )

  const handleDelete = useCallback(
    (id: string) => {
      const updatedMovies = collectedMovies?.filter(movie => movie.id !== id) ?? []
      setValue(updatedMovies)
    },
    [collectedMovies, setValue]
  )

  return (
    <div className='max-w-4xl mx-auto p-6 max-h-full'>
      {!isCollectedMoviesExist ? (
        <div className='flex flex-col items-center justify-center h-[50vh] text-center gap-4'>
          <p data-testid='empty-message' className='text-2xl text-gray-600'>
            還沒有收藏任何電影
          </p>
          <button
            data-testid='go-find-button'
            className='px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors duration-150'
            onClick={() => navigate('/')}
          >
            馬上去找找
          </button>
        </div>
      ) : (
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
          onDragStart={() => {
            setSelectedMovieId('')
          }}
        >
          <h1 className='font-bold mb-4'>收藏清單</h1>
          <ul className='flex flex-col gap-3 p-4 max-h-[75dvh] overflow-y-auto bg-gray-200/20 dark:bg-gray-900/20 rounded-lg shadow-xl'>
            {collectedMovies?.map((movie, index) => (
              <DraggableMovie
                key={movie.id}
                movie={movie}
                index={index}
                onDelete={handleDelete}
                isActive={selectedMovieId === movie.id}
                setActive={id => {
                  setSelectedMovieId(id)
                }}
              />
            ))}
          </ul>
        </DndContext>
      )}
    </div>
  )
}
