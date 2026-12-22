import { useMemo } from 'react'
import { CLASSIFICATION_MARKING } from '../../types/branding'
import { buildPresentationSlides, type PresentationData } from './presentationData'
import { PresentationSlide } from './PresentationSlide'
import { ModuleSummaryTable } from './ModuleSummaryTable'

interface PresentationPrintProps {
  data: PresentationData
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
            {slide.id === 'overview' && <ModuleSummaryTable data={data} showNote />}
          </PresentationSlide>
          <div className="mt-1 text-[10px] font-mono uppercase tracking-widest text-black/60">
            {CLASSIFICATION_MARKING} · {data.organizationName} · {data.teamName} · {index + 1}/{slides.length}
          </div>
        </section>
      ))}
    </div>
  )
}
