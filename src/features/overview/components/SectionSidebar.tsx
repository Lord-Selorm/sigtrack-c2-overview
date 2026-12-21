import { BookOpen, FileText, LayoutDashboard, Mail, Siren, Target, type LucideIcon } from 'lucide-react'
import logoUrl from '@/assets/sigtrack-logo.png'
import type { SectionMeta, SectionType } from '../types/section'

const ICONS: Record<SectionType, LucideIcon> = {
  overview: LayoutDashboard,
  operations: Target,
  logging: BookOpen,
  reports: Mail,
  sitrep: FileText,
  sos: Siren,
}

interface SectionSidebarProps {
  currentSection: SectionType
  sections: SectionMeta[]
  onSectionChange: (section: SectionType) => void
}

/** Slim module rail on desktop. Phones keep the grid tab bar. */
export function SectionSidebar({ currentSection, sections, onSectionChange }: SectionSidebarProps) {
  return (
    <aside
      data-sidebar
      className="hidden lg:flex w-16 shrink-0 flex-col items-center border-r border-[var(--border-color)] bg-[var(--bg-secondary)]"
    >
      <button
        type="button"
        onClick={() => onSectionChange('overview')}
        title="SigTrak overview"
        aria-label="SigTrak overview"
        className="flex h-14 w-full shrink-0 items-center justify-center border-b border-[var(--border-color)]"
      >
        <img src={logoUrl} alt="" className="h-9 w-9 object-contain" />
      </button>

      <nav aria-label="Sections" className="flex min-h-0 w-full flex-1 flex-col items-center gap-1.5 py-3 overflow-visible">
        {sections.map((section) => {
          const Icon = ICONS[section.id]
          const isActive = section.id === currentSection
          return (
            <button
              key={section.id}
              type="button"
              onClick={() => onSectionChange(section.id)}
              title={section.label}
              aria-label={section.label}
              aria-current={isActive ? 'page' : undefined}
              data-sidebar-item
              className={`group relative flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-colors ${
                isActive
                  ? 'bg-[var(--accent-blue)]/15 text-sky-400'
                  : 'text-[var(--text-secondary)] hover:bg-[var(--bg-tertiary)]/60 hover:text-[var(--text-primary)]'
              }`}
            >
              {isActive && (
                <span className="absolute left-0 top-1/2 h-5 w-[2px] -translate-y-1/2 rounded-r bg-[var(--accent-blue)]" />
              )}
              <Icon size={19} strokeWidth={1.8} />
              <span className="pointer-events-none absolute left-[52px] top-1/2 z-50 flex -translate-y-1/2 items-center gap-2 whitespace-nowrap rounded-md border border-[var(--border-color)] bg-[var(--bg-tertiary)] px-2.5 py-1.5 text-[12px] font-medium text-[var(--text-primary)] opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
                <Icon size={14} strokeWidth={2} className={`shrink-0 ${isActive ? 'text-sky-400' : 'text-[var(--text-secondary)]'}`} />
                {section.label}
              </span>
            </button>
          )
        })}
      </nav>

      <div className="shrink-0 pb-2 text-[9px] font-mono uppercase tracking-widest text-[var(--text-muted)]/70 select-none" aria-hidden="true">
        C2
      </div>
    </aside>
  )
}
