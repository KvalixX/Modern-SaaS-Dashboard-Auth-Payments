'use client'

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { toast } from 'react-hot-toast'

interface User {
  name: string
  email: string
  plan: 'Free' | 'Pro' | 'Enterprise'
  avatar?: string
}

interface AuthContextType {
  user: User | null
  isAuthenticated: boolean
  isLoading: boolean
  login: (email: string, password: string) => Promise<void>
  signup: (email: string, password: string, name: string) => Promise<void>
  logout: () => void
  updatePlan: (plan: 'Free' | 'Pro' | 'Enterprise') => void
  createCheckoutSession: (priceId: string) => Promise<void>
  createPortalSession: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

const TOKEN_KEY = 'saas_auth_token'
const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  const fetchProfile = async (token: string) => {
    try {
      const res = await fetch(`${API_URL}/users/profile`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      if (res.ok) {
        const data = await res.json()
        setUser({
          name: data.name || 'User',
          email: data.email,
          plan: data.plan === 'PRO' ? 'Pro' : data.plan === 'ENTERPRISE' ? 'Enterprise' : 'Free',
          avatar: data.avatarUrl,
          hasCompletedOnboarding: data.hasCompletedOnboarding,
        })
      } else {
        localStorage.removeItem(TOKEN_KEY)
        setUser(null)
      }
    } catch {
      setUser(null)
    } finally {
      setIsLoading(false)
    }
  }

  // Restore session from localStorage on mount
  useEffect(() => {
    const token = localStorage.getItem(TOKEN_KEY)
    if (token) {
      fetchProfile(token)
    } else {
      setIsLoading(false)
    }
  }, [])

  const login = useCallback(async (email: string, password: string) => {
    const res = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    })

    if (!res.ok) {
      const errorData = await res.json().catch(() => ({ message: 'Invalid credentials' }))
      throw new Error(errorData.message || 'Invalid credentials')
    }

    const data = await res.json()
    localStorage.setItem(TOKEN_KEY, data.access_token)
    await fetchProfile(data.access_token)
  }, [])

  const signup = useCallback(async (email: string, password: string, name?: string, invitationToken?: string) => {
    try {
      const res = await fetch(`${API_URL}/auth/signup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, name, invitationToken }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.message || 'Signup failed')
      return data
    } catch (err: any) {
      throw err
    }
  }, [])

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY)
    setUser(null)
  }, [])

  const updatePlan = useCallback((plan: 'Free' | 'Pro' | 'Enterprise') => {
    setUser(prev => {
      if (!prev) return prev
      return { ...prev, plan }
    })
  }, [])

  const createCheckoutSession = async (priceId: string) => {
    const token = localStorage.getItem(TOKEN_KEY)
    if (!token) return

    const res = await fetch(`${API_URL}/stripe/checkout-session`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ priceId }),
    })

    if (res.ok) {
      const { url } = await res.json()
      window.location.href = url
    } else {
      const errorData = await res.json().catch(() => ({ message: 'Unknown error' }));
      const errorMsg = errorData.message || res.statusText;
      console.error('Failed to create checkout session:', errorMsg);
      toast.error(`Checkout error: ${errorMsg}`);
    }
  }

  const createPortalSession = async () => {
    const token = localStorage.getItem(TOKEN_KEY)
    if (!token) return

    const res = await fetch(`${API_URL}/stripe/portal-session`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })

    if (res.ok) {
      const { url } = await res.json()
      window.location.href = url
    } else {
      const errorData = await res.json().catch(() => ({ message: 'Unknown error' }));
      const errorMsg = errorData.message || res.statusText;
      console.error('Failed to create portal session:', errorMsg);
      toast.error(`Portal error: ${errorMsg}`);
    }
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isLoading,
        login,
        signup,
        logout,
        updatePlan,
        createCheckoutSession,
        createPortalSession,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
