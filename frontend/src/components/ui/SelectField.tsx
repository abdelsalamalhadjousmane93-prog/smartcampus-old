import { forwardRef, useId } from 'react'
import type { SelectHTMLAttributes } from 'react'
import { FieldWrapper } from './FieldWrapper'
import { describedBy, inputClasses } from './fieldStyles'

interface SelectFieldProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label: string
  error?: string
}

export const SelectField = forwardRef<HTMLSelectElement, SelectFieldProps>(function SelectField(
  { label, error, id, className, children, ...rest },
  ref,
) {
  const generatedId = useId()
  const fieldId = id ?? generatedId
  return (
    <FieldWrapper id={fieldId} label={label} error={error}>
      <select
        ref={ref}
        id={fieldId}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(fieldId, error)}
        className={inputClasses(Boolean(error), className)}
        {...rest}
      >
        {children}
      </select>
    </FieldWrapper>
  )
})
