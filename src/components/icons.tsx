import type { SVGProps } from 'react'

const Icon = ({ children, ...p }: SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="square" aria-hidden="true" {...p}>
    {children}
  </svg>
)
type P = SVGProps<SVGSVGElement>

export const ArrowOut = (p: P) => <Icon className="nudge" {...p}><path d="M7 17 17 7M9 7h8v8" /></Icon>
export const ArrowDown = (p: P) => <Icon {...p}><path d="M12 5v14M6 13l6 6 6-6" /></Icon>
export const ArrowLeft = (p: P) => <Icon {...p}><path d="M19 12H5M11 6l-6 6 6 6" /></Icon>
export const ArrowRight = (p: P) => <Icon {...p}><path d="M5 12h14M13 6l6 6-6 6" /></Icon>
export const Close = (p: P) => <Icon {...p}><path d="m6 6 12 12M18 6 6 18" /></Icon>
export const Plus = (p: P) => <Icon {...p}><path d="M12 6v12M6 12h12" /></Icon>
export const Check = (p: P) => <Icon {...p}><path d="m5 12.5 4.5 4.5L19 7.5" /></Icon>
export const Copy = (p: P) => <Icon {...p}><path d="M9 9h11v11H9zM5 15H4V4h11v1" /></Icon>
export const Menu = (p: P) => <Icon {...p}><path d="M4 8h16M4 16h16" /></Icon>
export const Scan = (p: P) => <Icon {...p}><path d="M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4M4 12h16" /></Icon>
export const Monogram = (p: P) => (
  <svg viewBox="0 0 32 32" width="32" height="32" aria-hidden="true" {...p}>
    <rect width="32" height="32" rx="8" fill="#17191b" />
    <path d="M22.9 10.6A8.8 8.8 0 1 0 24.8 16H16.4" fill="none" stroke="#ff7a1f" strokeWidth="3.6" />
  </svg>
)
