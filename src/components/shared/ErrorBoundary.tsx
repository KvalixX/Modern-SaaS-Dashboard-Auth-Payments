'use client'

import React, { Component, ErrorInfo, ReactNode } from 'react'
import { Button } from '@/components/ui/button'
import { Icon } from '@iconify/react'

interface Props {
  children: ReactNode
}

interface State {
  hasError: boolean
}

class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false
  }

  public static getDerivedStateFromError(_: Error): State {
    return { hasError: true }
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error:', error, errorInfo)
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="h-screen w-full flex flex-col items-center justify-center bg-white dark:bg-darkgray p-6 text-center">
          <div className="h-24 w-24 bg-error/10 text-error rounded-full flex items-center justify-center mb-8 animate-pulse">
            <Icon icon="solar:danger-bold-duotone" height={60} />
          </div>
          <h1 className="text-4xl font-black text-dark dark:text-white mb-4 tracking-tight">Something went wrong</h1>
          <p className="text-gray-500 max-w-md mb-10 text-lg">
            An unexpected error occurred. Don't worry, your data is safe. Please try refreshing the page or contact support if the issue persists.
          </p>
          <div className="flex gap-4">
            <Button 
              onClick={() => window.location.reload()} 
              className="px-10 py-6 rounded-2xl font-bold text-lg shadow-xl shadow-primary/20"
            >
              Refresh Page
            </Button>
            <Button 
              variant="outline" 
              onClick={() => window.location.href = '/'}
              className="px-10 py-6 rounded-2xl font-bold text-lg border-gray-200 dark:border-gray-800"
            >
              Go to Dashboard
            </Button>
          </div>
        </div>
      )
    }

    return this.props.children
  }
}

export default ErrorBoundary
