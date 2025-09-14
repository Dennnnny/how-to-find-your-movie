import type { MouseEvent, ReactNode } from 'react'
import { useNavigate, type To } from 'react-router'

type LinkButtonProps = {
  children: string | ReactNode
  to: To | number
  onClick?: (e: MouseEvent) => void
  disabled?: boolean
}

export default function LinkButton({ children, onClick, to, disabled, ...rest }: LinkButtonProps) {
  const navigate = useNavigate()
  const hasClickFunction = onClick !== undefined
  return (
    <button
      className=' px-4 py-2 cursor-pointer bg-[#f1f1f1] dark:bg-[#3c4043] hover:outline-2 hover:outline-gray-300 hover:dark:outline-gray-400 rounded-md'
      onClick={e => {
        if (hasClickFunction) onClick!(e)
        if (typeof to === 'number') {
          navigate(to)
        } else {
          navigate(to)
        }
      }}
      disabled={disabled}
      {...rest}
    >
      {children}
    </button>
  )
}
