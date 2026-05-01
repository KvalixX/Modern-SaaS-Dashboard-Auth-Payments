'use client'

import FullLogo from '@/app/(DashboardLayout)/layout/shared/logo/FullLogo'
import CardBox from '@/app/components/shared/CardBox'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { useState, useEffect } from 'react'
import { API_URL } from '@/lib/constants'
import { useSearchParams } from 'next/navigation'
import { Suspense } from 'react'
import { Icon } from '@iconify/react'

function VerifyEmailContent() {
  const searchParams = useSearchParams()
  const token = searchParams.get('token')

  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const verifyToken = async () => {
      if (!token) {
        setError('Invalid or missing verification token.')
        setLoading(false)
        return
      }

      try {
        const res = await fetch(`${API_URL}/auth/verify-email`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ token }),
        })
        const data = await res.json()
        if (res.ok) {
          setSuccess('Email verified successfully!')
        } else {
          setError(data.message || 'Failed to verify email.')
        }
      } catch {
        setError('Failed to send request. Please try again.')
      } finally {
        setLoading(false)
      }
    }

    verifyToken()
  }, [token])

  return (
    <CardBox>
      <div className='flex justify-center mb-4'>
        <FullLogo />
      </div>
      
      <div className="text-center py-6">
        {loading ? (
          <div className="flex flex-col items-center gap-4">
            <div className="h-12 w-12 border-4 border-primary/30 border-t-primary rounded-full animate-spin"></div>
            <p className="text-sm font-medium text-gray-500">Verifying your email...</p>
          </div>
        ) : success ? (
          <div className="flex flex-col items-center gap-4">
            <div className="h-16 w-16 bg-success/10 text-success rounded-full flex items-center justify-center animate-bounce">
              <Icon icon="solar:check-circle-bold-duotone" height={40} />
            </div>
            <h2 className="text-2xl font-black text-dark dark:text-white">Success!</h2>
            <p className="text-sm text-gray-500 mb-6">{success}</p>
            <Button asChild className="w-full py-6 rounded-xl font-bold shadow-lg shadow-primary/20">
              <Link href="/auth/login">Sign In Now</Link>
            </Button>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-4">
            <div className="h-16 w-16 bg-error/10 text-error rounded-full flex items-center justify-center">
              <Icon icon="solar:danger-bold-duotone" height={40} />
            </div>
            <h2 className="text-2xl font-black text-dark dark:text-white">Verification Failed</h2>
            <p className="text-sm text-gray-500 mb-6">{error}</p>
            <Button asChild variant="outline" className="w-full py-6 rounded-xl font-bold border-gray-200">
              <Link href="/auth/login">Back to Login</Link>
            </Button>
          </div>
        )}
      </div>
    </CardBox>
  )
}

export default function VerifyEmailPage() {
  return (
    <div className='h-screen w-full flex justify-center items-center bg-lightprimary'>
      <div className='md:min-w-[450px] min-w-max'>
        <Suspense fallback={<div>Loading...</div>}>
          <VerifyEmailContent />
        </Suspense>
      </div>
    </div>
  )
}
