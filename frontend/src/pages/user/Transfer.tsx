import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Star } from 'lucide-react'
import toast from 'react-hot-toast'
import { PageTransition, Card, Input, Button, Skeleton } from '../../components/ui'
import { accountService } from '../../services/accountService'
import { beneficiaryService } from '../../services/beneficiaryService'
import { transactionService } from '../../services/transactionService'
import { transferSchema } from '../../utils/validators'
import { formatCurrency } from '../../utils/formatters'
import { getErrorMessage } from '../../utils/helpers'
import type { AccountDto, BeneficiaryDto } from '../../types/api'
import type { z } from 'zod'

type TransferForm = z.infer<typeof transferSchema>

export default function Transfer() {
  const [accounts, setAccounts] = useState<AccountDto[]>([])
  const [beneficiaries, setBeneficiaries] = useState<BeneficiaryDto[]>([])
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<TransferForm>({
    resolver: zodResolver(transferSchema),
    defaultValues: { fromAccountId: 0, toAccountNumber: '', amount: 0, description: '' },
  })

  const fromAccountId = watch('fromAccountId')

  useEffect(() => {
    Promise.all([accountService.list(), beneficiaryService.list()])
      .then(([accRes, benRes]) => {
        setAccounts(accRes.data)
        setBeneficiaries(benRes.data)
        if (accRes.data.length) setValue('fromAccountId', accRes.data[0].id)
      })
      .catch((e) => toast.error(getErrorMessage(e, 'Failed to load data')))
      .finally(() => setLoading(false))
  }, [setValue])

  const onSubmit = async (data: TransferForm) => {
    setSubmitting(true)
    try {
      await transactionService.transfer({
        fromAccountId: data.fromAccountId,
        toAccountNumber: data.toAccountNumber,
        amount: data.amount,
        description: data.description || undefined,
      })
      toast.success('Transfer completed successfully')
      setValue('toAccountNumber', '')
      setValue('amount', 0)
      setValue('description', '')
    } catch (e) {
      toast.error(getErrorMessage(e, 'Transfer failed'))
    } finally {
      setSubmitting(false)
    }
  }

  const selectedAccount = accounts.find((a) => a.id === Number(fromAccountId))
  const favorites = beneficiaries.filter((b) => b.favorite)
  const others = beneficiaries.filter((b) => !b.favorite)

  return (
    <PageTransition>
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Transfer funds</h1>
          <p className="mt-2 text-[var(--text-muted)]">Move money between accounts or beneficiaries</p>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          <Card title="New transfer" subtitle="Secure instant transfer" className="lg:col-span-2">
            {loading ? (
              <div className="space-y-4">
                <Skeleton className="h-11 w-full" />
                <Skeleton className="h-11 w-full" />
                <Skeleton className="h-11 w-full" />
              </div>
            ) : (
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-[var(--text-secondary)]">
                    From account
                  </label>
                  <select
                    className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)]/60 px-4 py-2.5 text-sm outline-none focus:border-[#C9A227]/60 focus:ring-2 focus:ring-[#C9A227]/20"
                    {...register('fromAccountId', { valueAsNumber: true })}
                  >
                    {accounts.map((acc) => (
                      <option key={acc.id} value={acc.id}>
                        {acc.accountType} — {acc.accountNumber} ({formatCurrency(acc.balance)})
                      </option>
                    ))}
                  </select>
                  {errors.fromAccountId && (
                    <p className="mt-1 text-xs text-red-400">{errors.fromAccountId.message}</p>
                  )}
                </div>

                {selectedAccount && (
                  <p className="text-sm text-[var(--text-muted)]">
                    Available: {formatCurrency(selectedAccount.balance, selectedAccount.currency)}
                  </p>
                )}

                <Input
                  label="To account number"
                  {...register('toAccountNumber')}
                  error={errors.toAccountNumber?.message}
                />
                <Input
                  label="Amount"
                  type="number"
                  step="0.01"
                  min="0.01"
                  {...register('amount', { valueAsNumber: true })}
                  error={errors.amount?.message}
                />
                <Input
                  label="Description (optional)"
                  {...register('description')}
                  error={errors.description?.message}
                />
                <Button type="submit" loading={submitting} className="w-full">
                  Send Transfer
                </Button>
              </form>
            )}
          </Card>

          <Card title="Quick pick" subtitle="Saved beneficiaries">
            {loading ? (
              <div className="space-y-2">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-12 w-full" />
                ))}
              </div>
            ) : beneficiaries.length === 0 ? (
              <p className="text-sm text-[var(--text-muted)]">Add beneficiaries for quick transfers</p>
            ) : (
              <div className="space-y-2">
                {[...favorites, ...others].map((b) => (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => setValue('toAccountNumber', b.accountNumber)}
                    className="flex w-full items-center justify-between rounded-xl border border-[var(--border-subtle)] px-3 py-2.5 text-left text-sm transition hover:border-[#C9A227]/40 hover:bg-white/5"
                  >
                    <div>
                      <p className="font-medium">{b.nickname ?? b.name}</p>
                      <p className="font-mono text-xs text-[var(--text-muted)]">{b.accountNumber}</p>
                    </div>
                    {b.favorite && <Star className="h-4 w-4 fill-[#C9A227] text-[#C9A227]" />}
                  </button>
                ))}
              </div>
            )}
          </Card>
        </div>
      </div>
    </PageTransition>
  )
}
