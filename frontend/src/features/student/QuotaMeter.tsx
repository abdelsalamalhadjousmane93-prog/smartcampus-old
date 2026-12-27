import { cn } from '../../lib/cn'

interface QuotaMeterProps {
  used: number
  max: number
  label: string
}

/** One segment per allowed upcoming booking: filled when used, outlined when still available. */
export function QuotaMeter({ used, max, label }: QuotaMeterProps) {
  const full = used >= max
  return (
    <div
      role="meter"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={Math.min(used, max)}
      className="flex gap-2"
    >
      {Array.from({ length: max }, (_, index) => (
        <span
          key={index}
          className={cn(
            'h-3 flex-1 rounded-full',
            index < used ? (full ? 'bg-gold-500' : 'bg-primary-600') : 'bg-primary-100 ring-1 ring-inset ring-primary-300',
          )}
        />
      ))}
    </div>
  )
}
