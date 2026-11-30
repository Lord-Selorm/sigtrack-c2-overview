interface SparklineProps {
  values: number[]
  /** Tailwind text-colour class; the stroke uses currentColor. */
  tone?: string
  className?: string
}

/** Dependency-free sparkline for the KPI strip. */
export function Sparkline({ values, tone = 'text-[var(--accent-blue)]', className = 'h-5 w-12' }: SparklineProps) {
  if (values.length < 2) return null
  const max = Math.max(...values, 1)
  const step = 100 / (values.length - 1)
  const points = values
    .map((value, index) => `${(index * step).toFixed(1)},${(26 - (value / max) * 24).toFixed(1)}`)
    .join(' ')

  return (
    <svg
      viewBox="0 0 100 28"
      preserveAspectRatio="none"
      aria-hidden="true"
      className={`${tone} ${className}`}
    >
      <polyline
        points={points}
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
        opacity="0.9"
      />
    </svg>
  )
}
