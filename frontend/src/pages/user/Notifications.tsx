import { useEffect, useState } from 'react'
import { Bell, CheckCheck } from 'lucide-react'
import toast from 'react-hot-toast'
import { PageTransition, Card, Button, Badge, Skeleton, EmptyState } from '../../components/ui'
import { notificationService } from '../../services/notificationService'
import { formatDate } from '../../utils/formatters'
import { getErrorMessage } from '../../utils/helpers'
import type { NotificationDto } from '../../types/api'

export default function Notifications() {
  const [notifications, setNotifications] = useState<NotificationDto[]>([])
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(0)
  const [hasMore, setHasMore] = useState(false)

  const load = (p = page) => {
    setLoading(true)
    notificationService
      .list(p, 20)
      .then(({ data }) => {
        setNotifications((prev) => (p === 0 ? data.content : [...prev, ...data.content]))
        setHasMore(!data.last)
      })
      .catch((e) => toast.error(getErrorMessage(e, 'Failed to load notifications')))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    load(0)
  }, [])

  const markRead = async (id: number) => {
    try {
      await notificationService.markRead(id)
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, isRead: true } : n)),
      )
    } catch (e) {
      toast.error(getErrorMessage(e, 'Failed to mark as read'))
    }
  }

  const markAllRead = async () => {
    try {
      await notificationService.markAllRead()
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })))
      toast.success('All notifications marked as read')
    } catch (e) {
      toast.error(getErrorMessage(e, 'Failed to mark all as read'))
    }
  }

  return (
    <PageTransition>
      <div className="space-y-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Notifications</h1>
            <p className="mt-2 text-[var(--text-muted)]">Alerts, approvals, and security events</p>
          </div>
          <Button variant="secondary" leftIcon={<CheckCheck className="h-4 w-4" />} onClick={markAllRead}>
            Mark all read
          </Button>
        </div>

        <Card>
          {loading && notifications.length === 0 ? (
            <div className="space-y-3">
              {[1, 2, 3, 4].map((i) => (
                <Skeleton key={i} className="h-16 w-full" />
              ))}
            </div>
          ) : notifications.length === 0 ? (
            <EmptyState
              icon={<Bell className="h-10 w-10" />}
              title="No notifications"
              description="You're all caught up"
            />
          ) : (
            <ul className="space-y-3">
              {notifications.map((n) => (
                <li
                  key={n.id}
                  className={`flex items-start justify-between gap-4 rounded-xl border p-4 transition ${
                    n.isRead
                      ? 'border-[var(--border-subtle)] bg-transparent opacity-70'
                      : 'border-[#C9A227]/30 bg-[#C9A227]/5'
                  }`}
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="font-semibold">{n.title}</p>
                      <Badge tone={n.isRead ? 'neutral' : 'gold'}>{n.type}</Badge>
                    </div>
                    <p className="mt-1 text-sm text-[var(--text-secondary)]">{n.message}</p>
                    <p className="mt-2 text-xs text-[var(--text-muted)]">{formatDate(n.createdAt)}</p>
                  </div>
                  {!n.isRead && (
                    <Button variant="ghost" onClick={() => markRead(n.id)}>
                      Mark read
                    </Button>
                  )}
                </li>
              ))}
            </ul>
          )}
          {hasMore && (
            <div className="mt-4 text-center">
              <Button
                variant="secondary"
                loading={loading}
                onClick={() => {
                  const next = page + 1
                  setPage(next)
                  load(next)
                }}
              >
                Load more
              </Button>
            </div>
          )}
        </Card>
      </div>
    </PageTransition>
  )
}
