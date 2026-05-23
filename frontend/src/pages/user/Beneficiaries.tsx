import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Plus, Star, Pencil, Trash2 } from 'lucide-react'
import toast from 'react-hot-toast'
import { PageTransition, Card, Button, Input, Modal, Skeleton, EmptyState } from '../../components/ui'
import { beneficiaryService } from '../../services/beneficiaryService'
import { beneficiarySchema } from '../../utils/validators'
import { getErrorMessage } from '../../utils/helpers'
import type { BeneficiaryDto } from '../../types/api'
import type { z } from 'zod'

type BeneficiaryForm = z.infer<typeof beneficiarySchema>

export default function Beneficiaries() {
  const [beneficiaries, setBeneficiaries] = useState<BeneficiaryDto[]>([])
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<BeneficiaryDto | null>(null)
  const [saving, setSaving] = useState(false)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<BeneficiaryForm>({
    resolver: zodResolver(beneficiarySchema),
  })

  const load = () => {
    setLoading(true)
    beneficiaryService
      .list()
      .then(({ data }) => setBeneficiaries(data))
      .catch((e) => toast.error(getErrorMessage(e, 'Failed to load beneficiaries')))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    load()
  }, [])

  const openCreate = () => {
    setEditing(null)
    reset({ name: '', accountNumber: '', bankName: '', nickname: '' })
    setModalOpen(true)
  }

  const openEdit = (b: BeneficiaryDto) => {
    setEditing(b)
    reset({
      name: b.name,
      accountNumber: b.accountNumber,
      bankName: b.bankName ?? '',
      nickname: b.nickname ?? '',
    })
    setModalOpen(true)
  }

  const onSubmit = async (data: BeneficiaryForm) => {
    setSaving(true)
    try {
      if (editing) {
        await beneficiaryService.update(editing.id, data)
        toast.success('Beneficiary updated')
      } else {
        await beneficiaryService.create(data)
        toast.success('Beneficiary added')
      }
      setModalOpen(false)
      load()
    } catch (e) {
      toast.error(getErrorMessage(e, 'Save failed'))
    } finally {
      setSaving(false)
    }
  }

  const handleToggleFavorite = async (b: BeneficiaryDto) => {
    try {
      await beneficiaryService.toggleFavorite(b.id)
      load()
    } catch (e) {
      toast.error(getErrorMessage(e, 'Failed to update favorite'))
    }
  }

  const handleDelete = async (b: BeneficiaryDto) => {
    if (!confirm(`Delete ${b.name}?`)) return
    try {
      await beneficiaryService.delete(b.id)
      toast.success('Beneficiary deleted')
      load()
    } catch (e) {
      toast.error(getErrorMessage(e, 'Delete failed'))
    }
  }

  return (
    <PageTransition>
      <div className="space-y-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Beneficiaries</h1>
            <p className="mt-2 text-[var(--text-muted)]">Saved payees for faster transfers</p>
          </div>
          <Button leftIcon={<Plus className="h-4 w-4" />} onClick={openCreate}>
            Add Beneficiary
          </Button>
        </div>

        <Card>
          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-16 w-full" />
              ))}
            </div>
          ) : beneficiaries.length === 0 ? (
            <EmptyState
              title="No beneficiaries"
              description="Add payees to speed up transfers"
              action={
                <Button onClick={openCreate} leftIcon={<Plus className="h-4 w-4" />}>
                  Add Beneficiary
                </Button>
              }
            />
          ) : (
            <div className="space-y-3">
              {beneficiaries.map((b) => (
                <div
                  key={b.id}
                  className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[var(--border-subtle)] bg-[#0A1628]/20 p-4"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="font-semibold">{b.nickname ?? b.name}</p>
                      {b.favorite && <Star className="h-4 w-4 fill-[#C9A227] text-[#C9A227]" />}
                    </div>
                    <p className="text-sm text-[var(--text-muted)]">{b.name}</p>
                    <p className="font-mono text-xs text-[var(--text-muted)]">{b.accountNumber}</p>
                    {b.bankName && <p className="text-xs text-[var(--text-muted)]">{b.bankName}</p>}
                  </div>
                  <div className="flex gap-2">
                    <Button variant="ghost" onClick={() => handleToggleFavorite(b)}>
                      <Star className={`h-4 w-4 ${b.favorite ? 'fill-[#C9A227] text-[#C9A227]' : ''}`} />
                    </Button>
                    <Button variant="ghost" onClick={() => openEdit(b)}>
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" onClick={() => handleDelete(b)}>
                      <Trash2 className="h-4 w-4 text-red-400" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit beneficiary' : 'Add beneficiary'}
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Input label="Name" {...register('name')} error={errors.name?.message} />
          <Input label="Account number" {...register('accountNumber')} error={errors.accountNumber?.message} />
          <Input label="Bank name (optional)" {...register('bankName')} />
          <Input label="Nickname (optional)" {...register('nickname')} />
          <Button type="submit" loading={saving} className="w-full">
            {editing ? 'Update' : 'Add'} Beneficiary
          </Button>
        </form>
      </Modal>
    </PageTransition>
  )
}
