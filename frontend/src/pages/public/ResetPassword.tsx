import { useForm } from 'react-hook-form'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import { z } from 'zod'
import { PageTransition, Card, Input, Button } from '../../components/ui'
import { authService } from '../../services/authService'
import { ROUTES } from '../../constants'
import { getErrorMessage } from '../../utils/helpers'

const schema = z.object({
  newPassword: z.string().min(8),
  confirmPassword: z.string().min(8),
}).refine((d) => d.newPassword === d.confirmPassword, { message: 'Passwords must match', path: ['confirmPassword'] })

export default function ResetPassword() {
  const [params] = useSearchParams()
  const token = params.get('token') ?? ''
  const navigate = useNavigate()

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<{ newPassword: string; confirmPassword: string }>({
    resolver: async (data) => {
      const r = schema.safeParse(data)
      return r.success ? { values: r.data, errors: {} } : { values: {}, errors: Object.fromEntries(Object.entries(r.error.flatten().fieldErrors).map(([k, v]) => [k, { message: v?.[0] }])) }
    },
  })

  const onSubmit = async ({ newPassword }: { newPassword: string }) => {
    if (!token) { toast.error('Missing reset token'); return }
    try {
      await authService.resetPassword(token, newPassword)
      toast.success('Password reset successfully')
      navigate(ROUTES.LOGIN)
    } catch (e) {
      toast.error(getErrorMessage(e))
    }
  }

  return (
    <PageTransition>
      <div className="mx-auto max-w-md">
        <h1 className="mb-8 text-3xl font-bold">Reset password</h1>
        <Card>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <Input label="New Password" type="password" {...register('newPassword')} error={errors.newPassword?.message} />
            <Input label="Confirm Password" type="password" {...register('confirmPassword')} error={errors.confirmPassword?.message} />
            <Button type="submit" loading={isSubmitting} className="w-full">Reset Password</Button>
          </form>
          <Link to={ROUTES.LOGIN} className="mt-4 block text-center text-sm text-[#C9A227]">Back to login</Link>
        </Card>
      </div>
    </PageTransition>
  )
}
