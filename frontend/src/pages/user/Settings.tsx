import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Moon, Sun } from 'lucide-react'
import toast from 'react-hot-toast'
import { PageTransition, Card, Input, Button } from '../../components/ui'
import { userService } from '../../services/authService'
import { useTheme } from '../../hooks/useTheme'
import { changePasswordSchema } from '../../utils/validators'
import { getErrorMessage } from '../../utils/helpers'
import type { z } from 'zod'

type PasswordForm = z.infer<typeof changePasswordSchema>

export default function Settings() {
  const { mode, setTheme, isDark } = useTheme()
  const [saving, setSaving] = useState(false)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<PasswordForm>({
    resolver: zodResolver(changePasswordSchema),
  })

  const onSubmit = async (data: PasswordForm) => {
    setSaving(true)
    try {
      await userService.changePassword(data.currentPassword, data.newPassword)
      toast.success('Password changed successfully')
      reset()
    } catch (e) {
      toast.error(getErrorMessage(e, 'Failed to change password'))
    } finally {
      setSaving(false)
    }
  }

  return (
    <PageTransition>
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
          <p className="mt-2 text-[var(--text-muted)]">Preferences and security controls</p>
        </div>

        <Card title="Appearance" subtitle="Customize your experience">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="font-medium">Theme</p>
              <p className="text-sm text-[var(--text-muted)]">Currently using {mode} mode</p>
            </div>
            <div className="flex gap-2">
              <Button
                variant={isDark ? 'primary' : 'secondary'}
                onClick={() => setTheme('dark')}
                leftIcon={<Moon className="h-4 w-4" />}
              >
                Dark
              </Button>
              <Button
                variant={!isDark ? 'primary' : 'secondary'}
                onClick={() => setTheme('light')}
                leftIcon={<Sun className="h-4 w-4" />}
              >
                Light
              </Button>
            </div>
          </div>
        </Card>

        <Card title="Security" subtitle="Update your password">
          <form onSubmit={handleSubmit(onSubmit)} className="max-w-md space-y-4">
            <Input
              label="Current password"
              type="password"
              {...register('currentPassword')}
              error={errors.currentPassword?.message}
            />
            <Input
              label="New password"
              type="password"
              {...register('newPassword')}
              error={errors.newPassword?.message}
            />
            <Input
              label="Confirm new password"
              type="password"
              {...register('confirmPassword')}
              error={errors.confirmPassword?.message}
            />
            <Button type="submit" loading={saving}>
              Change Password
            </Button>
          </form>
        </Card>
      </div>
    </PageTransition>
  )
}
