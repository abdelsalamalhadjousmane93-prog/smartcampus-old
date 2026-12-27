import { useState } from 'react'

/** Filters + page state where any filter change goes back to the first page. */
export function useFilterState<T extends object>(initial: T) {
  const [filters, setFilters] = useState<T>(initial)
  const [page, setPage] = useState(0)
  const update = (patch: Partial<T>) => {
    setFilters((current) => ({ ...current, ...patch }))
    setPage(0)
  }
  const reset = () => {
    setFilters(initial)
    setPage(0)
  }
  return { filters, page, setPage, update, reset }
}
