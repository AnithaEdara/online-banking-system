import { useEffect, useState } from 'react'
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { Wallet, ArrowLeftRight, Bell, CreditCard } from 'lucide-react'
import { PageTransition, Card, StatCard, Badge, Skeleton, EmptyState } from '../../components/ui'
import { dashboardService } from '../../services/accountService'
import { formatCurrency, formatDate } from '../../utils/formatters'
import { getErrorMessage } from '../../utils/helpers'
import type { DashboardDto } from '../../types/api'
import toast from 'react-hot-toast'

export default function Dashboard() {
  const [data, setData] = useState<DashboardDto | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    dashboardService
      .get()
      .then(({ data: d }) => setData(d))
      .catch((e) => toast.error(getErrorMessage(e, 'Failed to load dashboard')))
      .finally(() => setLoading(false))
  }, [])

  return (
    <PageTransition>
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
          <p className="mt-2 text-[var(--text-muted)]">Overview of balances and activity</p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            label="Total balance"
            value={data ? formatCurrency(data.totalBalance) : '—'}
            icon={<Wallet className="h-5 w-5" />}
            loading={loading}
          />
          <StatCard
            label="Accounts"
            value={data ? String(data.accountCount) : '—'}
            icon={<CreditCard className="h-5 w-5" />}
            loading={loading}
          />
          <StatCard
            label="Transactions"
            value={data ? String(data.transactionCount) : '—'}
            icon={<ArrowLeftRight className="h-5 w-5" />}
            loading={loading}
          />
          <StatCard
            label="Unread notifications"
            value={data ? String(data.unreadNotifications) : '—'}
            icon={<Bell className="h-5 w-5" />}
            loading={loading}
          />
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <Card title="Monthly trend" subtitle="Income vs expenses">
            {loading ? (
              <Skeleton className="h-64 w-full rounded-xl" />
            ) : data?.monthlyTrend?.length ? (
              <ResponsiveContainer width="100%" height={280}>
                <AreaChart data={data.monthlyTrend}>
                  <defs>
                    <linearGradient id="incomeGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#C9A227" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#C9A227" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="expenseGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6b7a99" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#6b7a99" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                  <XAxis dataKey="month" stroke="#6b7a99" fontSize={12} />
                  <YAxis stroke="#6b7a99" fontSize={12} tickFormatter={(v) => `$${v}`} />
                  <Tooltip
                    contentStyle={{
                      background: '#0A1628',
                      border: '1px solid rgba(201,162,39,0.3)',
                      borderRadius: '12px',
                    }}
                    formatter={(value) => formatCurrency(Number(value ?? 0))}
                  />
                  <Area
                    type="monotone"
                    dataKey="income"
                    stroke="#C9A227"
                    fill="url(#incomeGrad)"
                    strokeWidth={2}
                  />
                  <Area
                    type="monotone"
                    dataKey="expense"
                    stroke="#6b7a99"
                    fill="url(#expenseGrad)"
                    strokeWidth={2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <EmptyState title="No trend data" description="Activity will appear here over time" />
            )}
          </Card>

          <Card title="Recent transactions" subtitle="Latest movements">
            {loading ? (
              <div className="space-y-3">
                {[1, 2, 3, 4].map((i) => (
                  <Skeleton key={i} className="h-14 w-full" />
                ))}
              </div>
            ) : data?.recentTransactions?.length ? (
              <ul className="space-y-3">
                {data.recentTransactions.map((tx) => (
                  <li
                    key={tx.id}
                    className="flex items-center justify-between rounded-xl border border-[var(--border-subtle)] bg-[#0A1628]/20 px-4 py-3"
                  >
                    <div>
                      <p className="font-medium">{tx.description ?? tx.type.replace('_', ' ')}</p>
                      <p className="text-xs text-[var(--text-muted)]">{formatDate(tx.createdAt)}</p>
                    </div>
                    <div className="text-right">
                      <p
                        className={`font-semibold ${tx.type === 'WITHDRAW' || tx.type === 'TRANSFER_OUT' ? 'text-red-400' : 'text-emerald-400'}`}
                      >
                        {tx.type === 'WITHDRAW' || tx.type === 'TRANSFER_OUT' ? '-' : '+'}
                        {formatCurrency(tx.amount)}
                      </p>
                      <Badge tone={tx.status === 'COMPLETED' ? 'success' : 'warning'}>{tx.status}</Badge>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <EmptyState title="No transactions yet" description="Your recent activity will show here" />
            )}
          </Card>
        </div>
      </div>
    </PageTransition>
  )
}
