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
    <div data-tabs-bar className="shrink-0 flex items-stretch bg-[var(--bg-secondary)] border-b border-[var(--border-color)] px-4 lg:px-6 py-1.5">
      <div data-tabs-list className="flex flex-1 items-stretch gap-1 rounded-xl border border-[var(--border-color)] bg-[var(--bg-primary)] p-1">
        {sections.map((section) => {
          const isActive = section.id === currentSection
          return (
            <button
              key={section.id}
              type="button"
              onClick={() => onSectionChange(section.id)}
              aria-current={isActive ? 'page' : undefined}
              data-tab
              className={`flex-1 min-w-[92px] px-3 py-1.5 rounded-lg text-[13px] font-medium whitespace-nowrap transition-colors ${
                isActive
                  ? 'bg-[var(--accent-blue)] text-white shadow-sm'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-tertiary)]/60'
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
