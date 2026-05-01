'use client'

import { useState, useEffect } from 'react'
import { Icon } from '@iconify/react'
import { useAuth } from '@/app/context/AuthContext'
import { STRIPE_PRICES } from '@/lib/constants'

const BILLING_HISTORY = [
  { id: 'INV-1004', date: 'Apr 1, 2026',  description: 'Pro Plan – Monthly',        amount: '$49.00', status: 'Paid'    },
  { id: 'INV-1003', date: 'Mar 1, 2026',  description: 'Pro Plan – Monthly',        amount: '$49.00', status: 'Paid'    },
  { id: 'INV-1002', date: 'Feb 1, 2026',  description: 'Pro Plan – Monthly',        amount: '$49.00', status: 'Paid'    },
  { id: 'INV-1001', date: 'Jan 1, 2026',  description: 'Free Plan – Upgrade fee',   amount: '$0.00',  status: 'Paid'    },
  { id: 'INV-1000', date: 'Dec 1, 2025',  description: 'Pro Plan – Monthly',        amount: '$49.00', status: 'Pending' },
  { id: 'INV-0999', date: 'Nov 1, 2025',  description: 'Pro Plan – Monthly',        amount: '$49.00', status: 'Failed'  },
]

const PLANS = [
  {
    name: 'Free',
    monthlyPrice: 0,
    annualPrice: 0,
    features: [
      'Up to 3 projects',
      'Basic analytics',
      '5 GB storage',
      'Community support',
    ],
    icon: 'solar:star-linear',
    color: 'text-gray-500',
    bgAccent: '',
    popular: false,
  },
  {
    name: 'Pro',
    monthlyPrice: 49,
    annualPrice: 39,
    features: [
      'Unlimited projects',
      'Advanced analytics',
      '50 GB storage',
      'Priority support (1-hour)',
      'Custom domains',
    ],
    icon: 'solar:crown-line-duotone',
    color: 'text-primary',
    bgAccent: 'border-primary',
    popular: true,
  },
  {
    name: 'Enterprise',
    monthlyPrice: 99,
    annualPrice: 79,
    features: [
      'Everything in Pro',
      'Unlimited storage',
      'Dedicated account manager',
      'Custom integrations',
      '99.99% uptime SLA',
    ],
    icon: 'solar:buildings-2-line-duotone',
    color: 'text-secondary',
    bgAccent: '',
    popular: false,
  },
]

const statusStyle: Record<string, string> = {
  Paid:    'bg-lightsuccess text-success',
  Pending: 'bg-lightyellow text-warning',
  Failed:  'bg-lighterror text-error',
}

const BillingPage = () => {
  const { user, updatePlan, createCheckoutSession, createPortalSession } = useAuth()
  const [isAnnual, setIsAnnual] = useState(false)
  const [invoices, setInvoices] = useState<any[]>([])
  const [isLoadingInvoices, setIsLoadingInvoices] = useState(true)

  useEffect(() => {
    const fetchInvoices = async () => {
      const token = localStorage.getItem('saas_auth_token')
      if (!token) return

      try {
        const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
        const res = await fetch(`${API_URL}/stripe/invoices`, {
          headers: { Authorization: `Bearer ${token}` },
        })
        if (res.ok) {
          const data = await res.json()
          setInvoices(data)
        }
      } catch (error) {
        console.error('Error fetching invoices:', error)
      } finally {
        setIsLoadingInvoices(false)
      }
    }

    fetchInvoices()
  }, [])

  const currentPlan = user?.plan ?? 'Free'

  return (
    <div className='flex flex-col gap-8'>
      {/* Page title */}
      <div>
        <h4 className='text-xl font-semibold'>Billing &amp; Subscription</h4>
        <p className='text-sm text-charcoal dark:text-darkcharcoal mt-1'>
          Manage your plan, payment method and invoices.
        </p>
      </div>

      {/* Billing toggle */}
      <div className='flex items-center gap-3'>
        <span className={`text-sm font-medium ${!isAnnual ? 'text-primary' : 'text-link dark:text-darklink'}`}>Monthly</span>
        <button
          onClick={() => setIsAnnual(p => !p)}
          className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none ${isAnnual ? 'bg-primary' : 'bg-gray-300 dark:bg-gray-600'}`}
        >
          <span
            className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${isAnnual ? 'translate-x-6' : 'translate-x-1'}`}
          />
        </button>
        <span className={`text-sm font-medium ${isAnnual ? 'text-primary' : 'text-link dark:text-darklink'}`}>
          Annual <span className='ml-1 px-1.5 py-0.5 text-[10px] font-bold rounded bg-lightsuccess text-success'>–20%</span>
        </span>
      </div>

      {/* Plan cards */}
      <div className='grid grid-cols-1 md:grid-cols-3 gap-6'>
        {PLANS.map(plan => {
          const price = isAnnual ? plan.annualPrice : plan.monthlyPrice
          const isCurrent = currentPlan === plan.name

          return (
            <div
              key={plan.name}
              className={`relative rounded-2xl border bg-white dark:bg-darkgray p-6 flex flex-col gap-4 shadow-sm transition-shadow hover:shadow-md ${plan.popular ? 'border-primary' : 'border-border dark:border-darkborder'}`}
            >
              {plan.popular && (
                <span className='absolute -top-3 left-1/2 -translate-x-1/2 bg-primary text-white text-[10px] font-bold uppercase tracking-wider px-3 py-1 rounded-full shadow'>
                  Most Popular
                </span>
              )}

              <div className='flex items-center gap-3'>
                <span className={`text-3xl ${plan.color}`}>
                  <Icon icon={plan.icon} height={32} width={32} />
                </span>
                <h5 className='text-lg font-semibold'>{plan.name}</h5>
              </div>

              <div>
                <span className='text-4xl font-bold'>${price}</span>
                <span className='text-sm text-charcoal dark:text-darkcharcoal'>/mo</span>
                {isAnnual && plan.annualPrice > 0 && (
                  <p className='text-xs text-charcoal dark:text-darkcharcoal mt-0.5'>billed annually (${plan.annualPrice * 12}/yr)</p>
                )}
              </div>

              <ul className='flex flex-col gap-2 flex-1'>
                {plan.features.map(f => (
                  <li key={f} className='flex items-center gap-2 text-sm'>
                    <Icon icon='solar:check-circle-bold' className='text-success shrink-0' height={18} />
                    {f}
                  </li>
                ))}
              </ul>

              <button
                disabled={isCurrent}
                onClick={() => {
                  if (plan.name === 'Free') {
                    // Downgrading usually goes through the portal
                    createPortalSession()
                  } else {
                    const priceId = plan.name === 'Pro' ? STRIPE_PRICES.PRO : STRIPE_PRICES.ENTERPRISE
                    createCheckoutSession(priceId)
                  }
                }}
                className={`mt-2 w-full py-2.5 rounded-xl text-sm font-semibold transition-all ${
                  isCurrent
                    ? 'bg-lightprimary text-primary cursor-default'
                    : plan.popular
                    ? 'bg-primary hover:bg-primaryemphasis text-white'
                    : 'border border-border dark:border-darkborder hover:bg-lightprimary hover:text-primary'
                }`}
              >
                {isCurrent ? '✓ Current Plan' : plan.name === 'Free' ? 'Downgrade via Portal' : `Upgrade to ${plan.name}`}
              </button>
            </div>
          )
        })}
      </div>

      {/* Bottom row: payment method + billing history */}
      <div className='grid grid-cols-1 lg:grid-cols-3 gap-6'>
        {/* Payment Method */}
        <div className='rounded-2xl border border-border dark:border-darkborder bg-white dark:bg-darkgray p-6 flex flex-col gap-4 shadow-sm'>
          <h5 className='text-base font-semibold'>Payment Method</h5>

          <div className='flex items-center gap-4 p-4 rounded-xl border border-border dark:border-darkborder bg-lightgray dark:bg-dark'>
            <div className='w-12 h-8 bg-gradient-to-r from-blue-700 to-blue-500 rounded flex items-center justify-center shadow-inner'>
              <span className='text-[11px] font-extrabold text-white italic tracking-tight'>VISA</span>
            </div>
            <div>
              <p className='text-sm font-medium'>Visa ending in 4242</p>
              <p className='text-xs text-charcoal dark:text-darkcharcoal'>Expires 12 / 28</p>
            </div>
            <Icon icon='solar:verified-check-bold' className='text-success ml-auto' height={20} />
          </div>

          <button onClick={createPortalSession} className='w-full py-2 border border-border dark:border-darkborder rounded-xl text-sm font-medium hover:bg-lightprimary hover:text-primary transition-colors'>
            Update Payment Method
          </button>
        </div>

        {/* Billing History */}
        <div className='lg:col-span-2 rounded-2xl border border-border dark:border-darkborder bg-white dark:bg-darkgray p-6 shadow-sm overflow-hidden'>
          <h5 className='text-base font-semibold mb-4'>Billing History</h5>
          <div className='overflow-x-auto'>
            <table className='w-full text-sm text-left'>
              <thead>
                <tr className='border-b border-border dark:border-darkborder text-charcoal dark:text-darkcharcoal'>
                  <th className='pb-3 font-semibold'>Invoice</th>
                  <th className='pb-3 font-semibold'>Date</th>
                  <th className='pb-3 font-semibold'>Description</th>
                  <th className='pb-3 font-semibold'>Amount</th>
                  <th className='pb-3 font-semibold'>Status</th>
                </tr>
              </thead>
              <tbody className='divide-y divide-border dark:divide-darkborder'>
                {isLoadingInvoices ? (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-charcoal dark:text-darkcharcoal">
                      Loading invoices...
                    </td>
                  </tr>
                ) : invoices.length === 0 ? (
                   <tr>
                    <td colSpan={5} className="py-8 text-center text-charcoal dark:text-darkcharcoal">
                      No invoices found.
                    </td>
                  </tr>
                ) : (
                  invoices.map(inv => (
                    <tr key={inv.id} className='hover:bg-lightgray dark:hover:bg-dark transition-colors'>
                      <td className='py-3 font-medium'>{inv.id}</td>
                      <td className='py-3 text-charcoal dark:text-darkcharcoal'>{inv.date}</td>
                      <td className='py-3 text-charcoal dark:text-darkcharcoal'>{inv.description}</td>
                      <td className='py-3 font-medium'>{inv.amount}</td>
                      <td className='py-3'>
                        <span className={`px-2.5 py-1 text-xs font-semibold rounded-full ${statusStyle[inv.status]}`}>
                          {inv.status}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}

export default BillingPage
