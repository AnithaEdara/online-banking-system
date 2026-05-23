import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import { z } from 'zod'
import { PageTransition, Card, Input, Button } from '../../components/ui'
import { authService } from '../../services/authService'
import { ROUTES } from '../../constants'
import { getErrorMessage } from '../../utils/helpers'

const schema = z.object({ email: z.string().email() })

export default function ForgotPassword() {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<{ email: string }>({
    resolver: zodResolver(schema),
  })

  const onSubmit = async ({ email }: { email: string }) => {
    try {
      const { data } = await authService.forgotPassword(email)
      toast.success('Reset link sent (mock email)')
      if (data.token) toast(`Reset token: ${data.token}`, { duration: 10000 })
    } catch (e) {
      toast.error(getErrorMessage(e))
    }
  }

  return (
    <PageTransition>
      <div className="mx-auto max-w-md">
        <h1 className="mb-2 text-3xl font-bold">Forgot password</h1>
        <p className="mb-8 text-[var(--text-muted)]">Enter your email to receive a reset link</p>
        <Card>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <Input label="Email" type="email" {...register('email')} error={errors.email?.message} />
            <Button type="submit" loading={isSubmitting} className="w-full">Send Reset Link</Button>
          </form>
          <Link to={ROUTES.LOGIN} className="mt-4 block text-center text-sm text-[#C9A227] hover:underline">Back to login</Link>
        </Card>
      </div>
    </PageTransition>
  )
}
