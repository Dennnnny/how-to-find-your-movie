import type { MouseEvent, ReactNode } from 'react'
import { Link } from 'react-router'

type LinkButtonProps = {
  children: string | ReactNode
  to: string
  onClick?: (e: MouseEvent) => void
  disabled?: boolean
}

export default function LinkButton({ children, onClick, to, disabled, ...rest }: LinkButtonProps) {
  return (
    <Link
      to={disabled ? '' : to}
      className=' px-4 py-2 cursor-pointer bg-[#f1f1f1] dark:bg-[#3c4043] hover:outline-2 hover:outline-gray-300 hover:dark:outline-gray-400 rounded-md'
      onClick={!disabled && onClick ? onClick : () => {}}
      {...rest}
    >
      {children}
    </Link>
  )
}
