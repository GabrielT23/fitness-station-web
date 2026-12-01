'use client'

import { buttonClass } from '@/components/ui/styles'

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary'
}

export const Button = ({ children, className = '', variant = 'primary', type = 'button', ...props }: ButtonProps) => (
  <button type={type} className={buttonClass(variant, 'lg', className)} {...props}>
    {children}
  </button>
)
