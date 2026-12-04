import { useEffect, useRef, useState } from 'react'
import { layers, profile, projects } from '../data/content'
import { ACT, LAYERS, Machine, progressFor, type Frame } from '../lib/machine'
import { ArrowDown, ArrowRight, Scan } from './icons'

interface Props {
  xray: boolean
  onToggleXray: () => void
  onSelectProject: (id: string) => void
}

export function MachineStage({ xray, onToggleXray, onSelectProject }: Props) {
  const wrapRef = useRef<HTMLDivElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const machineRef = useRef<Machine | null>(null)

  const [progress, setProgress] = useState(0)
  const [frame, setFrame] = useState<Frame>({ x: 0.5, y: 0.5, active: -1, open: 0 })

  useEffect(() => {
    const canvas = canvasRef.current
    const stage = stageRef.current
    const wrap = wrapRef.current
    if (!canvas || !stage || !wrap) return

    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false

    const scrollToProgress = (p: number) => {
      const rect = wrap.getBoundingClientRect()
      const maxScroll = Math.max(1, wrap.offsetHeight - window.innerHeight)
      const top = window.scrollY + rect.top + p * maxScroll
      window.scrollTo({ top, behavior: reduced ? 'auto' : 'smooth' })
    }

    const machine = new Machine({
      canvas,
      reduced,
      onFrame: (next) => setFrame(next),
      onPick: (layer) => scrollToProgress(progressFor(layer)),
    })
    machineRef.current = machine

    const resize = () => {
      const { clientWidth, clientHeight } = stage
      if (clientWidth && clientHeight) machine.resize(clientWidth, clientHeight)
    }
    resize()

    const ro = new ResizeObserver(resize)
    ro.observe(stage)

    const onScroll = () => {
      const rect = wrap.getBoundingClientRect()
      const maxScroll = Math.max(1, wrap.offsetHeight - window.innerHeight)
      const p = Math.min(1, Math.max(0, -rect.top / maxScroll))
      setProgress(p)
      machine.setProgress(p)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })

    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) machine.start()
        else machine.stop()
      },
      { threshold: 0.01 },
    )
    io.observe(wrap)

    return () => {
      io.disconnect()
      ro.disconnect()
      window.removeEventListener('scroll', onScroll)
      machine.dispose()
      machineRef.current = null
    }
  }, [])

  useEffect(() => {
    machineRef.current?.setXray(xray)
  }, [xray])

  const scrollToProgress = (p: number) => {
    const wrap = wrapRef.current
    if (!wrap) return
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
    const maxScroll = Math.max(1, wrap.offsetHeight - window.innerHeight)
    const top = window.scrollY + wrap.getBoundingClientRect().top + p * maxScroll
    window.scrollTo({ top, behavior: reduced ? 'auto' : 'smooth' })
  }

  const inHero = progress < ACT.open * 0.9
  const inOverview = progress >= ACT.open * 0.9 && progress < ACT.layers
  const activeLayer = frame.active

  return (
    <section id="machine" ref={wrapRef} className="machine relative">
      <div ref={stageRef} className="stage">
        {/* Hero title sits behind the 3D machine (z-0) so the machine overlaps it */}
        <div
          className={`pointer-events-none absolute inset-x-0 top-0 z-0 pt-22 transition-opacity duration-500 sm:pt-24 ${
            inHero ? 'opacity-100' : 'opacity-0'
          }`}
        >
          <div className="shell w-full">
            <p className="rise label text-ash" style={{ '--d': '0.15s' } as React.CSSProperties}>
              {profile.role} · {profile.place}
            </p>
            <h1 className="display hero-name mt-2 text-ceramic/90 uppercase" aria-label={profile.firstName}>
              <span className="slats">
                {profile.firstName.split('').map((ch, i) => (
                  <span key={i} style={{ '--i': i } as React.CSSProperties}>
                    {ch}
                  </span>
                ))}
              </span>
            </h1>
          </div>
        </div>

        {/* 3D Machine canvas sits above the title (z-10) */}
        <canvas ref={canvasRef} className="z-10" aria-label="Interactive 3D stack of five engineering layers" />

        {/* Interactive Hero content sits above the canvas (z-20) */}
        <div
          className={`pointer-events-none relative z-20 flex h-full flex-col justify-end pt-[clamp(10.5rem,22vh,15rem)] pb-24 transition-opacity duration-500 sm:pb-28 ${
            inHero ? 'opacity-100' : 'opacity-0'
          }`}
        >
          <div className="shell flex w-full flex-wrap items-end justify-between gap-6">
            <div className="rise pointer-events-auto grid max-w-md gap-5" style={{ '--d': '0.35s' } as React.CSSProperties}>
              {/* Compact stack & motto block filling the space under GYARTENG */}
              <div className="hidden gap-3 rounded-2xl border border-white/10 bg-ink/55 p-4 backdrop-blur-md sm:grid">
                <div className="flex items-center justify-between gap-3">
                  <span className="label text-xs text-ember">Full-stack architecture</span>
                  <span className="text-xs text-ash">{projects.length} shipped systems</span>
                </div>
                <p className="text-sm font-medium text-ceramic/90">
                  {profile.motto.join(' ')}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {layers.map((layer, i) => (
                    <button
                      key={layer.id}
                      type="button"
                      onClick={() => scrollToProgress(progressFor(i))}
                      className="rounded-full border border-white/12 bg-white/5 px-2.5 py-1 text-[11px] font-medium text-ash transition-colors hover:border-ember/70 hover:bg-ember/15 hover:text-ceramic"
                    >
                      0{i + 1} {layer.name}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-lg leading-relaxed text-ceramic/90">{profile.pitch}</p>
                <div className="mt-5 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => scrollToProgress(progressFor(0))}
                    className="btn btn-ember text-sm"
                  >
                    Inspect the machine
                    <ArrowDown />
                  </button>
                  <a href="#work" className="btn btn-line text-sm text-ceramic">
                    Selected work
                    <ArrowRight />
                  </a>
                </div>
              </div>
            </div>

            <div className="rise pointer-events-auto hidden items-center gap-3 rounded-2xl border border-white/10 bg-ink/60 px-4 py-3 backdrop-blur-md sm:flex" style={{ '--d': '0.6s' } as React.CSSProperties}>
              <span className="size-2 rounded-full bg-ember" aria-hidden="true" />
              <span className="label text-ash">Now building: {profile.now}</span>
            </div>
          </div>
        </div>

        {/* Overview overlay */}
        <div
          className={`pointer-events-none absolute inset-x-0 top-24 z-20 transition-all duration-500 ${
            inOverview ? 'translate-y-0 opacity-100' : '-translate-y-4 opacity-0'
          }`}
        >
          <div className="shell">
            <p className="label text-ember">Architecture</p>
            <h2 className="display mt-2 max-w-xl text-3xl text-ceramic sm:text-5xl">
              Five layers, one machine.
            </h2>
            <p className="mt-3 max-w-md text-sm text-ash">
              Drag the block to orbit, or click any plate to inspect what runs inside it.
            </p>
          </div>
        </div>

        {/* Layer cards synced to active plate */}
        <div className="pointer-events-none absolute inset-0 z-20 flex items-end pb-24 sm:items-center sm:pb-0">
          <div className="shell relative w-full">
            <div className="relative max-w-md">
              {layers.map((layer, i) => {
                const isOn = activeLayer === i && progress >= ACT.layers
                const isPast = activeLayer > i
                return (
                  <article
                    key={layer.id}
                    data-on={isOn}
                    data-past={isPast}
                    className={`layer-card rounded-3xl border border-white/15 bg-ink/82 p-6 shadow-2xl backdrop-blur-xl sm:p-7 ${
                      i === 0 ? 'relative' : 'absolute inset-0'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-4">
                      <span className="label text-ember">
                        0{i + 1} / 0{LAYERS} · {layer.name}
                      </span>
                      <span className="text-xs text-ash">{layer.line}</span>
                    </div>
                    <h3 className="display mt-3 text-2xl text-ceramic sm:text-3xl">{layer.name}</h3>
                    <p className="mt-3 text-[0.98rem] leading-relaxed text-ash">{layer.body}</p>

                    <div className="mt-5 flex flex-wrap gap-1.5">
                      {layer.tools.map((tool) => (
                        <span
                          key={tool}
                          className="rounded-full border border-white/12 bg-white/5 px-3 py-1 text-xs font-medium text-ceramic"
                        >
                          {tool}
                        </span>
                      ))}
                    </div>

                    {layer.usedIn.length > 0 && (
                      <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-white/10 pt-4">
                        <span className="text-xs text-ash">Shipped in:</span>
                        {layer.usedIn.map((pid) => {
                          const proj = projects.find((p) => p.id === pid)
                          if (!proj) return null
                          return (
                            <button
                              key={pid}
                              type="button"
                              onClick={() => onSelectProject(pid)}
                              className="rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-ceramic transition-colors hover:bg-ember hover:text-ink"
                            >
                              {proj.name}
                            </button>
                          )
                        })}
                      </div>
                    )}
                  </article>
                )
              })}
            </div>
          </div>
        </div>

        {/* Bottom HUD: compact layer scrubber + X-ray toggle aligned right so left content stays clear */}
        <div className="pointer-events-none absolute inset-x-0 bottom-5 z-20">
          <div className="shell flex flex-wrap items-center justify-end gap-3">
            <div className="pointer-events-auto flex w-full items-center gap-3 rounded-full border border-white/12 bg-ink/80 px-4 py-1 backdrop-blur-xl sm:w-72">
              <span className="label shrink-0 text-[11px] text-ash">
                {activeLayer >= 0 ? `0${activeLayer + 1} ${layers[activeLayer].name}` : 'Stack'}
              </span>
              <input
                type="range"
                min={0}
                max={100}
                value={Math.round(progress * 100)}
                onChange={(e) => scrollToProgress(Number(e.target.value) / 100)}
                aria-label="Scroll through the 5 machine layers"
                style={{ '--fill': `${Math.round(progress * 100)}%` } as React.CSSProperties}
                className="range"
              />
            </div>

            <button
              type="button"
              onClick={onToggleXray}
              aria-pressed={xray}
              className={`pointer-events-auto btn text-xs ${
                xray ? 'btn-ember' : 'btn-line bg-ink/80 text-ceramic backdrop-blur-xl'
              }`}
            >
              <Scan />
              {xray ? 'X-ray on' : 'X-ray'}
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}
