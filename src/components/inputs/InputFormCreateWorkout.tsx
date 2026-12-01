'use client'

import React, { useId } from 'react'
import { inputClass, labelClass } from '@/components/ui/styles'

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string
  hint?: string
  error?: string | boolean
  className?: string
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ label, hint, error, className = '', id, ...props }, ref) => {
    const autoId = useId()
    const inputId = id ?? autoId
    const hasError = !!error || props['aria-invalid'] === 'true'
    const messageId = `${inputId}-msg`
    return (
      <div className="w-full">
        {label && (
          <label htmlFor={inputId} className={labelClass}>
            {label}
          </label>
        )}

        <input
          ref={ref}
          id={inputId}
          aria-describedby={error || hint ? messageId : undefined}
          {...props}
          className={inputClass(hasError, className)}
        />

        {error ? (
          <p id={messageId} className="mt-1.5 text-sm text-red-700">{typeof error === 'string' ? error : 'Campo obrigatório'}</p>
        ) : hint ? (
          <p id={messageId} className="mt-1.5 text-sm text-muted">{hint}</p>
        ) : null}
      </div>
    )
  }
)

Input.displayName = 'Input'
