import { useEffect, useState } from 'react'
import {
  Line,
  LineChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  Legend,
} from 'recharts'
import toast from 'react-hot-toast'
import { PageTransition, Card, Skeleton } from '../../components/ui'
import { adminService } from '../../services/adminService'
import { formatCurrency } from '../../utils/formatters'
import { getErrorMessage } from '../../utils/helpers'
import type { AdminDashboardDto } from '../../types/api'

export default function Analytics() {
  const [stats, setStats] = useState<AdminDashboardDto | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    adminService
      .getStats()
      .then(({ data }) => setStats(data))
      .catch((e) => toast.error(getErrorMessage(e, 'Failed to load analytics')))
      .finally(() => setLoading(false))
  }, [])

  return (
    <PageTransition>
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Analytics</h1>
          <p className="mt-2 text-[var(--text-muted)]">Volume, cohorts, and channel performance</p>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <Card title="Transaction volume" subtitle="Count and value by month">
            {loading ? (
              <Skeleton className="h-80 w-full" />
            ) : (
              <ResponsiveContainer width="100%" height={320}>
                <LineChart data={stats?.transactionTrend ?? []}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                  <XAxis dataKey="month" stroke="#6b7a99" fontSize={12} />
                  <YAxis yAxisId="left" stroke="#C9A227" fontSize={12} />
                  <YAxis yAxisId="right" orientation="right" stroke="#6b7a99" fontSize={12} />
                  <Tooltip
                    contentStyle={{
                      background: '#0A1628',
                      border: '1px solid rgba(201,162,39,0.3)',
                      borderRadius: '12px',
                    }}
                    formatter={(value, name) =>
                      name === 'volume' ? formatCurrency(Number(value ?? 0)) : String(value ?? '')
                    }
                  />
                  <Legend />
                  <Line yAxisId="left" type="monotone" dataKey="transactions" stroke="#C9A227" strokeWidth={2} />
                  <Line yAxisId="right" type="monotone" dataKey="volume" stroke="#6b7a99" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            )}
          </Card>

          <Card title="User growth" subtitle="Monthly new users">
            {loading ? (
              <Skeleton className="h-80 w-full" />
            ) : (
              <ResponsiveContainer width="100%" height={320}>
                <BarChart data={stats?.userGrowth ?? []}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                  <XAxis dataKey="month" stroke="#6b7a99" fontSize={12} />
                  <YAxis stroke="#6b7a99" fontSize={12} />
                  <Tooltip
                    contentStyle={{
                      background: '#0A1628',
                      border: '1px solid rgba(201,162,39,0.3)',
                      borderRadius: '12px',
                    }}
                  />
                  <Bar dataKey="users" fill="#C9A227" radius={[8, 8, 0, 0]} name="New users" />
                </BarChart>
              </ResponsiveContainer>
            )}
          </Card>
        </div>

        <Card title="Platform overview" subtitle="Key metrics at a glance">
          {loading ? (
            <Skeleton className="h-32 w-full" />
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                { label: 'Total users', value: stats?.totalUsers },
                { label: 'Active users', value: stats?.activeUsers },
                { label: 'Total accounts', value: stats?.totalAccounts },
                { label: 'Flagged txns', value: stats?.flaggedTransactions },
                { label: 'Total balance', value: stats ? formatCurrency(stats.totalBalance) : '—' },
                { label: 'Total deposits', value: stats ? formatCurrency(stats.totalDeposits) : '—' },
                { label: 'Revenue', value: stats ? formatCurrency(stats.revenueMetrics) : '—' },
                { label: 'Transactions', value: stats?.totalTransactions },
              ].map(({ label, value }) => (
                <div
                  key={label}
                  className="rounded-xl border border-[var(--border-subtle)] bg-[#0A1628]/20 p-4"
                >
                  <p className="text-sm text-[var(--text-muted)]">{label}</p>
                  <p className="mt-1 text-xl font-bold">{value ?? '—'}</p>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </PageTransition>
  )
}
