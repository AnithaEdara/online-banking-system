import type { ReactNode } from 'react'
import { Skeleton } from './Skeleton'

export function StatCard({
  label,
  value,
  delta,
  icon,
  loading,
}: {
  label: string
  value: string
  delta?: string
  icon?: ReactNode
  loading?: boolean
}) {
  return (
    <div className="glass-panel p-5">
      <div className="flex items-start justify-between">
        <p className="text-sm text-[var(--text-muted)]">{label}</p>
        {icon && <div className="text-[#C9A227]">{icon}</div>}
      </div>
      {loading ? (
        <Skeleton className="mt-3 h-8 w-32" />
      ) : (
        <>
          <p className="mt-2 text-2xl font-bold tracking-tight">{value}</p>
          {delta && <p className="mt-1 text-xs text-emerald-400">{delta}</p>}
        </>
      )}
    </div>
  )
}
