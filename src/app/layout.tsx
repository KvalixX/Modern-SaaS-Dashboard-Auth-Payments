import React from 'react'
import type { Metadata } from 'next'
import { Manrope } from 'next/font/google'
import './css/globals.css'
import { ThemeProvider } from '@/components/theme-provider'
import { AuthProvider } from '@/app/context/AuthContext'
import { FeedbackWidget } from '@/app/components/shared/FeedbackWidget'
import ErrorBoundary from '@/components/shared/ErrorBoundary'
import { OnboardingWizard } from '@/app/components/shared/OnboardingWizard'

const manrope = Manrope({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: 'Kvalix | Ultimate SaaS Dashboard',
  description: 'A premium, production-ready SaaS dashboard with secure authentication and integrated Stripe payments.',
  keywords: ['SaaS', 'Dashboard', 'Next.js', 'Stripe', 'Authentication', 'React'],
  authors: [{ name: 'Kvalix Team' }],
  openGraph: {
    title: 'Kvalix | Ultimate SaaS Dashboard',
    description: 'The most complete SaaS starter kit on the market.',
    url: 'https://kvalix.com',
    siteName: 'Kvalix',
    images: [
      {
        url: '/images/logos/logo.png',
        width: 1200,
        height: 630,
      },
    ],
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Kvalix | Ultimate SaaS Dashboard',
    description: 'A premium SaaS dashboard with auth & payments.',
    images: ['/images/logos/logo.png'],
  },
  icons: {
    icon: '/images/logos/logo.png',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang='en' suppressHydrationWarning>
      <head>
        <link rel='icon' href='/images/logos/logo.png' />
        {/* {typeof window !== 'undefined' && <ThemeModeScript />} */}
      </head>
      <body className={`${manrope.className}`} suppressHydrationWarning>
        <ErrorBoundary>
          <AuthProvider>
            <ThemeProvider
              attribute='class'
              defaultTheme='system'
              enableSystem
              disableTransitionOnChange>
              {children}
              <FeedbackWidget />
              <OnboardingWizard />
            </ThemeProvider>
          </AuthProvider>
        </ErrorBoundary>
      </body>
    </html>
  )
}

