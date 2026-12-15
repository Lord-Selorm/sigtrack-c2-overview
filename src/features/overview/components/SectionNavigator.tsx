import { ChevronLeft, ChevronRight } from 'lucide-react'
import { SECTIONS, type SectionMeta, type SectionType } from '../types/section'

export type { SectionType }

export interface SectionNavigatorProps {
  currentSection: SectionType
  onSectionChange: (section: SectionType) => void
  /** Sections the current command level may see (defaults to all). */
  sections?: SectionMeta[]
}

export function SectionNavigator({ currentSection, onSectionChange, sections = SECTIONS }: SectionNavigatorProps) {
  const currentIndex = sections.findIndex((s) => s.id === currentSection)
  const canGoPrev = currentIndex > 0
  const canGoNext = currentIndex >= 0 && currentIndex < sections.length - 1

  return (
    <div data-tabs-bar className="flex items-center justify-center gap-2 px-4 py-1.5 bg-[var(--bg-secondary)] border-b border-[var(--border-color)]">
      <button
        type="button"
        onClick={() => canGoPrev && onSectionChange(sections[currentIndex - 1].id)}
        disabled={!canGoPrev}
        className={`p-1.5 rounded-lg transition-all ${
          canGoPrev
            ? 'hover:bg-[var(--bg-tertiary)] text-[var(--text-primary)]'
            : 'text-[var(--text-muted)] cursor-not-allowed opacity-50'
        }`}
        aria-label="Previous section"
      >
        <ChevronLeft size={18} />
      </button>

      <div data-tabs-list className="flex items-center gap-1 bg-[var(--bg-primary)] rounded-lg p-1 overflow-x-auto max-w-full">
        {sections.map((section) => {
          const isActive = section.id === currentSection
          return (
            <button
              key={section.id}
              type="button"
              onClick={() => onSectionChange(section.id)}
              aria-current={isActive ? 'page' : undefined}
              data-tab
              className={`px-3 sm:px-4 py-1.5 rounded-md text-[13px] font-bold font-mono transition-all whitespace-nowrap ${
                isActive
                  ? 'bg-[var(--accent-blue)] text-white shadow'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-tertiary)]'
              }`}
            >
              {section.label}
            </button>
          )
        })}
      </div>

      <button
        type="button"
        onClick={() => canGoNext && onSectionChange(sections[currentIndex + 1].id)}
        disabled={!canGoNext}
        className={`p-1.5 rounded-lg transition-all ${
          canGoNext
            ? 'hover:bg-[var(--bg-tertiary)] text-[var(--text-primary)]'
            : 'text-[var(--text-muted)] cursor-not-allowed opacity-50'
        }`}
        aria-label="Next section"
      >
        <ChevronRight size={18} />
      </button>
    </div>
  )
}
