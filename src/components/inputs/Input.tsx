'use client'

import { useId } from 'react'
import { inputClass, labelClass } from '@/components/ui/styles'

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string
}

export const Input = ({ label, id, className = '', ...props }: InputProps) => {
  const autoId = useId()
  const inputId = id ?? autoId
  return (
    <div className="w-full">
      <label htmlFor={inputId} className={labelClass}>{label}</label>
      <input id={inputId} {...props} className={inputClass(false, className)} />
    </div>
  )
}
