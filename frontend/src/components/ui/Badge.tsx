import type { ReactNode } from 'react'

type Tone = 'gold' | 'success' | 'warning' | 'neutral'

const tones: Record<Tone, string> = {
  gold: 'bg-[#C9A227]/15 text-[#E4C65A] border-[#C9A227]/30',
  success: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  warning: 'bg-amber-500/15 text-amber-200 border-amber-500/30',
  neutral: 'bg-white/5 text-[var(--text-secondary)] border-[var(--border-subtle)]',
}

export function Badge({ children, tone = 'neutral' }: { children: ReactNode; tone?: Tone }) {
  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${tones[tone]}`}>
      {children}
    </span>
  )
}
