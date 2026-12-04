import { useEffect, useMemo, useRef, useState } from 'react'
import { layers, profile, projects } from '../data/content'
import { progressFor } from '../lib/machine'
import { ArrowRight, Close, Scan } from './icons'

interface Props {
  open: boolean
  onClose: () => void
  onSelectProject: (id: string) => void
  onToggleXray: () => void
  xray: boolean
}

export function CommandPalette({ open, onClose, onSelectProject, onToggleXray, xray }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [query, setQuery] = useState('')

  useEffect(() => {
    const d = dialogRef.current
    if (!d) return
    if (open && !d.open) {
      setQuery('')
      d.showModal()
    } else if (!open && d.open) {
      d.close()
    }
  }, [open])

  const jumpToLayer = (index: number) => {
    onClose()
    const el = document.getElementById('machine')
    if (!el) return
    const maxScroll = Math.max(1, el.offsetHeight - window.innerHeight)
    const top = window.scrollY + el.getBoundingClientRect().top + progressFor(index) * maxScroll
    window.scrollTo({ top, behavior: 'smooth' })
  }

  const jumpToId = (id: string) => {
    onClose()
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
  }

  const items = useMemo(() => {
    const base = [
      { group: 'Sections', label: 'The Machine (3D Stack)', action: () => jumpToId('machine') },
      { group: 'Sections', label: 'Selected Work', action: () => jumpToId('work') },
      { group: 'Sections', label: 'Engineering Decisions', action: () => jumpToId('decisions') },
      { group: 'Sections', label: 'About & Contact', action: () => jumpToId('about') },
      {
        group: 'Actions',
        label: xray ? 'Disable X-ray wireframe' : 'Enable X-ray wireframe',
        action: () => {
          onToggleXray()
          onClose()
        },
      },
      {
        group: 'Actions',
        label: `Copy email (${profile.email})`,
        action: () => {
          navigator.clipboard?.writeText(profile.email)
          onClose()
        },
      },
      ...layers.map((l, i) => ({
        group: 'Machine Layers',
        label: `0${i + 1} · ${l.name} — ${l.line}`,
        action: () => jumpToLayer(i),
      })),
      ...projects.map((p) => ({
        group: 'Projects',
        label: `${p.name} — ${p.kind}`,
        action: () => {
          onClose()
          onSelectProject(p.id)
        },
      })),
    ]

    const q = query.trim().toLowerCase()
    return q ? base.filter((i) => i.label.toLowerCase().includes(q) || i.group.toLowerCase().includes(q)) : base
  }, [query, xray])

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose()
      }}
      className="palette fixed inset-0 z-50 m-auto w-[min(36rem,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-white/15 bg-ink text-ceramic shadow-2xl"
    >
      <div className="flex items-center gap-3 border-b border-white/10 px-4 py-3">
        <Scan className="text-ember" />
        <input
          type="search"
          autoFocus
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Jump to a layer, project, or action..."
          className="w-full bg-transparent text-sm text-ceramic placeholder:text-ash focus:outline-none"
        />
        <button
          type="button"
          onClick={onClose}
          aria-label="Close palette"
          className="rounded-lg p-1 text-ash hover:text-ceramic"
        >
          <Close />
        </button>
      </div>

      <ul className="max-h-80 overflow-y-auto p-2">
        {items.length === 0 ? (
          <li className="px-4 py-6 text-center text-sm text-ash">Nothing matched “{query}”.</li>
        ) : (
          items.map((item) => (
            <li key={item.group + item.label}>
              <button
                type="button"
                onClick={item.action}
                className="flex w-full items-center justify-between gap-4 rounded-xl px-3 py-2.5 text-left text-sm transition-colors hover:bg-white/10"
              >
                <span>
                  <span className="mr-2 text-[11px] font-semibold tracking-wider uppercase text-ember">
                    {item.group}
                  </span>
                  <span className="text-ceramic">{item.label}</span>
                </span>
                <ArrowRight className="shrink-0 text-ash" />
              </button>
            </li>
          ))
        )}
      </ul>
    </dialog>
  )
}
