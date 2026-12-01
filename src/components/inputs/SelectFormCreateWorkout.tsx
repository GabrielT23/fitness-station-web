'use client'

import React, { useId } from 'react'
import { inputClass, labelClass } from '@/components/ui/styles'

interface Option {
  value: string
  label: string
}

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string
  options: Option[]
  hint?: string
  error?: string | boolean
  className?: string
}

export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  ({ label, options, hint, error, className = '', id, ...props }, ref) => {
    const autoId = useId()
    const selectId = id ?? autoId
    const hasError = !!error || props['aria-invalid'] === 'true'
    const messageId = `${selectId}-msg`
    return (
      <div className="w-full">
        {label && (
          <label htmlFor={selectId} className={labelClass}>
            {label}
          </label>
        )}

        <select
          ref={ref}
          id={selectId}
          aria-describedby={error || hint ? messageId : undefined}
          {...props}
          className={inputClass(hasError, `appearance-auto ${className}`)}
        >
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>

        {error ? (
          <p id={messageId} className="mt-1.5 text-sm text-red-700">{typeof error === 'string' ? error : 'Campo obrigatório'}</p>
        ) : hint ? (
          <p id={messageId} className="mt-1.5 text-sm text-muted">{hint}</p>
        ) : null}
      </div>
    )
  }
)

Select.displayName = 'Select'
