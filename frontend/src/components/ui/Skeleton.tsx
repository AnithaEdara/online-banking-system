interface SkeletonProps { className?: string }

export function Skeleton({ className = '' }: SkeletonProps) {
  return (
    <div
      className={`animate-pulse rounded-lg bg-gradient-to-r from-[#1A2744]/40 via-[#1A2744]/70 to-[#1A2744]/40 ${className}`}
    />
  )
}
