import { Fragment } from 'react'
import { AlertTriangle, BarChart3, Copy, Crosshair, FileText, LayoutDashboard, MonitorPlay, type LucideIcon } from 'lucide-react'
import logoUrl from '@/assets/sigtrack-logo.png'
import type { SectionMeta, SectionType } from '../types/section'

const ICONS: Record<SectionType, LucideIcon> = {
  overview: LayoutDashboard,
  operations: Crosshair,
  logging: FileText,
  reports: BarChart3,
  sitrep: Copy,
  sos: AlertTriangle,
}

interface SectionSidebarProps {
  currentSection: SectionType
  sections: SectionMeta[]
  onSectionChange: (section: SectionType) => void
  onPresent: () => void
}

/**
 * Slim module rail on desktop. The rail widens over the content on hover or
 * keyboard focus to show each module name beside its icon. Phones keep the
 * grid tab bar.
 */
export function SectionSidebar({ currentSection, sections, onSectionChange, onPresent }: SectionSidebarProps) {
  const itemClass = (isActive: boolean) =>
    `relative flex h-11 w-full shrink-0 items-center justify-center gap-2.5 rounded-xl transition-colors ${
      isActive
        ? 'bg-[var(--accent-blue)]/15 text-sky-400'
        : 'text-[var(--text-secondary)] hover:bg-[var(--bg-tertiary)]/60 hover:text-[var(--text-primary)]'
    }`
  const hasSos = sections.some((section) => section.id === 'sos')
  const presentationItem = (
    <button
      key="presentation"
      type="button"
      onClick={onPresent}
      aria-label="Presentation"
      data-sidebar-item
      className={itemClass(false)}
    >
      <MonitorPlay size={19} strokeWidth={1.8} className="shrink-0" />
      <span data-sidebar-label className="min-w-0 truncate text-[13px] font-medium">
        Presentation
      </span>
    </button>
  )

  return (
    <aside data-sidebar className="hidden lg:flex shrink-0">
      <div
        data-sidebar-panel
        className="flex h-full w-16 flex-col items-stretch overflow-hidden border-r border-[var(--border-color)] bg-[var(--bg-secondary)] transition-[width] duration-200 ease-out"
      >
        <button
          type="button"
          onClick={() => onSectionChange('overview')}
          aria-label="SigTrak overview"
          className="flex h-14 w-full shrink-0 items-center gap-2.5 border-b border-[var(--border-color)] px-3.5 text-left"
        >
          <img src={logoUrl} alt="" className="h-9 w-9 shrink-0 object-contain" />
          <span data-sidebar-label className="min-w-0 truncate text-[14px] font-semibold tracking-wide text-[var(--text-primary)]">
            SigTrak C2
          </span>
        </button>

        <nav aria-label="Sections" className="flex min-h-0 w-full flex-1 flex-col gap-1.5 overflow-hidden px-2.5 py-3">
          {sections.map((section) => {
            const Icon = ICONS[section.id]
            const isActive = section.id === currentSection
            return (
              <Fragment key={section.id}>
                {section.id === 'sos' && presentationItem}
                <button
                  type="button"
                  onClick={() => onSectionChange(section.id)}
                  aria-label={section.label}
                  aria-current={isActive ? 'page' : undefined}
                  data-sidebar-item
                  className={itemClass(isActive)}
                >
                  {isActive && (
                    <span className="absolute left-0 top-1/2 h-5 w-[2px] -translate-y-1/2 rounded-r bg-[var(--accent-blue)]" />
                  )}
                  <Icon size={19} strokeWidth={1.8} className="shrink-0" />
                  <span data-sidebar-label className="min-w-0 truncate text-[13px] font-medium">
                    {section.label}
                  </span>
                </button>
              </Fragment>
            )
          })}
          {!hasSos && presentationItem}
        </nav>

        <div
          className="flex h-7 shrink-0 items-center justify-center px-2.5 text-[9px] font-mono uppercase tracking-widest text-[var(--text-muted)]/70 select-none"
          aria-hidden="true"
        >
          C2
        </div>
      </div>
    </aside>
  )
}
