import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { PageTransition, Card, Input, Button } from '../../components/ui'
import { useAuth } from '../../hooks/useAuth'
import { registerSchema } from '../../utils/validators'
import { ROUTES } from '../../constants'
import type { z } from 'zod'

type RegisterForm = z.infer<typeof registerSchema>

export default function Register() {
  const { register: registerUser, loading } = useAuth()
  const navigate = useNavigate()

  const { register, handleSubmit, formState: { errors } } = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
  })

  const onSubmit = async (data: RegisterForm) => {
    try {
      await registerUser(data)
      toast.success('Account created successfully!')
      navigate(ROUTES.DASHBOARD)
    } catch (e: unknown) {
      toast.error((e as { response?: { data?: { message?: string } } })?.response?.data?.message ?? 'Registration failed')
    }
  }

  return (
    <PageTransition>
      <div className="mx-auto max-w-lg">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold">Create account</h1>
          <p className="mt-2 text-[var(--text-muted)]">Join Nova Bank today</p>
        </div>
        <Card>
          <form onSubmit={handleSubmit(onSubmit)} className="grid gap-4 sm:grid-cols-2">
            <Input label="Username" className="sm:col-span-2" {...register('username')} error={errors.username?.message} />
            <Input label="Email" type="email" className="sm:col-span-2" {...register('email')} error={errors.email?.message} />
            <Input label="First Name" {...register('firstName')} error={errors.firstName?.message} />
            <Input label="Last Name" {...register('lastName')} error={errors.lastName?.message} />
            <Input label="Phone" className="sm:col-span-2" {...register('phone')} error={errors.phone?.message} />
            <Input label="Password" type="password" className="sm:col-span-2" {...register('password')} error={errors.password?.message} />
            <Button type="submit" loading={loading} className="sm:col-span-2 w-full">Create Account</Button>
          </form>
          <p className="mt-6 text-center text-sm text-[var(--text-muted)]">
            Already have an account? <Link to={ROUTES.LOGIN} className="text-[#C9A227] hover:underline">Sign in</Link>
          </p>
        </Card>
      </div>
    </PageTransition>
  )
}
