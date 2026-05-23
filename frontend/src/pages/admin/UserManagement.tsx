import { useCallback, useEffect, useState } from 'react'
import { Search, Snowflake, Sun, Trash2, UserCheck, UserX } from 'lucide-react'
import toast from 'react-hot-toast'
import { PageTransition, Card, Button, Badge, Table, Input, Skeleton } from '../../components/ui'
import { adminService } from '../../services/adminService'
import { formatDate } from '../../utils/formatters'
import { getErrorMessage } from '../../utils/helpers'
import type { UserDto } from '../../types/api'

export default function UserManagement() {
  const [users, setUsers] = useState<UserDto[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(0)
  const [totalPages, setTotalPages] = useState(0)
  const [actionId, setActionId] = useState<number | null>(null)

  const load = useCallback(() => {
    setLoading(true)
    adminService
      .getUsers({ search: search || undefined, page, size: 10 })
      .then(({ data }) => {
        setUsers(data.content)
        setTotalPages(data.totalPages)
      })
      .catch((e) => toast.error(getErrorMessage(e, 'Failed to load users')))
      .finally(() => setLoading(false))
  }, [search, page])

  useEffect(() => {
    load()
  }, [load])

  const runAction = async (id: number, action: () => Promise<unknown>, successMsg: string) => {
    setActionId(id)
    try {
      await action()
      toast.success(successMsg)
      load()
    } catch (e) {
      toast.error(getErrorMessage(e, 'Action failed'))
    } finally {
      setActionId(null)
    }
  }

  const columns = [
    { key: 'username', header: 'Username' },
    { key: 'email', header: 'Email' },
    {
      key: 'name',
      header: 'Name',
      render: (row: UserDto) => `${row.firstName} ${row.lastName}`,
    },
    {
      key: 'status',
      header: 'Status',
      render: (row: UserDto) => (
        <div className="flex gap-1">
          <Badge tone={row.active ? 'success' : 'warning'}>{row.active ? 'Active' : 'Inactive'}</Badge>
          {row.frozen && <Badge tone="warning">Frozen</Badge>}
        </div>
      ),
    },
    {
      key: 'roles',
      header: 'Roles',
      render: (row: UserDto) => row.roles.join(', '),
    },
    {
      key: 'createdAt',
      header: 'Joined',
      render: (row: UserDto) => formatDate(row.createdAt),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (row: UserDto) => (
        <div className="flex flex-wrap gap-1">
          {row.frozen ? (
            <Button
              variant="ghost"
              loading={actionId === row.id}
              onClick={() => runAction(row.id, () => adminService.unfreezeUser(row.id), 'User unfrozen')}
            >
              <Sun className="h-4 w-4" />
            </Button>
          ) : (
            <Button
              variant="ghost"
              loading={actionId === row.id}
              onClick={() => runAction(row.id, () => adminService.freezeUser(row.id), 'User frozen')}
            >
              <Snowflake className="h-4 w-4" />
            </Button>
          )}
          {row.active ? (
            <Button
              variant="ghost"
              loading={actionId === row.id}
              onClick={() =>
                runAction(row.id, () => adminService.deactivateUser(row.id), 'User deactivated')
              }
            >
              <UserX className="h-4 w-4" />
            </Button>
          ) : (
            <Button
              variant="ghost"
              loading={actionId === row.id}
              onClick={() =>
                runAction(row.id, () => adminService.activateUser(row.id), 'User activated')
              }
            >
              <UserCheck className="h-4 w-4" />
            </Button>
          )}
          <Button
            variant="ghost"
            loading={actionId === row.id}
            onClick={() => {
              if (confirm(`Delete user ${row.username}?`)) {
                runAction(row.id, () => adminService.deleteUser(row.id), 'User deleted')
              }
            }}
          >
            <Trash2 className="h-4 w-4 text-red-400" />
          </Button>
        </div>
      ),
    },
  ]

  return (
    <PageTransition>
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">User management</h1>
          <p className="mt-2 text-[var(--text-muted)]">Onboard, suspend, and manage users</p>
        </div>

        <Card>
          <div className="mb-4 flex flex-wrap gap-4">
            <div className="flex-1 min-w-[200px]">
              <Input
                placeholder="Search users…"
                value={search}
                onChange={(e) => {
                  setPage(0)
                  setSearch(e.target.value)
                }}
              />
            </div>
            <Button variant="secondary" leftIcon={<Search className="h-4 w-4" />} onClick={load}>
              Search
            </Button>
          </div>

          {loading ? (
            <Skeleton className="h-72 w-full" />
          ) : (
            <>
              <Table columns={columns} data={users} />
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
