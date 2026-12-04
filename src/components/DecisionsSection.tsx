import { useState } from 'react'
import { decisions, projects } from '../data/content'
import { Plus } from './icons'

export function DecisionsSection({ onSelectProject }: { onSelectProject: (id: string) => void }) {
  const [openIndex, setOpenIndex] = useState<number | null>(0)

  return (
    <section id="decisions" className="border-t border-white/10 bg-ink py-24 sm:py-32">
      <div className="shell">
        <div className="mb-14 max-w-2xl">
          <p className="label text-ember">Engineering notes</p>
          <h2 className="display mt-2 text-4xl text-ceramic sm:text-5xl">Trade-offs &amp; decisions</h2>
          <p className="mt-4 text-base text-ash">
            Real architectural choices from the systems above—where the boundary was drawn and why.
          </p>
        </div>

        <div className="grid gap-3">
          {decisions.map((item, i) => {
            const isOpen = openIndex === i
            const proj = projects.find((p) => p.id === item.project)
            return (
              <div
                key={item.question}
                className="overflow-hidden rounded-2xl border border-white/10 bg-graphite/40 transition-colors hover:border-white/20"
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenIndex(isOpen ? null : i)}
                  className="flex w-full items-center justify-between gap-6 p-6 text-left sm:p-7"
                >
                  <div className="grid gap-1.5">
                    <span className="label text-xs text-ember">{proj?.name ?? item.project}</span>
                    <h3 className="display text-xl text-ceramic sm:text-2xl">{item.question}</h3>
                    <p className="text-sm font-semibold text-bone">{item.answer}</p>
                  </div>
                  <span
                    className={`flex size-9 shrink-0 items-center justify-center rounded-full border border-white/15 text-ash transition-transform duration-300 ${
                      isOpen ? 'rotate-45 border-ember text-ember' : ''
                    }`}
                  >
                    <Plus />
                  </span>
                </button>

                {isOpen && (
                  <div className="border-t border-white/10 px-6 pt-4 pb-6 sm:px-7 sm:pb-7">
                    <p className="max-w-3xl text-sm leading-relaxed text-ash">{item.why}</p>
                    {proj && (
                      <button
                        type="button"
                        onClick={() => onSelectProject(proj.id)}
                        className="mt-4 text-xs font-semibold text-ember hover:underline"
                      >
                        Open {proj.name} case study →
                      </button>
                    )}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
