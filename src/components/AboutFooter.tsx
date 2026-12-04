import { useEffect, useState } from 'react'
import { about, profile } from '../data/content'
import { ArrowOut, Check, Copy, Monogram } from './icons'

function formatAccraTime() {
  return new Intl.DateTimeFormat('en-GB', {
    timeZone: profile.timeZone,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).format(new Date())
}

export function AboutFooter() {
  const [time, setTime] = useState(formatAccraTime)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    const id = window.setInterval(() => setTime(formatAccraTime()), 1000)
    return () => window.clearInterval(id)
  }, [])

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      // Fallback if clipboard is unavailable
    }
  }

  return (
    <footer id="about" className="border-t border-white/10 bg-graphite pt-24 pb-12 sm:pt-32">
      <div className="shell">
        <div className="grid gap-12 lg:grid-cols-[1.2fr_0.8fr] lg:gap-16">
          <div>
            <p className="label text-ember">About</p>
            <h2 className="display mt-2 text-3xl text-ceramic sm:text-5xl">
              {profile.firstName} {profile.lastName}
            </h2>
            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-ash">{about}</p>

            <div className="mt-8 flex flex-wrap gap-3">
              {profile.motto.map((line) => (
                <span
                  key={line}
                  className="rounded-full border border-white/12 bg-ink/60 px-4 py-2 text-sm font-medium text-ceramic"
                >
                  {line}
                </span>
              ))}
            </div>
          </div>

          <div id="contact" className="rounded-3xl border border-white/12 bg-ink p-6 sm:p-8">
            <p className="label text-ash">Contact &amp; availability</p>
            <p className="mt-3 text-sm text-ash">
              {profile.place} · Local time{' '}
              <span className="font-mono font-semibold text-ceramic tabular-nums">{time} GMT</span>
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-2">
              <a
                href={`mailto:${profile.email}`}
                className="btn btn-ember flex-1 text-sm"
              >
                {profile.email}
              </a>
              <button
                type="button"
                onClick={copyEmail}
                aria-label="Copy email address"
                className="btn btn-line px-4 text-sm text-ceramic"
              >
                {copied ? <Check /> : <Copy />}
                {copied ? 'Copied' : 'Copy'}
              </button>
            </div>

            <div className="mt-6 flex flex-wrap gap-3 border-t border-white/10 pt-5">
              <a
                href={profile.github}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-ceramic hover:text-ember"
              >
                GitHub
                <ArrowOut />
              </a>
              <a
                href={profile.linkedin}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-ceramic hover:text-ember"
              >
                LinkedIn
                <ArrowOut />
              </a>
            </div>
          </div>
        </div>

        <div className="mt-16 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-8 text-xs text-ash">
          <div className="flex items-center gap-3">
            <Monogram />
            <span>
              {profile.firstName} {profile.lastName} · {profile.role}
            </span>
          </div>
          <p>Built with React, Three.js, TypeScript &amp; Tailwind CSS.</p>
        </div>
      </div>
    </footer>
  )
}
