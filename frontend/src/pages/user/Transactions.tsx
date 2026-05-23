import { useCallback, useEffect, useState } from 'react'
import { Download, ChevronLeft, ChevronRight } from 'lucide-react'
import toast from 'react-hot-toast'
import { PageTransition, Card, Button, Badge, Table, Skeleton, Input } from '../../components/ui'
import { transactionService } from '../../services/transactionService'
import { accountService } from '../../services/accountService'
import { formatCurrency, formatDate } from '../../utils/formatters'
import { getErrorMessage, downloadBlob } from '../../utils/helpers'
import type { TransactionDto, AccountDto } from '../../types/api'

function exportCsv(rows: TransactionDto[]) {
  const headers = ['Reference', 'Type', 'Amount', 'Status', 'From', 'To', 'Date', 'Description']
  const lines = rows.map((tx) =>
    [
      tx.reference,
      tx.type,
      tx.amount,
      tx.status,
      tx.fromAccountNumber ?? '',
      tx.toAccountNumber ?? '',
      tx.createdAt,
      tx.description ?? '',
    ]
      .map((v) => `"${String(v).replace(/"/g, '""')}"`)
      .join(','),
  )
  const csv = [headers.join(','), ...lines].join('\n')
  downloadBlob(new Blob([csv], { type: 'text/csv' }), `transactions-${Date.now()}.csv`)
}

export default function Transactions() {
  const [transactions, setTransactions] = useState<TransactionDto[]>([])
  const [accounts, setAccounts] = useState<AccountDto[]>([])
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(0)
  const [totalPages, setTotalPages] = useState(0)
  const [type, setType] = useState('')
  const [search, setSearch] = useState('')
  const [fromDate, setFromDate] = useState('')
  const [toDate, setToDate] = useState('')
  const [statementAccountId, setStatementAccountId] = useState<number | ''>('')

  const load = useCallback(() => {
    setLoading(true)
    transactionService
      .list({
        page,
        size: 10,
        type: type || undefined,
        search: search || undefined,
        fromDate: fromDate || undefined,
        toDate: toDate || undefined,
      })
      .then(({ data }) => {
        setTransactions(data.content)
        setTotalPages(data.totalPages)
      })
      .catch((e) => toast.error(getErrorMessage(e, 'Failed to load transactions')))
      .finally(() => setLoading(false))
  }, [page, type, search, fromDate, toDate])

  useEffect(() => {
    accountService.list().then(({ data }) => {
      setAccounts(data)
      if (data.length) setStatementAccountId(data[0].id)
    })
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const handleDownloadStatement = async () => {
    if (!statementAccountId || !fromDate || !toDate) {
      toast.error('Select account and date range for statement')
      return
    }
    try {
      const { data } = await transactionService.downloadStatement(
        Number(statementAccountId),
        fromDate,
        toDate,
      )
      downloadBlob(data as Blob, `statement-${fromDate}-${toDate}.csv`)
      toast.success('Statement downloaded')
    } catch (e) {
      toast.error(getErrorMessage(e, 'Download failed'))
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
    {
      key: 'status',
      header: 'Status',
      render: (row: TransactionDto) => (
        <Badge tone={row.status === 'COMPLETED' ? 'success' : 'warning'}>{row.status}</Badge>
      ),
    },
    {
      key: 'createdAt',
      header: 'Date',
      render: (row: TransactionDto) => formatDate(row.createdAt),
    },
  ]

  return (
    <PageTransition>
      <div className="space-y-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Transactions</h1>
            <p className="mt-2 text-[var(--text-muted)]">Search and filter your history</p>
          </div>
          <Button
            variant="secondary"
            leftIcon={<Download className="h-4 w-4" />}
            onClick={() => exportCsv(transactions)}
          >
            Export CSV
          </Button>
        </div>

        <Card title="Filters">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
            <div>
              <label className="mb-1.5 block text-sm text-[var(--text-secondary)]">Type</label>
              <select
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)]/60 px-3 py-2 text-sm"
                value={type}
                onChange={(e) => {
                  setPage(0)
                  setType(e.target.value)
                }}
              >
                <option value="">All types</option>
                <option value="DEPOSIT">Deposit</option>
                <option value="WITHDRAW">Withdraw</option>
                <option value="TRANSFER_IN">Transfer In</option>
                <option value="TRANSFER_OUT">Transfer Out</option>
              </select>
            </div>
            <Input
              label="Search"
              placeholder="Reference or description"
              value={search}
              onChange={(e) => {
                setPage(0)
                setSearch(e.target.value)
              }}
            />
            <Input
              label="From date"
              type="date"
              value={fromDate}
              onChange={(e) => {
                setPage(0)
                setFromDate(e.target.value)
              }}
            />
            <Input
              label="To date"
              type="date"
              value={toDate}
              onChange={(e) => {
                setPage(0)
                setToDate(e.target.value)
              }}
            />
            <div className="flex items-end">
              <Button
                variant="secondary"
                className="w-full"
                onClick={() => {
                  setType('')
                  setSearch('')
                  setFromDate('')
                  setToDate('')
                  setPage(0)
                }}
              >
                Clear
              </Button>
            </div>
          </div>
        </Card>

        <Card title="Statement download">
          <div className="flex flex-wrap items-end gap-4">
            <div className="min-w-[180px]">
              <label className="mb-1.5 block text-sm text-[var(--text-secondary)]">Account</label>
              <select
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)]/60 px-3 py-2 text-sm"
                value={statementAccountId}
                onChange={(e) => setStatementAccountId(Number(e.target.value))}
              >
                {accounts.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.accountNumber}
                  </option>
                ))}
              </select>
            </div>
            <Input label="From" type="date" value={fromDate} onChange={(e) => setFromDate(e.target.value)} />
            <Input label="To" type="date" value={toDate} onChange={(e) => setToDate(e.target.value)} />
            <Button leftIcon={<Download className="h-4 w-4" />} onClick={handleDownloadStatement}>
              Download Statement
            </Button>
          </div>
        </Card>

        <Card>
          {loading ? (
            <Skeleton className="h-64 w-full" />
          ) : (
            <>
              <Table columns={columns} data={transactions} />
              <div className="mt-4 flex items-center justify-between">
                <p className="text-sm text-[var(--text-muted)]">
                  Page {page + 1} of {Math.max(totalPages, 1)}
                </p>
                <div className="flex gap-2">
                  <Button
                    variant="secondary"
                    disabled={page === 0}
                    onClick={() => setPage((p) => p - 1)}
                    leftIcon={<ChevronLeft className="h-4 w-4" />}
                  >
                    Prev
                  </Button>
                  <Button
                    variant="secondary"
                    disabled={page >= totalPages - 1}
                    onClick={() => setPage((p) => p + 1)}
                    leftIcon={<ChevronRight className="h-4 w-4" />}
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
