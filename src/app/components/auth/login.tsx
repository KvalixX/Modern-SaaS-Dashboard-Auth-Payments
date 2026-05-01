'use client'

import FullLogo from '@/app/(DashboardLayout)/layout/shared/logo/FullLogo'
import CardBox from '../shared/CardBox'
import Link from 'next/link'
import { Label } from '@/components/ui/label'
import { Checkbox } from '@/components/ui/checkbox'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useState } from 'react'
import { useAuth } from '@/app/context/AuthContext'
import { useRouter, useSearchParams } from 'next/navigation'
import { Icon } from '@iconify/react'
import { API_URL } from '@/lib/constants'
import { useEffect } from 'react'

export const Login = () => {
  const { login } = useAuth()
  const router = useRouter()
  const searchParams = useSearchParams()
  const token = searchParams.get('token')
  
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (token) {
      localStorage.setItem('saas_auth_token', token)
      router.push('/')
      setTimeout(() => window.location.reload(), 100)
    }
  }, [token, router])

  const handleGoogleLogin = () => {
    window.location.href = `${API_URL}/auth/google`
  }

  const handleGithubLogin = () => {
    window.location.href = `${API_URL}/auth/github`
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    if (!email || !password) {
      setError('Please fill in all fields.')
      return
    }
    setLoading(true)
    try {
      await login(email, password)
      router.push('/')
    } catch (err: any) {
      setError(err.message || 'Login failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <div className='h-screen w-full flex justify-center items-center bg-lightprimary'>
        <div className='md:min-w-[450px] min-w-max'>
          <CardBox>
            <div className='flex justify-center mb-4'>
              <FullLogo />
            </div>
            <p className='text-sm text-charcoal text-center mb-6'>
              Sign in to your account
            </p>
            <form onSubmit={handleSubmit} className='flex flex-col gap-4'>
              <div>
                <div className='mb-2 block'>
                  <Label htmlFor='email1' className='font-medium'>
                    Email
                  </Label>
                </div>
                <Input
                  id='email1'
                  type='email'
                  placeholder='Enter your email'
                  required
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                />
              </div>
              <div>
                <div className='mb-2 block'>
                  <Label htmlFor='password1' className='font-medium'>
                    Password
                  </Label>
                </div>
                <Input
                  id='password1'
                  type='password'
                  placeholder='Enter your password'
                  required
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                />
              </div>
              <div className='flex flex-wrap gap-6 items-center justify-between'>
                <div className='flex items-center gap-2'>
                  <Checkbox id='remember' />
                  <Label className='text-link font-normal text-sm' htmlFor='remember'>
                    Remember this device
                  </Label>
                </div>
                <Link
                  href='/auth/forgot-password'
                  className='text-sm font-medium text-primary hover:text-primaryemphasis'>
                  Forgot Password ?
                </Link>
              </div>
              {error && (
                <p className='text-sm text-red-500 text-center'>{error}</p>
              )}
              <Button type='submit' className='w-full' disabled={loading}>
                {loading ? 'Signing in...' : 'Sign In'}
              </Button>

              <div className="relative my-4">
                <div className="absolute inset-0 flex items-center">
                  <span className="w-full border-t border-gray-100 dark:border-gray-800" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-white dark:bg-darkgray px-2 text-gray-400 font-bold tracking-widest">Or continue with</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <Button 
                  onClick={handleGoogleLogin}
                  variant="outline" type="button" className="rounded-xl border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-900/50 flex items-center gap-2 font-bold py-6">
                  <Icon icon="logos:google-icon" height={18} />
                  Google
                </Button>
                <Button 
                  onClick={handleGithubLogin}
                  variant="outline" type="button" className="rounded-xl border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-900/50 flex items-center gap-2 font-bold py-6">
                  <Icon icon="logos:github-icon" height={18} className="dark:invert" />
                  GitHub
                </Button>
              </div>
            </form>
            <div className='flex items-center gap-2 justify-center mt-6 flex-wrap'>
              <p className='text-base font-medium text-link dark:text-darklink'>
                New here?
              </p>
              <Link
                href='/auth/register'
                className='text-sm font-medium text-primary hover:text-primaryemphasis'>
                Create an account
              </Link>
            </div>
          </CardBox>
        </div>
      </div>
    </>
  )
}
