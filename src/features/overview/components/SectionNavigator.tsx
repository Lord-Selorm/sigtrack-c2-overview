import { SECTIONS, type SectionMeta, type SectionType } from '../types/section'

export type { SectionType }

export interface SectionNavigatorProps {
  currentSection: SectionType
  onSectionChange: (section: SectionType) => void
  /** Sections the current command level may see (defaults to all). */
  sections?: SectionMeta[]
}

export function SectionNavigator({ currentSection, onSectionChange, sections = SECTIONS }: SectionNavigatorProps) {
  return (
    <div data-tabs-bar className="shrink-0 flex items-stretch bg-[var(--bg-secondary)] border-b border-[var(--border-color)] px-4 lg:px-6">
      <div data-tabs-list className="flex flex-1 items-stretch">
      {sections.map((section) => {
        const isActive = section.id === currentSection
        return (
          <button
            key={section.id}
            type="button"
            onClick={() => onSectionChange(section.id)}
            aria-current={isActive ? 'page' : undefined}
            data-tab
            className={`flex-1 min-w-[92px] px-3 py-2 text-[12px] font-bold font-mono uppercase tracking-wider whitespace-nowrap transition-colors border-b-2 ${
              isActive
                ? 'border-[var(--accent-blue)] bg-[var(--bg-primary)] text-[var(--accent-blue)]'
                : 'border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-primary)]/60'
            }`}
          >
            {section.label}
          </button>
        )
      })}
      </div>
    </div>
  )
}
