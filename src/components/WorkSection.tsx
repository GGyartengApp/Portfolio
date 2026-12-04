import { useEffect, useRef, useState } from 'react'
import { alsoBuilt, projects, type Project } from '../data/content'
import { ArrowOut, ArrowRight, Close } from './icons'

interface Props {
  selectedId: string | null
  onSelect: (id: string | null) => void
}

function CropSeasonPanel() {
  const stages = [
    { name: 'Land prep', cost: 'GH₵ 1,240', pct: 22 },
    { name: 'Planting', cost: 'GH₵ 1,860', pct: 34 },
    { name: 'Fertiliser & care', cost: 'GH₵ 1,420', pct: 26 },
    { name: 'Harvest & sale', cost: '+ GH₵ 8,950', pct: 82 },
  ]
  return (
    <div className="flex h-full w-full flex-col justify-between bg-gradient-to-br from-[#1d2224] via-[#262c2e] to-[#17191b] p-6 sm:p-8">
      <div className="flex items-center justify-between">
        <span className="label text-ember">Season ledger · Maize</span>
        <span className="rounded-full border border-white/15 px-3 py-1 text-xs text-ash">Synced offline</span>
      </div>
      <div className="my-4 grid gap-3">
        {stages.map((s) => (
          <div key={s.name} className="grid gap-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-ceramic">{s.name}</span>
              <span className="text-ash">{s.cost}</span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-white/10">
              <div className="h-full rounded-full bg-ember" style={{ width: `${s.pct}%` }} />
            </div>
          </div>
        ))}
      </div>
      <div className="flex items-center justify-between border-t border-white/10 pt-3 text-xs text-ash">
        <span>Expo + Spring Boot + Flyway</span>
        <span className="font-semibold text-ceramic">Net +GH₵ 4,430</span>
      </div>
    </div>
  )
}

function ProjectScreen({ project }: { project: Project }) {
  const [lensOn, setLensOn] = useState(false)
  const [pos, setPos] = useState({ x: '50%', y: '50%' })

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const x = `${(((e.clientX - rect.left) / rect.width) * 100).toFixed(1)}%`
    const y = `${(((e.clientY - rect.top) / rect.height) * 100).toFixed(1)}%`
    setPos({ x, y })
  }

  return (
    <div
      className="screen border border-white/10"
      data-lens={lensOn && Boolean(project.shots)}
      style={{ '--lx': pos.x, '--ly': pos.y } as React.CSSProperties}
      onMouseEnter={() => project.shots && setLensOn(true)}
      onMouseLeave={() => setLensOn(false)}
      onMouseMove={project.shots ? handleMove : undefined}
    >
      {project.shots ? (
        <>
          <div className="screen-layer screen-in">
            <img src={project.shots[0]} alt={project.shotAlt?.[0] ?? project.name} loading="lazy" />
          </div>
          <div className="lens" aria-hidden="true">
            <div className="lens-view">
              <img
                src={project.shots[1]}
                alt=""
                className="h-full w-full object-cover object-top"
              />
            </div>
            <div className="lens-frame" />
          </div>
        </>
      ) : (
        <CropSeasonPanel />
      )}

      {/* Notched corner labels */}
      <div className="cut cut-tl" style={{ '--cut': 'var(--color-graphite)' } as React.CSSProperties}>
        <span className="label text-ash">{project.year} · {project.status}</span>
      </div>
      <div className="cut cut-br" style={{ '--cut': 'var(--color-graphite)' } as React.CSSProperties}>
        <span className="label text-ember">{project.kind}</span>
      </div>
    </div>
  )
}

export function WorkSection({ selectedId, onSelect }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const scrollRef = useRef<HTMLDivElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)
  const [scrollRatio, setScrollRatio] = useState(0)
  const [scrollable, setScrollable] = useState(false)
  const [trackTravel, setTrackTravel] = useState(0)
  const active = projects.find((p) => p.id === selectedId) ?? null

  const syncScroll = () => {
    const el = scrollRef.current
    const track = trackRef.current
    if (!el) return
    const max = el.scrollHeight - el.clientHeight
    setScrollable(max > 4)
    setScrollRatio(max > 0 ? Math.min(1, Math.max(0, el.scrollTop / max)) : 0)
    if (track) setTrackTravel(Math.max(0, track.clientHeight - 24))
  }

  useEffect(() => {
    const d = dialogRef.current
    if (!d) return
    if (active && !d.open) {
      d.showModal()
      if (scrollRef.current) scrollRef.current.scrollTop = 0
      requestAnimationFrame(syncScroll)
    } else if (!active && d.open) {
      d.close()
    }
  }, [active])

  useEffect(() => {
    if (!active) return
    const el = scrollRef.current
    if (!el || typeof ResizeObserver === 'undefined') return
    const ro = new ResizeObserver(syncScroll)
    ro.observe(el)
    return () => ro.disconnect()
  }, [active])

  return (
    <section id="work" className="border-t border-white/10 bg-graphite py-24 sm:py-32">
      <div className="shell">
        <div className="mb-14 flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="label text-ember">Selected work</p>
            <h2 className="display mt-2 text-4xl text-ceramic sm:text-5xl">Systems shipped end to end</h2>
          </div>
          <p className="max-w-md text-sm text-ash">
            Hover any screenshot to look underneath the surface. Open any project to read what was built and why.
          </p>
        </div>

        <div className="grid gap-12 lg:grid-cols-2 lg:gap-x-10 lg:gap-y-16">
          {projects.map((project, index) => (
            <article key={project.id} className={index === 0 ? 'lg:col-span-2' : ''}>
              <button
                type="button"
                onClick={() => onSelect(project.id)}
                className="group block w-full text-left"
              >
                <ProjectScreen project={project} />
                <div className="mt-5 flex flex-wrap items-baseline justify-between gap-4">
                  <div>
                    <h3 className="display text-2xl text-ceramic transition-colors group-hover:text-ember sm:text-3xl">
                      {project.name}
                    </h3>
                    <p className="mt-1.5 max-w-xl text-base text-ash">{project.line}</p>
                  </div>
                  <span className="btn btn-line text-xs text-ceramic">
                    Case study
                    <ArrowRight />
                  </span>
                </div>
              </button>
              <div className="mt-4 flex flex-wrap gap-2">
                {project.stack.map((tech) => (
                  <span
                    key={tech}
                    className="rounded-full border border-white/10 bg-graphite-2/70 px-3 py-1 text-xs text-ash"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </article>
          ))}
        </div>

        {/* Also built */}
        <div className="mt-20 border-t border-white/10 pt-12">
          <p className="label text-ash">Also built</p>
          <div className="mt-6 grid gap-6 sm:grid-cols-2">
            {alsoBuilt.map((item) => (
              <div
                key={item.name}
                className="flex flex-col justify-between rounded-2xl border border-white/10 bg-graphite-2/50 p-6"
              >
                <div>
                  <h3 className="display text-xl text-ceramic">{item.name}</h3>
                  <p className="mt-2 text-sm text-ash">{item.line}</p>
                </div>
                {item.href && (
                  <a
                    href={item.href}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-ember hover:underline"
                  >
                    View on GitHub
                    <ArrowOut />
                  </a>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Case study modal sheet */}
      <dialog
        ref={dialogRef}
        onClose={() => onSelect(null)}
        onClick={(e) => {
          if (e.target === dialogRef.current) onSelect(null)
        }}
        className="sheet fixed inset-0 z-50 m-auto max-h-[90dvh] w-[min(56rem,calc(100vw-2rem))] overflow-hidden rounded-3xl border border-white/15 bg-ink text-ceramic shadow-2xl"
      >
        {active && (
          <div className="relative">
            <div
              ref={scrollRef}
              onScroll={syncScroll}
              className="no-scrollbar max-h-[90dvh] overflow-y-auto p-6 pr-10 sm:p-10 sm:pr-14"
            >
            <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-6">
              <div>
                <span className="label text-ember">
                  {active.kind} · {active.year} · {active.status}
                </span>
                <h2 className="display mt-2 text-3xl text-ceramic sm:text-4xl">{active.name}</h2>
              </div>
              <button
                type="button"
                onClick={() => onSelect(null)}
                aria-label="Close case study"
                className="flex size-10 items-center justify-center rounded-full border border-white/15 text-ash transition-colors hover:border-ceramic hover:text-ceramic"
              >
                <Close />
              </button>
            </div>

            {active.shots && (
              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                {active.shots.map((src, i) => (
                  <img
                    key={src}
                    src={src}
                    alt={active.shotAlt?.[i] ?? active.name}
                    className="aspect-[16/10] w-full rounded-2xl border border-white/10 object-cover object-top"
                  />
                ))}
              </div>
            )}

            <div className="mt-8 grid gap-8 sm:grid-cols-2">
              <div className="space-y-4">
                <h3 className="label text-ash">Overview</h3>
                {active.about.map((para, i) => (
                  <p key={i} className="text-sm leading-relaxed text-ceramic/90">
                    {para}
                  </p>
                ))}
              </div>
              <div>
                <h3 className="label text-ash">What was built</h3>
                <ul className="mt-4 space-y-2.5">
                  {active.built.map((item) => (
                    <li key={item} className="flex items-start gap-2.5 text-sm text-ceramic/90">
                      <span className="mt-2 size-1.5 shrink-0 rounded-full bg-ember" aria-hidden="true" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-6">
              <div className="flex flex-wrap gap-2">
                {active.stack.map((tech) => (
                  <span key={tech} className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-ash">
                    {tech}
                  </span>
                ))}
              </div>
              <div className="flex flex-wrap gap-3">
                {active.live && (
                  <a href={active.live} target="_blank" rel="noreferrer" className="btn btn-ember text-xs">
                    Live site
                    <ArrowOut />
                  </a>
                )}
                {active.source && (
                  <a href={active.source} target="_blank" rel="noreferrer" className="btn btn-line text-xs text-ceramic">
                    Source code
                    <ArrowOut />
                  </a>
                )}
              </div>
            </div>
            </div>

            {/* Custom smooth scroll indicator with G logo knob (no white track background) */}
            {scrollable && (
              <div
                ref={trackRef}
                aria-hidden="true"
                className="pointer-events-none absolute top-24 right-3 bottom-6 w-[3px] rounded-full bg-white/10 sm:top-28 sm:right-4"
              >
                <div
                  className="w-full origin-top rounded-full bg-gradient-to-b from-ember to-ember/40"
                  style={{
                    height: `${Math.max(12, Math.round(scrollRatio * 100))}%`,
                    transition: 'height 80ms linear',
                  }}
                />
                <div
                  className="absolute top-0 left-1/2 -ml-3 flex size-6 items-center justify-center rounded-full border border-ember/80 bg-ink shadow-[0_0_12px_rgba(255,122,31,0.35)] will-change-transform"
                  style={{
                    transform: `translate3d(0, ${scrollRatio * trackTravel}px, 0)`,
                    transition: 'transform 80ms linear',
                  }}
                >
                  <svg viewBox="0 0 32 32" className="size-3.5">
                    <path d="M22.9 10.6A8.8 8.8 0 1 0 24.8 16H16.4" fill="none" stroke="#ff7a1f" strokeWidth="3.8" />
                  </svg>
                </div>
              </div>
            )}
          </div>
        )}
      </dialog>
    </section>
  )
}
