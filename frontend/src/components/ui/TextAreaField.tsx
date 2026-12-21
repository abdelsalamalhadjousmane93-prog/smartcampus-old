import { forwardRef, useId } from 'react'
import type { TextareaHTMLAttributes } from 'react'
import { FieldWrapper } from './FieldWrapper'
import { describedBy, inputClasses } from './fieldStyles'

interface TextAreaFieldProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string
  error?: string
}

export const TextAreaField = forwardRef<HTMLTextAreaElement, TextAreaFieldProps>(function TextAreaField(
  { label, error, id, className, ...rest },
  ref,
) {
  const generatedId = useId()
  const fieldId = id ?? generatedId
  return (
    <FieldWrapper id={fieldId} label={label} error={error}>
      <textarea
        ref={ref}
        id={fieldId}
        rows={5}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(fieldId, error)}
        className={inputClasses(Boolean(error), className)}
        {...rest}
      />
    </FieldWrapper>
  )
})
