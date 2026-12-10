import { Component, type ErrorInfo, type ReactNode } from 'react'
import { AlertTriangle } from 'lucide-react'

interface ModuleErrorBoundaryProps {
  /** Name of the part that failed, shown to the operator. */
  title?: string
  children: ReactNode
}

interface ModuleErrorBoundaryState {
  error: Error | null
}

/**
 * Keeps a render error inside one panel. The board stays usable and the
 * operator can retry, instead of the whole dashboard going blank.
 */
export class ModuleErrorBoundary extends Component<ModuleErrorBoundaryProps, ModuleErrorBoundaryState> {
  state: ModuleErrorBoundaryState = { error: null }

  static getDerivedStateFromError(error: Error): ModuleErrorBoundaryState {
    return { error }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('[SigTrak] render failed', error, info.componentStack)
  }

  private retry = () => this.setState({ error: null })

  render() {
    const { error } = this.state
    if (!error) return this.props.children

    return (
      <div className="h-full min-h-[140px] w-full flex flex-col items-center justify-center gap-2 px-4 text-center bg-[var(--bg-secondary)] border border-[var(--border-color)]">
        <AlertTriangle size={18} className="text-rose-400" />
        <p className="text-[13px] font-mono font-semibold uppercase tracking-wide text-[var(--text-secondary)]">
          {this.props.title ?? 'This panel'} failed to load
        </p>
        <p className="text-[12px] font-mono text-[var(--text-muted)] max-w-sm break-words">{error.message}</p>
        <button
          type="button"
          onClick={this.retry}
          className="mt-1 text-[12px] font-mono px-2.5 py-1 rounded border bg-[var(--bg-tertiary)] text-[var(--text-secondary)] border-[var(--border-color)] hover:text-[var(--text-primary)] hover:border-[var(--accent-blue)]/40 transition-colors"
        >
          Try again
        </button>
      </div>
    )
  }
}
