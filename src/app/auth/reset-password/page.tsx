'use client'

import FullLogo from '@/app/(DashboardLayout)/layout/shared/logo/FullLogo'
import CardBox from '@/app/components/shared/CardBox'
import Link from 'next/link'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useState, useEffect } from 'react'
import { API_URL } from '@/lib/constants'
import { useRouter, useSearchParams } from 'next/navigation'
import { Suspense } from 'react'

function ResetPasswordForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const token = searchParams.get('token')

  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!token) {
      setError('Invalid or missing reset token.')
    }
  }, [token])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setSuccess('')
    
    if (!token) {
      setError('Invalid or missing reset token.')
      return
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters long.')
      return
    }

    setLoading(true)
    try {
      const res = await fetch(`${API_URL}/auth/reset-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, password }),
      })
      const data = await res.json()
      if (res.ok) {
        setSuccess('Password has been reset successfully.')
        setTimeout(() => {
          router.push('/auth/login')
        }, 2000)
      } else {
        setError(data.message || 'Failed to reset password.')
      }
    } catch {
      setError('Failed to send request. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <CardBox>
      <div className='flex justify-center mb-4'>
        <FullLogo />
      </div>
      <p className='text-sm text-charcoal text-center mb-6'>
        Create a new password
      </p>
      <form onSubmit={handleSubmit} className='flex flex-col gap-4'>
        <div>
          <div className='mb-2 block'>
            <Label htmlFor='password' className='font-medium'>
              New Password
            </Label>
          </div>
          <Input
            id='password'
            type='password'
            placeholder='Enter new password'
            required
            value={password}
            onChange={e => setPassword(e.target.value)}
          />
        </div>
        
        <div>
          <div className='mb-2 block'>
            <Label htmlFor='confirmPassword' className='font-medium'>
              Confirm New Password
            </Label>
          </div>
          <Input
            id='confirmPassword'
            type='password'
            placeholder='Confirm new password'
            required
            value={confirmPassword}
            onChange={e => setConfirmPassword(e.target.value)}
          />
        </div>
        
        {error && (
          <p className='text-sm text-error text-center font-bold'>{error}</p>
        )}
        {success && (
          <p className='text-sm text-success text-center font-bold'>{success}</p>
        )}
        
        <Button type='submit' className='w-full mt-2' disabled={loading || !token || !!success}>
          {loading ? 'Resetting...' : 'Reset Password'}
        </Button>
      </form>
      <div className='flex items-center gap-2 justify-center mt-6 flex-wrap'>
        <p className='text-base font-medium text-link dark:text-darklink'>
          Back to login?
        </p>
        <Link
          href='/auth/login'
          className='text-sm font-medium text-primary hover:text-primaryemphasis'>
          Sign In
        </Link>
      </div>
    </CardBox>
  )
}

export default function ResetPasswordPage() {
  return (
    <div className='h-screen w-full flex justify-center items-center bg-lightprimary'>
      <div className='md:min-w-[450px] min-w-max'>
        <Suspense fallback={<div>Loading...</div>}>
          <ResetPasswordForm />
        </Suspense>
      </div>
    </div>
  )
}
