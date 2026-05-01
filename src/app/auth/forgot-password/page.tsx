'use client'

import FullLogo from '@/app/(DashboardLayout)/layout/shared/logo/FullLogo'
import CardBox from '@/app/components/shared/CardBox'
import Link from 'next/link'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useState } from 'react'
import { API_URL } from '@/lib/constants'

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setSuccess('')
    if (!email) {
      setError('Please enter your email address.')
      return
    }
    setLoading(true)
    try {
      const res = await fetch(`${API_URL}/auth/forgot-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      })
      const data = await res.json()
      if (res.ok) {
        setSuccess(data.message || 'Reset link sent.')
        setEmail('')
      } else {
        setError(data.message || 'Something went wrong.')
      }
    } catch {
      setError('Failed to send request. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className='h-screen w-full flex justify-center items-center bg-lightprimary'>
      <div className='md:min-w-[450px] min-w-max'>
        <CardBox>
          <div className='flex justify-center mb-4'>
            <FullLogo />
          </div>
          <p className='text-sm text-charcoal text-center mb-6'>
            Enter your email to reset your password
          </p>
          <form onSubmit={handleSubmit} className='flex flex-col gap-4'>
            <div>
              <div className='mb-2 block'>
                <Label htmlFor='email' className='font-medium'>
                  Email Address
                </Label>
              </div>
              <Input
                id='email'
                type='email'
                placeholder='Enter your email'
                required
                value={email}
                onChange={e => setEmail(e.target.value)}
              />
            </div>
            
            {error && (
              <p className='text-sm text-error text-center font-bold'>{error}</p>
            )}
            {success && (
              <p className='text-sm text-success text-center font-bold'>{success}</p>
            )}
            
            <Button type='submit' className='w-full mt-2' disabled={loading}>
              {loading ? 'Sending...' : 'Send Reset Link'}
            </Button>
          </form>
          <div className='flex items-center gap-2 justify-center mt-6 flex-wrap'>
            <p className='text-base font-medium text-link dark:text-darklink'>
              Remembered your password?
            </p>
            <Link
              href='/auth/login'
              className='text-sm font-medium text-primary hover:text-primaryemphasis'>
              Sign In
            </Link>
          </div>
        </CardBox>
      </div>
    </div>
  )
}
