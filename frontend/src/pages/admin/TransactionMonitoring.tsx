import { useCallback, useEffect, useState } from 'react'
import { Flag } from 'lucide-react'
import toast from 'react-hot-toast'
import { PageTransition, Card, Button, Badge, Table, Skeleton } from '../../components/ui'
import { adminService } from '../../services/adminService'
import { formatCurrency, formatDate } from '../../utils/formatters'
import { getErrorMessage } from '../../utils/helpers'
import type { TransactionDto } from '../../types/api'

export default function TransactionMonitoring() {
  const [transactions, setTransactions] = useState<TransactionDto[]>([])
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(0)
  const [totalPages, setTotalPages] = useState(0)
  const [flaggingId, setFlaggingId] = useState<number | null>(null)

  const load = useCallback(() => {
    setLoading(true)
    adminService
      .getTransactions({ page, size: 15 })
      .then(({ data }) => {
        setTransactions(data.content)
        setTotalPages(data.totalPages)
      })
      .catch((e) => toast.error(getErrorMessage(e, 'Failed to load transactions')))
      .finally(() => setLoading(false))
  }, [page])

  useEffect(() => {
    load()
  }, [load])

  const handleFlag = async (id: number) => {
    setFlaggingId(id)
    try {
      await adminService.flagTransaction(id)
      toast.success('Transaction flagged')
      load()
    } catch (e) {
      toast.error(getErrorMessage(e, 'Failed to flag transaction'))
    } finally {
      setFlaggingId(null)
    }
  }

  const columns = [
    { key: 'reference', header: 'Reference' },
    {
      key: 'type',
      header: 'Type',
      render: (row: TransactionDto) => <Badge tone="neutral">{row.type.replace('_', ' ')}</Badge>,
    },
    {
      key: 'amount',
      header: 'Amount',
      render: (row: TransactionDto) => formatCurrency(row.amount),
    },
    { key: 'fromAccountNumber', header: 'From' },
    { key: 'toAccountNumber', header: 'To' },
    {
      key: 'status',
      header: 'Status',
      render: (row: TransactionDto) => (
        <Badge tone={row.status === 'COMPLETED' ? 'success' : 'warning'}>{row.status}</Badge>
      ),
    },
    {
      key: 'flagged',
      header: 'Flagged',
      render: (row: TransactionDto) =>
        row.flagged ? <Badge tone="warning">Yes</Badge> : <Badge tone="neutral">No</Badge>,
    },
    {
      key: 'createdAt',
      header: 'Date',
      render: (row: TransactionDto) => formatDate(row.createdAt),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (row: TransactionDto) => (
        <Button
          variant="ghost"
          loading={flaggingId === row.id}
          disabled={row.flagged}
          onClick={() => handleFlag(row.id)}
          leftIcon={<Flag className="h-4 w-4" />}
        >
          Flag
        </Button>
      ),
    },
  ]

  return (
    <PageTransition>
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Transaction monitoring</h1>
          <p className="mt-2 text-[var(--text-muted)]">Review flagged and high-value flows</p>
        </div>

        <Card>
          {loading ? (
            <Skeleton className="h-72 w-full" />
          ) : (
            <>
              <Table columns={columns} data={transactions} />
              <div className="mt-4 flex items-center justify-between">
                <p className="text-sm text-[var(--text-muted)]">
                  Page {page + 1} of {Math.max(totalPages, 1)}
                </p>
                <div className="flex gap-2">
                  <Button variant="secondary" disabled={page === 0} onClick={() => setPage((p) => p - 1)}>
                    Prev
                  </Button>
                  <Button
                    variant="secondary"
                    disabled={page >= totalPages - 1}
                    onClick={() => setPage((p) => p + 1)}
                  >
                    Next
                  </Button>
                </div>
              </div>
            </>
          )}
        </Card>
      </div>
    </PageTransition>
  )
}
