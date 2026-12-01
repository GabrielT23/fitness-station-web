'use client'

import { useId } from 'react'
import { inputClass, labelClass } from '@/components/ui/styles'

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label: string
  options: Array<{ value: string; label: string }>
}

export const Select = ({ label, options, id, className = '', ...props }: SelectProps) => {
  const autoId = useId()
  const selectId = id ?? autoId
  return (
    <div className="w-full">
      <label htmlFor={selectId} className={labelClass}>{label}</label>
      <select id={selectId} {...props} className={inputClass(false, `appearance-auto ${className}`)}>
        {options.map(option => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  )
}
