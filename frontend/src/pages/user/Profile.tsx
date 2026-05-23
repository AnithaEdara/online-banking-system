import { useEffect, useRef, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Camera, User } from 'lucide-react'
import toast from 'react-hot-toast'
import { PageTransition, Card, Input, Button, Skeleton } from '../../components/ui'
import { userService } from '../../services/authService'
import { useAuth } from '../../hooks/useAuth'
import { profileSchema } from '../../utils/validators'
import { getErrorMessage } from '../../utils/helpers'
import type { UserDto } from '../../types/api'
import type { z } from 'zod'
import { useDispatch } from 'react-redux'
import type { AppDispatch } from '../../redux/store'
import { setCredentials, mapUserDto } from '../../redux/slices/authSlice'

type ProfileForm = z.infer<typeof profileSchema>

export default function Profile() {
  const { user } = useAuth()
  const dispatch = useDispatch<AppDispatch>()
  const fileRef = useRef<HTMLInputElement>(null)
  const [profile, setProfile] = useState<UserDto | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ProfileForm>({
    resolver: zodResolver(profileSchema),
  })

  useEffect(() => {
    userService
      .getMe()
      .then(({ data }) => {
        setProfile(data)
        reset({
          firstName: data.firstName,
          lastName: data.lastName,
          phone: data.phone ?? '',
        })
      })
      .catch((e) => toast.error(getErrorMessage(e, 'Failed to load profile')))
      .finally(() => setLoading(false))
  }, [reset])

  const onSubmit = async (data: ProfileForm) => {
    setSaving(true)
    try {
      const { data: updated } = await userService.updateProfile(data)
      setProfile(updated)
      dispatch(setCredentials(mapUserDto(updated)))
      toast.success('Profile updated')
    } catch (e) {
      toast.error(getErrorMessage(e, 'Failed to update profile'))
    } finally {
      setSaving(false)
    }
  }

  const handleAvatar = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    try {
      const { data: updated } = await userService.uploadAvatar(file)
      setProfile(updated)
      dispatch(setCredentials(mapUserDto(updated)))
      toast.success('Avatar updated')
    } catch (err) {
      toast.error(getErrorMessage(err, 'Upload failed'))
    } finally {
      setUploading(false)
    }
  }

  return (
    <PageTransition>
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Profile</h1>
          <p className="mt-2 text-[var(--text-muted)]">Your personal and contact details</p>
        </div>

        <Card>
          {loading ? (
            <div className="space-y-4">
              <Skeleton className="h-24 w-24 rounded-full" />
              <Skeleton className="h-11 w-full" />
              <Skeleton className="h-11 w-full" />
            </div>
          ) : (
            <div className="flex flex-col gap-8 md:flex-row">
              <div className="flex flex-col items-center gap-3">
                <div className="relative">
                  {profile?.avatarUrl ? (
                    <img
                      src={profile.avatarUrl}
                      alt="Avatar"
                      className="h-24 w-24 rounded-full border-2 border-[#C9A227]/40 object-cover"
                    />
                  ) : (
                    <div className="flex h-24 w-24 items-center justify-center rounded-full border-2 border-[#C9A227]/40 bg-[#0A1628]/40">
                      <User className="h-10 w-10 text-[#C9A227]" />
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={() => fileRef.current?.click()}
                    className="absolute bottom-0 right-0 rounded-full bg-[#C9A227] p-2 text-[#060D18]"
                  >
                    <Camera className="h-4 w-4" />
                  </button>
                  <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleAvatar} />
                </div>
                <p className="text-sm text-[var(--text-muted)]">@{user?.username}</p>
                {uploading && <p className="text-xs text-[#C9A227]">Uploading…</p>}
              </div>

              <form onSubmit={handleSubmit(onSubmit)} className="flex-1 space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <Input label="First name" {...register('firstName')} error={errors.firstName?.message} />
                  <Input label="Last name" {...register('lastName')} error={errors.lastName?.message} />
                </div>
                <Input label="Phone" type="tel" {...register('phone')} error={errors.phone?.message} />
                <Input label="Email" value={profile?.email ?? ''} disabled />
                <Button type="submit" loading={saving}>
                  Save Changes
                </Button>
              </form>
            </div>
          )}
        </Card>
      </div>
    </PageTransition>
  )
}
