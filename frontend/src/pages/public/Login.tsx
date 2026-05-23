import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import toast from 'react-hot-toast'
import { PageTransition, Card, Input, Button } from '../../components/ui'
import { useAuth } from '../../hooks/useAuth'
import { loginSchema } from '../../utils/validators'
import { getErrorMessage } from '../../utils/helpers'
import { ROUTES } from '../../constants'
import type { z } from 'zod'

type LoginForm = z.infer<typeof loginSchema>

export default function Login() {
  const { login, loading } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const from = (location.state as { from?: { pathname: string } })?.from?.pathname ?? ROUTES.DASHBOARD

  const { register, handleSubmit, formState: { errors } } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    defaultValues: { username: 'john.doe', password: 'User@123' },
  })

  const onSubmit = async (data: LoginForm) => {
    try {
      const user = await login(data)
      toast.success(`Welcome back, ${user.fullName}!`)
      navigate(user.role === 'ADMIN' ? ROUTES.ADMIN.DASHBOARD : from)
    } catch (e) {
      toast.error(getErrorMessage(e, 'Invalid credentials'))
    }
  }

  return (
    <PageTransition>
      <div className="mx-auto max-w-md">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold">Welcome back</h1>
          <p className="mt-2 text-[var(--text-muted)]">Sign in to your Nova Bank account</p>
        </div>
        <Card>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <Input label="Username" {...register('username')} error={errors.username?.message} />
            <Input label="Password" type="password" {...register('password')} error={errors.password?.message} />
            <div className="flex justify-end">
              <Link to={ROUTES.FORGOT_PASSWORD} className="text-sm text-[#C9A227] hover:underline">
                Forgot password?
              </Link>
            </div>
            <Button type="submit" loading={loading} className="w-full">
              Sign In
            </Button>
          </form>
          <p className="mt-6 text-center text-sm text-[var(--text-muted)]">
            No account?{' '}
            <Link to={ROUTES.REGISTER} className="text-[#C9A227] hover:underline">
              Register
            </Link>
          </p>
        </Card>
      </div>
    </PageTransition>
  )
}
