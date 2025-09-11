import { useEffect, type RefObject } from 'react'

export const useOutsideClick = <T extends HTMLElement>(
  ref: RefObject<T | null>,
  callback: (evt: MouseEvent) => void
) => {
  useEffect(() => {
    const handleClickOutside = (evt: MouseEvent) => {
      if (ref.current && evt.target && !ref.current.contains(evt.target as Node)) {
        callback(evt)
      }
    }
    document.addEventListener('click', handleClickOutside)
    return () => {
      document.removeEventListener('click', handleClickOutside)
    }
  })
}
