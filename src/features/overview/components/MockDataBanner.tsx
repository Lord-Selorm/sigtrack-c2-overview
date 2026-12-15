import { AlertTriangle, X } from 'lucide-react'

interface MockDataBannerProps {
  onExit: () => void
}

/** Persistent warning so synthetic data can never be briefed as live. */
export function MockDataBanner({ onExit }: MockDataBannerProps) {
  return (
    <div data-mock-bar className="shrink-0 flex items-center gap-2 px-4 lg:px-6 py-0.5 bg-amber-500/15 border-b border-amber-500/40">
      <AlertTriangle size={12} className="text-amber-400 shrink-0" />
      <span className="text-[12px] font-mono font-bold uppercase tracking-widest text-amber-400">
        Mock data — not live
      </span>
      <span className="hidden sm:inline text-[12px] font-mono text-[var(--text-muted)] truncate">
        Synthetic records are shown. Do not brief this as operational data.
      </span>
      <button
        type="button"
        onClick={onExit}
        className="ml-auto flex items-center gap-1 text-[12px] font-mono text-amber-400 hover:text-amber-300 border border-amber-500/40 rounded px-1.5 py-0.5 shrink-0"
      >
        <X size={10} /> Back to live
      </button>
    </div>
  )
}
