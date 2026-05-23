import { useEffect, useState } from 'react'
import { Plus, ArrowDownCircle, ArrowUpCircle } from 'lucide-react'
import toast from 'react-hot-toast'
import { PageTransition, Card, Button, Badge, Modal, Input, Skeleton, EmptyState } from '../../components/ui'
import { accountService } from '../../services/accountService'
import { formatCurrency, formatShortDate } from '../../utils/formatters'
import { getErrorMessage } from '../../utils/helpers'
import type { AccountDto } from '../../types/api'

type AccountAction = 'deposit' | 'withdraw' | null

export default function Accounts() {
  const [accounts, setAccounts] = useState<AccountDto[]>([])
  const [loading, setLoading] = useState(true)
  const [createOpen, setCreateOpen] = useState(false)
  const [createType, setCreateType] = useState<'CHECKING' | 'SAVINGS'>('CHECKING')
  const [creating, setCreating] = useState(false)
  const [actionAccount, setActionAccount] = useState<AccountDto | null>(null)
  const [actionType, setActionType] = useState<AccountAction>(null)
  const [amount, setAmount] = useState('')
  const [description, setDescription] = useState('')
  const [actionLoading, setActionLoading] = useState(false)

  const loadAccounts = () => {
    setLoading(true)
    accountService
      .list()
      .then(({ data }) => setAccounts(data))
      .catch((e) => toast.error(getErrorMessage(e, 'Failed to load accounts')))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    loadAccounts()
  }, [])

  const handleCreate = async () => {
    setCreating(true)
    try {
      await accountService.create(createType)
      toast.success(`${createType} account created`)
      setCreateOpen(false)
      loadAccounts()
    } catch (e) {
      toast.error(getErrorMessage(e, 'Failed to create account'))
    } finally {
      setCreating(false)
    }
  }

  const openAction = (account: AccountDto, type: AccountAction) => {
    setActionAccount(account)
    setActionType(type)
    setAmount('')
    setDescription('')
  }

  const handleAction = async () => {
    if (!actionAccount || !actionType) return
    const num = parseFloat(amount)
    if (!num || num <= 0) {
      toast.error('Enter a valid amount')
      return
    }
    setActionLoading(true)
    try {
      if (actionType === 'deposit') {
        await accountService.deposit(actionAccount.id, num, description || undefined)
        toast.success('Deposit successful')
      } else {
        await accountService.withdraw(actionAccount.id, num, description || undefined)
        toast.success('Withdrawal successful')
      }
      setActionAccount(null)
      setActionType(null)
      loadAccounts()
    } catch (e) {
      toast.error(getErrorMessage(e, 'Transaction failed'))
    } finally {
      setActionLoading(false)
    }
  }

  return (
    <PageTransition>
      <div className="space-y-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Accounts</h1>
            <p className="mt-2 text-[var(--text-muted)]">Manage checking and savings accounts</p>
          </div>
          <Button leftIcon={<Plus className="h-4 w-4" />} onClick={() => setCreateOpen(true)}>
            New Account
          </Button>
        </div>

        <Card title="Your accounts">
          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-20 w-full" />
              ))}
            </div>
          ) : accounts.length === 0 ? (
            <EmptyState
              title="No accounts yet"
              description="Open your first checking or savings account"
              action={
                <Button onClick={() => setCreateOpen(true)} leftIcon={<Plus className="h-4 w-4" />}>
                  Create Account
                </Button>
              }
            />
          ) : (
            <div className="space-y-3">
              {accounts.map((acc) => (
                <div
                  key={acc.id}
                  className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[var(--border-subtle)] bg-[#0A1628]/20 p-4"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="font-semibold">{acc.accountType}</p>
                      <Badge tone={acc.status === 'ACTIVE' ? 'success' : 'warning'}>{acc.status}</Badge>
                    </div>
                    <p className="mt-1 font-mono text-sm text-[var(--text-muted)]">{acc.accountNumber}</p>
                    <p className="text-xs text-[var(--text-muted)]">Opened {formatShortDate(acc.createdAt)}</p>
                  </div>
                  <div className="flex items-center gap-4">
                    <p className="text-xl font-bold">{formatCurrency(acc.balance, acc.currency)}</p>
                    <div className="flex gap-2">
                      <Button
                        variant="secondary"
                        onClick={() => openAction(acc, 'deposit')}
                        leftIcon={<ArrowDownCircle className="h-4 w-4" />}
                      >
                        Deposit
                      </Button>
                      <Button
                        variant="ghost"
                        onClick={() => openAction(acc, 'withdraw')}
                        leftIcon={<ArrowUpCircle className="h-4 w-4" />}
                      >
                        Withdraw
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="Create account">
        <div className="space-y-4">
          <p className="text-sm text-[var(--text-muted)]">Select account type</p>
          <div className="grid grid-cols-2 gap-3">
            {(['CHECKING', 'SAVINGS'] as const).map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => setCreateType(type)}
                className={`rounded-xl border p-4 text-left transition ${
                  createType === type
                    ? 'border-[#C9A227]/60 bg-[#C9A227]/10'
                    : 'border-[var(--border-subtle)] hover:border-[#C9A227]/30'
                }`}
              >
                <p className="font-semibold">{type}</p>
                <p className="mt-1 text-xs text-[var(--text-muted)]">
                  {type === 'CHECKING' ? 'Everyday banking' : 'Earn interest on savings'}
                </p>
              </button>
            ))}
          </div>
          <Button loading={creating} className="w-full" onClick={handleCreate}>
            Create {createType} Account
          </Button>
        </div>
      </Modal>

      <Modal
        open={!!actionAccount && !!actionType}
        onClose={() => {
          setActionAccount(null)
          setActionType(null)
        }}
        title={actionType === 'deposit' ? 'Deposit funds' : 'Withdraw funds'}
      >
        {actionAccount && (
          <div className="space-y-4">
            <p className="text-sm text-[var(--text-muted)]">
              Account: <span className="font-mono">{actionAccount.accountNumber}</span>
            </p>
            <Input
              label="Amount"
              type="number"
              min="0.01"
              step="0.01"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
            />
            <Input
              label="Description (optional)"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
            <Button loading={actionLoading} className="w-full" onClick={handleAction}>
              Confirm {actionType === 'deposit' ? 'Deposit' : 'Withdrawal'}
            </Button>
          </div>
        )}
      </Modal>
    </PageTransition>
  )
}
