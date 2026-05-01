'use client'

import FullLogo from '@/app/(DashboardLayout)/layout/shared/logo/FullLogo'
import CardBox from '../shared/CardBox'
import Link from 'next/link'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { useState } from 'react'
import { useAuth } from '@/app/context/AuthContext'
import { useRouter, useSearchParams } from 'next/navigation'
import { Icon } from '@iconify/react'
import { API_URL } from '@/lib/constants'
import { useEffect } from 'react'

export const Register = () => {
  const { signup } = useAuth()
  const router = useRouter()
  const searchParams = useSearchParams()
  const invitation = searchParams.get('invitation')
  const token = searchParams.get('token')
  
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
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
    setSuccess('')
    if (!name || !email || !password) {
      setError('Please fill in all fields.')
      return
    }
    setLoading(true)
    try {
      await signup(email, password, name, invitation || undefined)
      setSuccess('Registration successful! Please check your email to verify your account.')
    } catch (err: any) {
      setError(err.message || 'Registration failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  if (success) {
    return (
      <div className='h-screen w-full flex justify-center items-center bg-lightprimary'>
        <div className='md:min-w-[450px] min-w-max'>
          <CardBox>
            <div className='flex justify-center mb-4'>
              <FullLogo />
            </div>
            <div className="text-center py-6">
              <div className="h-16 w-16 bg-success/10 text-success rounded-full flex items-center justify-center mx-auto mb-4">
                <Icon icon="solar:letter-bold-duotone" height={40} className="text-primary" />
              </div>
              <h2 className="text-2xl font-black text-dark dark:text-white mb-2">Check your email</h2>
              <p className="text-sm text-gray-500 mb-8">{success}</p>
              <Button asChild className="w-full py-6 rounded-xl font-bold">
                <Link href="/auth/login">Back to Login</Link>
              </Button>
            </div>
          </CardBox>
        </div>
      </div>
    )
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
              Create your account
            </p>
            <form onSubmit={handleSubmit} className='flex flex-col gap-4'>
              <div>
                <div className='mb-2 block'>
                  <Label htmlFor='name1' className='font-medium'>
                    Name
                  </Label>
                </div>
                <Input
                  id='name1'
                  type='text'
                  placeholder='Enter your name'
                  required
                  value={name}
                  onChange={e => setName(e.target.value)}
                />
              </div>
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
              {error && (
                <p className='text-sm text-red-500 text-center'>{error}</p>
              )}
              <Button type='submit' className='w-full' disabled={loading}>
                {loading ? 'Creating account...' : 'Sign Up'}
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
                Already have an account?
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
    </>
  )
}
