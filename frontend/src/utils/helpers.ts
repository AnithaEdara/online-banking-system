import { formatCurrency, formatDate } from '../utils/formatters'

export { formatCurrency, formatDate }

export function getErrorMessage(error: unknown, fallback = 'Something went wrong'): string {
  const err = error as { response?: { data?: { message?: string } } }
  return err?.response?.data?.message ?? fallback
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = window.URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  window.URL.revokeObjectURL(url)
}
