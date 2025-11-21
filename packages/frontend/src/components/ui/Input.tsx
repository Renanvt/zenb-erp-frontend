import React from 'react'
import { clsx } from 'clsx'
import { AlertCircle } from 'lucide-react'

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
  helperText?: string
  leftIcon?: React.ReactNode
  rightIcon?: React.ReactNode
  variant?: 'default' | 'filled'
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ 
    className, 
    type = 'text',
    label,
    error,
    helperText,
    leftIcon,
    rightIcon,
    variant = 'default',
    id,
    ...props 
  }, ref) => {
    const inputId = id || `input-${Math.random().toString(36).substr(2, 9)}`
    const hasError = !!error

    const inputClasses = clsx(
      // Base styles
      'block w-full rounded-lg border text-sm transition-colors',
      'focus:outline-none focus:ring-2 focus:ring-offset-0',
      'disabled:cursor-not-allowed disabled:opacity-50',
      
      // Variant styles
      variant === 'default' && [
        'bg-white',
        hasError 
          ? 'border-error-300 focus:border-error-500 focus:ring-error-500' 
          : 'border-gray-300 focus:border-primary-500 focus:ring-primary-500'
      ],
      variant === 'filled' && [
        'bg-gray-50 border-transparent',
        hasError
          ? 'focus:bg-white focus:border-error-500 focus:ring-error-500'
          : 'focus:bg-white focus:border-primary-500 focus:ring-primary-500'
      ],
      
      // Padding based on icons
      leftIcon && rightIcon ? 'pl-10 pr-10 py-2.5' :
      leftIcon ? 'pl-10 pr-3 py-2.5' :
      rightIcon ? 'pl-3 pr-10 py-2.5' :
      'px-3 py-2.5',
      
      className
    )

    return (
      <div className="w-full">
        {label && (
          <label 
            htmlFor={inputId}
            className="block text-sm font-medium text-gray-700 mb-2"
          >
            {label}
          </label>
        )}
        
        <div className="relative">
          {leftIcon && (
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <div className={clsx(
                'h-5 w-5',
                hasError ? 'text-error-400' : 'text-gray-400'
              )}>
                {leftIcon}
              </div>
            </div>
          )}
          
          <input
            type={type}
            id={inputId}
            ref={ref}
            className={inputClasses}
            aria-invalid={hasError}
            aria-describedby={
              error ? `${inputId}-error` : 
              helperText ? `${inputId}-helper` : 
              undefined
            }
            {...props}
          />
          
          {rightIcon && !hasError && (
            <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
              <div className="h-5 w-5 text-gray-400">
                {rightIcon}
              </div>
            </div>
          )}
          
          {hasError && (
            <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
              <AlertCircle className="h-5 w-5 text-error-400" />
            </div>
          )}
        </div>
        
        {error && (
          <p id={`${inputId}-error`} className="mt-2 text-sm text-error-600">
            {error}
          </p>
        )}
        
        {helperText && !error && (
          <p id={`${inputId}-helper`} className="mt-2 text-sm text-gray-500">
            {helperText}
          </p>
        )}
      </div>
    )
  }
)

Input.displayName = 'Input'