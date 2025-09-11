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
import { useCallback } from 'react'
import type { FavoriteMovie } from '@/types'
import { useLocalStorage } from '@/hooks/useLocalStorage'

const DraggableMovie = ({ movie, index }: { movie: FavoriteMovie; index: number }) => {
  const navigate = useNavigate()
  const { getValue: favoriteMovies, setValue } = useLocalStorage<FavoriteMovie[]>('movies')

  const { setNodeRef: droppableRef, isOver } = useDroppable({
    id: movie.id,
    data: { index }, // 儲存索引以便排序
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
    opacity: isOver ? 0.7 : 1,
    transition: transform ? 'none' : 'opacity 0.2s',
  }

  return (
    <li
      ref={node => {
        droppableRef(node)
        draggableRef(node)
      }}
      style={style}
      className='flex gap-2 items-center p-2'
      onClick={() => navigate(`/movie/${movie.id}`)}
      data-testId={`${movie.id}`}
    >
      <span className='cursor-grab select-none' {...listeners} {...attributes}>
        :::
      </span>
      <p>{movie.title}</p>
      <span
        data-testId={`delete-button-${movie.id}`}
        className='border-1 p-1'
        onClick={e => {
          e.stopPropagation()
          const deletedMovie = favoriteMovies?.filter(prev => prev.id !== movie.id) ?? []
          setValue(deletedMovie)
        }}
      >
        刪除
      </span>
    </li>
  )
}

export default function FavoritePage() {
  const navigate = useNavigate()
  const { getValue: favoriteMovies, setValue } = useLocalStorage<FavoriteMovie[]>('movies')

  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 8 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 200, tolerance: 8 } })
  )

  const handleDragEnd = useCallback(
    (event: DragEndEvent) => {
      const { active, over } = event
      if (over && active.id !== over.id) {
        const originList = favoriteMovies ?? []
        const oldIndex = originList.findIndex(movie => movie.id === active.id)
        const newIndex = originList.findIndex(movie => movie.id === over.id)
        const newMovies = [...originList]
        const [movedMovie] = newMovies.splice(oldIndex, 1)
        newMovies.splice(newIndex, 0, movedMovie)
        setValue(newMovies)
      }
    },
    [favoriteMovies, setValue]
  )

  return (
    <>
      {favoriteMovies?.length === 0 ? (
        <>
          <p data-testId='empty-message'>還沒有收藏任何電影</p>
          <span data-testId='go-find-button' className='border-1 p-1' onClick={() => navigate('/')}>
            馬上去找找
          </span>
        </>
      ) : (
        <ul>
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
          >
            <ul>
              {favoriteMovies?.map((movie, index) => (
                <DraggableMovie key={movie.id} movie={movie} index={index} />
              ))}
            </ul>
          </DndContext>
        </ul>
      )}
    </>
  )
}
