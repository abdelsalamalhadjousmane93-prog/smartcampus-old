import { GraduationCap } from 'lucide-react'
import { Link } from 'react-router-dom'
import { cn } from '../../lib/cn'

export function Logo({ inverted = false }: { inverted?: boolean }) {
  return (
    <Link to="/" className="flex items-center gap-2.5" aria-label="SmartCampus">
      <span className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-primary-500 to-navy-700 text-white shadow-soft">
        <GraduationCap className="h-6 w-6" aria-hidden="true" />
      </span>
      <span className="font-heading text-xl font-bold tracking-tight">
        <span className={cn(inverted ? 'text-white' : 'text-navy-900')}>Smart</span>
        <span className={cn(inverted ? 'text-primary-300' : 'text-primary-600')}>Campus</span>
      </span>
    </Link>
  )
}
