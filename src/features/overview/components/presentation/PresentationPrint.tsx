import { useMemo } from 'react'
import { CLASSIFICATION_MARKING } from '../../types/branding'
import { buildPresentationSlides, type PresentationData } from './presentationData'
import { PresentationSlide } from './PresentationSlide'

interface PresentationPrintProps {
  data: PresentationData
}

/**
 * Count table for the cover page. The cover has no rows of its own, so without
 * this the first printed page is a title over empty space.
 */
function ModuleCountTable({ data }: { data: PresentationData }) {
  const activeOps = data.operations.filter((op) => (op.status || 'Active') === 'Active').length
  const highLogs = data.battleLogs.filter((log) => String(log.status ?? '').toLowerCase() === 'high').length

  const rows: [string, number, string][] = [
    ['OPERATIONS', data.operations.length, `${activeOps} active`],
    ['INCIDENT LOGS', data.battleLogs.length, highLogs > 0 ? `${highLogs} high severity` : 'no high severity'],
    ['REPORTS', data.reports.length, `${data.unreadCount} unread · ${data.inboxCount} inbox · ${data.sentCount} sent`],
    ['SITREPS', data.sitreps.length, 'unit reports on file'],
    ['SOS ALERTS', data.sosHistory.length, `${data.activeSosCount} active · ${data.resolvedSosCount} resolved`],
  ]

  return (
    <div className="flex-1 min-h-0 flex flex-col font-mono">
      <div className="grid grid-cols-[4fr_1fr_5fr] gap-4 px-4 py-2.5 text-[12px] font-bold uppercase tracking-wider text-[var(--text-muted)] border-y border-[var(--border-color)]">
        <span>Module</span>
        <span className="text-right">Records</span>
        <span>State</span>
      </div>
      {/* Rows share the free height so the page reads as a full sheet, not a
          short list floating at the top. */}
      <div className="flex-1 min-h-0 flex flex-col divide-y divide-[var(--border-color)]">
        {rows.map(([label, count, state]) => (
          <div key={label} className="flex-1 min-h-0 grid grid-cols-[4fr_1fr_5fr] gap-4 px-4 items-center">
            <span className="text-[20px] font-bold uppercase tracking-wider text-[var(--text-primary)]">{label}</span>
            <span className="text-[26px] font-bold text-right leading-none text-[var(--text-primary)]">{count}</span>
            <span className="text-[15px] text-[var(--text-secondary)] break-words">{state}</span>
          </div>
        ))}
      </div>
      <p className="mt-3 text-[12px] text-[var(--text-secondary)] break-words">
        Records are read live from the SigTrak system for {data.organizationName} / {data.teamName},{' '}
        {data.levelName}. A dash means no records matched the current filters at the time of printing.
        The pages that follow list the current records for each module.
      </p>
    </div>
  )
}

/**
 * Print-only brief. Rendered off-screen; the presentation's print button calls
 * window.print(), which renders every slide as one landscape page (save as PDF).
 */
export function PresentationPrint({ data }: PresentationPrintProps) {
  const slides = useMemo(() => buildPresentationSlides(data), [data])

  return (
    <div className="hidden print:block bg-white text-black">
      {slides.map((slide, index) => (
        <section key={slide.id} className="print-slide px-2 py-1" style={{ breakAfter: 'page' }}>
          <PresentationSlide slide={slide} index={index} total={slides.length}>
            {slide.id === 'overview' && <ModuleCountTable data={data} />}
          </PresentationSlide>
          <div className="mt-1 text-[10px] font-mono uppercase tracking-widest text-black/60">
            {CLASSIFICATION_MARKING} · {data.organizationName} · {data.teamName} · {index + 1}/{slides.length}
          </div>
        </section>
      ))}
    </div>
  )
}
