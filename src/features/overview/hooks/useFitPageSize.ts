import { useEffect, useState } from 'react'
import type { RefObject } from 'react'

/** Rows per page used until the card body has been measured. */
const DEFAULT_ROWS = 10

/**
 * Returns how many table rows fit inside the card body without scrolling.
 * It measures the free height under the table header and the height of one row.
 * Resize the window and it measures again.
 */
export function useFitPageSize(rowsRef: RefObject<HTMLElement | null>, itemCount: number): number {
  const [fit, setFit] = useState(DEFAULT_ROWS)

  useEffect(() => {
    const rowsEl = rowsRef.current
    if (!rowsEl) return
    const body = rowsEl.closest('[data-card-body]') as HTMLElement | null
    if (!body) return

    const measure = () => {
      const firstRow = rowsEl.firstElementChild as HTMLElement | null
      if (!firstRow) return
      const rowH = firstRow.getBoundingClientRect().height
      if (rowH <= 0) return
      const top = rowsEl.getBoundingClientRect().top - body.getBoundingClientRect().top
      // The card body keeps a bottom padding, which the rows must not overlap.
      const paddingBottom = parseFloat(getComputedStyle(body).paddingBottom) || 0
      const available = body.clientHeight - top - paddingBottom
      setFit(Math.max(1, Math.floor(available / rowH)))
    }

    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(body)
    ro.observe(rowsEl)
    window.addEventListener('resize', measure)
    return () => {
      ro.disconnect()
      window.removeEventListener('resize', measure)
    }
  }, [rowsRef, itemCount])

  return fit
}
