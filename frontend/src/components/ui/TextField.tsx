import { forwardRef, useId } from 'react'
import type { InputHTMLAttributes } from 'react'
import { FieldWrapper } from './FieldWrapper'
import { describedBy, inputClasses } from './fieldStyles'

interface TextFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string
  error?: string
  hint?: string
}

export const TextField = forwardRef<HTMLInputElement, TextFieldProps>(function TextField(
  { label, error, hint, id, className, ...rest },
  ref,
) {
  const generatedId = useId()
  const fieldId = id ?? generatedId
  return (
    <FieldWrapper id={fieldId} label={label} error={error} hint={hint}>
      <input
        ref={ref}
        id={fieldId}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(fieldId, error, hint)}
        className={inputClasses(Boolean(error), className)}
        {...rest}
      />
    </FieldWrapper>
  )
})
