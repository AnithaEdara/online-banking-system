import { useEffect, useState } from 'react'
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  Bar,
  BarChart,
} from 'recharts'
import { Users, Wallet, AlertTriangle, TrendingUp } from 'lucide-react'
import toast from 'react-hot-toast'
import { PageTransition, Card, StatCard, Skeleton } from '../../components/ui'
import { adminService } from '../../services/adminService'
import { formatCurrency } from '../../utils/formatters'
import { getErrorMessage } from '../../utils/helpers'
import type { AdminDashboardDto } from '../../types/api'

export default function AdminDashboard() {
  const [stats, setStats] = useState<AdminDashboardDto | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    adminService
      .getStats()
      .then(({ data }) => setStats(data))
      .catch((e) => toast.error(getErrorMessage(e, 'Failed to load admin stats')))
      .finally(() => setLoading(false))
  }, [])

  return (
    <PageTransition>
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Admin dashboard</h1>
          <p className="mt-2 text-[var(--text-muted)]">System health and key metrics</p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            label="Total users"
            value={stats ? String(stats.totalUsers) : '—'}
            icon={<Users className="h-5 w-5" />}
            loading={loading}
          />
          <StatCard
            label="Active users"
            value={stats ? String(stats.activeUsers) : '—'}
            delta={stats ? `${stats.frozenUsers} frozen` : undefined}
            icon={<Users className="h-5 w-5" />}
            loading={loading}
          />
          <StatCard
            label="Total balance"
            value={stats ? formatCurrency(stats.totalBalance) : '—'}
            icon={<Wallet className="h-5 w-5" />}
            loading={loading}
          />
          <StatCard
            label="Flagged transactions"
            value={stats ? String(stats.flaggedTransactions) : '—'}
            icon={<AlertTriangle className="h-5 w-5" />}
            loading={loading}
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            label="Total accounts"
            value={stats ? String(stats.totalAccounts) : '—'}
            loading={loading}
          />
          <StatCard
            label="Total transactions"
            value={stats ? String(stats.totalTransactions) : '—'}
            loading={loading}
          />
          <StatCard
            label="Total deposits"
            value={stats ? formatCurrency(stats.totalDeposits) : '—'}
            loading={loading}
          />
          <StatCard
            label="Revenue metrics"
            value={stats ? formatCurrency(stats.revenueMetrics) : '—'}
            icon={<TrendingUp className="h-5 w-5" />}
            loading={loading}
          />
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <Card title="Transaction trend" subtitle="Volume over time">
            {loading ? (
              <Skeleton className="h-64 w-full" />
            ) : (
              <ResponsiveContainer width="100%" height={280}>
                <AreaChart data={stats?.transactionTrend ?? []}>
                  <defs>
                    <linearGradient id="txGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#C9A227" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#C9A227" stopOpacity={0} />
                    </linearGradient>
                  </defs>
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
                  <Area type="monotone" dataKey="transactions" stroke="#C9A227" fill="url(#txGrad)" />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </Card>

          <Card title="User growth" subtitle="New users by month">
            {loading ? (
              <Skeleton className="h-64 w-full" />
            ) : (
              <ResponsiveContainer width="100%" height={280}>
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
                  <Bar dataKey="users" fill="#C9A227" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </Card>
        </div>
      </div>
    </PageTransition>
  )
}
