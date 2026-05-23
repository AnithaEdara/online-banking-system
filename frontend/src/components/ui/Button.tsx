import type { ButtonHTMLAttributes, ReactNode } from 'react'

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
  loading?: boolean
  leftIcon?: ReactNode
}

const variants: Record<Variant, string> = {
  primary: 'bg-[#C9A227] text-[#060D18] hover:bg-[#E4C65A] glow-gold font-semibold',
  secondary: 'glass-panel text-[var(--text-primary)] hover:border-[#C9A227]/40',
  ghost: 'bg-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-white/5',
  danger: 'bg-red-600/90 text-white hover:bg-red-500',
}

export function Button({
  variant = 'primary',
  loading,
  leftIcon,
  className = '',
  children,
  disabled,
  type = 'button',
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm transition-all disabled:opacity-50 ${variants[variant]} ${className}`}
      disabled={disabled || loading}
      {...props}
    >
      {leftIcon}
      {loading ? 'Please wait…' : children}
    </button>
  )
}
