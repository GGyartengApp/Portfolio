import { useEffect, useState } from 'react'
import { AboutFooter } from './components/AboutFooter'
import { CommandPalette } from './components/CommandPalette'
import { DecisionsSection } from './components/DecisionsSection'
import { Menu, Monogram, Scan } from './components/icons'
import { MachineStage } from './components/MachineStage'
import { WorkSection } from './components/WorkSection'
import { profile } from './data/content'

export default function App() {
  const [xray, setXray] = useState(false)
  const [selectedProject, setSelectedProject] = useState<string | null>(null)
  const [paletteOpen, setPaletteOpen] = useState(false)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setPaletteOpen((v) => !v)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  return (
    <div className="min-h-dvh bg-graphite text-ceramic">
      {/* Floating top navigation */}
      <header className="fixed inset-x-0 top-0 z-40 px-4 pt-3 sm:px-6">
        <div className="mx-auto flex h-13 max-w-5xl items-center justify-between gap-3 rounded-full border border-white/12 bg-ink/75 px-3.5 shadow-lg backdrop-blur-xl sm:px-5">
          <a href="#machine" className="flex items-center gap-2.5 font-display text-sm tracking-tight text-ceramic">
            <Monogram className="size-7" />
            <span>{profile.firstName}</span>
          </a>

          <nav aria-label="Primary" className="hidden items-center gap-1 md:flex">
            {[
              ['#machine', 'Machine'],
              ['#work', 'Work'],
              ['#decisions', 'Decisions'],
              ['#about', 'About'],
            ].map(([href, label]) => (
              <a
                key={href}
                href={href}
                className="rounded-full px-3.5 py-1.5 text-xs font-medium text-ash transition-colors hover:bg-white/10 hover:text-ceramic"
              >
                {label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setXray((v) => !v)}
              aria-pressed={xray}
              title="Toggle X-ray wireframe"
              className={`hidden items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors sm:inline-flex ${
                xray
                  ? 'border-ember bg-ember text-ink'
                  : 'border-white/12 bg-white/5 text-ash hover:text-ceramic'
              }`}
            >
              <Scan className="size-3.5" />
              X-ray
            </button>

            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              aria-label="Open command palette"
              className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/5 px-3 py-1.5 text-xs font-medium text-ceramic transition-colors hover:border-white/30 hover:bg-white/10"
            >
              <Menu className="size-3.5 md:hidden" />
              <span className="hidden md:inline">Jump</span>
              <kbd className="hidden rounded bg-white/10 px-1.5 py-0.5 font-mono text-[10px] text-ash md:inline">
                ⌘K
              </kbd>
            </button>
          </div>
        </div>
      </header>

      <main>
        <MachineStage
          xray={xray}
          onToggleXray={() => setXray((v) => !v)}
          onSelectProject={setSelectedProject}
        />
        <WorkSection
          selectedId={selectedProject}
          onSelect={setSelectedProject}
        />
        <DecisionsSection onSelectProject={setSelectedProject} />
      </main>

      <AboutFooter />

      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        onSelectProject={setSelectedProject}
        onToggleXray={() => setXray((v) => !v)}
        xray={xray}
      />
    </div>
  )
}
